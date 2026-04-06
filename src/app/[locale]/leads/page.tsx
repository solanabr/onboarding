"use client";

import { useState, useEffect, useCallback, Fragment } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Link } from "@/i18n/navigation";
import { Search, Download, LogOut, BarChart3, Plus, ChevronDown, ChevronUp, ToggleLeft, ToggleRight, Copy, Check, Send, Hash, ExternalLink, Loader2 } from "lucide-react";
import { Connection, PublicKey, SystemProgram, Transaction, LAMPORTS_PER_SOL } from "@solana/web3.js";

const SOLANA_RPC = process.env.NEXT_PUBLIC_SOLANA_RPC_URL || "https://solana-rpc.publicnode.com";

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
  event?: string;
  onboardedByMember?: string;
  country?: string;
  devLanguages?: string[];
  devEvmExperience?: string;
  github?: string;
  designCompanyType?: string;
  isStudent?: boolean;
  university?: string;
  course?: string;
  profession?: string;
  company?: string;
  jobTitle?: string;
  acceptJobProposals?: boolean;
  linkedin?: string;
  portfolio?: string;
  salaryExpectation?: string;
  workLanguage?: string;
  availability?: string;
  yearsExperience?: string;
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
  txHash?: string;
  paidAt?: string;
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

interface AdminProfile {
  username: string;
  role: "superadmin" | "guide";
  displayName: string;
  refCode: string;
}

