import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Lead } from "@/lib/models/Lead";
import { verifyAdminToken, AdminTokenPayload } from "@/lib/auth";

async function getAdmin(request: NextRequest): Promise<AdminTokenPayload | null> {
  const token = request.cookies.get("admin_token")?.value;
  if (!token) return null;
  try {
    return await verifyAdminToken(token);
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const admin = await getAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const filter = searchParams.get("filter") || "all";
  const search = searchParams.get("search") || "";

  await connectDB();

  const query: Record<string, unknown> = {};

  // Guides can only see their own referred leads
  if (admin.role === "guide") {
    query.referredBy = admin.adminId;
  }

  if (filter !== "all") {
    query.intent = filter;
  }

  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    query.$or = [
      { name: { $regex: escaped, $options: "i" } },
      { email: { $regex: escaped, $options: "i" } },
    ];
  }

  const leads = await Lead.find(query)
    .sort({ createdAt: -1 })
    .limit(500)
    .lean();

  // Guides only see name + socials for privacy
  const sanitized = admin.role === "superadmin"
    ? leads
    : leads.map((l) => ({
        _id: l._id,
        name: l.name,
        discord: l.discord,
        twitter: l.twitter,
        telegram: l.telegram,
        instagram: l.instagram,
        intent: l.intent,
        completedAt: l.completedAt,
        createdAt: l.createdAt,
      }));

  return NextResponse.json({ leads: sanitized, role: admin.role });
}
