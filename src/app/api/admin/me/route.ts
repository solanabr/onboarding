import { NextRequest, NextResponse } from "next/server";
import { verifyAdminToken } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Admin } from "@/lib/models/Admin";

export async function GET(request: NextRequest) {
  const token = request.cookies.get("admin_token")?.value;
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const payload = await verifyAdminToken(token);
    await connectDB();

    // Try by adminId first, fall back to username for old tokens
    let admin = payload.adminId
      ? await Admin.findById(payload.adminId).select("username role displayName refCode").lean()
      : null;
    if (!admin) {
      admin = await Admin.findOne({ username: payload.username }).select("username role displayName refCode").lean();
    }

    if (!admin) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({
      username: admin.username,
      role: admin.role,
      displayName: admin.displayName,
      refCode: admin.refCode,
    });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
