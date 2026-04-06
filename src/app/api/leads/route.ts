import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { connectDB } from "@/lib/db";
import { Lead } from "@/lib/models/Lead";
import { Admin } from "@/lib/models/Admin";
import { notifyNewLead } from "@/lib/discord";
import { z } from "zod";
import {
  leadCreateLimiter,
  leadUpdateLimiter,
  fingerprintLimiter,
  getClientIP,
} from "@/lib/rate-limit";

/** Max body size: 8 KB — more than enough for onboarding form data */
const MAX_BODY_SIZE = 8 * 1024;

const phoneRegex = /^\+?[\d\s\-().]{7,20}$/;

const createSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email().max(200).optional(),
  phone: z.string().min(1).max(50).regex(phoneRegex, "Invalid phone number").optional(),
  locale: z.string().max(10).optional(),
  currentStep: z.number().optional(),
  fingerprint: z.string().max(100).optional(),
  refCode: z.string().max(50).optional(),
  consentLgpd: z.boolean(),
});

const updateSchema = z.object({
  id: z.string().min(1).max(50),
  sessionToken: z.string().uuid(),
  name: z.string().min(1).max(200).optional(),
  email: z.string().email().max(200).optional(),
  phone: z.string().min(1).max(50).regex(phoneRegex, "Invalid phone number").optional(),
  discord: z.string().max(200).optional(),
  twitter: z.string().max(200).optional(),
  telegram: z.string().max(200).optional(),
  instagram: z.string().max(200).optional(),
  intent: z.enum(["use", "design", "dev", "other"]).optional(),
  cryptoExperience: z.enum(["never", "bought", "defi", "professional"]).optional(),
  howHeard: z.string().max(500).optional(),
  event: z.string().max(200).optional(),
  onboardedByMember: z.string().max(200).optional(),
  country: z.string().max(100).optional(),
  devLanguages: z.array(z.string().max(50)).max(20).optional(),
  devEvmExperience: z.enum(["yes", "no", "learning"]).optional(),
  github: z.string().max(200).optional(),
  designCompanyType: z.string().max(100).optional(),
  isStudent: z.boolean().optional(),
  university: z.string().max(300).optional(),
  course: z.string().max(300).optional(),
  profession: z.string().max(300).optional(),
  company: z.string().max(300).optional(),
  jobTitle: z.string().max(300).optional(),
  acceptJobProposals: z.boolean().optional(),
  linkedin: z.string().max(500).optional(),
  portfolio: z.string().max(500).optional(),
  salaryExpectation: z.string().max(50).optional(),
  workLanguage: z.string().max(50).optional(),
  availability: z.enum(["full-time", "part-time", "freelance"]).optional(),
  yearsExperience: z.string().max(20).optional(),
  walletAddress: z.string().max(100).optional(),
  locale: z.string().max(10).optional(),
  currentStep: z.number().min(1).max(99).optional(),
  completedAt: z.string().datetime().optional(),
});

async function readBodySafe(request: NextRequest): Promise<unknown | null> {
  const contentLength = request.headers.get("content-length");
  if (contentLength && parseInt(contentLength, 10) > MAX_BODY_SIZE) {
    return null;
  }
  const text = await request.text();
  if (text.length > MAX_BODY_SIZE) return null;
  return JSON.parse(text);
}

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIP(request);

    // Rate limit by IP
    if (leadCreateLimiter.check(ip)) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const body = await readBodySafe(request);
    if (body === null) {
      return NextResponse.json({ error: "Payload too large" }, { status: 413 });
    }

    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid data", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // Rate limit by device fingerprint (2 leads per device per hour)
    if (parsed.data.fingerprint) {
      if (fingerprintLimiter.check(parsed.data.fingerprint)) {
        return NextResponse.json(
          { error: "Too many submissions from this device." },
          { status: 429 }
        );
      }
    }

    await connectDB();

    // Check for duplicate email before creating
    if (parsed.data.email) {
      const normalizedEmail = parsed.data.email.trim().toLowerCase();
      const existing = await Lead.findOne({ email: normalizedEmail });
      if (existing) {
        // Return a generic "exists" response — do NOT issue a new sessionToken.
        // Returning a token here would let anyone who knows an email hijack the lead.
        return NextResponse.json({ error: "email_exists" }, { status: 409 });
      }
    }

    // Resolve refCode to guide's _id
    let referredBy: string | undefined;
    if (parsed.data.refCode) {
      const guide = await Admin.findOne({ refCode: parsed.data.refCode, role: "guide" }).lean();
      if (guide) {
        referredBy = guide._id.toString();
      }
    }

    const sessionToken = randomUUID();

    const lead = await Lead.create({
      name: parsed.data.name.trim(),
      ...(parsed.data.email && { email: parsed.data.email.trim().toLowerCase() }),
      ...(parsed.data.phone && { phone: parsed.data.phone.trim() }),
      locale: parsed.data.locale,
      currentStep: parsed.data.currentStep,
      fingerprint: parsed.data.fingerprint,
      ip,
      sessionToken,
      consentLgpd: parsed.data.consentLgpd,
      consentLgpdAt: parsed.data.consentLgpd ? new Date() : undefined,
      ...(parsed.data.refCode && { refCode: parsed.data.refCode }),
      ...(referredBy && { referredBy }),
    });

    return NextResponse.json({ id: lead._id, sessionToken }, { status: 201 });
  } catch (error) {
    // Handle MongoDB duplicate key error (race condition on email)
    if (
      error instanceof Error &&
      "code" in error &&
      (error as Error & { code: number }).code === 11000
    ) {
      return NextResponse.json({ error: "email_exists" }, { status: 409 });
    }
    console.error("Lead creation error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const ip = getClientIP(request);

    if (leadUpdateLimiter.check(ip)) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const body = await readBodySafe(request);
    if (body === null) {
      return NextResponse.json({ error: "Payload too large" }, { status: 413 });
    }

    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid data" },
        { status: 400 }
      );
    }

    const { id, sessionToken, ...updateData } = parsed.data;

    await connectDB();

    // Verify ownership: sessionToken must match the one issued at creation
    const lead = await Lead.findOneAndUpdate(
      { _id: id, sessionToken },
      { $set: updateData },
      { returnDocument: "after" }
    );

    if (!lead) {
      // Distinguish "not found" from "wrong token"
      const exists = await Lead.exists({ _id: id });
      if (exists) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    // Send Discord notification only when onboarding is fully completed
    if (updateData.completedAt) {
      notifyNewLead({
        name: lead.name,
        email: lead.email || "",
        phone: lead.phone || "",
        intent: lead.intent || "unknown",
        cryptoExperience: lead.cryptoExperience || undefined,
        locale: lead.locale || "pt-BR",
        discord: lead.discord || undefined,
        twitter: lead.twitter || undefined,
        telegram: lead.telegram || undefined,
        instagram: lead.instagram || undefined,
        howHeard: lead.howHeard || undefined,
        event: lead.event || undefined,
        onboardedByMember: lead.onboardedByMember || undefined,
      }).catch(() => {});
    }

    return NextResponse.json({ id: lead._id });
  } catch (error) {
    console.error("Lead update error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
