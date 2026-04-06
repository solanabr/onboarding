import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ClickEvent } from "@/lib/models/ClickEvent";
import { z } from "zod";
import { trackLimiter, getClientIP } from "@/lib/rate-limit";

const trackSchema = z.object({
  eventType: z.string().min(1).max(100),
  target: z.string().min(1).max(200),
  leadId: z.string().max(50).optional(),
  metadata: z.record(z.string().max(100), z.string().max(500)).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIP(request);
    if (trackLimiter.check(ip)) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    const body = await request.json();
    const parsed = trackSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    }

    // Cap metadata entries
    if (parsed.data.metadata && Object.keys(parsed.data.metadata).length > 10) {
      return NextResponse.json({ error: "Too many metadata fields" }, { status: 400 });
    }

    await connectDB();
    await ClickEvent.create(parsed.data);

    return NextResponse.json({ success: true }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
