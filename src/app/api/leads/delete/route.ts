import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Lead } from "@/lib/models/Lead";
import { z } from "zod";
import { RateLimiter, getClientIP } from "@/lib/rate-limit";
import { notifyDataDeletion } from "@/lib/discord";

/** Data deletion: 3 requests per IP per hour */
const deletionLimiter = new RateLimiter({ windowMs: 60 * 60 * 1000, maxRequests: 3 });

const deleteSchema = z.object({
  email: z.string().email().max(200),
});

/**
 * LGPD "Right to be forgotten" endpoint.
 * Allows a user to request deletion of all their personal data by email.
 * The lead document is permanently deleted from the database.
 */
export async function POST(request: NextRequest) {
  try {
    const ip = getClientIP(request);
    if (deletionLimiter.check(ip)) {
      return NextResponse.json(
        { error: "Too many requests. Try again later." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = deleteSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    }

    const normalizedEmail = parsed.data.email.trim().toLowerCase();

    await connectDB();

    const result = await Lead.deleteOne({ email: normalizedEmail });
    const found = result.deletedCount > 0;

    // Always notify Discord — never let a deletion request go unnoticed
    await notifyDataDeletion(normalizedEmail, found).catch(() => {});

    // Return success even if not found to avoid email enumeration
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
