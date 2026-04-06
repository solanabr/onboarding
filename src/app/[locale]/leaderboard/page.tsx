"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Trophy } from "lucide-react";

interface GuideEntry {
  displayName: string;
  refCode: string;
  completedLeads: number;
  incompleteLeads: number;
  totalLeads: number;
  points: number;
}

export default function LeaderboardPage() {
  const t = useTranslations("leaderboard");
  const [entries, setEntries] = useState<GuideEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/leaderboard")
      .then((res) => res.json())
      .then((data) => setEntries(data.leaderboard || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen px-6 py-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-2">
          <Trophy className="w-7 h-7 text-[#FF9900]" />
          <h1 className="text-3xl font-bold text-white tracking-tight">
            {t("title")}
          </h1>
        </div>
        <p className="text-[#999999] text-lg mb-8">{t("subtitle")}</p>

        <div className="text-xs text-[#666666] mb-4">
          {t("scoring")}
        </div>

        {loading ? (
          <div className="text-center py-20 text-[#999999]">{t("loading")}</div>
        ) : entries.length === 0 ? (
          <div className="text-center py-20 text-[#999999]">{t("noGuides")}</div>
        ) : (
          <div className="space-y-3">
            {entries.map((entry, idx) => (
              <div
                key={entry.refCode}
                className={`flex items-center gap-4 p-4 rounded-xl border ${
                  idx === 0
                    ? "bg-[#171E2B] border-[#FF9900]/30"
                    : idx === 1
                    ? "bg-[#171E2B] border-[#999999]/30"
                    : idx === 2
                    ? "bg-[#171E2B] border-[#C67B30]/30"
                    : "bg-[#171E2B] border-[#2A3344]"
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${
                    idx === 0
                      ? "bg-[#FF9900]/20 text-[#FF9900]"
                      : idx === 1
                      ? "bg-[#999999]/20 text-[#999999]"
                      : idx === 2
                      ? "bg-[#C67B30]/20 text-[#C67B30]"
                      : "bg-[#2A3344] text-[#666666]"
                  }`}
                >
                  {idx + 1}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white truncate">{entry.displayName}</p>
                  <p className="text-xs text-[#666666]">@{entry.refCode}</p>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-xl font-bold text-[#14F195]">{entry.points}</p>
                  <p className="text-xs text-[#999999]">
                    {entry.completedLeads} {t("completed")} / {entry.incompleteLeads} {t("incomplete")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
