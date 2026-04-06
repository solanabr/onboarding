"use client";

import { useState, useEffect, useRef } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useRouter, Link } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, ChevronDown } from "lucide-react";
import { STBR_MEMBERS } from "@/lib/stbr-members";
import {
  getNextStep as configGetNextStep,
  getPrevStep as configGetPrevStep,
  getProgress,
  COMPLETION_STEP,
} from "@/config/onboarding-steps";

type Intent = "use" | "design" | "dev" | "other" | "";
type CryptoExp = "never" | "bought" | "defi" | "professional" | "";

/** Simple browser fingerprint based on stable navigator properties. */
async function getDeviceFingerprint(): Promise<string> {
  const components = [
    navigator.userAgent,
    navigator.language,
    screen.width + "x" + screen.height,
    screen.colorDepth?.toString() ?? "",
    Intl.DateTimeFormat().resolvedOptions().timeZone,
    navigator.hardwareConcurrency?.toString() ?? "",
  ];
  const raw = components.join("|");
  const encoder = new TextEncoder();
  const data = encoder.encode(raw);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

interface FormData {
  name: string;
  email: string;
  phone: string;
  howHeard: string;
  event: string;
  onboardedByMember: string;
  discord: string;
  twitter: string;
  telegram: string;
  instagram: string;
  intent: Intent;
  cryptoExperience: CryptoExp;
  country: string;
  devLanguages: string[];
  devEvmExperience: string;
  github: string;
  designCompanyType: string;
  isStudent: boolean | null;
  university: string;
  course: string;
  profession: string;
  company: string;
  jobTitle: string;
  acceptJobProposals: boolean | null;
  linkedin: string;
  portfolio: string;
  salaryExpectation: string;
  workLanguage: string;
  availability: string;
  yearsExperience: string;
  consentLgpd: boolean;
}

export default function OnboardingPage() {
  const t = useTranslations("onboarding");
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const refCode = searchParams.get("ref") || undefined;
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [leadId, setLeadId] = useState<string | null>(null);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [saveError, setSaveError] = useState(false);

  const [availableEvents, setAvailableEvents] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/events")
      .then((r) => r.json())
      .then((d) => setAvailableEvents(d.events || []))
      .catch(() => {});
  }, []);

  const [form, setForm] = useState<FormData>({
    name: "",
    email: "",
    phone: "",
    howHeard: "",
    event: "",
    onboardedByMember: "",
    discord: "",
    twitter: "",
    telegram: "",
    instagram: "",
    intent: "",
    cryptoExperience: "",
    country: "",
    devLanguages: [],
    devEvmExperience: "",
    github: "",
    designCompanyType: "",
    isStudent: null,
    university: "",
    course: "",
    profession: "",
    company: "",
    jobTitle: "",
    acceptJobProposals: null,
    linkedin: "",
    portfolio: "",
    salaryExpectation: "",
    workLanguage: "",
    availability: "",
    yearsExperience: "",
    consentLgpd: false,
  });

  function update(field: keyof FormData, value: string | string[] | boolean | null) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function toggleLanguage(lang: string) {
    setForm((prev) => ({
      ...prev,
      devLanguages: prev.devLanguages.includes(lang)
        ? prev.devLanguages.filter((l) => l !== lang)
        : [...prev.devLanguages, lang],
    }));
  }

  async function saveStep(nextStep: number) {
    const raw: Record<string, unknown> = { ...form, locale, currentStep: nextStep };
    const body: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(raw)) {
      if (value === "" || value === null) continue;
      if (Array.isArray(value) && value.length === 0) continue;
      body[key] = value;
    }
    // Clean internal markers for onboardedByMember before sending
    if (body.onboardedByMember === "__yes__" || body.onboardedByMember === "__no__") {
      delete body.onboardedByMember;
    }
    setSaveError(false);

    try {
      // Include fingerprint on lead creation
      if (!leadId) {
        try {
          const fp = await getDeviceFingerprint();
          body.fingerprint = fp;
        } catch {
          // fingerprint is best-effort
        }
        if (refCode) {
          body.refCode = refCode;
        }
      }

      const res = await fetch("/api/leads", {
        method: leadId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(leadId ? { ...body, id: leadId, sessionToken } : body),
      });
      const data = await res.json();
      if (res.status === 409) {
        setErrors({ email: t("emailExists") });
        return;
      }
      if (data.id) setLeadId(data.id);
      if (data.sessionToken) setSessionToken(data.sessionToken);
      if (!res.ok && res.status !== 200) setSaveError(true);
    } catch {
      setSaveError(true);
    }
  }

  function validateStep1(): boolean {
    const newErrors: Record<string, string> = {};
    if (!form.name.trim()) newErrors.name = t("required");
    if (!form.consentLgpd) newErrors.consentLgpd = t("consentRequired");
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function validateStep2(): boolean {
    const newErrors: Record<string, string> = {};
    if (!form.email.trim()) newErrors.email = t("required");
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      newErrors.email = t("invalidEmail");
    if (!form.phone.trim()) newErrors.phone = t("required");
    else {
      const digits = form.phone.replace(/\D/g, "");
      if (digits.length < 7 || digits.length > 15) newErrors.phone = t("invalidPhone");
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function validateStep4(): boolean {
    const hasSocial =
      form.discord.trim() || form.twitter.trim() || form.telegram.trim() || form.instagram.trim();
    if (!hasSocial) {
      setErrors({ socials: t("socialsWarning") });
      return false;
    }
    setErrors({});
    return true;
  }

  async function handleNext() {
    if (step === 1 && !validateStep1()) return;
    if (step === 2 && !validateStep2()) return;
    if (step === 4 && !validateStep4()) return;
    if (step === 5 && !form.intent) {
      setErrors({ intent: t("required") });
      return;
    }
    if (step === 6 && !form.cryptoExperience) {
      setErrors({ cryptoExperience: t("required") });
      return;
    }

    const nextStep = getNextStep();
    await saveStep(nextStep);
    setStep(nextStep);
  }

  function getNextStep(): number {
    return configGetNextStep(step, form as unknown as Record<string, unknown>);
  }

  function getPrevStep(): number {
    return configGetPrevStep(step, form as unknown as Record<string, unknown>);
  }

  async function handleSubmit() {
    setSubmitting(true);
    try {
      await fetch("/api/leads", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: leadId, sessionToken, completedAt: new Date().toISOString(), currentStep: 99 }),
      });
    } catch {
      // proceed regardless
    }
    try { sessionStorage.setItem("onboarding_email", form.email); } catch { /* ignore */ }
    router.push("/welcome");
  }

  const submitTriggered = useRef(false);
  useEffect(() => {
    if (step === COMPLETION_STEP && !submitTriggered.current) {
      submitTriggered.current = true;
      handleSubmit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  if (step === COMPLETION_STEP) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#14F195] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const progress = getProgress(step);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Progress bar */}
      <div className="fixed top-16 sm:top-20 left-0 right-0 h-1 bg-[#2A3344] z-40">
        <div
          className="h-full bg-[#14F195] transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex-1 flex items-start justify-center px-6 pt-8 pb-6 sm:pt-16 sm:pb-16 overflow-y-auto">
        <div className="w-full max-w-lg animate-fade-in-up" key={step}>
          {step === 1 && <StepName form={form} errors={errors} update={update} t={t} />}
          {step === 2 && <StepContact form={form} errors={errors} update={update} t={t} />}
          {step === 3 && <StepContext form={form} update={update} t={t} availableEvents={availableEvents} />}
          {step === 4 && <StepSocials form={form} errors={errors} update={update} t={t} />}
          {step === 5 && <StepIntent form={form} update={update} t={t} />}
          {step === 6 && <StepCryptoExp form={form} update={update} t={t} />}
          {step === 7 && <StepDev form={form} update={update} toggleLanguage={toggleLanguage} t={t} />}
          {step === 8 && <StepDesign form={form} update={update} t={t} />}
          {step === 9 && <StepOccupation form={form} update={update} t={t} />}
          {step === 10 && <StepQualify form={form} update={update} t={t} />}
          {step === 11 && <StepExtended form={form} update={update} t={t} />}

          {saveError && (
            <p className="mt-4 text-[#E54B4B] text-sm font-medium bg-[#2A1015] px-4 py-3 rounded-lg">
              {t("saveError")}
            </p>
          )}

          <div className="flex items-center justify-between mt-6 sm:mt-10">
            {step > 1 ? (
              <button
                onClick={() => setStep(getPrevStep())}
                className="flex items-center gap-2 text-[#999999] hover:text-white transition-colors px-4 py-2"
              >
                <ArrowLeft className="w-4 h-4" />
                {t("back")}
              </button>
            ) : (
              <div />
            )}

            {step <= 10 ? (
              <button
                onClick={handleNext}
                disabled={
                  (step === 5 && !form.intent) ||
                  (step === 6 && !form.cryptoExperience)
                }
                className="flex items-center gap-2 bg-[#14F195] text-[#0A101A] px-8 py-3.5 rounded-lg font-semibold hover:bg-[#2EF098] transition-colors disabled:bg-[#2A3344] disabled:text-[#666666]"
              >
                {t("next")}
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex items-center gap-2 bg-[#14F195] text-[#0A101A] px-8 py-3.5 rounded-lg font-semibold hover:bg-[#2EF098] transition-colors disabled:bg-[#2A3344] disabled:text-[#666666]"
              >
                {submitting ? "..." : t("submit")}
                <Check className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* --- Step Components --- */

interface StepProps {
  form: FormData;
  update: (field: keyof FormData, value: string | string[] | boolean | null) => void;
  t: ReturnType<typeof useTranslations<"onboarding">>;
  errors?: Record<string, string>;
  availableEvents?: string[];
}

function StepName({ form, errors = {}, update, t }: StepProps) {
  return (
    <div>
      <p className="text-sm font-medium text-[#999999] uppercase tracking-widest mb-2">
        {t("stepLabel")} 1
      </p>
      <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
        {t("nameTitle")}
      </h2>
      <p className="mt-3 text-[#999999] text-lg">{t("nameSub")}</p>
      <div className="mt-10">
        <Field
          label={t("nameLabel")}
          value={form.name}
          onChange={(v) => update("name", v)}
          placeholder={t("namePlaceholder")}
          error={errors.name}
          autoFocus
        />
      </div>

      {/* LGPD Consent */}
      <div className="mt-8">
        <label className="flex items-start gap-3 cursor-pointer group">
          <input
            type="checkbox"
            checked={form.consentLgpd}
            onChange={(e) => update("consentLgpd", e.target.checked)}
            className="mt-1 w-5 h-5 rounded border-[#2A3344] bg-[#171E2B] text-[#14F195] focus:ring-[#14F195] focus:ring-offset-0 accent-[#14F195] flex-shrink-0"
            aria-label={t("consentLabel")}
          />
          <span className="text-sm text-[#EDEDED] group-hover:text-white transition-colors">
            {t("consentText")}{" "}
            <Link href="/privacy" className="text-[#14F195] underline hover:text-[#2EF098]">
              {t("consentPrivacyLink")}
            </Link>
          </span>
        </label>
        {errors.consentLgpd && (
          <p className="mt-1.5 text-sm text-[#E54B4B]">{errors.consentLgpd}</p>
        )}
      </div>
    </div>
  );
}

function StepContact({ form, errors = {}, update, t }: StepProps) {
  return (
    <div>
      <p className="text-sm font-medium text-[#999999] uppercase tracking-widest mb-2">
        {t("stepLabel")} 2
      </p>
      <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
        {t("contactTitle")}
      </h2>
      <p className="mt-3 text-[#999999] text-lg">{t("contactSub")}</p>
      <div className="mt-10 space-y-6">
        <Field label={t("emailLabel")} type="email" value={form.email} onChange={(v) => update("email", v)} placeholder={t("emailPlaceholder")} error={errors.email} autoFocus />
        <Field label={t("phoneLabel")} type="tel" value={form.phone} onChange={(v) => update("phone", v.replace(/[^0-9+]/g, ""))} placeholder={t("phonePlaceholder")} error={errors.phone} />
      </div>
    </div>
  );
}

function StepContext({ form, update, t, availableEvents = [] }: StepProps) {
  const [memberSearch, setMemberSearch] = useState("");
  const [memberDropdownOpen, setMemberDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const filteredMembers = STBR_MEMBERS.filter((m) =>
    m.toLowerCase().includes(memberSearch.toLowerCase())
  );

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMemberDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div>
      <p className="text-sm font-medium text-[#999999] uppercase tracking-widest mb-2">
        {t("stepLabel")} 3
      </p>
      <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
        {t("contextTitle")}
      </h2>
      <p className="mt-3 text-[#999999] text-lg">{t("contextSub")}</p>
      <div className="mt-10 space-y-6">
        <Field label={t("howHeardLabel")} value={form.howHeard} onChange={(v) => update("howHeard", v)} placeholder={t("howHeardPlaceholder")} autoFocus />
        {availableEvents.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-white mb-2">{t("eventLabel")}</label>
            <select
              value={form.event}
              onChange={(e) => update("event", e.target.value)}
              className="w-full px-4 py-3.5 rounded-lg border border-[#2A3344] bg-[#171E2B] text-lg text-white focus:outline-none focus:border-[#14F195] transition-colors appearance-none"
              aria-label={t("eventLabel")}
            >
              <option value="" className="text-[#666666]">{t("eventPlaceholder")}</option>
              {availableEvents.map((ev) => (
                <option key={ev} value={ev}>{ev}</option>
              ))}
            </select>
          </div>
        )}

        {/* Onboarded by STBR member */}
        <div>
          <label className="block text-sm font-medium text-white mb-2">{t("onboardedByLabel")}</label>
          <div className="flex gap-3 mb-3">
            <button
              type="button"
              onClick={() => {
                if (form.onboardedByMember === "__no__") {
                  update("onboardedByMember", "");
                } else {
                  update("onboardedByMember", "__no__");
                }
              }}
              className={`px-5 py-2.5 rounded-lg text-sm font-medium border transition-colors ${
                form.onboardedByMember === "__no__"
                  ? "bg-[#14F195] text-[#0A101A] border-[#14F195]"
                  : "bg-[#171E2B] text-white border-[#2A3344] hover:border-[#999999]"
              }`}
            >
              {t("onboardedByNo")}
            </button>
            <button
              type="button"
              onClick={() => {
                if (form.onboardedByMember !== "" && form.onboardedByMember !== "__no__") {
                  update("onboardedByMember", "");
                } else {
                  update("onboardedByMember", "__yes__");
                }
              }}
              className={`px-5 py-2.5 rounded-lg text-sm font-medium border transition-colors ${
                form.onboardedByMember !== "" && form.onboardedByMember !== "__no__"
                  ? "bg-[#14F195] text-[#0A101A] border-[#14F195]"
                  : "bg-[#171E2B] text-white border-[#2A3344] hover:border-[#999999]"
              }`}
            >
              {t("onboardedByYes")}
            </button>
          </div>

          {form.onboardedByMember !== "" && form.onboardedByMember !== "__no__" && (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMemberDropdownOpen(!memberDropdownOpen)}
                className="w-full flex items-center justify-between px-4 py-3.5 rounded-lg border border-[#2A3344] bg-[#171E2B] text-lg focus:outline-none focus:border-[#14F195] transition-colors"
                aria-label={t("onboardedByPickLabel")}
              >
                <span className={form.onboardedByMember === "__yes__" ? "text-[#666666]" : "text-white"}>
                  {form.onboardedByMember === "__yes__" ? t("onboardedByPickPlaceholder") : form.onboardedByMember}
                </span>
                <ChevronDown className={`w-5 h-5 text-[#999999] transition-transform ${memberDropdownOpen ? "rotate-180" : ""}`} />
              </button>

              {memberDropdownOpen && (
                <div className="absolute z-50 mt-1 w-full max-h-60 overflow-y-auto rounded-lg border border-[#2A3344] bg-[#171E2B] shadow-lg">
                  <div className="sticky top-0 bg-[#171E2B] p-2 border-b border-[#2A3344]">
                    <input
                      type="text"
                      value={memberSearch}
                      onChange={(e) => setMemberSearch(e.target.value)}
                      placeholder={t("onboardedBySearchPlaceholder")}
                      className="w-full px-3 py-2 rounded-md border border-[#2A3344] bg-[#0A101A] text-white text-sm placeholder-[#666666] focus:outline-none focus:border-[#14F195]"
                      autoFocus
                      aria-label={t("onboardedBySearchPlaceholder")}
                    />
                  </div>
                  {filteredMembers.map((member) => (
                    <button
                      key={member}
                      type="button"
                      onClick={() => {
                        update("onboardedByMember", member);
                        setMemberDropdownOpen(false);
                        setMemberSearch("");
                      }}
                      className={`w-full text-left px-4 py-3 text-sm hover:bg-[#1E2736] transition-colors ${
                        form.onboardedByMember === member ? "text-[#14F195] font-medium" : "text-white"
                      }`}
                    >
                      {member}
                    </button>
                  ))}
                  {filteredMembers.length === 0 && (
                    <p className="px-4 py-3 text-sm text-[#666666]">{t("onboardedByNoResults")}</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StepSocials({ form, errors = {}, update, t }: StepProps) {
  return (
    <div>
      <p className="text-sm font-medium text-[#999999] uppercase tracking-widest mb-2">
        {t("stepLabel")} 4
      </p>
      <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
        {t("socialsTitle")}
      </h2>
      <p className="mt-3 text-[#999999] text-lg">{t("socialsSub")}</p>
      {errors.socials && (
        <p className="mt-4 text-[#E54B4B] text-sm font-medium bg-[#2A1015] px-4 py-3 rounded-lg">
          {errors.socials}
        </p>
      )}
      <div className="mt-10 space-y-5">
        <Field label={t("discordLabel")} value={form.discord} onChange={(v) => update("discord", v)} placeholder={t("discordPlaceholder")} />
        <Field label={t("twitterLabel")} value={form.twitter} onChange={(v) => update("twitter", v)} placeholder={t("twitterPlaceholder")} />
        <Field label={t("telegramLabel")} value={form.telegram} onChange={(v) => update("telegram", v)} placeholder={t("telegramPlaceholder")} />
        <Field label={t("instagramLabel")} value={form.instagram} onChange={(v) => update("instagram", v)} placeholder={t("instagramPlaceholder")} />
      </div>
    </div>
  );
}

function StepIntent({ form, update, t }: StepProps) {
  const intents: { value: Intent; label: string }[] = [
    { value: "use", label: t("intentUse") },
    { value: "design", label: t("intentDesign") },
    { value: "dev", label: t("intentDev") },
    { value: "other", label: t("intentOther") },
  ];
  return (
    <div>
      <p className="text-sm font-medium text-[#999999] uppercase tracking-widest mb-2">
        {t("stepLabel")} 5
      </p>
      <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
        {t("intentTitle")}
      </h2>
      <p className="mt-3 text-[#999999] text-lg">{t("intentSub")}</p>
      <div className="mt-10 space-y-3">
        {intents.map((opt) => (
          <OptionButton key={opt.value} selected={form.intent === opt.value} onClick={() => update("intent", opt.value)} label={opt.label} />
        ))}
      </div>
    </div>
  );
}

const BRAZIL_STATES = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA",
  "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN",
  "RS", "RO", "RR", "SC", "SP", "SE", "TO",
];

function StepCryptoExp({ form, update, t }: StepProps) {
  const levels: { value: CryptoExp; label: string }[] = [
    { value: "never", label: t("cryptoExpNever") },
    { value: "bought", label: t("cryptoExpBought") },
    { value: "defi", label: t("cryptoExpDefi") },
    { value: "professional", label: t("cryptoExpPro") },
  ];

  // Parse country field: "Brasil - XX" or "Outros: <name>" or raw
  const isBrasil = form.country === "" || form.country.startsWith("Brasil");
  const isOther = form.country.startsWith("Outros:");
  const selectedCountryType = form.country === "" ? "brasil" : isOther ? "other" : "brasil";
  const selectedState = isBrasil && form.country.includes(" - ") ? form.country.split(" - ")[1] : "";
  const otherCountryValue = isOther ? form.country.replace("Outros: ", "") : "";

  function setCountryType(type: "brasil" | "other") {
    if (type === "brasil") {
      update("country", "Brasil");
    } else {
      update("country", "Outros: ");
    }
  }

  function setState(state: string) {
    update("country", state ? `Brasil - ${state}` : "Brasil");
  }

  function setOtherCountry(name: string) {
    update("country", `Outros: ${name}`);
  }

  return (
    <div>
      <p className="text-sm font-medium text-[#999999] uppercase tracking-widest mb-2">
        {t("stepLabel")} 6
      </p>
      <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
        {t("cryptoExpTitle")}
      </h2>
      <p className="mt-3 text-[#999999] text-lg">{t("cryptoExpSub")}</p>
      <div className="mt-10 space-y-3">
        {levels.map((opt) => (
          <OptionButton key={opt.value} selected={form.cryptoExperience === opt.value} onClick={() => update("cryptoExperience", opt.value)} label={opt.label} />
        ))}
      </div>

      <div className="mt-8 space-y-4">
        <label className="block text-sm font-medium text-white mb-2">{t("countryLabel")}</label>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setCountryType("brasil")}
            className={`flex-1 px-5 py-3 rounded-lg text-sm font-medium border transition-colors ${
              selectedCountryType === "brasil"
                ? "bg-[#14F195] text-[#0A101A] border-[#14F195]"
                : "bg-[#171E2B] text-white border-[#2A3344] hover:border-[#999999]"
            }`}
          >
            {t("countryBrasil")}
          </button>
          <button
            type="button"
            onClick={() => setCountryType("other")}
            className={`flex-1 px-5 py-3 rounded-lg text-sm font-medium border transition-colors ${
              selectedCountryType === "other"
                ? "bg-[#14F195] text-[#0A101A] border-[#14F195]"
                : "bg-[#171E2B] text-white border-[#2A3344] hover:border-[#999999]"
            }`}
          >
            {t("countryOther")}
          </button>
        </div>

        {selectedCountryType === "brasil" && (
          <div>
            <label className="block text-sm font-medium text-white mb-2">{t("stateLabel")}</label>
            <select
              value={selectedState}
              onChange={(e) => setState(e.target.value)}
              className="w-full px-4 py-3.5 rounded-lg border border-[#2A3344] bg-[#171E2B] text-white text-lg focus:outline-none focus:border-[#14F195] transition-colors"
              aria-label={t("stateLabel")}
            >
              <option value="">{t("statePlaceholder")}</option>
              {BRAZIL_STATES.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>
        )}

        {selectedCountryType === "other" && (
          <Field
            label={t("otherCountryLabel")}
            value={otherCountryValue}
            onChange={(v) => setOtherCountry(v)}
            placeholder={t("otherCountryPlaceholder")}
          />
        )}
      </div>
    </div>
  );
}

function StepDev({ form, update, toggleLanguage, t }: StepProps & { toggleLanguage: (lang: string) => void }) {
  const languages = [
    { value: "rust", label: t("devLanguageRust") },
    { value: "typescript", label: t("devLanguageTypescript") },
    { value: "python", label: t("devLanguagePython") },
    { value: "solidity", label: t("devLanguageSolidity") },
    { value: "cpp", label: t("devLanguageCpp") },
    { value: "go", label: t("devLanguageGo") },
    { value: "other", label: t("devLanguageOther") },
    { value: "starting", label: t("devLanguageStarting") },
  ];
  const evmOptions = [
    { value: "yes", label: t("devEvmYes") },
    { value: "no", label: t("devEvmNo") },
    { value: "learning", label: t("devEvmStarting") },
  ];
  return (
    <div>
      <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">{t("devTitle")}</h2>
      <h3 className="mt-8 text-lg font-semibold text-white">{t("devLanguagesLabel")}</h3>
      <div className="mt-4 flex flex-wrap gap-3">
        {languages.map((lang) => (
          <button key={lang.value} onClick={() => toggleLanguage(lang.value)} className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${form.devLanguages.includes(lang.value) ? "bg-[#14F195] text-[#0A101A] border-[#14F195]" : "bg-[#171E2B] text-white border-[#2A3344] hover:border-[#999999]"}`}>{lang.label}</button>
        ))}
      </div>
      <h3 className="mt-8 text-lg font-semibold text-white">{t("devEvmLabel")}</h3>
      <div className="mt-4 space-y-3">
        {evmOptions.map((opt) => (
          <OptionButton key={opt.value} selected={form.devEvmExperience === opt.value} onClick={() => update("devEvmExperience", opt.value)} label={opt.label} />
        ))}
      </div>
      <div className="mt-8">
        <Field label={t("githubLabel")} value={form.github} onChange={(v) => update("github", v)} placeholder={t("githubPlaceholder")} />
      </div>
    </div>
  );
}

function StepDesign({ form, update, t }: StepProps) {
  const types = [
    { value: "startup", label: t("designStartup") },
    { value: "agency", label: t("designAgency") },
    { value: "bigtech", label: t("designBigTech") },
    { value: "freelance", label: t("designFreelance") },
    { value: "starting", label: t("designStarting") },
  ];
  return (
    <div>
      <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">{t("designTitle")}</h2>
      <h3 className="mt-8 text-lg font-semibold text-white">{t("designCompanyLabel")}</h3>
      <div className="mt-4 space-y-3">
        {types.map((opt) => (
          <OptionButton key={opt.value} selected={form.designCompanyType === opt.value} onClick={() => update("designCompanyType", opt.value)} label={opt.label} />
        ))}
      </div>
    </div>
  );
}

function StepOccupation({ form, update, t }: StepProps) {
  return (
    <div>
      <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
        {t("occupationTitle")}
      </h2>
      <p className="mt-3 text-[#999999] text-lg">{t("occupationSub")}</p>

      <div className="mt-10 space-y-3">
        <OptionButton
          selected={form.isStudent === true}
          onClick={() => update("isStudent", true)}
          label={t("occupationStudent")}
        />
        <OptionButton
          selected={form.isStudent === false}
          onClick={() => update("isStudent", false)}
          label={t("occupationProfessional")}
        />
      </div>

      {form.isStudent === true && (
        <div className="mt-8 space-y-5">
          <Field
            label={t("universityLabel")}
            value={form.university}
            onChange={(v) => update("university", v)}
            placeholder={t("universityPlaceholder")}
          />
          <Field
            label={t("courseLabel")}
            value={form.course}
            onChange={(v) => update("course", v)}
            placeholder={t("coursePlaceholder")}
          />
        </div>
      )}

      {form.isStudent === false && (
        <div className="mt-8 space-y-5">
          <Field
            label={t("professionLabel")}
            value={form.profession}
            onChange={(v) => update("profession", v)}
            placeholder={t("professionPlaceholder")}
          />
          <Field
            label={t("companyLabel")}
            value={form.company}
            onChange={(v) => update("company", v)}
            placeholder={t("companyPlaceholder")}
          />
          <Field
            label={t("jobTitleLabel")}
            value={form.jobTitle}
            onChange={(v) => update("jobTitle", v)}
            placeholder={t("jobTitlePlaceholder")}
          />
        </div>
      )}
    </div>
  );
}

function StepQualify({ form, update, t }: StepProps) {
  return (
    <div>
      <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">{t("qualifyTitle")}</h2>
      <p className="mt-3 text-[#999999] text-lg">{t("qualifySub")}</p>
      <div className="mt-10 space-y-3">
        <OptionButton selected={form.acceptJobProposals === true} onClick={() => update("acceptJobProposals", true)} label={t("qualifyAccept")} />
        <OptionButton selected={form.acceptJobProposals === false} onClick={() => update("acceptJobProposals", false)} label={t("qualifyDecline")} />
      </div>
    </div>
  );
}

function StepExtended({ form, update, t }: StepProps) {
  const salaryOptions = [
    { value: "<30k", label: t("salaryOption1") },
    { value: "30k-60k", label: t("salaryOption2") },
    { value: "60k-100k", label: t("salaryOption3") },
    { value: "100k-150k", label: t("salaryOption4") },
    { value: ">150k", label: t("salaryOption5") },
  ];
  const workLangOptions = [
    { value: "pt", label: t("workLangPt") },
    { value: "en", label: t("workLangEn") },
    { value: "both", label: t("workLangBoth") },
  ];
  const availOptions = [
    { value: "full-time", label: t("availFull") },
    { value: "part-time", label: t("availPart") },
    { value: "freelance", label: t("availFreelance") },
  ];
  const yearsOptions = [
    { value: "<1", label: t("yearsOption1") },
    { value: "1-3", label: t("yearsOption2") },
    { value: "3-5", label: t("yearsOption3") },
    { value: "5-10", label: t("yearsOption4") },
    { value: ">10", label: t("yearsOption5") },
  ];
  return (
    <div>
      <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">{t("extendedTitle")}</h2>
      <p className="mt-3 text-[#999999] text-lg">{t("extendedSub")}</p>
      <div className="mt-10 space-y-5">
        <Field label={t("linkedinLabel")} value={form.linkedin} onChange={(v) => update("linkedin", v)} placeholder={t("linkedinPlaceholder")} />
        <Field label={t("portfolioLabel")} value={form.portfolio} onChange={(v) => update("portfolio", v)} placeholder={t("portfolioPlaceholder")} />
        <SelectField label={t("salaryLabel")} value={form.salaryExpectation} onChange={(v) => update("salaryExpectation", v)} options={salaryOptions} />
        <SelectField label={t("workLangLabel")} value={form.workLanguage} onChange={(v) => update("workLanguage", v)} options={workLangOptions} />
        <SelectField label={t("availabilityLabel")} value={form.availability} onChange={(v) => update("availability", v)} options={availOptions} />
        <SelectField label={t("yearsExpLabel")} value={form.yearsExperience} onChange={(v) => update("yearsExperience", v)} options={yearsOptions} />
      </div>
    </div>
  );
}

/* --- Shared UI --- */

function Field({ label, value, onChange, placeholder, type = "text", error, autoFocus }: { label: string; value: string; onChange: (v: string) => void; placeholder: string; type?: string; error?: string; autoFocus?: boolean }) {
  return (
    <div>
      <label className="block text-sm font-medium text-white mb-2">{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} autoFocus={autoFocus} className={`w-full px-4 py-3.5 rounded-lg border bg-[#171E2B] text-white text-lg placeholder-[#666666] focus:outline-none focus:border-[#14F195] transition-colors ${error ? "border-[#E54B4B]" : "border-[#2A3344]"}`} aria-label={label} />
      {error && <p className="mt-1.5 text-sm text-[#E54B4B]">{error}</p>}
    </div>
  );
}

function SelectField({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <div>
      <label className="block text-sm font-medium text-white mb-2">{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full px-4 py-3.5 rounded-lg border border-[#2A3344] bg-[#171E2B] text-white text-lg focus:outline-none focus:border-[#14F195] transition-colors" aria-label={label}>
        <option value="">—</option>
        {options.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
      </select>
    </div>
  );
}

function OptionButton({ selected, onClick, label }: { selected: boolean; onClick: () => void; label: string }) {
  return (
    <button onClick={onClick} className={`w-full text-left px-6 py-4 rounded-lg border text-base font-medium transition-all ${selected ? "bg-[#14F195] text-[#0A101A] border-[#14F195]" : "bg-[#171E2B] text-white border-[#2A3344] hover:border-[#999999] hover:bg-[#1E2736]"}`}>
      {label}
    </button>
  );
}