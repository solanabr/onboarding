"use client";

import { useTranslations, useLocale } from "next-intl";
import Image from "next/image";
import { Wallet, ArrowLeftRight, Building2, CreditCard } from "lucide-react";
import { useState } from "react";

type View = "main" | "wallets" | "bridge" | "exchange" | "fiat";

export default function NextStepsPage() {
  const t = useTranslations("nextSteps");
  const locale = useLocale();
  const [view, setView] = useState<View>("main");
  const isPtBr = locale === "pt-BR";

  function trackClick(target: string) {
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventType: "next_step_click", target }),
    }).catch(() => {});
  }

  if (view === "wallets") return <WalletsView t={t} onBack={() => setView("main")} trackClick={trackClick} />;
  if (view === "bridge") return <BridgeView t={t} onBack={() => setView("main")} />;
  if (view === "exchange") return <ExchangeView t={t} onBack={() => setView("main")} />;

  const cards = [
    {
      icon: Wallet,
      title: t("walletTitle"),
      sub: t("walletSub"),
      cta: t("walletCta"),
      onClick: () => { trackClick("wallets"); setView("wallets"); },
    },
    {
      icon: ArrowLeftRight,
      title: t("bridgeTitle"),
      sub: t("bridgeSub"),
      cta: t("bridgeCta"),
      onClick: () => { trackClick("bridge"); setView("bridge"); },
    },
    {
      icon: Building2,
      title: t("exchangeTitle"),
      sub: t("exchangeSub"),
      cta: t("exchangeCta"),
      onClick: () => { trackClick("exchange"); setView("exchange"); },
    },
    {
      icon: CreditCard,
      title: isPtBr ? t("fiatTitle") : t("fiatTitleIntl"),
      sub: isPtBr ? t("fiatSub") : t("fiatSubIntl"),
      cta: isPtBr ? t("fiatCta") : t("fiatCtaIntl"),
      onClick: () => { trackClick("fiat"); window.open("https://global.transak.com/", "_blank"); },
    },
  ];

  return (
    <div className="min-h-screen px-6 py-12">
      <div className="max-w-3xl mx-auto animate-fade-in-up">
        <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight text-center">
          {t("title")}
        </h1>
        <p className="mt-4 text-lg text-[#999999] text-center">
          {t("subtitle")}
        </p>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          {cards.map((card) => (
            <button
              key={card.title}
              onClick={card.onClick}
              className="bg-[#171E2B] rounded-2xl p-7 text-left hover:border-[#999999] border border-[#2A3344] transition-colors"
            >
              <card.icon className="w-8 h-8 text-[#14F195] mb-4" />
              <h3 className="text-xl font-bold text-white">{card.title}</h3>
              <p className="mt-2 text-[#999999] text-sm leading-relaxed">
                {card.sub}
              </p>
              <span className="inline-block mt-4 text-[#14F195] font-semibold text-sm">
                {card.cta} →
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Sub-views ─── */

interface SubViewProps {
  t: ReturnType<typeof useTranslations<"nextSteps">>;
  onBack: () => void;
  trackClick?: (target: string) => void;
}

function WalletsView({ t, onBack, trackClick }: SubViewProps) {
  const wallets = [
    {
      name: t("phantom"),
      desc: t("phantomDesc"),
      url: "https://phantom.app/",
      key: "phantom",
      logo: "/logos/phantom-logo.png",
    },
    {
      name: t("backpack"),
      desc: t("backpackDesc"),
      url: "https://backpack.app/",
      key: "backpack",
      logo: "/logos/backpack.svg",
    },
    {
      name: t("solflare"),
      desc: t("solflareDesc"),
      url: "https://solflare.com/",
      key: "solflare",
      logo: "/logos/solflare.svg",
    },
    {
      name: t("jupiter"),
      desc: t("jupiterDesc"),
      url: "https://jup.ag/",
      key: "jupiter",
      logo: "/logos/jupiter-logo.webp",
    },
  ];

  return (
    <div className="min-h-screen px-6 py-12">
      <div className="max-w-2xl mx-auto animate-fade-in-up">
        <button
          onClick={onBack}
          className="text-[#999999] hover:text-white transition-colors mb-8"
        >
          ← {t("title")}
        </button>
        <h1 className="text-3xl font-bold text-white tracking-tight">
          {t("walletsPageTitle")}
        </h1>
        <p className="mt-3 text-[#999999]">{t("walletsPageSub")}</p>

        <div className="mt-10 grid grid-cols-2 gap-4">
          {wallets.map((w) => (
            <a
              key={w.key}
              href={w.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackClick?.(`wallet_${w.key}`)}
              className="flex flex-col items-center gap-3 p-6 rounded-xl border border-[#2A3344] hover:border-[#999999] transition-colors text-center"
            >
              <Image src={w.logo} alt={w.name} width={56} height={56} className="rounded-full" />
              <div>
                <h3 className="text-lg font-bold text-white">{w.name}</h3>
                <p className="text-xs text-[#999999] mt-1">{w.desc}</p>
              </div>
              <span className="text-sm font-semibold text-[#14F195]">
                {t("download")} →
              </span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

function BridgeView({ t, onBack }: SubViewProps) {
  return (
    <div className="min-h-screen px-6 py-12">
      <div className="max-w-2xl mx-auto animate-fade-in-up">
        <button
          onClick={onBack}
          className="text-[#999999] hover:text-white transition-colors mb-8"
        >
          ← {t("title")}
        </button>
        <h1 className="text-3xl font-bold text-white tracking-tight">
          {t("bridgePageTitle")}
        </h1>
        <p className="mt-3 text-[#999999]">{t("bridgePageSub")}</p>

        <div className="mt-10 space-y-4">
          <a
            href="https://jup.ag/onboard/debridge"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-5 rounded-xl border border-[#2A3344] hover:border-[#999999] transition-colors"
          >
            <div>
              <h3 className="text-lg font-bold text-white">{t("jupiterBridge")}</h3>
              <p className="text-sm text-[#999999] mt-1">
                {t("jupiterBridgeDesc")}
              </p>
            </div>
            <span className="text-sm font-semibold text-[#14F195] shrink-0 ml-4">
              {t("bridgeAction")} →
            </span>
          </a>
          <a
            href="https://portalbridge.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-5 rounded-xl border border-[#2A3344] hover:border-[#999999] transition-colors"
          >
            <div>
              <h3 className="text-lg font-bold text-white">{t("portalBridge")}</h3>
              <p className="text-sm text-[#999999] mt-1">
                {t("portalBridgeDesc")}
              </p>
            </div>
            <span className="text-sm font-semibold text-[#14F195] shrink-0 ml-4">
              {t("bridgeAction")} →
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}

function ExchangeView({ t, onBack }: SubViewProps) {
  const steps = [
    t("exchangeStep1"),
    t("exchangeStep2"),
    t("exchangeStep3"),
    t("exchangeStep4"),
    t("exchangeStep5"),
  ];

  return (
    <div className="min-h-screen px-6 py-12">
      <div className="max-w-2xl mx-auto animate-fade-in-up">
        <button
          onClick={onBack}
          className="text-[#999999] hover:text-white transition-colors mb-8"
        >
          ← {t("title")}
        </button>
        <h1 className="text-3xl font-bold text-white tracking-tight">
          {t("exchangePageTitle")}
        </h1>
        <p className="mt-3 text-[#999999]">{t("exchangePageSub")}</p>

        <div className="mt-10 space-y-4">
          {steps.map((step, i) => (
            <div
              key={i}
              className="p-5 rounded-xl bg-[#171E2B] text-white font-medium border border-[#2A3344]"
            >
              {step}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
