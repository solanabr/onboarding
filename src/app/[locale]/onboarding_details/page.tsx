"use client";

import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Link } from "@/i18n/navigation";
import { Search, Download, LogOut, BarChart3, Plus, ChevronDown, ChevronUp, ToggleLeft, ToggleRight } from "lucide-react";

interface LeadData {
  _id: string;
  name: string;
  email: string;
  phone: string;
  intent: string;
  cryptoExperience: string;
  discord?: string;
  twitter?: string;
  telegram?: string;
  instagram?: string;
  howHeard?: string;
  country?: string;
  acceptJobProposals?: boolean;
  refCode?: string;
  completedAt?: string;
  createdAt: string;
}

interface Stats {
  total: number;
  completed: number;
  today: number;
  clicks: Record<string, number>;
}

interface Redemption {
  email: string;
  walletAddress: string;
  claimedAt: string;
}

interface ClaimCodeData {
  code: string;
  event: string;
  amountSOL: number;
  maxUses: number;
  usedCount: number;
  remaining: number;
  active: boolean;
  totalBudgetSOL: number;
  spentSOL: number;
  redemptions: Redemption[];
  createdAt: string;
}

export default function AdminDashboard() {
  const t = useTranslations("admin");
  const router = useRouter();
  const [leads, setLeads] = useState<LeadData[]>([]);
  const [stats, setStats] = useState<Stats>({
    total: 0,
    completed: 0,
    today: 0,
    clicks: {},
  });
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Claim codes state
  const [claimCodes, setClaimCodes] = useState<ClaimCodeData[]>([]);
  const [showCreateCode, setShowCreateCode] = useState(false);
  const [newCode, setNewCode] = useState({ code: "", event: "", amountSOL: "0.05", maxUses: "50" });
  const [codeError, setCodeError] = useState("");
  const [expandedCode, setExpandedCode] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const [leadsRes, statsRes, claimsRes] = await Promise.all([
        fetch(`/api/admin/leads?filter=${filter}&search=${encodeURIComponent(search)}`),
        fetch("/api/admin/stats"),
        fetch("/api/admin/claims"),
      ]);

      if (leadsRes.status === 401 || statsRes.status === 401) {
        router.push("/onboarding_details/login");
        return;
      }

      const leadsData = await leadsRes.json();
      const statsData = await statsRes.json();
      const claimsData = claimsRes.ok ? await claimsRes.json() : { codes: [] };

      setLeads(leadsData.leads || []);
      setStats(statsData);
      setClaimCodes(claimsData.codes || []);
    } catch {
      // handle error silently
    } finally {
      setLoading(false);
    }
  }, [filter, search, router]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/onboarding_details/login");
  }

  function exportCsv() {
    const headers = [
      "Name",
      "Email",
      "Phone",
      "Intent",
      "Crypto Experience",
      "Discord",
      "Twitter",
      "Telegram",
      "Instagram",
      "Country",
      "Accept Jobs",
      "Completed",
      "Referred By",
      "Date",
    ];
    const rows = leads.map((l) => [
      l.name,
      l.email,
      l.phone,
      l.intent || "",
      l.cryptoExperience || "",
      l.discord || "",
      l.twitter || "",
      l.telegram || "",
      l.instagram || "",
      l.country || "",
      l.acceptJobProposals ? "Yes" : "No",
      l.completedAt ? "Yes" : "No",
      l.refCode || "",
      new Date(l.createdAt).toLocaleDateString(),
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `leads-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const filters = [
    { value: "all", label: t("filterAll") },
    { value: "dev", label: t("filterDev") },
    { value: "design", label: t("filterDesign") },
    { value: "use", label: t("filterUse") },
    { value: "other", label: t("filterOther") },
  ];

  return (
    <div className="min-h-screen px-6 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-white">
            {t("dashboardTitle")}
          </h1>
          <div className="flex items-center gap-4">
            <Link
              href="/onboarding_details/analytics"
              className="flex items-center gap-2 px-4 py-2 bg-[#171E2B] text-white rounded-lg text-sm font-medium hover:bg-[#1E2736] transition-colors border border-[#2A3344]"
            >
              <BarChart3 className="w-4 h-4" />
              {t("analyticsLink")}
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-[#999999] hover:text-white transition-colors"
            >
              <LogOut className="w-4 h-4" />
              {t("logout")}
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard label={t("totalLeads")} value={stats.total} />
          <StatCard label={t("completedLeads")} value={stats.completed} />
          <StatCard label={t("todayLeads")} value={stats.today} />
          <StatCard
            label={t("clickEvents")}
            value={Object.values(stats.clicks || {}).reduce((a, b) => a + b, 0)}
          />
        </div>

        {/* Click breakdown */}
        {Object.keys(stats.clicks).length > 0 && (
          <div className="bg-[#171E2B] rounded-2xl p-6 mb-8 border border-[#2A3344]">
            <h3 className="text-lg font-bold text-white mb-4">{t("clickEvents")}</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Object.entries(stats.clicks).map(([key, count]) => (
                <div key={key} className="bg-[#0A101A] rounded-lg p-3 border border-[#2A3344]">
                  <p className="text-sm text-[#999999]">{key}</p>
                  <p className="text-xl font-bold text-white">{count}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Claim Codes Management */}
        <ClaimCodesSection
          t={t}
          claimCodes={claimCodes}
          showCreateCode={showCreateCode}
          setShowCreateCode={setShowCreateCode}
          newCode={newCode}
          setNewCode={setNewCode}
          codeError={codeError}
          expandedCode={expandedCode}
          setExpandedCode={setExpandedCode}
          onCreateCode={async () => {
            setCodeError("");
            const amount = parseFloat(newCode.amountSOL);
            const max = parseInt(newCode.maxUses, 10);
            if (!newCode.code.trim() || !newCode.event.trim() || isNaN(amount) || isNaN(max) || amount <= 0 || max <= 0) {
              setCodeError(t("claimCodeInvalid"));
              return;
            }
            try {
              const res = await fetch("/api/admin/claims", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  code: newCode.code,
                  event: newCode.event,
                  amountSOL: amount,
                  maxUses: max,
                }),
              });
              if (!res.ok) {
                const data = await res.json();
                setCodeError(data.error === "code_exists" ? t("claimCodeExists") : t("claimCodeError"));
                return;
              }
              setNewCode({ code: "", event: "", amountSOL: "0.05", maxUses: "50" });
              setShowCreateCode(false);
              fetchData();
            } catch {
              setCodeError(t("claimCodeError"));
            }
          }}
          onToggleCode={async (code: string, active: boolean) => {
            try {
              await fetch("/api/admin/claims", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code, active }),
              });
              fetchData();
            } catch {
              // ignore
            }
          }}
        />

        {/* Filters & Search */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex gap-2 flex-wrap">
            {filters.map((f) => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                  filter === f.value
                    ? "bg-[#14F195] text-[#0A101A] border-[#14F195]"
                    : "bg-[#171E2B] text-white border-[#2A3344] hover:border-[#999999]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#666666]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("searchPlaceholder")}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#2A3344] bg-[#171E2B] text-white text-sm focus:outline-none focus:border-[#14F195]"
                aria-label={t("searchPlaceholder")}
              />
            </div>
            <button
              onClick={exportCsv}
              className="flex items-center gap-2 px-4 py-2.5 bg-[#14F195] text-[#0A101A] rounded-lg text-sm font-medium hover:bg-[#0FD882] transition-colors"
            >
              <Download className="w-4 h-4" />
              {t("exportCsv")}
            </button>
          </div>
        </div>

        {/* Leads Table */}
        {loading ? (
          <div className="text-center py-20 text-[#999999]">Loading...</div>
        ) : leads.length === 0 ? (
          <div className="text-center py-20 text-[#999999]">
            {t("noLeads")}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#2A3344]">
                  <th className="py-3 pr-4 font-semibold text-[#999999]">{t("headerName")}</th>
                  <th className="py-3 pr-4 font-semibold text-[#999999]">{t("headerEmail")}</th>
                  <th className="py-3 pr-4 font-semibold text-[#999999]">{t("headerPhone")}</th>
                  <th className="py-3 pr-4 font-semibold text-[#999999]">{t("headerIntent")}</th>
                  <th className="py-3 pr-4 font-semibold text-[#999999]">{t("headerCrypto")}</th>
                  <th className="py-3 pr-4 font-semibold text-[#999999]">{t("headerStatus")}</th>
                  <th className="py-3 pr-4 font-semibold text-[#999999]">{t("headerRef")}</th>
                  <th className="py-3 font-semibold text-[#999999]">{t("headerDate")}</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr
                    key={lead._id}
                    className="border-b border-[#2A3344] hover:bg-[#171E2B] transition-colors"
                  >
                    <td className="py-3 pr-4 font-medium text-white">{lead.name}</td>
                    <td className="py-3 pr-4 text-[#CCCCCC]">{lead.email}</td>
                    <td className="py-3 pr-4 text-[#CCCCCC]">{lead.phone}</td>
                    <td className="py-3 pr-4">
                      <span className="px-2 py-1 bg-[#171E2B] rounded text-xs font-medium text-white">
                        {lead.intent || "—"}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-[#999999]">
                      {lead.cryptoExperience || "—"}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`w-2 h-2 rounded-full inline-block mr-2 ${
                          lead.completedAt ? "bg-[#06C167]" : "bg-[#B3B3B3]"
                        }`}
                      />
                      {lead.completedAt ? t("statusComplete") : t("statusPartial")}
                    </td>
                    <td className="py-3 pr-4 text-[#999999]">
                      {lead.refCode || "—"}
                    </td>
                    <td className="py-3 text-[#999999]">
                      {new Date(lead.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-[#171E2B] rounded-2xl p-6 border border-[#2A3344]">
      <p className="text-sm text-[#999999]">{label}</p>
      <p className="text-3xl font-bold text-white mt-1">{value}</p>
    </div>
  );
}

interface ClaimCodesSectionProps {
  t: ReturnType<typeof useTranslations<"admin">>;
  claimCodes: ClaimCodeData[];
  showCreateCode: boolean;
  setShowCreateCode: (v: boolean) => void;
  newCode: { code: string; event: string; amountSOL: string; maxUses: string };
  setNewCode: (v: { code: string; event: string; amountSOL: string; maxUses: string }) => void;
  codeError: string;
  expandedCode: string | null;
  setExpandedCode: (v: string | null) => void;
  onCreateCode: () => void;
  onToggleCode: (code: string, active: boolean) => void;
}

function ClaimCodesSection({
  t,
  claimCodes,
  showCreateCode,
  setShowCreateCode,
  newCode,
  setNewCode,
  codeError,
  expandedCode,
  setExpandedCode,
  onCreateCode,
  onToggleCode,
}: ClaimCodesSectionProps) {
  return (
    <div className="bg-[#171E2B] rounded-2xl p-6 mb-8 border border-[#2A3344]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white">{t("claimCodesTitle")}</h3>
        <button
          onClick={() => setShowCreateCode(!showCreateCode)}
          className="flex items-center gap-2 px-4 py-2 bg-[#14F195] text-[#0A101A] rounded-lg text-sm font-medium hover:bg-[#0FD882] transition-colors"
        >
          <Plus className="w-4 h-4" />
          {t("createCode")}
        </button>
      </div>

      {/* Create form */}
      {showCreateCode && (
        <div className="bg-[#0A101A] rounded-lg border border-[#2A3344] p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            <div>
              <label className="block text-xs font-medium text-[#999999] mb-1">{t("claimCodeLabel")}</label>
              <input
                type="text"
                value={newCode.code}
                onChange={(e) => setNewCode({ ...newCode, code: e.target.value.toUpperCase() })}
                placeholder="MEETUPSP2026"
                className="w-full px-3 py-2 rounded-lg border border-[#2A3344] bg-[#171E2B] text-white text-sm focus:outline-none focus:border-[#14F195]"
                aria-label={t("claimCodeLabel")}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#999999] mb-1">{t("claimEventLabel")}</label>
              <input
                type="text"
                value={newCode.event}
                onChange={(e) => setNewCode({ ...newCode, event: e.target.value })}
                placeholder="Solana Meetup SP"
                className="w-full px-3 py-2 rounded-lg border border-[#2A3344] bg-[#171E2B] text-white text-sm focus:outline-none focus:border-[#14F195]"
                aria-label={t("claimEventLabel")}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#999999] mb-1">{t("claimAmountLabel")}</label>
              <input
                type="number"
                step="0.001"
                min="0.001"
                value={newCode.amountSOL}
                onChange={(e) => setNewCode({ ...newCode, amountSOL: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#2A3344] bg-[#171E2B] text-white text-sm focus:outline-none focus:border-[#14F195]"
                aria-label={t("claimAmountLabel")}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#999999] mb-1">{t("claimMaxUsesLabel")}</label>
              <input
                type="number"
                min="1"
                value={newCode.maxUses}
                onChange={(e) => setNewCode({ ...newCode, maxUses: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#2A3344] bg-[#171E2B] text-white text-sm focus:outline-none focus:border-[#14F195]"
                aria-label={t("claimMaxUsesLabel")}
              />
            </div>
          </div>
          {newCode.amountSOL && newCode.maxUses && (
            <p className="text-xs text-[#999999] mb-3">
              {t("claimBudgetInfo", {
                total: (parseFloat(newCode.amountSOL) * parseInt(newCode.maxUses, 10) || 0).toFixed(3),
              })}
            </p>
          )}
          {codeError && <p className="text-sm text-[#E54B4B] mb-3">{codeError}</p>}
          <button
            onClick={onCreateCode}
            className="px-6 py-2 bg-[#14F195] text-[#0A101A] rounded-lg text-sm font-medium hover:bg-[#0FD882] transition-colors"
          >
            {t("createCodeButton")}
          </button>
        </div>
      )}

      {/* Codes list */}
      {claimCodes.length === 0 ? (
        <p className="text-sm text-[#999999]">{t("noClaimCodes")}</p>
      ) : (
        <div className="space-y-2">
          {claimCodes.map((c) => (
            <div key={c.code} className="bg-[#0A101A] rounded-lg border border-[#2A3344]">
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <span className="font-mono font-bold text-white text-sm">{c.code}</span>
                  <span className="text-sm text-[#999999] truncate">{c.event}</span>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="text-sm text-[#CCCCCC]">
                    {c.amountSOL} SOL
                  </span>
                  <span className="text-sm font-medium">
                    <span className={c.remaining > 0 ? "text-[#14F195]" : "text-[#E54B4B]"}>
                      {c.usedCount}/{c.maxUses}
                    </span>
                  </span>
                  <button
                    onClick={() => onToggleCode(c.code, !c.active)}
                    className="flex items-center"
                    title={c.active ? t("deactivate") : t("activate")}
                    aria-label={c.active ? t("deactivate") : t("activate")}
                  >
                    {c.active ? (
                      <ToggleRight className="w-6 h-6 text-[#14F195]" />
                    ) : (
                      <ToggleLeft className="w-6 h-6 text-[#666666]" />
                    )}
                  </button>
                  {c.redemptions.length > 0 && (
                    <button
                      onClick={() => setExpandedCode(expandedCode === c.code ? null : c.code)}
                      className="text-[#999999] hover:text-white"
                      aria-label="Toggle details"
                    >
                      {expandedCode === c.code ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  )}
                </div>
              </div>
              {expandedCode === c.code && c.redemptions.length > 0 && (
                <div className="border-t border-[#2A3344] px-4 py-3">
                  <p className="text-xs font-medium text-[#999999] mb-2">
                    {t("claimSpent", { spent: c.spentSOL.toFixed(3), total: c.totalBudgetSOL.toFixed(3) })}
                  </p>
                  <div className="space-y-1">
                    {c.redemptions.map((r, i) => (
                      <div key={i} className="flex items-center justify-between text-xs">
                        <span className="text-[#CCCCCC]">{r.email}</span>
                        <span className="text-[#999999] font-mono truncate ml-2 max-w-[200px]">{r.walletAddress}</span>
                        <span className="text-[#666666] ml-2">{new Date(r.claimedAt).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
