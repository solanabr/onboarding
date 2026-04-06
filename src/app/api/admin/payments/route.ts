import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ClaimCode } from "@/lib/models/ClaimCode";
import { verifyAdminToken } from "@/lib/auth";
import { z } from "zod";
import { Connection, LAMPORTS_PER_SOL } from "@solana/web3.js";
import { paymentLimiter, getClientIP } from "@/lib/rate-limit";

const SOLANA_RPC = process.env.NEXT_PUBLIC_SOLANA_RPC_URL || "https://solana-rpc.publicnode.com";

const paymentSchema = z.object({
  code: z.string().min(1).max(50),
  walletAddress: z.string().min(32).max(100),
  txHash: z.string().min(32).max(128),
});

/**
 * Verify that a transaction on-chain:
 * 1. Was successful (no error)
 * 2. Contains a transfer to the expected wallet
 * 3. Transfer amount matches expected SOL amount
 */
async function verifyTransaction(
  txHash: string,
  expectedWallet: string,
  expectedSOL: number
): Promise<{ valid: boolean; error?: string }> {
  try {
    const connection = new Connection(SOLANA_RPC);
    const tx = await connection.getParsedTransaction(txHash, {
      maxSupportedTransactionVersion: 0,
      commitment: "confirmed",
    });

    if (!tx) {
      return { valid: false, error: "tx_not_found" };
    }

    if (tx.meta?.err) {
      return { valid: false, error: "tx_failed" };
    }

    // Check all instructions for a transfer to the expected wallet
    const expectedLamports = Math.round(expectedSOL * LAMPORTS_PER_SOL);
    const tolerance = Math.round(0.001 * LAMPORTS_PER_SOL); // 0.001 SOL tolerance for rounding

    let found = false;
    for (const ix of tx.transaction.message.instructions) {
      if ("parsed" in ix && ix.program === "system" && ix.parsed?.type === "transfer") {
        const info = ix.parsed.info;
        if (
          info.destination === expectedWallet &&
          Math.abs(info.lamports - expectedLamports) <= tolerance
        ) {
          found = true;
          break;
        }
      }
    }

    // Also check inner instructions (for transactions via programs)
    if (!found && tx.meta?.innerInstructions) {
      for (const inner of tx.meta.innerInstructions) {
        for (const ix of inner.instructions) {
          if ("parsed" in ix && ix.program === "system" && ix.parsed?.type === "transfer") {
            const info = ix.parsed.info;
            if (
              info.destination === expectedWallet &&
              Math.abs(info.lamports - expectedLamports) <= tolerance
            ) {
              found = true;
              break;
            }
          }
        }
        if (found) break;
      }
    }

    if (!found) {
      return { valid: false, error: "tx_no_matching_transfer" };
    }

    return { valid: true };
  } catch {
    return { valid: false, error: "tx_verification_failed" };
  }
}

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
    const parsed = paymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    }

    await connectDB();

    const code = parsed.data.code.trim().toUpperCase();
    const wallet = parsed.data.walletAddress;
    const txHash = parsed.data.txHash;

    // Look up the claim code to get the expected amount
    const claimCode = await ClaimCode.findOne({ code });
    if (!claimCode) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    // Verify the transaction on-chain
    const verification = await verifyTransaction(txHash, wallet, claimCode.amountSOL);
    if (!verification.valid) {
      return NextResponse.json(
        { error: verification.error || "tx_invalid" },
        { status: 400 }
      );
    }

    // Build query — guides can only record payments on their own codes
    const query: Record<string, unknown> = {
      code,
      "redemptions.walletAddress": wallet,
    };
    if (admin.role === "guide") {
      query.createdBy = admin.adminId;
    }

    const result = await ClaimCode.findOneAndUpdate(
      query,
      {
        $set: {
          "redemptions.$.txHash": txHash,
          "redemptions.$.paidAt": new Date(),
        },
      },
      { returnDocument: "after" }
    );

    if (!result) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Record payment error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
