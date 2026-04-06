import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Admin } from "@/lib/models/Admin";
import { signAdminToken } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { getClientIP, RateLimiter } from "@/lib/rate-limit";

/** Guide registration: 3 attempts per IP per hour */
const registerLimiter = new RateLimiter({ windowMs: 60 * 60 * 1000, maxRequests: 3 });

const registerSchema = z.object({
  username: z
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_-]+$/, "Only letters, numbers, hyphens, and underscores"),
  password: z.string().min(8).max(200),
  displayName: z.string().min(1).max(100),
});

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIP(request);
    if (registerLimiter.check(ip)) {
      return NextResponse.json(
        { error: "rate_limited" },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "invalid_data", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const username = parsed.data.username.toLowerCase();
    const refCode = username;

    await connectDB();

    // Check if username already exists
    const existing = await Admin.findOne({ username });
    if (existing) {
      return NextResponse.json({ error: "username_taken" }, { status: 409 });
    }

    const hashed = await bcrypt.hash(parsed.data.password, 12);

    const admin = await Admin.create({
      username,
      password: hashed,
      role: "guide",
      displayName: parsed.data.displayName.trim(),
      refCode,
    });

    const token = await signAdminToken(admin.username, "guide", admin._id.toString());

    const response = NextResponse.json({ success: true });
    response.cookies.set("admin_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 24,
      path: "/",
    });

    return response;
  } catch (error) {
    // Handle MongoDB duplicate key error (race condition)
    if (
      error instanceof Error &&
      "code" in error &&
      (error as Error & { code: number }).code === 11000
    ) {
      return NextResponse.json({ error: "username_taken" }, { status: 409 });
    }
    console.error("Guide registration error:", error);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
