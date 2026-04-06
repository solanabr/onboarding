"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { UserPlus, Eye, EyeOff } from "lucide-react";

export default function BecomeGuidePage() {
  const t = useTranslations("guide");
  const router = useRouter();
  const [form, setForm] = useState({ username: "", password: "", confirmPassword: "", displayName: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!form.username.trim() || !form.password.trim() || !form.displayName.trim()) {
      setError(t("allFieldsRequired"));
      return;
    }

    if (form.username.length < 3) {
      setError(t("usernameTooShort"));
      return;
    }

    if (!/^[a-zA-Z0-9_-]+$/.test(form.username)) {
      setError(t("usernameInvalid"));
      return;
    }

    if (form.password.length < 8) {
      setError(t("passwordTooShort"));
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError(t("passwordMismatch"));
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        if (data.error === "username_taken") {
          setError(t("usernameTaken"));
        } else if (data.error === "rate_limited") {
          setError(t("rateLimited"));
        } else {
          setError(t("genericError"));
        }
        setSubmitting(false);
        return;
      }

      // Registration successful, redirect to dashboard
      router.push("/leads");
    } catch {
      setError(t("genericError"));
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-[#14F195]/10 flex items-center justify-center">
            <UserPlus className="w-5 h-5 text-[#14F195]" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            {t("title")}
          </h1>
        </div>
        <p className="text-[#999999] text-lg mb-8">{t("subtitle")}</p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="displayName" className="block text-sm font-medium text-[#999999] mb-1.5">
              {t("displayNameLabel")}
            </label>
            <input
              id="displayName"
              type="text"
              value={form.displayName}
              onChange={(e) => setForm({ ...form, displayName: e.target.value })}
              placeholder={t("displayNamePlaceholder")}
              className="w-full px-4 py-3 rounded-lg border border-[#2A3344] bg-[#171E2B] text-white text-sm focus:outline-none focus:border-[#14F195] placeholder:text-[#666666]"
              maxLength={100}
              autoFocus
            />
          </div>

          <div>
            <label htmlFor="username" className="block text-sm font-medium text-[#999999] mb-1.5">
              {t("usernameLabel")}
            </label>
            <input
              id="username"
              type="text"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, "") })}
              placeholder={t("usernamePlaceholder")}
              className="w-full px-4 py-3 rounded-lg border border-[#2A3344] bg-[#171E2B] text-white text-sm focus:outline-none focus:border-[#14F195] placeholder:text-[#666666] font-mono"
              maxLength={30}
            />
            <p className="mt-1 text-xs text-[#666666]">
              {t("usernameHint")}
            </p>
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-[#999999] mb-1.5">
              {t("passwordLabel")}
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={t("passwordPlaceholder")}
                className="w-full px-4 py-3 rounded-lg border border-[#2A3344] bg-[#171E2B] text-white text-sm focus:outline-none focus:border-[#14F195] placeholder:text-[#666666] pr-12"
                maxLength={200}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666666] hover:text-white"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-[#999999] mb-1.5">
              {t("confirmPasswordLabel")}
            </label>
            <div className="relative">
              <input
                id="confirmPassword"
                type={showConfirm ? "text" : "password"}
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder={t("confirmPasswordPlaceholder")}
                className="w-full px-4 py-3 rounded-lg border border-[#2A3344] bg-[#171E2B] text-white text-sm focus:outline-none focus:border-[#14F195] placeholder:text-[#666666] pr-12"
                maxLength={200}
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666666] hover:text-white"
                aria-label={showConfirm ? "Hide password" : "Show password"}
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-sm text-[#E54B4B] bg-[#2A1015] px-4 py-3 rounded-lg">{error}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-[#14F195] text-[#0A101A] rounded-lg font-semibold hover:bg-[#2EF098] transition-colors disabled:bg-[#2A3344] disabled:text-[#666666]"
          >
            {submitting ? "..." : t("registerButton")}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#666666]">
          {t("alreadyGuide")}{" "}
          <a
            href="/leads/login"
            className="text-[#14F195] hover:underline"
          >
            {t("loginLink")}
          </a>
        </p>
      </div>
    </div>
  );
}
