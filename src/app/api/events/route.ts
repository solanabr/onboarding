import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ClaimCode } from "@/lib/models/ClaimCode";
import { publicReadLimiter, getClientIP } from "@/lib/rate-limit";

export async function GET(request: NextRequest) {
  const ip = getClientIP(request);
  if (publicReadLimiter.check(ip)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  await connectDB();

  const codes = await ClaimCode.find({ active: true })
    .select("event")
    .sort({ event: 1 })
    .lean();

  const events = [...new Set(codes.map((c) => c.event))];

  return NextResponse.json({ events });
}
