"use client";

import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Link } from "@/i18n/navigation";
import { LogOut, ArrowLeft, TrendingUp, Users, BarChart3 } from "lucide-react";

interface TimelinePoint {
  date: string;
  count: number;
}

interface FunnelStep {
  step: string;
  count: number;
}

interface AnalyticsData {
  total: number;
  completed: number;
  today: number;
  clicks: Record<string, number>;
  leadsTimeline: TimelinePoint[];
  funnel: FunnelStep[];
  intentDist: Record<string, number>;
  cryptoExpDist: Record<string, number>;
  completionRate: number;
}

export default function AnalyticsPage() {
  const t = useTranslations("admin");
  const router = useRouter();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/stats");
      if (res.status === 401) {
        router.push("/onboarding_details/login");
        return;
      }
      const json = await res.json();
      setData(json);
    } catch {
      // handle silently
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/onboarding_details/login");
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-[#999999]">
        {t("loading")}
      </div>
    );
  }

  if (!data) return null;

  const maxTimeline = Math.max(...data.leadsTimeline.map((p) => p.count), 1);
  const maxFunnel = Math.max(...data.funnel.map((s) => s.count), 1);

  return (
    <div className="min-h-screen px-6 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link
              href="/onboarding_details"
              className="text-[#999999] hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-2xl font-bold text-white">
              {t("analyticsTitle")}
            </h1>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-[#999999] hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            {t("logout")}
          </button>
        </div>

        {/* Top Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-10">
          <StatCard label={t("totalLeads")} value={data.total} />
          <StatCard label={t("completedLeads")} value={data.completed} />
          <StatCard label={t("todayLeads")} value={data.today} />
          <StatCard
            label={t("completionRate")}
            value={`${data.completionRate}%`}
          />
          <StatCard
            label={t("clickEvents")}
            value={Object.values(data.clicks || {}).reduce((a, b) => a + b, 0)}
          />
        </div>

        {/* Leads Timeline (last 30 days) */}
        <section className="bg-[#171E2B] rounded-2xl p-6 mb-8 border border-[#2A3344]">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="w-5 h-5 text-[#14F195]" />
            <h2 className="text-lg font-bold text-white">{t("leadsOverTime")}</h2>
          </div>
          <div className="flex items-end gap-[2px] h-40">
            {data.leadsTimeline.map((point) => {
              const height = maxTimeline > 0 ? (point.count / maxTimeline) * 100 : 0;
              return (
                <div
                  key={point.date}
                  className="flex-1 group relative"
                >
                  <div
                    className="bg-[#14F195] rounded-t-sm w-full transition-all hover:bg-[#0FD882] min-h-[2px]"
                    style={{ height: `${Math.max(height, 1.5)}%` }}
                  />
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-[#0A101A] text-white text-xs px-2 py-1 rounded whitespace-nowrap z-10 border border-[#2A3344]">
                    {point.date}: {point.count}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-between mt-2 text-xs text-[#999999]">
            <span>{data.leadsTimeline[0]?.date}</span>
            <span>{data.leadsTimeline[data.leadsTimeline.length - 1]?.date}</span>
          </div>
        </section>

        {/* Conversion Funnel */}
        <section className="bg-[#171E2B] rounded-2xl p-6 mb-8 border border-[#2A3344]">
          <div className="flex items-center gap-2 mb-6">
            <Users className="w-5 h-5 text-[#9945FF]" />
            <h2 className="text-lg font-bold text-white">{t("conversionFunnel")}</h2>
          </div>
          <div className="space-y-3">
            {data.funnel.map((step, i) => {
              const pct = maxFunnel > 0 ? (step.count / maxFunnel) * 100 : 0;
              const dropOff =
                i > 0
                  ? data.funnel[i - 1].count - step.count
                  : 0;
              const dropPct =
                i > 0 && data.funnel[i - 1].count > 0
                  ? Math.round(
                      (dropOff / data.funnel[i - 1].count) * 100
                    )
                  : 0;

              return (
                <div key={step.step}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-white">
                      {t(`funnel_${step.step}`)}
                    </span>
                    <div className="flex items-center gap-3">
                      {i > 0 && dropOff > 0 && (
                        <span className="text-xs text-[#E54B4B]">
                          −{dropOff} ({dropPct}%)
                        </span>
                      )}
                      <span className="text-sm font-bold text-white">
                        {step.count}
                      </span>
                    </div>
                  </div>
                  <div className="h-3 bg-[#2A3344] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#9945FF] rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Distribution Charts Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Intent Distribution */}
          <section className="bg-[#171E2B] rounded-2xl p-6 border border-[#2A3344]">
            <div className="flex items-center gap-2 mb-6">
              <BarChart3 className="w-5 h-5 text-[#6BAFFC]" />
              <h2 className="text-lg font-bold text-white">{t("intentDistribution")}</h2>
            </div>
            <DistributionBars
              data={data.intentDist}
              labels={{
                use: t("filterUse"),
                dev: t("filterDev"),
                design: t("filterDesign"),
                other: t("filterOther"),
              }}
            />
          </section>

          {/* Crypto Experience Distribution */}
          <section className="bg-[#171E2B] rounded-2xl p-6 border border-[#2A3344]">
            <div className="flex items-center gap-2 mb-6">
              <BarChart3 className="w-5 h-5 text-[#C6FF7C]" />
              <h2 className="text-lg font-bold text-white">{t("cryptoDistribution")}</h2>
            </div>
            <DistributionBars
              data={data.cryptoExpDist}
              labels={{
                never: t("cryptoNever"),
                bought: t("cryptoBought"),
                defi: t("cryptoDefi"),
                professional: t("cryptoPro"),
              }}
            />
          </section>
        </div>

        {/* Click Breakdown */}
        {Object.keys(data.clicks || {}).length > 0 && (
          <section className="bg-[#171E2B] rounded-2xl p-6 mb-8 border border-[#2A3344]">
            <h2 className="text-lg font-bold text-white mb-4">{t("clickBreakdown")}</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Object.entries(data.clicks)
                .sort(([, a], [, b]) => b - a)
                .map(([key, count]) => (
                  <div
                    key={key}
                    className="bg-[#0A101A] rounded-lg p-4 border border-[#2A3344]"
                  >
                    <p className="text-sm text-[#999999] truncate">{key}</p>
                    <p className="text-2xl font-bold text-white mt-1">{count}</p>
                  </div>
                ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

/* ─── Shared Components ─── */

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="bg-[#171E2B] rounded-2xl p-6 border border-[#2A3344]">
      <p className="text-sm text-[#999999]">{label}</p>
      <p className="text-3xl font-bold text-white mt-1">{value}</p>
    </div>
  );
}

function DistributionBars({
  data,
  labels,
}: {
  data: Record<string, number>;
  labels: Record<string, string>;
}) {
  const entries = Object.entries(data).sort(([, a], [, b]) => b - a);
  const max = Math.max(...entries.map(([, v]) => v), 1);
  const total = entries.reduce((sum, [, v]) => sum + v, 0);

  if (entries.length === 0) {
    return <p className="text-sm text-[#999999]">—</p>;
  }

  return (
    <div className="space-y-3">
      {entries.map(([key, count]) => {
        const pct = total > 0 ? Math.round((count / total) * 100) : 0;
        const barWidth = max > 0 ? (count / max) * 100 : 0;
        return (
          <div key={key}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium text-white">
                {labels[key] || key}
              </span>
              <span className="text-sm text-[#999999]">
                {count} ({pct}%)
              </span>
            </div>
            <div className="h-2.5 bg-[#2A3344] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#14F195] rounded-full transition-all"
                style={{ width: `${barWidth}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
