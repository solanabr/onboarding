"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useRef } from "react";
import { ArrowRight, Quote, ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";

const COMPANIES = [
  { name: "Western Union", logo: "/logos/WesternUnion.png" },
  { name: "VISA", logo: "/logos/visa.png" },
  { name: "Worldpay", logo: "/logos/worldpay.svg" },
  { name: "Circle", logo: "/logos/circle.avif" },
  { name: "PayPal", logo: "/logos/paypal.svg" },
  { name: "Fiserv", logo: "/logos/fiserv.svg" },
  { name: "BlackRock", logo: "/logos/blackrock.svg" },
  { name: "JPMorgan", logo: "/logos/jpmorgan.svg" },
  { name: "Morgan Stanley", logo: "/logos/morganstanley.png" },
];

const TESTIMONIALS = [
  { key: "1", image: "/images/rafael.png", name: "Rafael" },
  { key: "2", image: "/images/beatriz.png", name: "Beatriz" },
  { key: "3", image: "/images/marcos.png", name: "Marcos" },
  { key: "4", image: "/images/fernanda.png", name: "Fernanda" },
  { key: "5", image: "/images/clara.png", name: "Clara" },
];

export default function LandingPage() {
  const t = useTranslations("landing");
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <div className="flex flex-col">
      {/* Scrolling Company Bar */}
      <section className="bg-[#171E2B] py-5 overflow-hidden">
        <p className="text-center text-[#999999] text-xs font-medium uppercase tracking-widest mb-4">
          {t("companiesTitle")}
        </p>
        <div className="relative overflow-hidden">
          <div className="flex animate-scroll">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex items-center shrink-0">
                {COMPANIES.map((company, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center mx-5 sm:mx-10 opacity-80 hover:opacity-100 transition-opacity"
                  >
                    <div className="relative w-[120px] h-[32px]">
                      <Image
                        src={company.logo}
                        alt={company.name}
                        fill
                        sizes="120px"
                        className="object-contain brightness-0 invert"
                      />
                    </div>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 py-20 md:py-28 text-center animate-fade-in-up">
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-tight">
          {t("heroTitle")}
        </h1>
        <p className="mt-6 text-lg md:text-xl text-[#EDEDED] max-w-2xl mx-auto leading-relaxed">
          {t("heroSubtitle")}
        </p>
        <Link
          href="/onboarding"
          className="inline-flex items-center gap-2 mt-10 bg-[#14F195] text-[#0A101A] px-8 py-4 rounded-lg text-base font-semibold hover:bg-[#2EF098] transition-colors"
        >
          {t("heroCta")}
          <ArrowRight className="w-5 h-5" />
        </Link>
      </section>

      {/* Testimonials */}
      <section className="bg-[#171E2B] py-20 md:py-28">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white text-center">
            {t("testimonialsTitle")}
          </h2>
          <p className="mt-4 text-[#999999] text-center text-lg">
            {t("testimonialsSubtitle")}
          </p>

          <div className="relative mt-12">
            <div
              ref={scrollRef}
              className="flex gap-6 overflow-x-auto snap-x snap-mandatory pb-4 scrollbar-hide -mx-6 px-6"
            >
              {TESTIMONIALS.map((person) => (
                <div
                  key={person.key}
                  className="bg-[#0A101A] rounded-2xl p-7 border border-[#2A3344] flex flex-col min-w-[300px] w-[calc(33.333%-16px)] shrink-0 snap-start"
                >
                <Quote className="w-6 h-6 text-[#14F195] mb-4 opacity-60" />
                <p className="text-[#EDEDED] text-sm leading-relaxed flex-1">
                  {t(`testimonial${person.key}Quote`)}
                </p>
                <div className="flex items-center gap-3 mt-6 pt-5 border-t border-[#2A3344]">
                  <Image
                    src={person.image}
                    alt={person.name}
                    width={40}
                    height={40}
                    className="rounded-full object-cover"
                  />
                  <div>
                    <p className="text-white font-semibold text-sm">{t(`testimonial${person.key}Name`)}</p>
                    <p className="text-[#999999] text-xs">{t(`testimonial${person.key}Role`)}</p>
                  </div>
                </div>
              </div>
            ))}
            </div>

            <button
              onClick={() => scrollRef.current?.scrollBy({ left: -320, behavior: "smooth" })}
              className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 hidden md:flex w-10 h-10 items-center justify-center rounded-full bg-[#0A101A] border border-[#2A3344] text-white hover:border-[#999999] transition-colors"
              aria-label="Previous"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => scrollRef.current?.scrollBy({ left: 320, behavior: "smooth" })}
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 hidden md:flex w-10 h-10 items-center justify-center rounded-full bg-[#0A101A] border border-[#2A3344] text-white hover:border-[#999999] transition-colors"
              aria-label="Next"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* Talent Section */}
      <section className="max-w-6xl mx-auto px-6 py-20 md:py-28 text-center">
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
          {t("talentTitle")}
        </h2>
        <p className="mt-6 text-lg text-[#EDEDED] max-w-2xl mx-auto leading-relaxed">
          {t("talentSubtitle")}
        </p>
        <Link
          href="/onboarding"
          className="inline-flex items-center gap-2 mt-10 bg-[#14F195] text-[#0A101A] px-8 py-4 rounded-lg text-base font-semibold hover:bg-[#2EF098] transition-colors"
        >
          {t("talentCta")}
          <ArrowRight className="w-5 h-5" />
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#2A3344] py-8">
        <div className="max-w-6xl mx-auto px-6 text-center text-[#999999] text-sm">
          © {new Date().getFullYear()} Solana Onboarding
        </div>
      </footer>
    </div>
  );
}
