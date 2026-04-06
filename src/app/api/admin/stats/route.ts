import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Lead } from "@/lib/models/Lead";
import { ClickEvent } from "@/lib/models/ClickEvent";
import { verifyAdminToken, AdminTokenPayload } from "@/lib/auth";
import { publicReadLimiter, getClientIP } from "@/lib/rate-limit";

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

  const ip = getClientIP(request);
  if (publicReadLimiter.check(ip)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  await connectDB();

  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Last 30 days boundary
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  // Scope filter: guides see only their referred leads
  const scopeFilter: Record<string, unknown> = {};
  if (admin.role === "guide") {
    scopeFilter.referredBy = admin.adminId;
  }

  const [
    total,
    completed,
    today,
    clickAgg,
    leadsPerDay,
    funnelAgg,
    intentAgg,
    cryptoExpAgg,
    conversionRate,
  ] = await Promise.all([
    Lead.countDocuments(scopeFilter),
    Lead.countDocuments({ ...scopeFilter, completedAt: { $exists: true, $ne: null } }),
    Lead.countDocuments({ ...scopeFilter, createdAt: { $gte: startOfDay } }),
    // Click events are global — only show for superadmin
    admin.role === "superadmin"
      ? ClickEvent.aggregate([{ $group: { _id: "$target", count: { $sum: 1 } } }])
      : Promise.resolve([]),
    Lead.aggregate([
      { $match: { ...scopeFilter, createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    // Funnel: how many leads reached each step
    Lead.aggregate([
      { $match: { ...scopeFilter } },
      {
        $group: {
          _id: "$currentStep",
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    // Intent distribution
    Lead.aggregate([
      { $match: { ...scopeFilter, intent: { $exists: true, $ne: null } } },
      { $group: { _id: "$intent", count: { $sum: 1 } } },
    ]),
    // Crypto experience distribution
    Lead.aggregate([
      { $match: { ...scopeFilter, cryptoExperience: { $exists: true, $ne: null } } },
      { $group: { _id: "$cryptoExperience", count: { $sum: 1 } } },
    ]),
    // Completion rate (leads that started vs completed)
    Lead.countDocuments({ ...scopeFilter, completedAt: { $exists: true, $ne: null } }),
  ]);

  const clicks: Record<string, number> = {};
  for (const item of clickAgg) {
    clicks[item._id] = item.count;
  }

  // Build leads/day series (fill missing dates with 0)
  const leadsTimeline: { date: string; count: number }[] = [];
  const dayMap = new Map<string, number>();
  for (const item of leadsPerDay) {
    dayMap.set(item._id, item.count);
  }
  for (let d = new Date(thirtyDaysAgo); d <= now; d.setDate(d.getDate() + 1)) {
    const key = d.toISOString().split("T")[0];
    leadsTimeline.push({ date: key, count: dayMap.get(key) || 0 });
  }

  // Build funnel data — ordered steps
  const stepLabels: Record<number, string> = {
    1: "personal",
    2: "socials",
    3: "intent",
    4: "dev_details",
    5: "design_details",
    6: "qualification",
    7: "extended_profile",
    99: "completed",
  };

  // Calculate cumulative funnel: how many leads reached AT LEAST step N
  const stepCounts = new Map<number, number>();
  for (const item of funnelAgg) {
    stepCounts.set(item._id, item.count);
  }

  // Total leads that reached at least each step
  const orderedSteps = [1, 2, 3, 6, 99]; // Common path steps
  const funnel: { step: string; count: number }[] = [];
  let cumulativeFromStep = total;
  for (const stepNum of orderedSteps) {
    // Count leads whose currentStep >= stepNum
    let atLeast = 0;
    for (const [s, c] of stepCounts) {
      if (s >= stepNum) atLeast += c;
    }
    funnel.push({
      step: stepLabels[stepNum] || `step_${stepNum}`,
      count: atLeast,
    });
    cumulativeFromStep = atLeast;
  }

  // Intent & crypto experience as simple maps
  const intentDist: Record<string, number> = {};
  for (const item of intentAgg) {
    intentDist[item._id] = item.count;
  }

  const cryptoExpDist: Record<string, number> = {};
  for (const item of cryptoExpAgg) {
    cryptoExpDist[item._id] = item.count;
  }

  return NextResponse.json({
    total,
    completed,
    today,
    clicks,
    leadsTimeline,
    funnel,
    intentDist,
    cryptoExpDist,
    completionRate: total > 0 ? Math.round((conversionRate / total) * 100) : 0,
  });
}
