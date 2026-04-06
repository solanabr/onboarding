import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ClaimCode } from "@/lib/models/ClaimCode";
import { verifyAdminToken } from "@/lib/auth";
import { z } from "zod";
import { paymentLimiter, getClientIP } from "@/lib/rate-limit";
import { Connection, LAMPORTS_PER_SOL } from "@solana/web3.js";

const SOLANA_RPC = process.env.NEXT_PUBLIC_SOLANA_RPC_URL || "https://solana-rpc.publicnode.com";

const batchPaymentSchema = z.object({
  code: z.string().min(1).max(50),
  txHash: z.string().min(32).max(128),
  walletAddresses: z.array(z.string().min(32).max(100)).min(1).max(18),
});

export async function POST(request: NextRequest) {
  const token = request.cookies.get("admin_token")?.value;
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let admin;
  try {
    admin = await verifyAdminToken(token);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = getClientIP(request);
  if (paymentLimiter.check(ip)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = batchPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    }

    await connectDB();

    const code = parsed.data.code.trim().toUpperCase();
    const txHash = parsed.data.txHash;
    const wallets = parsed.data.walletAddresses;

    // Look up the claim code to get the expected amount
    const claimCode = await ClaimCode.findOne({ code });
    if (!claimCode) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    // Verify the transaction on-chain
    const connection = new Connection(SOLANA_RPC);
    const tx = await connection.getParsedTransaction(txHash, {
      maxSupportedTransactionVersion: 0,
      commitment: "confirmed",
    });

    if (!tx) {
      return NextResponse.json({ error: "tx_not_found" }, { status: 400 });
    }
    if (tx.meta?.err) {
      return NextResponse.json({ error: "tx_failed" }, { status: 400 });
    }

    // Collect all system transfers from the TX
    const expectedLamports = Math.round(claimCode.amountSOL * LAMPORTS_PER_SOL);
    const tolerance = Math.round(0.001 * LAMPORTS_PER_SOL);

    const transferDestinations = new Set<string>();
    const allInstructions = [
      ...tx.transaction.message.instructions,
      ...(tx.meta?.innerInstructions?.flatMap((i) => i.instructions) ?? []),
    ];
    for (const ix of allInstructions) {
      if ("parsed" in ix && ix.program === "system" && ix.parsed?.type === "transfer") {
        const info = ix.parsed.info;
        if (Math.abs(info.lamports - expectedLamports) <= tolerance) {
          transferDestinations.add(info.destination);
        }
      }
    }

    // Ensure every wallet in the batch received a transfer
    const missingWallets = wallets.filter((w) => !transferDestinations.has(w));
    if (missingWallets.length > 0) {
      return NextResponse.json(
        { error: "tx_no_matching_transfer", missing: missingWallets.length },
        { status: 400 }
      );
    }

    // Build base query — guides can only record payments on their own codes
    const baseQuery: Record<string, unknown> = { code };
    if (admin.role === "guide") {
      baseQuery.createdBy = admin.adminId;
    }

    // Update each redemption matching a wallet in the batch
    const now = new Date();
    const result = await ClaimCode.updateOne(
      { ...baseQuery },
      {
        $set: Object.fromEntries(
          // We must update each matching redemption — use arrayFilters
          wallets.flatMap((_, i) => [
            [`redemptions.$[w${i}].txHash`, txHash],
            [`redemptions.$[w${i}].paidAt`, now],
          ])
        ),
      },
      {
        arrayFilters: wallets.map((wallet, i) => ({
          [`w${i}.walletAddress`]: wallet,
          [`w${i}.txHash`]: { $exists: false },
        })),
      }
    );

    if (!result.matchedCount) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, updated: result.modifiedCount });
  } catch (error) {
    console.error("Batch payment error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
