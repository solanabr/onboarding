import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ClaimCode } from "@/lib/models/ClaimCode";
import { verifyAdminToken, AdminTokenPayload } from "@/lib/auth";
import { z } from "zod";

async function getAdmin(request: NextRequest): Promise<AdminTokenPayload | null> {
  const token = request.cookies.get("admin_token")?.value;
  if (!token) return null;
  try {
    return await verifyAdminToken(token);
  } catch {
    return null;
  }
}

const createCodeSchema = z.object({
  code: z.string().min(1).max(50).transform((v) => v.trim().toUpperCase()),
  event: z.string().min(1).max(200),
  amountSOL: z.number().min(0.001).max(1000),
  maxUses: z.number().int().min(1).max(10000),
});

const toggleSchema = z.object({
  code: z.string().min(1).max(50),
  active: z.boolean(),
});

// POST: Create a new claim code for an event
export async function POST(request: NextRequest) {
  const admin = await getAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createCodeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid data", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    await connectDB();

    // Check if code already exists
    const existing = await ClaimCode.findOne({ code: parsed.data.code });
    if (existing) {
      return NextResponse.json({ error: "code_exists" }, { status: 409 });
    }

    // Check if event already has a code
    const existingEvent = await ClaimCode.findOne({ event: parsed.data.event.trim() });
    if (existingEvent) {
      return NextResponse.json({ error: "event_exists" }, { status: 409 });
    }

    const claimCode = await ClaimCode.create({
      code: parsed.data.code,
      event: parsed.data.event.trim(),
      amountSOL: parsed.data.amountSOL,
      maxUses: parsed.data.maxUses,
      createdBy: admin.adminId,
    });

    return NextResponse.json({
      code: claimCode.code,
      event: claimCode.event,
      amountSOL: claimCode.amountSOL,
      maxUses: claimCode.maxUses,
      totalBudgetSOL: claimCode.amountSOL * claimCode.maxUses,
    });
  } catch (error) {
    console.error("Create claim code error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// PATCH: Toggle active/inactive
export async function PATCH(request: NextRequest) {
  const admin = await getAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = toggleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    }

    await connectDB();

    // Build query — guides can only toggle their own codes
    const query: Record<string, unknown> = { code: parsed.data.code.trim().toUpperCase() };
    if (admin.role === "guide") {
      query.createdBy = admin.adminId;
    }

    const claimCode = await ClaimCode.findOneAndUpdate(
      query,
      { active: parsed.data.active },
      { returnDocument: "after" }
    );

    if (!claimCode) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({
      code: claimCode.code,
      active: claimCode.active,
    });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// GET: List claim codes with stats
export async function GET(request: NextRequest) {
  const admin = await getAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();

    // Guides see only their own codes, superadmin sees all
    const filter: Record<string, unknown> = {};
    if (admin.role === "guide") {
      filter.createdBy = admin.adminId;
    }

    const codes = await ClaimCode.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    const summary = codes.map((c) => ({
      code: c.code,
      event: c.event,
      amountSOL: c.amountSOL,
      maxUses: c.maxUses,
      usedCount: c.usedCount,
      remaining: c.maxUses - c.usedCount,
      active: c.active,
      totalBudgetSOL: c.amountSOL * c.maxUses,
      spentSOL: c.amountSOL * c.usedCount,
      redemptions: c.redemptions.map((r) => ({
        email: r.email,
        walletAddress: r.walletAddress,
        claimedAt: r.claimedAt,
        txHash: r.txHash,
        paidAt: r.paidAt,
      })),
      createdAt: c.createdAt,
    }));

    return NextResponse.json({ codes: summary });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
