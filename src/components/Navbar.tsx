"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRouter, usePathname } from "@/i18n/navigation";
import { Link } from "@/i18n/navigation";
import { Globe, ChevronDown } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import Image from "next/image";

const localeLabels: Record<string, string> = {
  "pt-BR": "PT",
  en: "EN",
};

export default function Navbar() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function switchLocale(newLocale: string) {
    router.replace(pathname, { locale: newLocale as "pt-BR" | "en" });
    setOpen(false);
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0A101A] border-b border-[#2A3344]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
        <Link href="/">
          <Image
            src="/logos/superteam.svg"
            alt="Superteam"
            width={150}
            height={24}
            className="h-5 sm:h-6 w-auto"
            priority
          />
        </Link>

        <div className="flex items-center gap-4">
          <Link
            href="/docs"
            className="text-sm font-medium text-[#999999] hover:text-[#14F195] transition-colors"
          >
            {t("docs")}
          </Link>

          <Link
            href="/leaderboard"
            className="text-sm font-medium text-[#999999] hover:text-[#14F195] transition-colors"
          >
            {t("leaderboard")}
          </Link>

          <Link
            href="/become-guide"
            className="text-sm font-medium text-[#999999] hover:text-[#14F195] transition-colors"
          >
            {t("becomeGuide")}
          </Link>

          <div className="relative" ref={ref}>
          <button
            onClick={() => setOpen(!open)}
            className="flex items-center gap-1.5 text-[#999999] hover:text-white transition-colors min-w-[60px] min-h-[44px] justify-center rounded-lg"
            aria-label={t("languageSwitch")}
          >
            <Globe className="w-5 h-5" />
            <span className="text-sm font-medium">{localeLabels[locale]}</span>
            <ChevronDown className="w-4 h-4" />
          </button>

          {open && (
            <div className="absolute right-0 top-full mt-1 bg-[#171E2B] border border-[#2A3344] rounded-lg shadow-sm overflow-hidden min-w-[100px]">
              {Object.entries(localeLabels).map(([loc, label]) => (
                <button
                  key={loc}
                  onClick={() => switchLocale(loc)}
                  className={`block w-full text-left px-4 py-3 text-sm transition-colors ${
                    loc === locale
                      ? "bg-[#1E2736] text-white font-medium"
                      : "text-[#999999] hover:bg-[#1E2736] hover:text-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
        </div>
      </div>
    </nav>
  );
}
