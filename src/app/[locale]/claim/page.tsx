"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Wallet,
  Ticket,
} from "lucide-react";

type ClaimStep = "enter-code" | "wallet-check" | "wallet-options" | "claim-form" | "success" | "error";

interface CodeInfo {
  event: string;
  amountSOL: number;
  remaining: number;
  maxUses: number;
}

const WALLET_OPTIONS = [
  { name: "Phantom", url: "https://phantom.app/download", desc: "phantomDesc", logo: "/logos/phantom-logo.png", color: "#AB9FF2" },
  { name: "Backpack", url: "https://backpack.app/download", desc: "backpackDesc", logo: "/logos/backpack.svg", color: "#E33E3F" },
  { name: "Solflare", url: "https://solflare.com/download", desc: "solflareDesc", logo: "/logos/solflare.svg", color: "#FC6227" },
  { name: "Jupiter", url: "https://jup.ag", desc: "jupiterDesc", logo: "/logos/jupiter-logo.webp", color: "#C7F284" },
];

export default function ClaimPage() {
  const t = useTranslations("claim");
  const [claimStep, setClaimStep] = useState<ClaimStep>("enter-code");
  const [walletAddress, setWalletAddress] = useState("");
  const [claimCode, setClaimCode] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [codeInfo, setCodeInfo] = useState<CodeInfo | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("onboarding_email");
      if (stored) setEmail(stored);
    } catch { /* ignore */ }
  }, []);

  async function validateCode() {
    const code = claimCode.trim().toUpperCase();
    if (!code) {
      setErrors({ code: t("required") });
      return;
    }

    setSubmitting(true);
    setErrors({});

    try {
      const res = await fetch(`/api/claim?code=${encodeURIComponent(code)}`);
      const data = await res.json();

      if (!res.ok) {
        setErrors({ code: t("invalidCode") });
        return;
      }

      if (data.remaining <= 0) {
        setErrors({ code: t("codeExhausted") });
        return;
      }

      setCodeInfo(data);
      setClaimStep("wallet-check");
    } catch {
      setErrors({ code: t("genericError") });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleClaim() {
    const newErrors: Record<string, string> = {};
    if (!email.trim()) newErrors.email = t("required");
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      newErrors.email = t("invalidEmail");
    if (!walletAddress.trim()) newErrors.walletAddress = t("required");

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});

    try {
      const res = await fetch("/api/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          walletAddress: walletAddress.trim(),
          code: claimCode.trim().toUpperCase(),
        }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setCodeInfo((prev) => prev ? { ...prev, amountSOL: data.amountSOL, remaining: data.remaining } : prev);
        setClaimStep("success");
      } else {
        const errMap: Record<string, string> = {
          already_claimed: t("alreadyClaimed"),
          email_already_claimed: t("emailAlreadyClaimed"),
          invalid_code: t("invalidCode"),
          code_inactive: t("codeInactive"),
          code_exhausted: t("codeExhausted"),
          onboarding_required: t("onboardingRequired"),
          wallet_already_claimed: t("walletAlreadyClaimed"),
          rate_limited: t("rateLimited"),
        };
        setErrorMessage(errMap[data.error] || t("genericError"));
        setClaimStep("error");
      }
    } catch {
      setErrorMessage(t("genericError"));
      setClaimStep("error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-lg animate-fade-in-up" key={claimStep}>
        {claimStep === "enter-code" && (
          <div className="text-center">
            <div className="w-16 h-16 bg-[#14F195] rounded-full flex items-center justify-center mx-auto mb-6">
              <Ticket className="w-8 h-8 text-[#0A101A]" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
              {t("title")}
            </h2>
            <p className="mt-4 text-lg text-[#999999]">{t("subtitle")}</p>

            <div className="mt-10">
              <label className="block text-sm font-medium text-white mb-2 text-left">{t("codeLabel")}</label>
              <input
                type="text"
                value={claimCode}
                onChange={(e) => {
                  setClaimCode(e.target.value.toUpperCase());
                  setErrors({});
                }}
                placeholder={t("codePlaceholder")}
                className={`w-full px-4 py-3.5 rounded-lg border bg-[#171E2B] text-white text-lg font-mono text-center tracking-widest placeholder-[#666666] focus:outline-none focus:border-[#14F195] transition-colors ${errors.code ? "border-[#E54B4B]" : "border-[#2A3344]"}`}
                aria-label={t("codeLabel")}
                autoFocus
              />
              {errors.code && <p className="mt-1.5 text-sm text-[#E54B4B]">{errors.code}</p>}
            </div>

            <button
              onClick={validateCode}
              disabled={submitting}
              className="mt-8 w-full bg-[#14F195] text-[#0A101A] px-8 py-4 rounded-lg text-base font-semibold hover:bg-[#0FD882] transition-colors disabled:bg-[#2A3344] disabled:text-[#666666]"
            >
              {submitting ? "..." : t("validateCode")}
            </button>
          </div>
        )}

        {claimStep === "wallet-check" && (
          <div className="text-center">
            <div className="w-16 h-16 bg-[#14F195] rounded-full flex items-center justify-center mx-auto mb-6">
              <Wallet className="w-8 h-8 text-[#0A101A]" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
              {codeInfo?.event}
            </h2>
            <p className="mt-4 text-lg text-[#999999]">
              {t("codeValid", { amount: codeInfo?.amountSOL ?? 0, remaining: codeInfo?.remaining ?? 0 })}
            </p>

            <h3 className="mt-10 text-xl font-bold text-white">{t("walletQuestion")}</h3>
            <div className="mt-6 space-y-3">
              <button
                onClick={() => setClaimStep("claim-form")}
                className="w-full text-left px-6 py-4 rounded-lg border border-[#2A3344] text-base font-medium text-white hover:border-[#999999] hover:bg-[#1E2736] transition-all"
              >
                {t("yesHaveWallet")}
              </button>
              <button
                onClick={() => setClaimStep("wallet-options")}
                className="w-full text-left px-6 py-4 rounded-lg border border-[#2A3344] text-base font-medium text-white hover:border-[#999999] hover:bg-[#1E2736] transition-all"
              >
                {t("noNeedWallet")}
              </button>
            </div>

            <button
              onClick={() => setClaimStep("enter-code")}
              className="flex items-center gap-2 mx-auto mt-8 text-[#999999] hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              {t("back")}
            </button>
          </div>
        )}

        {claimStep === "wallet-options" && (
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
              {t("chooseWallet")}
            </h2>
            <p className="mt-3 text-[#999999] text-lg">{t("chooseWalletSub")}</p>
            <div className="mt-8 grid grid-cols-2 gap-4">
              {WALLET_OPTIONS.map((w) => (
                <a
                  key={w.name}
                  href={w.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-3 p-5 rounded-xl border border-[#2A3344] hover:border-[#999999] hover:bg-[#1E2736] transition-all text-center"
                >
                  <Image src={w.logo} alt={w.name} width={48} height={48} className="rounded-full" />
                  <div>
                    <p className="font-semibold text-white">{w.name}</p>
                    <p className="text-xs text-[#999999] mt-1">{t(w.desc)}</p>
                  </div>
                </a>
              ))}
            </div>

            <div className="flex items-center justify-between mt-10">
              <button
                onClick={() => setClaimStep("wallet-check")}
                className="flex items-center gap-2 text-[#999999] hover:text-white transition-colors px-4 py-2"
              >
                <ArrowLeft className="w-4 h-4" />
                {t("back")}
              </button>
              <button
                onClick={() => setClaimStep("claim-form")}
                className="flex items-center gap-2 bg-[#14F195] text-[#0A101A] px-8 py-3.5 rounded-lg font-semibold hover:bg-[#0FD882] transition-colors"
              >
                {t("iCreatedWallet")}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {claimStep === "claim-form" && (
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
              {t("claimTitle")}
            </h2>
            <p className="mt-3 text-[#999999] text-lg">{t("claimSub")}</p>

            {codeInfo && (
              <div className="mt-4 bg-[#171E2B] rounded-lg px-4 py-3 flex items-center justify-between border border-[#2A3344]">
                <span className="font-mono font-bold text-white">{claimCode}</span>
                <span className="text-sm text-[#14F195] font-medium">{codeInfo.amountSOL} SOL</span>
              </div>
            )}

            <div className="mt-8 space-y-6">
              <div>
                <label className="block text-sm font-medium text-white mb-2">{t("emailLabel")}</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setErrors((p) => { const n = {...p}; delete n.email; return n; }); }}
                  placeholder={t("emailPlaceholder")}
                  className={`w-full px-4 py-3.5 rounded-lg border bg-[#171E2B] text-white text-lg placeholder-[#666666] focus:outline-none focus:border-[#14F195] transition-colors ${errors.email ? "border-[#E54B4B]" : "border-[#2A3344]"}`}
                  aria-label={t("emailLabel")}
                  autoFocus
                />
                {errors.email && <p className="mt-1.5 text-sm text-[#E54B4B]">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">{t("walletLabel")}</label>
                <input
                  type="text"
                  value={walletAddress}
                  onChange={(e) => { setWalletAddress(e.target.value); setErrors((p) => { const n = {...p}; delete n.walletAddress; return n; }); }}
                  placeholder={t("walletPlaceholder")}
                  className={`w-full px-4 py-3.5 rounded-lg border bg-[#171E2B] text-white text-lg placeholder-[#666666] focus:outline-none focus:border-[#14F195] transition-colors ${errors.walletAddress ? "border-[#E54B4B]" : "border-[#2A3344]"}`}
                  aria-label={t("walletLabel")}
                />
                {errors.walletAddress && <p className="mt-1.5 text-sm text-[#E54B4B]">{errors.walletAddress}</p>}
              </div>
            </div>

            <div className="flex items-center justify-between mt-10">
              <button
                onClick={() => setClaimStep("wallet-check")}
                className="flex items-center gap-2 text-[#999999] hover:text-white transition-colors px-4 py-2"
              >
                <ArrowLeft className="w-4 h-4" />
                {t("back")}
              </button>
              <button
                onClick={handleClaim}
                disabled={submitting}
                className="flex items-center gap-2 bg-[#14F195] text-[#0A101A] px-8 py-3.5 rounded-lg font-semibold hover:bg-[#0FD882] transition-colors disabled:bg-[#2A3344] disabled:text-[#666666]"
              >
                {submitting ? "..." : t("claimButton")}
                <Check className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {claimStep === "success" && (
          <div className="text-center">
            <div className="w-16 h-16 bg-[#14F195] rounded-full flex items-center justify-center mx-auto mb-6">
              <Check className="w-8 h-8 text-[#0A101A]" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
              {t("successTitle")}
            </h2>
            <p className="mt-4 text-lg text-[#999999]">
              {t("successMessage", { amount: `${codeInfo?.amountSOL ?? 0} SOL` })}
            </p>
            <Link
              href="/next-steps"
              className="inline-flex items-center gap-2 mt-10 bg-[#14F195] text-[#0A101A] px-8 py-4 rounded-lg text-base font-semibold hover:bg-[#0FD882] transition-colors"
            >
              {t("continueToNextSteps")}
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        )}

        {claimStep === "error" && (
          <div className="text-center">
            <div className="w-16 h-16 bg-[#E54B4B] rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-white text-2xl font-bold">!</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
              {t("errorTitle")}
            </h2>
            <p className="mt-4 text-lg text-[#999999]">{errorMessage}</p>
            <button
              onClick={() => { setClaimStep("claim-form"); setErrorMessage(""); }}
              className="mt-10 bg-[#14F195] text-[#0A101A] px-8 py-4 rounded-lg text-base font-semibold hover:bg-[#0FD882] transition-colors"
            >
              {t("tryAgain")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
