"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ArrowLeft } from "lucide-react";

export default function PrivacyPage() {
  const t = useTranslations("privacy");

  return (
    <div className="min-h-screen bg-[#0A101A] py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[#999999] hover:text-white transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          {t("backHome")}
        </Link>

        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
          {t("title")}
        </h1>
        <p className="text-[#999999] mb-10">{t("lastUpdated")}</p>

        <div className="space-y-8 text-[#EDEDED]">
          {/* Section 1: What we collect */}
          <section>
            <h2 className="text-xl font-semibold text-white mb-3">
              {t("collectTitle")}
            </h2>
            <p className="mb-3">{t("collectDesc")}</p>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-[#14F195] mt-0.5">•</span>
                {t("collectItem1")}
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#14F195] mt-0.5">•</span>
                {t("collectItem2")}
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#14F195] mt-0.5">•</span>
                {t("collectItem3")}
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#14F195] mt-0.5">•</span>
                {t("collectItem4")}
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#14F195] mt-0.5">•</span>
                {t("collectItem5")}
              </li>
            </ul>
          </section>

          {/* Section 2: Why we collect */}
          <section>
            <h2 className="text-xl font-semibold text-white mb-3">
              {t("whyTitle")}
            </h2>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-[#14F195] mt-0.5">•</span>
                {t("whyItem1")}
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#14F195] mt-0.5">•</span>
                {t("whyItem2")}
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#14F195] mt-0.5">•</span>
                {t("whyItem3")}
              </li>
            </ul>
          </section>

          {/* Section 3: Who has access */}
          <section>
            <h2 className="text-xl font-semibold text-white mb-3">
              {t("accessTitle")}
            </h2>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-[#14F195] mt-0.5">•</span>
                {t("accessItem1")}
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#14F195] mt-0.5">•</span>
                {t("accessItem2")}
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#14F195] mt-0.5">•</span>
                {t("accessItem3")}
              </li>
            </ul>
          </section>

          {/* Section 4: Data retention */}
          <section>
            <h2 className="text-xl font-semibold text-white mb-3">
              {t("retentionTitle")}
            </h2>
            <p className="text-sm">{t("retentionDesc")}</p>
          </section>

          {/* Section 5: Your rights */}
          <section>
            <h2 className="text-xl font-semibold text-white mb-3">
              {t("rightsTitle")}
            </h2>
            <p className="mb-3 text-sm">{t("rightsDesc")}</p>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-[#14F195] mt-0.5">•</span>
                {t("rightsItem1")}
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#14F195] mt-0.5">•</span>
                {t("rightsItem2")}
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#14F195] mt-0.5">•</span>
                {t("rightsItem3")}
              </li>
            </ul>
          </section>

          {/* Section 6: Data deletion */}
          <section>
            <h2 className="text-xl font-semibold text-white mb-3">
              {t("deletionTitle")}
            </h2>
            <p className="text-sm">{t("deletionDesc")}</p>
          </section>

          {/* Section 7: Security */}
          <section>
            <h2 className="text-xl font-semibold text-white mb-3">
              {t("securityTitle")}
            </h2>
            <p className="text-sm">{t("securityDesc")}</p>
          </section>
        </div>
      </div>
    </div>
  );
}
