"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";

export default function AdminLoginPage() {
  const t = useTranslations("admin");
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (!res.ok) {
        setError(t("loginError"));
        setLoading(false);
        return;
      }

      router.push("/leads");
    } catch {
      setError(t("loginError"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold text-white text-center">
          {t("loginTitle")}
        </h1>

        <form onSubmit={handleLogin} className="mt-8 space-y-5">
          <div>
            <label
              htmlFor="username"
              className="block text-sm font-medium text-white mb-1.5"
            >
              {t("usernameLabel")}
            </label>
            <input
              id="username"
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-[#2A3344] bg-[#171E2B] text-white placeholder-[#666666] focus:outline-none focus:border-[#14F195] transition-colors"
              aria-label={t("usernameLabel")}
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-white mb-1.5"
            >
              {t("passwordLabel")}
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-[#2A3344] bg-[#171E2B] text-white placeholder-[#666666] focus:outline-none focus:border-[#14F195] transition-colors"
              aria-label={t("passwordLabel")}
            />
          </div>

          {error && (
            <p className="text-[#E54B4B] text-sm font-medium">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#14F195] text-[#0A101A] py-3 rounded-lg font-semibold hover:bg-[#0FD882] transition-colors disabled:bg-[#2A3344] disabled:text-[#666666]"
          >
            {loading ? "..." : t("loginButton")}
          </button>
        </form>
      </div>
    </div>
  );
}
