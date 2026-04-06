import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ClaimCode } from "@/lib/models/ClaimCode";
import { Lead } from "@/lib/models/Lead";
import { z } from "zod";
import { claimLimiter, getClientIP } from "@/lib/rate-limit";

/** Max body size: 2 KB */
const MAX_BODY_SIZE = 2 * 1024;

const claimSchema = z.object({
  email: z.string().email().max(200),
  walletAddress: z.string().min(32).max(100),
  code: z.string().min(1).max(50),
});

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIP(request);

    // Rate limit: 10 claim attempts per IP per 15 minutes
    if (claimLimiter.check(ip)) {
      return NextResponse.json(
        { error: "rate_limited" },
        { status: 429 }
      );
    }

    const contentLength = request.headers.get("content-length");
    if (contentLength && parseInt(contentLength, 10) > MAX_BODY_SIZE) {
      return NextResponse.json({ error: "payload_too_large" }, { status: 413 });
    }
    const text = await request.text();
    if (text.length > MAX_BODY_SIZE) {
      return NextResponse.json({ error: "payload_too_large" }, { status: 413 });
    }

    const body = JSON.parse(text);
    const parsed = claimSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "invalid_data" }, { status: 400 });
    }

    const { email, walletAddress, code } = parsed.data;
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedCode = code.trim().toUpperCase();

    await connectDB();

    // Require the email to belong to a completed onboarding lead
    const lead = await Lead.findOne({ email: normalizedEmail });
    if (!lead || !lead.completedAt) {
      return NextResponse.json({ error: "onboarding_required" }, { status: 403 });
    }

    // Check if this wallet already claimed ANY code (1 wallet = 1 claim globally)
    const walletAlreadyUsed = await ClaimCode.findOne({
      "redemptions.walletAddress": walletAddress.trim(),
    });
    if (walletAlreadyUsed) {
      return NextResponse.json({ error: "wallet_already_claimed" }, { status: 409 });
    }

    // Check if this email already claimed ANY code (1 email = 1 claim globally)
    const emailAlreadyUsed = await ClaimCode.findOne({
      "redemptions.email": normalizedEmail,
    });
    if (emailAlreadyUsed) {
      return NextResponse.json({ error: "email_already_claimed" }, { status: 409 });
    }

    // Find the claim code
    const claimCode = await ClaimCode.findOne({ code: normalizedCode });
    if (!claimCode) {
      return NextResponse.json({ error: "invalid_code" }, { status: 404 });
    }

    if (!claimCode.active) {
      return NextResponse.json({ error: "code_inactive" }, { status: 410 });
    }

    if (claimCode.usedCount >= claimCode.maxUses) {
      return NextResponse.json({ error: "code_exhausted" }, { status: 409 });
    }

    // Check if this email already claimed this code
    const alreadyClaimed = claimCode.redemptions.some(
      (r) => r.email === normalizedEmail
    );
    if (alreadyClaimed) {
      return NextResponse.json({ error: "already_claimed" }, { status: 409 });
    }

    // Atomically add redemption and increment counter (avoid race conditions)
    const updated = await ClaimCode.findOneAndUpdate(
      {
        _id: claimCode._id,
        usedCount: { $lt: claimCode.maxUses },
        "redemptions.email": { $ne: normalizedEmail },
        "redemptions.walletAddress": { $ne: walletAddress.trim() },
      },
      {
        $push: {
          redemptions: {
            email: normalizedEmail,
            walletAddress: walletAddress.trim(),
            leadId: lead._id,
            claimedAt: new Date(),
          },
        },
        $inc: { usedCount: 1 },
      },
      { returnDocument: "after" }
    );

    if (!updated) {
      // Race condition — either full or already claimed
      return NextResponse.json({ error: "already_claimed" }, { status: 409 });
    }

    // Update lead with wallet and claim info
    lead.walletAddress = walletAddress.trim();
    lead.claimCode = normalizedCode;
    lead.claimedAt = new Date();
    await lead.save();

    return NextResponse.json({
      success: true,
      amountSOL: claimCode.amountSOL,
      event: claimCode.event,
      remaining: claimCode.maxUses - updated.usedCount,
    });
  } catch (error) {
    console.error("Claim error:", error);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

// GET: Check code status (public)
export async function GET(request: NextRequest) {
  try {
    const ip = getClientIP(request);
    if (claimLimiter.check(ip)) {
      return NextResponse.json({ error: "rate_limited" }, { status: 429 });
    }

    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code")?.trim().toUpperCase();

    if (!code || code.length > 50) {
      return NextResponse.json({ error: "missing_code" }, { status: 400 });
    }

    await connectDB();
    const claimCode = await ClaimCode.findOne({ code });

    if (!claimCode || !claimCode.active) {
      return NextResponse.json({ error: "invalid_code" }, { status: 404 });
    }

    return NextResponse.json({
      event: claimCode.event,
      amountSOL: claimCode.amountSOL,
      remaining: claimCode.maxUses - claimCode.usedCount,
      maxUses: claimCode.maxUses,
    });
  } catch {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