export default function AdminDashboard() {
  const t = useTranslations("admin");
  const locale = useLocale();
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
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [copied, setCopied] = useState(false);

  // Claim codes state
  const [claimCodes, setClaimCodes] = useState<ClaimCodeData[]>([]);
  const [showCreateCode, setShowCreateCode] = useState(false);
  const [newCode, setNewCode] = useState({ code: "", event: "", amountSOL: "0.05", maxUses: "50" });
  const [codeError, setCodeError] = useState("");
  const [expandedCode, setExpandedCode] = useState<string | null>(null);
  const [expandedLead, setExpandedLead] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const [leadsRes, statsRes, claimsRes, meRes] = await Promise.all([
        fetch(`/api/admin/leads?filter=${filter}&search=${encodeURIComponent(search)}`),
        fetch("/api/admin/stats"),
        fetch("/api/admin/claims"),
        fetch("/api/admin/me"),
      ]);

      if (leadsRes.status === 401 || statsRes.status === 401) {
        router.push("/leads/login");
        return;
      }

      const leadsData = await leadsRes.json();
      const statsData = await statsRes.json();
      const claimsData = claimsRes.ok ? await claimsRes.json() : { codes: [] };
      const meData = meRes.ok ? await meRes.json() : null;

      setLeads(leadsData.leads || []);
      setStats(statsData);
      setClaimCodes(claimsData.codes || []);
      if (meData) setProfile(meData);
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
    router.push("/leads/login");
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
      "How Heard",
      "Event",
      "Onboarded By",
      "Student",
      "University",
      "Course",
      "Profession",
      "Company",
      "Job Title",
      "Dev Languages",
      "EVM Experience",
      "GitHub",
      "Design Company Type",
      "Accept Jobs",
      "LinkedIn",
      "Portfolio",
      "Salary Expectation",
      "Work Language",
      "Availability",
      "Years Experience",
      "Completed",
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
      l.howHeard || "",
      l.event || "",
      l.onboardedByMember || "",
      l.isStudent === true ? "Yes" : l.isStudent === false ? "No" : "",
      l.university || "",
      l.course || "",
      l.profession || "",
      l.company || "",
      l.jobTitle || "",
      l.devLanguages?.join(", ") || "",
      l.devEvmExperience || "",
      l.github || "",
      l.designCompanyType || "",
      l.acceptJobProposals ? "Yes" : "No",
      l.linkedin || "",
      l.portfolio || "",
      l.salaryExpectation || "",
      l.workLanguage || "",
      l.availability || "",
      l.yearsExperience || "",
      l.completedAt ? "Yes" : "No",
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
          <div>
            <h1 className="text-2xl font-bold text-white">
              {profile?.role === "guide" ? t("guideDashboardTitle") : t("dashboardTitle")}
            </h1>
            {profile && (
              <p className="text-sm text-[#999999] mt-1">
                {t("welcomeBack", { name: profile.displayName })}
              </p>
            )}
          </div>
          <div className="flex items-center gap-4">
            {profile?.role === "superadmin" && (
              <Link
                href="/leads/analytics"
                className="flex items-center gap-2 px-4 py-2 bg-[#171E2B] text-white rounded-lg text-sm font-medium hover:bg-[#1E2736] transition-colors border border-[#2A3344]"
              >
                <BarChart3 className="w-4 h-4" />
                {t("analyticsLink")}
              </Link>
            )}
            <Link
              href="/leaderboard"
              className="flex items-center gap-2 px-4 py-2 bg-[#171E2B] text-white rounded-lg text-sm font-medium hover:bg-[#1E2736] transition-colors border border-[#2A3344]"
            >
              {t("leaderboardLink")}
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

        {/* Guide referral link */}
        {profile?.role === "guide" && profile.refCode && (
          <div className="bg-[#171E2B] rounded-2xl p-6 mb-8 border border-[#2A3344]">
            <h3 className="text-lg font-bold text-white mb-2">{t("yourRefLink")}</h3>
            <p className="text-sm text-[#999999] mb-3">{t("refLinkDescription")}</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 px-4 py-2.5 bg-[#0A101A] border border-[#2A3344] rounded-lg text-sm text-[#14F195] font-mono truncate">
                {typeof window !== "undefined"
                  ? `${window.location.origin}/${locale}/onboarding?ref=${profile.refCode}`
                  : `/${locale}/onboarding?ref=${profile.refCode}`}
              </code>
              <button
                onClick={() => {
                  const link = `${window.location.origin}/${locale}/onboarding?ref=${profile.refCode}`;
                  navigator.clipboard.writeText(link);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="px-4 py-2.5 bg-[#14F195] text-[#0A101A] rounded-lg text-sm font-medium hover:bg-[#2EF098] transition-colors flex items-center gap-1.5"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? t("copied") : t("copy")}
              </button>
            </div>
          </div>
        )}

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

        {/* Click breakdown — superadmin only */}
        {profile?.role === "superadmin" && Object.keys(stats.clicks).length > 0 && (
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
          fetchData={fetchData}
          profile={profile}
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
                if (data.error === "code_exists") {
                  setCodeError(t("claimCodeExists"));
                } else if (data.error === "event_exists") {
                  setCodeError(t("claimEventExists"));
                } else {
                  setCodeError(t("claimCodeError"));
                }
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
              className={`flex items-center gap-2 px-4 py-2.5 bg-[#14F195] text-[#0A101A] rounded-lg text-sm font-medium hover:bg-[#0FD882] transition-colors ${profile?.role !== "superadmin" ? "hidden" : ""}`}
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
                  {profile?.role === "superadmin" && <th className="py-3 pr-2 font-semibold text-[#999999] w-8"></th>}
                  <th className="py-3 pr-4 font-semibold text-[#999999]">{t("headerName")}</th>
                  {profile?.role === "superadmin" ? (
                    <>
                      <th className="py-3 pr-4 font-semibold text-[#999999]">{t("headerEmail")}</th>
                      <th className="py-3 pr-4 font-semibold text-[#999999]">{t("headerPhone")}</th>
                    </>
                  ) : (
                    <>
                      <th className="py-3 pr-4 font-semibold text-[#999999]">{t("detailDiscord")}</th>
                      <th className="py-3 pr-4 font-semibold text-[#999999]">{t("detailTwitter")}</th>
                      <th className="py-3 pr-4 font-semibold text-[#999999]">{t("detailTelegram")}</th>
                    </>
                  )}
                  <th className="py-3 pr-4 font-semibold text-[#999999]">{t("headerIntent")}</th>
                  {profile?.role === "superadmin" && <th className="py-3 pr-4 font-semibold text-[#999999]">{t("headerCrypto")}</th>}
                  <th className="py-3 pr-4 font-semibold text-[#999999]">{t("headerStatus")}</th>
                  <th className="py-3 font-semibold text-[#999999]">{t("headerDate")}</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <Fragment key={lead._id}>
                    <tr
                      className="border-b border-[#2A3344] hover:bg-[#171E2B] transition-colors cursor-pointer"
                      onClick={() => profile?.role === "superadmin" ? setExpandedLead(expandedLead === lead._id ? null : lead._id) : undefined}
                    >
                      {profile?.role === "superadmin" && (
                        <td className="py-3 pr-2">
                          {expandedLead === lead._id ? (
                            <ChevronUp className="w-4 h-4 text-[#999999]" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-[#999999]" />
                          )}
                        </td>
                      )}
                      <td className="py-3 pr-4 font-medium text-white">{lead.name}</td>
                      {profile?.role === "superadmin" ? (
                        <>
                          <td className="py-3 pr-4 text-[#CCCCCC]">{lead.email}</td>
                          <td className="py-3 pr-4 text-[#CCCCCC]">{lead.phone}</td>
                        </>
                      ) : (
                        <>
                          <td className="py-3 pr-4 text-[#CCCCCC]">{lead.discord || "—"}</td>
                          <td className="py-3 pr-4 text-[#CCCCCC]">{lead.twitter || "—"}</td>
                          <td className="py-3 pr-4 text-[#CCCCCC]">{lead.telegram || "—"}</td>
                        </>
                      )}
                      <td className="py-3 pr-4">
                        <span className="px-2 py-1 bg-[#171E2B] rounded text-xs font-medium text-white">
                          {lead.intent || "—"}
                        </span>
                    </td>
                    {profile?.role === "superadmin" && (
                      <td className="py-3 pr-4 text-[#999999]">
                        {lead.cryptoExperience || "—"}
                      </td>
                    )}
                    <td className="py-3 pr-4">
                      <span
                        className={`w-2 h-2 rounded-full inline-block mr-2 ${
                          lead.completedAt ? "bg-[#06C167]" : "bg-[#B3B3B3]"
                        }`}
                      />
                      {lead.completedAt ? t("statusComplete") : t("statusPartial")}
                    </td>
                    <td className="py-3 text-[#999999]">
                      {new Date(lead.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                  {expandedLead === lead._id && profile?.role === "superadmin" && (
                    <tr className="bg-[#0D1420]">
                      <td colSpan={9} className="px-4 py-4">
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-6 gap-y-3 text-sm">
                          <DetailField label={t("detailDiscord")} value={lead.discord} />
                          <DetailField label={t("detailTwitter")} value={lead.twitter} />
                          <DetailField label={t("detailTelegram")} value={lead.telegram} />
                          <DetailField label={t("detailInstagram")} value={lead.instagram} />
                          <DetailField label={t("detailCountry")} value={lead.country} />
                          <DetailField label={t("detailHowHeard")} value={lead.howHeard} />
                          <DetailField label={t("detailEvent")} value={lead.event} />
                          <DetailField label={t("detailOnboardedBy")} value={lead.onboardedByMember} />
                          <DetailField label={t("detailStudent")} value={lead.isStudent === true ? t("detailYes") : lead.isStudent === false ? t("detailNo") : undefined} />
                          <DetailField label={t("detailUniversity")} value={lead.university} />
                          <DetailField label={t("detailCourse")} value={lead.course} />
                          <DetailField label={t("detailProfession")} value={lead.profession} />
                          <DetailField label={t("detailCompany")} value={lead.company} />
                          <DetailField label={t("detailJobTitle")} value={lead.jobTitle} />
                          <DetailField label={t("detailDevLanguages")} value={lead.devLanguages?.join(", ")} />
                          <DetailField label={t("detailEvmExperience")} value={lead.devEvmExperience} />
                          <DetailField label={t("detailGithub")} value={lead.github} />
                          <DetailField label={t("detailDesignCompany")} value={lead.designCompanyType} />
                          <DetailField label={t("detailAcceptJobs")} value={lead.acceptJobProposals === true ? t("detailYes") : lead.acceptJobProposals === false ? t("detailNo") : undefined} />
                          <DetailField label={t("detailLinkedin")} value={lead.linkedin} />
                          <DetailField label={t("detailPortfolio")} value={lead.portfolio} />
                          <DetailField label={t("detailSalary")} value={lead.salaryExpectation} />
                          <DetailField label={t("detailWorkLanguage")} value={lead.workLanguage} />
                          <DetailField label={t("detailAvailability")} value={lead.availability} />
                          <DetailField label={t("detailExperience")} value={lead.yearsExperience} />
                        </div>
                      </td>
                    </tr>
                  )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function DetailField({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div>
      <span className="text-[#999999]">{label}:</span>{" "}
      <span className="text-white">{value}</span>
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

interface RedemptionRowProps {
  redemption: Redemption;
  code: string;
  amountSOL: number;
  t: ReturnType<typeof useTranslations<"admin">>;
  onPaymentRecorded: () => void;
  role: "superadmin" | "guide";
}

function RedemptionRow({ redemption, code, amountSOL, t, onPaymentRecorded, role }: RedemptionRowProps) {
  const [mode, setMode] = useState<null | "manual">(null);
  const [manualTxHash, setManualTxHash] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const recordPayment = async (txHash: string) => {
    const res = await fetch("/api/admin/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, walletAddress: redemption.walletAddress, txHash }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({ error: "unknown" }));
      const errorKey = data.error as string;
      const knownErrors: Record<string, string> = {
        tx_not_found: "txNotFound",
        tx_failed: "txFailedOnChain",
        tx_no_matching_transfer: "txNoMatchingTransfer",
        tx_verification_failed: "txVerificationFailed",
      };
      const messageKey = knownErrors[errorKey] || "txError";
      throw new Error(t(messageKey));
    }
    onPaymentRecorded();
  };

  const payWithWallet = async () => {
    setSending(true);
    setError("");
    try {
      /* eslint-disable @typescript-eslint/no-explicit-any */
      const provider = (window as any).phantom?.solana ?? (window as any).solana;
      if (!provider) {
        setError(t("connectWalletError"));
        setSending(false);
        return;
      }
      await provider.connect();
      const fromPubkey = provider.publicKey;

      const connection = new Connection(SOLANA_RPC);
      const { blockhash } = await connection.getLatestBlockhash();

      const transaction = new Transaction({
        recentBlockhash: blockhash,
        feePayer: fromPubkey,
      }).add(
        SystemProgram.transfer({
          fromPubkey,
          toPubkey: new PublicKey(redemption.walletAddress),
          lamports: Math.round(amountSOL * LAMPORTS_PER_SOL),
        })
      );

      const { signature } = await provider.signAndSendTransaction(transaction);

      const confirmation = await connection.confirmTransaction(signature, "confirmed");
      if (confirmation.value.err) {
        setError(t("txFailedOnChain"));
        setSending(false);
        return;
      }

      await recordPayment(signature);
      /* eslint-enable @typescript-eslint/no-explicit-any */
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t("txError");
      setError(msg);
    } finally {
      setSending(false);
    }
  };

  const submitManualHash = async () => {
    if (!manualTxHash.trim()) return;
    setSending(true);
    setError("");
    try {
      await recordPayment(manualTxHash.trim());
      setMode(null);
    } catch {
      setError(t("txError"));
    } finally {
      setSending(false);
    }
  };

  // Already paid
  if (redemption.txHash) {
    return (
      <div className="flex items-center justify-between text-sm bg-[#171E2B] rounded-lg px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[#CCCCCC] truncate">{redemption.email}</span>
          <span className="text-[#999999] font-mono text-xs truncate">
            {redemption.walletAddress.slice(0, 4)}...{redemption.walletAddress.slice(-4)}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[#14F195] text-xs font-medium">{t("paymentPaid")}</span>
          <a
            href={`https://solscan.io/tx/${redemption.txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#999999] hover:text-white"
            title={redemption.txHash}
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    );
  }

  // Not paid — superadmin sees read-only
  if (role === "superadmin") {
    return (
      <div className="flex items-center justify-between text-sm bg-[#171E2B] rounded-lg px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[#CCCCCC] truncate">{redemption.email}</span>
          <span className="text-[#999999] font-mono text-xs truncate">
            {redemption.walletAddress.slice(0, 4)}...{redemption.walletAddress.slice(-4)}
          </span>
        </div>
        <span className="text-[#E5A542] text-xs font-medium shrink-0">{t("paymentPending")}</span>
      </div>
    );
  }

  // Not paid — guide sees pay actions
  return (
    <div className="bg-[#171E2B] rounded-lg px-3 py-2">
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[#CCCCCC] truncate">{redemption.email}</span>
          <span className="text-[#999999] font-mono text-xs truncate">
            {redemption.walletAddress.slice(0, 4)}...{redemption.walletAddress.slice(-4)}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={payWithWallet}
            disabled={sending}
            className="flex items-center gap-1 px-2.5 py-1 bg-[#14F195] text-[#0A101A] rounded text-xs font-medium hover:bg-[#0FD882] transition-colors disabled:opacity-50"
            title={t("payWithWallet")}
          >
            {sending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
            {t("payWithWallet")}
          </button>
          <button
            onClick={() => setMode(mode === "manual" ? null : "manual")}
            disabled={sending}
            className="flex items-center gap-1 px-2.5 py-1 bg-[#2A3344] text-[#CCCCCC] rounded text-xs font-medium hover:bg-[#3A4354] transition-colors disabled:opacity-50"
            title={t("addManualTxHash")}
          >
            <Hash className="w-3 h-3" />
            {t("addManualTxHash")}
          </button>
        </div>
      </div>
      {error && <p className="text-[#E54B4B] text-xs mt-1">{error}</p>}
      {mode === "manual" && (
        <div className="flex items-center gap-2 mt-2">
          <input
            type="text"
            value={manualTxHash}
            onChange={(e) => setManualTxHash(e.target.value)}
            placeholder={t("txHashPlaceholder")}
            className="flex-1 px-3 py-1.5 rounded border border-[#2A3344] bg-[#0A101A] text-white text-xs font-mono focus:outline-none focus:border-[#14F195]"
            aria-label={t("txHashPlaceholder")}
          />
          <button
            onClick={submitManualHash}
            disabled={sending || !manualTxHash.trim()}
            className="px-3 py-1.5 bg-[#14F195] text-[#0A101A] rounded text-xs font-medium hover:bg-[#0FD882] transition-colors disabled:opacity-50"
          >
            {sending ? <Loader2 className="w-3 h-3 animate-spin" /> : t("submitTxHash")}
          </button>
        </div>
      )}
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
  fetchData: () => void;
  profile: AdminProfile | null;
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
  fetchData,
  profile,
}: ClaimCodesSectionProps) {
  const BATCH_SIZE = 18;
  const [payingAllCode, setPayingAllCode] = useState<string | null>(null);
  const [batchProgress, setBatchProgress] = useState("");
  const [batchError, setBatchError] = useState("");

  const payAllUnpaid = async (c: ClaimCodeData) => {
    const unpaid = c.redemptions.filter((r) => !r.txHash);
    if (unpaid.length === 0) return;

    setPayingAllCode(c.code);
    setBatchError("");

    try {
      /* eslint-disable @typescript-eslint/no-explicit-any */
      const provider = (window as any).phantom?.solana ?? (window as any).solana;
      if (!provider) {
        setBatchError(t("connectWalletError"));
        setPayingAllCode(null);
        return;
      }
      await provider.connect();
      const fromPubkey = provider.publicKey;

      const connection = new Connection(SOLANA_RPC);
      const batches: Redemption[][] = [];
      for (let i = 0; i < unpaid.length; i += BATCH_SIZE) {
        batches.push(unpaid.slice(i, i + BATCH_SIZE));
      }

      for (let bIdx = 0; bIdx < batches.length; bIdx++) {
        const batch = batches[bIdx];
        setBatchProgress(
          t("batchProgress", {
            current: bIdx + 1,
            total: batches.length,
            count: batch.length,
          })
        );

        const { blockhash } = await connection.getLatestBlockhash();
        const transaction = new Transaction({
          recentBlockhash: blockhash,
          feePayer: fromPubkey,
        });

        for (const r of batch) {
          transaction.add(
            SystemProgram.transfer({
              fromPubkey,
              toPubkey: new PublicKey(r.walletAddress),
              lamports: Math.round(c.amountSOL * LAMPORTS_PER_SOL),
            })
          );
        }

        const { signature } = await provider.signAndSendTransaction(transaction);

        const confirmation = await connection.confirmTransaction(signature, "confirmed");
        if (confirmation.value.err) {
          setBatchError(t("txFailedOnChain"));
          break;
        }

        await fetch("/api/admin/payments/batch", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code: c.code,
            txHash: signature,
            walletAddresses: batch.map((r) => r.walletAddress),
          }),
        });
      }
      /* eslint-enable @typescript-eslint/no-explicit-any */

      fetchData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t("txError");
      setBatchError(msg);
    } finally {
      setPayingAllCode(null);
      setBatchProgress("");
    }
  };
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
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-medium text-[#999999]">
                      {t("claimSpent", { spent: c.spentSOL.toFixed(3), total: c.totalBudgetSOL.toFixed(3) })}
                    </p>
                    {profile?.role === "guide" && c.redemptions.some((r) => !r.txHash) && (
                      <button
                        onClick={() => payAllUnpaid(c)}
                        disabled={payingAllCode === c.code}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#14F195] text-[#0A101A] rounded-lg text-xs font-medium hover:bg-[#0FD882] transition-colors disabled:opacity-50"
                      >
                        {payingAllCode === c.code ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Send className="w-3.5 h-3.5" />
                        )}
                        {t("payAll", { count: c.redemptions.filter((r) => !r.txHash).length })}
                      </button>
                    )}
                  </div>
                  {payingAllCode === c.code && batchProgress && (
                    <p className="text-xs text-[#E5A542] mb-2">{batchProgress}</p>
                  )}
                  {batchError && expandedCode === c.code && (
                    <p className="text-xs text-[#E54B4B] mb-2">{batchError}</p>
                  )}
                  <div className="space-y-2">
                    {c.redemptions.map((r, i) => (
                      <RedemptionRow
                        key={i}
                        redemption={r}
                        code={c.code}
                        amountSOL={c.amountSOL}
                        t={t}
                        onPaymentRecorded={fetchData}
                        role={profile?.role ?? "guide"}
                      />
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
