import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Lead } from "@/lib/models/Lead";
import { Admin } from "@/lib/models/Admin";
import { publicReadLimiter, getClientIP } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const ip = getClientIP(request);
  if (publicReadLimiter.check(ip)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  await connectDB();

  // Get all guides
  const guides = await Admin.find({ role: "guide" })
    .select("_id displayName refCode")
    .lean();

  if (guides.length === 0) {
    return NextResponse.json({ leaderboard: [] });
  }

  const guideIds = guides.map((g) => g._id);

  // Aggregate lead counts per guide: completed vs incomplete
  const agg = await Lead.aggregate([
    { $match: { referredBy: { $in: guideIds } } },
    {
      $group: {
        _id: "$referredBy",
        completedCount: {
          $sum: {
            $cond: [{ $ifNull: ["$completedAt", false] }, 1, 0],
          },
        },
        incompleteCount: {
          $sum: {
            $cond: [{ $ifNull: ["$completedAt", false] }, 0, 1],
          },
        },
      },
    },
  ]);

  const statsMap = new Map<string, { completed: number; incomplete: number }>();
  for (const item of agg) {
    statsMap.set(item._id.toString(), {
      completed: item.completedCount,
      incomplete: item.incompleteCount,
    });
  }

  const leaderboard = guides
    .map((g) => {
      const stats = statsMap.get(g._id.toString()) || { completed: 0, incomplete: 0 };
      const points = stats.completed * 5 + stats.incomplete * 1;
      return {
        displayName: g.displayName,
        refCode: g.refCode,
        completedLeads: stats.completed,
        incompleteLeads: stats.incomplete,
        totalLeads: stats.completed + stats.incomplete,
        points,
      };
    })
    .sort((a, b) => b.points - a.points);

  return NextResponse.json({ leaderboard });
}
