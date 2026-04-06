"use client";

import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "next-intl";
import {
  BookOpen,
  Code,
  Users,
  Database,
  Shield,
  Rocket,
  Settings,
  Globe,
  FileText,
  AlertTriangle,
  Terminal,
  Key,
  Layout,
  Layers,
  Menu,
  X,
} from "lucide-react";

type Mode = "developers" | "guides";

interface NavItem {
  id: string;
  icon: React.ReactNode;
  labelKey: string;
}

const DEV_NAV: NavItem[] = [
  { id: "getting-started", icon: <Rocket className="w-4 h-4" />, labelKey: "devGettingStartedTitle" },
  { id: "env-vars", icon: <Key className="w-4 h-4" />, labelKey: "devEnvTitle" },
  { id: "mongodb-setup", icon: <Database className="w-4 h-4" />, labelKey: "devMongoTitle" },
  { id: "admin-setup", icon: <Key className="w-4 h-4" />, labelKey: "devAdminTitle" },
  { id: "customize-steps", icon: <Layers className="w-4 h-4" />, labelKey: "devStepsTitle" },
  { id: "i18n", icon: <Globe className="w-4 h-4" />, labelKey: "devI18nTitle" },
  { id: "testimonials", icon: <FileText className="w-4 h-4" />, labelKey: "devTestimonialsTitle" },
  { id: "customize-links", icon: <Settings className="w-4 h-4" />, labelKey: "devLinksTitle" },
  { id: "stbr-members", icon: <Users className="w-4 h-4" />, labelKey: "devMembersTitle" },
  { id: "security", icon: <Shield className="w-4 h-4" />, labelKey: "devSecurityTitle" },
  { id: "lgpd", icon: <FileText className="w-4 h-4" />, labelKey: "devLgpdTitle" },
  { id: "deploy", icon: <Rocket className="w-4 h-4" />, labelKey: "devDeployTitle" },
  { id: "no-rewards", icon: <Settings className="w-4 h-4" />, labelKey: "devNoRewardsTitle" },
  { id: "api-reference", icon: <Terminal className="w-4 h-4" />, labelKey: "devApiTitle" },
];

const GUIDE_NAV: NavItem[] = [
  { id: "guide-register", icon: <Users className="w-4 h-4" />, labelKey: "guideRegisterTitle" },
  { id: "guide-referral", icon: <Layout className="w-4 h-4" />, labelKey: "guideReferralTitle" },
  { id: "guide-dashboard", icon: <Layout className="w-4 h-4" />, labelKey: "guideDashboardTitle" },
  { id: "guide-claims", icon: <Settings className="w-4 h-4" />, labelKey: "guideClaimsTitle" },
  { id: "guide-payments", icon: <Key className="w-4 h-4" />, labelKey: "guidePaymentsTitle" },
  { id: "guide-leaderboard", icon: <Rocket className="w-4 h-4" />, labelKey: "guideLeaderboardTitle" },
];

export default function DocsPage() {
  const t = useTranslations("docs");
  const [mode, setMode] = useState<Mode>("guides");
  const [active, setActive] = useState("guide-register");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const nav = mode === "developers" ? DEV_NAV : GUIDE_NAV;

  const handleNavClick = useCallback((id: string) => {
    setActive(id);
    setSidebarOpen(false);
    document.getElementById("docs-content")?.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    setActive(mode === "developers" ? "getting-started" : "guide-register");
  }, [mode]);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Mobile header */}
      <div className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-[#2A3344] bg-[#0D1320]">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#14F195]" />
          <span className="text-white font-semibold text-sm">{t("title")}</span>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 text-[#999999] hover:text-white transition-colors"
          aria-label="Toggle menu"
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`
          ${sidebarOpen ? "block" : "hidden"} lg:block
          w-full lg:w-72 lg:min-w-[18rem] flex-shrink-0
          bg-[#0D1320] border-r border-[#2A3344]
          lg:h-screen lg:sticky lg:top-0
          overflow-y-auto z-20
        `}
      >
        {/* Logo */}
        <div className="hidden lg:flex items-center gap-2.5 px-5 py-5 border-b border-[#2A3344]">
          <BookOpen className="w-5 h-5 text-[#14F195]" />
          <span className="text-white font-bold text-lg tracking-tight">{t("title")}</span>
        </div>

        {/* Mode toggle — top left */}
        <div className="px-4 py-4 border-b border-[#2A3344]">
          <div className="flex bg-[#171E2B] rounded-lg p-1">
            <button
              onClick={() => setMode("guides")}
              className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium transition-all ${
                mode === "guides"
                  ? "bg-[#14F195] text-[#0A101A] shadow-sm"
                  : "text-[#999999] hover:text-white"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              {t("tabGuides")}
            </button>
            <button
              onClick={() => setMode("developers")}
              className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium transition-all ${
                mode === "developers"
                  ? "bg-[#14F195] text-[#0A101A] shadow-sm"
                  : "text-[#999999] hover:text-white"
              }`}
            >
              <Code className="w-3.5 h-3.5" />
              {t("tabDevelopers")}
            </button>
          </div>
        </div>

        {/* Nav items */}
        <nav className="px-3 py-3">
          <ul className="space-y-0.5">
            {nav.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all text-left ${
                    active === item.id
                      ? "bg-[#14F195]/10 text-[#14F195] font-medium"
                      : "text-[#999999] hover:text-white hover:bg-[#171E2B]"
                  }`}
                >
                  <span className={active === item.id ? "text-[#14F195]" : "text-[#666666]"}>
                    {item.icon}
                  </span>
                  {t(item.labelKey)}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      {/* Main content */}
      <main id="docs-content" className="flex-1 lg:h-screen lg:overflow-y-auto">
        <div className="max-w-3xl mx-auto px-6 py-8 lg:py-12">

          {/* ═══ DEVELOPER SECTIONS ═══ */}

          {mode === "developers" && active === "getting-started" && (
            <DocSection icon={<Rocket className="w-6 h-6" />} title={t("devGettingStartedTitle")}>
              <p className="text-[#EDEDED] mb-4">{t("devGettingStartedDesc")}</p>
              <Callout type="info">{t("devGettingStartedPrereqs")}</Callout>
              <CodeBlock>{`git clone https://github.com/frcd10/onboarding.git
cd onboarding
npm install
cp .env.example .env.local
# Fill in the values in .env.local (see next section)
npm run dev`}</CodeBlock>
              <p className="mt-4 text-[#999999] text-sm">{t("devGettingStartedNote")}</p>
            </DocSection>
          )}

          {mode === "developers" && active === "env-vars" && (
            <DocSection icon={<Key className="w-6 h-6" />} title={t("devEnvTitle")}>
              <p className="text-[#EDEDED] mb-6">{t("devEnvDesc")}</p>
              <div className="space-y-4">
                <EnvVar name="MONGODB_URI" required desc={t("devEnvMongoDesc")} example="mongodb+srv://user:pass@cluster.mongodb.net/solana-onboarding?retryWrites=true&w=majority" />
                <EnvVar name="JWT_SECRET" required desc={t("devEnvJwtDesc")} example={t("devEnvJwtExample")} />
                <EnvVar name="DISCORD_WEBHOOK_URL" desc={t("devEnvDiscordDesc")} example="https://discord.com/api/webhooks/..." />
              </div>
              <Callout type="warning" title={t("devEnvSecurityTitle")}>
                {t("devEnvSecurityDesc")}
              </Callout>
            </DocSection>
          )}

          {mode === "developers" && active === "mongodb-setup" && (
            <DocSection icon={<Database className="w-6 h-6" />} title={t("devMongoTitle")}>
              <p className="text-[#EDEDED] mb-4">{t("devMongoDesc")}</p>
              <ol className="list-decimal list-inside space-y-3 text-[#EDEDED]">
                <li>{t("devMongoStep1")}</li>
                <li>{t("devMongoStep2")}</li>
                <li>{t("devMongoStep3")}</li>
                <li>{t("devMongoStep4")}</li>
                <li>{t("devMongoStep5")}</li>
              </ol>
              <Callout type="warning" title={t("devMongoSecurityTitle")}>
                {t("devMongoSecurityDesc")}
              </Callout>
              <p className="mt-4 text-[#EDEDED]">{t("devMongoCollections")}</p>
              <CodeBlock>{`# Collections created automatically on first use:
# - leads          (onboarding submissions)
# - admins         (superadmin + guide accounts)
# - click_events   (analytics tracking)
# - claim_codes    (reward claim codes)
# - claim_slots    (individual claim slots)`}</CodeBlock>
            </DocSection>
          )}

          {mode === "developers" && active === "admin-setup" && (
            <DocSection icon={<Key className="w-6 h-6" />} title={t("devAdminTitle")}>
              <p className="text-[#EDEDED] mb-4">{t("devAdminDesc")}</p>
              <CodeBlock>{`# Create your superadmin account:
MONGODB_URI="mongodb+srv://..." \\
ADMIN_USERNAME="admin" \\
ADMIN_PASSWORD="your-secure-password" \\
ADMIN_ROLE="superadmin" \\
ADMIN_DISPLAY_NAME="Admin" \\
npx tsx scripts/seed-admin.ts`}</CodeBlock>
              <p className="mt-4 text-[#999999] text-sm">{t("devAdminNote")}</p>
              <Callout type="info">{t("devAdminTipWindows")}</Callout>
              <p className="mt-2 text-[#EDEDED]">{t("devAdminAccess")}</p>
              <CodeBlock>{`# Admin panel: /leads
# Login page: /leads/login
# Analytics:  /leads/analytics`}</CodeBlock>

              <h3 className="mt-8 text-white font-semibold text-lg">{t("devAdminIpTitle")}</h3>
              <p className="text-[#EDEDED] mb-4">{t("devAdminIpDesc")}</p>
              <p className="text-[#999999] text-sm mb-2">{t("devAdminIpHow")}</p>
              <CodeBlock>{t("devAdminIpExample")}</CodeBlock>
              <p className="mt-4 text-[#EDEDED]">{t("devAdminIpWho")}</p>
              <Callout type="info">{t("devAdminIpNote")}</Callout>
            </DocSection>
          )}

          {mode === "developers" && active === "customize-steps" && (
            <DocSection icon={<Layers className="w-6 h-6" />} title={t("devStepsTitle")}>
              <p className="text-[#EDEDED] mb-4">{t("devStepsDesc")}</p>
              <p className="text-[#999999] text-sm mb-4">{t("devStepsLocation")}</p>
              <CodeBlock>{`src/config/onboarding-steps.ts  ← Step definitions & flow logic
src/app/[locale]/onboarding/page.tsx  ← Step UI components
src/lib/models/Lead.ts  ← Database schema
src/app/api/leads/route.ts  ← API validation (Zod)
src/messages/pt-BR.json  ← Portuguese translations
src/messages/en.json  ← English translations`}</CodeBlock>

              <h3 className="mt-8 text-white font-semibold text-lg">{t("devStepsAddField")}</h3>
              <p className="text-[#999999] text-sm mb-2">{t("devStepsAddFieldDesc")}</p>
              <CodeBlock>{`// 1. src/config/onboarding-steps.ts — add to step fields
{
  id: 2,
  component: "StepContact",
  fields: ["email", "phone", "birthdate"],  // ← added
  requiredFields: ["email", "phone"],
}

// 2. onboarding/page.tsx — add to FormData interface
interface FormData {
  // ...existing fields
  birthdate: string;  // ← added
}

// 3. onboarding/page.tsx — add to initial state
const [form, setForm] = useState<FormData>({
  // ...existing fields
  birthdate: "",  // ← added
});

// 4. onboarding/page.tsx — add UI in step component
function StepContact({ form, errors, update, t }: StepProps) {
  return (
    <div>
      {/* ...existing fields */}
      <Field
        label={t("birthdateLabel")}
        type="date"
        value={form.birthdate}
        onChange={(v) => update("birthdate", v)}
        placeholder=""
      />
    </div>
  );
}

// 5. src/lib/models/Lead.ts — add to schema
birthdate: String,

// 6. src/app/api/leads/route.ts — add to updateSchema
birthdate: z.string().max(20).optional(),

// 7. src/messages/pt-BR.json + en.json
"birthdateLabel": "Data de nascimento"  // PT-BR
"birthdateLabel": "Date of birth"       // EN`}</CodeBlock>

              <h3 className="mt-8 text-white font-semibold text-lg">{t("devStepsAddStep")}</h3>
              <p className="text-[#999999] text-sm mb-2">{t("devStepsAddStepDesc")}</p>
              <CodeBlock>{`// 1. src/config/onboarding-steps.ts — add step definition
{
  id: 5,
  component: "StepMotivation",
  showStepNumber: true,
  displayNumber: 5,
  fields: ["motivation"],
  requiredFields: ["motivation"],
}

// 2. Update TOTAL_VISIBLE_STEPS if this is always shown
export const TOTAL_VISIBLE_STEPS = 11;  // was 10

// 3. Update getNextStep() and getPrevStep()
// 4. Create the component in onboarding/page.tsx
function StepMotivation({ form, update, t }: StepProps) {
  return (
    <div>
      <h2 className="text-3xl font-bold text-white">
        {t("motivationTitle")}
      </h2>
      <Field
        label={t("motivationLabel")}
        value={form.motivation}
        onChange={(v) => update("motivation", v)}
        placeholder={t("motivationPlaceholder")}
      />
    </div>
  );
}

// 5. Add to render switch in the main component
{step === 5 && <StepMotivation ... />}`}</CodeBlock>

              <h3 className="mt-8 text-white font-semibold text-lg">{t("devStepsRemove")}</h3>
              <p className="text-[#999999] text-sm mb-2">{t("devStepsRemoveDesc")}</p>
              <CodeBlock>{`// 1. Remove from STEPS array in onboarding-steps.ts
// 2. Update getNextStep()/getPrevStep() to skip it
// 3. Comment out or remove the component
// 4. Decrease TOTAL_VISIBLE_STEPS
// 5. (Optional) Clean up Lead model and Zod schema`}</CodeBlock>

              <Callout type="success" title={t("devStepsRulesTitle")}>
                <ul className="mt-2 space-y-1 list-disc list-inside">
                  <li>{t("devStepsRule1")}</li>
                  <li>{t("devStepsRule2")}</li>
                  <li>{t("devStepsRule3")}</li>
                  <li>{t("devStepsRule4")}</li>
                  <li>{t("devStepsRule5")}</li>
                </ul>
              </Callout>
            </DocSection>
          )}

          {mode === "developers" && active === "i18n" && (
            <DocSection icon={<Globe className="w-6 h-6" />} title={t("devI18nTitle")}>
              <p className="text-[#EDEDED] mb-4">{t("devI18nDesc")}</p>
              <CodeBlock>{`src/messages/
├── pt-BR.json   ← Portuguese (default)
└── en.json      ← English

# Adding a new locale (e.g. Spanish):
# 1. Create src/messages/es.json
# 2. Add "es" to src/i18n/routing.ts locales array
# 3. Add locale label in src/components/Navbar.tsx`}</CodeBlock>
              <p className="mt-4 text-[#999999] text-sm">{t("devI18nNote")}</p>
            </DocSection>
          )}

          {mode === "developers" && active === "testimonials" && (
            <DocSection icon={<FileText className="w-6 h-6" />} title={t("devTestimonialsTitle")}>
              <p className="text-[#EDEDED] mb-4">{t("devTestimonialsDesc")}</p>
              <CodeBlock>{`// Testimonials are in the i18n files:
// src/messages/pt-BR.json → "landing" section
// src/messages/en.json → "landing" section

// Keys to edit:
"testimonial1Quote": "Your testimonial text...",
"testimonial1Name": "Person Name",
"testimonial1Role": "Role — City, State",
// Repeat for testimonial2, 3, 4, 5

// To add/remove testimonials, edit:
// src/app/[locale]/page.tsx → testimonials array

// Testimonial photos:
// public/images/testimonial-1.jpg (etc.)
// Replace with your own photos (recommended: 80x80px)`}</CodeBlock>
            </DocSection>
          )}

          {mode === "developers" && active === "customize-links" && (
            <DocSection icon={<Settings className="w-6 h-6" />} title={t("devLinksTitle")}>
              <p className="text-[#EDEDED] mb-4">{t("devLinksDesc")}</p>

              <h3 className="mt-6 text-white font-semibold text-lg">{t("devLinksWelcomeTitle")}</h3>
              <p className="text-[#999999] text-sm mb-2">{t("devLinksWelcomeDesc")}</p>
              <CodeBlock>{`// src/app/[locale]/welcome/page.tsx

const SOCIAL_LINKS = [
  { key: "whatsapp", url: "https://chat.whatsapp.com/YOUR_GROUP", ... },
  { key: "discord",  url: "https://discord.gg/YOUR_SERVER", ... },
  { key: "twitter",  url: "https://x.com/YOUR_HANDLE", ... },
  { key: "telegram", url: "https://t.me/YOUR_CHANNEL", ... },
  { key: "instagram",url: "https://instagram.com/YOUR_PROFILE", ... },
  { key: "linkedin", url: "https://linkedin.com/company/YOUR_PAGE", ... },
];

// To add or remove a social link, edit this array.
// Each entry needs: key (for i18n), url, color (hex), icon (SVG path).`}</CodeBlock>

              <h3 className="mt-8 text-white font-semibold text-lg">{t("devLinksNextStepsTitle")}</h3>
              <p className="text-[#999999] text-sm mb-2">{t("devLinksNextStepsDesc")}</p>
              <CodeBlock>{`// src/app/[locale]/next-steps/page.tsx

// Wallet links (inside WalletsView):
const wallets = [
  { name: "Phantom",  url: "https://phantom.app/", ... },
  { name: "Backpack", url: "https://backpack.app/", ... },
  { name: "Solflare", url: "https://solflare.com/", ... },
  { name: "Jupiter",  url: "https://jup.ag/", ... },
];

// Bridge links (inside BridgeView):
href="https://jup.ag/onboard/debridge"
href="https://portalbridge.com/"

// Fiat on-ramp:
window.open("https://global.transak.com/", "_blank")`}</CodeBlock>
              <Callout type="info">{t("devLinksNote")}</Callout>
            </DocSection>
          )}

          {mode === "developers" && active === "stbr-members" && (
            <DocSection icon={<Users className="w-6 h-6" />} title={t("devMembersTitle")}>
              <p className="text-[#EDEDED] mb-4">{t("devMembersDesc")}</p>
              <CodeBlock>{`// src/lib/stbr-members.ts
// This list appears in onboarding step 3 ("referred by" dropdown)
// Replace with your own community members:

export const STBR_MEMBERS = [
  "Alice",
  "Bob",
  "Charlie",
  // ...add your members here
];`}</CodeBlock>
            </DocSection>
          )}

          {mode === "developers" && active === "security" && (
            <DocSection icon={<Shield className="w-6 h-6" />} title={t("devSecurityTitle")}>
              <p className="text-[#EDEDED] mb-6">{t("devSecurityDesc")}</p>
              <div className="space-y-2">
                {["devSecurityZod", "devSecurityRate", "devSecurityJwt", "devSecurityCsrf", "devSecurityBody", "devSecurityBcrypt", "devSecuritySession", "devSecurityFingerprint", "devSecurityMongo"].map((key) => (
                  <div key={key} className="flex items-start gap-2.5 text-[#EDEDED]">
                    <span className="text-[#14F195] mt-0.5 text-sm">✓</span>
                    <span className="text-sm">{t(key)}</span>
                  </div>
                ))}
              </div>
              <Callout type="warning" title={t("devSecurityBestPracticesTitle")}>
                <ul className="mt-2 space-y-1.5 list-disc list-inside text-sm">
                  <li>{t("devSecurityBP1")}</li>
                  <li>{t("devSecurityBP2")}</li>
                  <li>{t("devSecurityBP3")}</li>
                  <li>{t("devSecurityBP4")}</li>
                  <li>{t("devSecurityBP5")}</li>
                  <li>{t("devSecurityBP6")}</li>
                  <li>{t("devSecurityBP7")}</li>
                </ul>
              </Callout>
            </DocSection>
          )}

          {mode === "developers" && active === "lgpd" && (
            <DocSection icon={<FileText className="w-6 h-6" />} title={t("devLgpdTitle")}>
              <p className="text-[#EDEDED] mb-6">{t("devLgpdDesc")}</p>
              <div className="space-y-2">
                {["devLgpdItem1", "devLgpdItem2", "devLgpdItem3", "devLgpdItem4", "devLgpdItem5", "devLgpdItem6"].map((key) => (
                  <div key={key} className="flex items-start gap-2.5 text-[#EDEDED]">
                    <span className="text-[#14F195] mt-0.5 text-sm">✅</span>
                    <span className="text-sm">{t(key)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6 bg-[#0F1923] border border-[#14F195]/30 rounded-lg p-4">
                <p className="text-sm text-[#14F195]">{t("devLgpdNote")}</p>
              </div>
            </DocSection>
          )}

          {mode === "developers" && active === "deploy" && (
            <DocSection icon={<Rocket className="w-6 h-6" />} title={t("devDeployTitle")}>
              <p className="text-[#EDEDED] mb-4">{t("devDeployDesc")}</p>
              <ol className="list-decimal list-inside space-y-3 text-[#EDEDED]">
                <li>{t("devDeployStep1")}</li>
                <li>{t("devDeployStep2")}</li>
                <li>
                  {t("devDeployStep3")}
                  <CodeBlock>{`MONGODB_URI=mongodb+srv://...
JWT_SECRET=your-random-secret-min-32-chars
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...`}</CodeBlock>
                </li>
                <li>{t("devDeployStep4")}</li>
                <li>{t("devDeployStep5")}</li>
              </ol>
              <Callout type="success" title={t("devDeployTipsTitle")}>
                <ul className="mt-2 space-y-1 list-disc list-inside text-sm">
                  <li>{t("devDeployTip1")}</li>
                  <li>{t("devDeployTip2")}</li>
                  <li>{t("devDeployTip3")}</li>
                </ul>
              </Callout>
            </DocSection>
          )}

          {mode === "developers" && active === "no-rewards" && (
            <DocSection icon={<Settings className="w-6 h-6" />} title={t("devNoRewardsTitle")}>
              <p className="text-[#EDEDED] mb-4">{t("devNoRewardsDesc")}</p>
              <p className="text-[#999999] text-sm">{t("devNoRewardsFlow")}</p>
            </DocSection>
          )}

          {mode === "developers" && active === "api-reference" && (
            <DocSection icon={<Terminal className="w-6 h-6" />} title={t("devApiTitle")}>
              <p className="text-[#EDEDED] mb-6">{t("devApiDesc")}</p>
              <div className="space-y-3">
                <ApiEndpoint method="POST" path="/api/leads" desc={t("devApiLeadCreate")} auth={false} />
                <ApiEndpoint method="PUT" path="/api/leads" desc={t("devApiLeadUpdate")} auth={false} />
                <ApiEndpoint method="POST" path="/api/auth/login" desc={t("devApiLogin")} auth={false} />
                <ApiEndpoint method="POST" path="/api/auth/register" desc={t("devApiRegister")} auth={false} />
                <ApiEndpoint method="POST" path="/api/auth/logout" desc={t("devApiLogout")} auth={false} />
                <ApiEndpoint method="GET" path="/api/admin/leads" desc={t("devApiAdminLeads")} auth />
                <ApiEndpoint method="GET" path="/api/admin/stats" desc={t("devApiAdminStats")} auth />
                <ApiEndpoint method="POST" path="/api/admin/claims" desc={t("devApiAdminClaims")} auth />
                <ApiEndpoint method="POST" path="/api/admin/payments" desc={t("devApiAdminPayments")} auth />
                <ApiEndpoint method="GET" path="/api/admin/me" desc={t("devApiAdminMe")} auth />
                <ApiEndpoint method="POST" path="/api/claim" desc={t("devApiClaim")} auth={false} />
                <ApiEndpoint method="GET" path="/api/events" desc={t("devApiEvents")} auth={false} />
                <ApiEndpoint method="GET" path="/api/leaderboard" desc={t("devApiLeaderboard")} auth={false} />
                <ApiEndpoint method="POST" path="/api/track" desc={t("devApiTrack")} auth={false} />
              </div>
            </DocSection>
          )}

          {/* ═══ GUIDE SECTIONS ═══ */}

          {mode === "guides" && active === "guide-register" && (
            <DocSection icon={<Users className="w-6 h-6" />} title={t("guideRegisterTitle")}>
              <p className="text-[#EDEDED] mb-4">{t("guideRegisterDesc")}</p>
              <ol className="list-decimal list-inside space-y-3 text-[#EDEDED]">
                <li>{t("guideRegisterStep1")}</li>
                <li>{t("guideRegisterStep2")}</li>
                <li>{t("guideRegisterStep3")}</li>
                <li>{t("guideRegisterStep4")}</li>
              </ol>
            </DocSection>
          )}

          {mode === "guides" && active === "guide-referral" && (
            <DocSection icon={<Layout className="w-6 h-6" />} title={t("guideReferralTitle")}>
              <p className="text-[#EDEDED] mb-4">{t("guideReferralDesc")}</p>
              <CodeBlock>{`https://your-domain.com/onboarding?ref=your-username`}</CodeBlock>
              <p className="mt-4 text-[#999999] text-sm">{t("guideReferralTracking")}</p>
              <ul className="mt-2 space-y-1 text-[#999999] text-sm list-disc list-inside">
                <li>{t("guideReferralTrack1")}</li>
                <li>{t("guideReferralTrack2")}</li>
                <li>{t("guideReferralTrack3")}</li>
                <li>{t("guideReferralTrack4")}</li>
              </ul>
            </DocSection>
          )}

          {mode === "guides" && active === "guide-dashboard" && (
            <DocSection icon={<Layout className="w-6 h-6" />} title={t("guideDashboardTitle")}>
              <p className="text-[#EDEDED] mb-4">{t("guideDashboardDesc")}</p>
              <ul className="space-y-2 text-[#EDEDED] text-sm">
                {["guideDashboardItem1", "guideDashboardItem2", "guideDashboardItem3", "guideDashboardItem4"].map((key) => (
                  <li key={key} className="flex items-start gap-2">
                    <span className="text-[#14F195] mt-0.5">•</span>
                    {t(key)}
                  </li>
                ))}
              </ul>
              <Callout type="info">{t("guideDashboardPrivacy")}</Callout>
            </DocSection>
          )}

          {mode === "guides" && active === "guide-claims" && (
            <DocSection icon={<Settings className="w-6 h-6" />} title={t("guideClaimsTitle")}>
              <p className="text-[#EDEDED] mb-4">{t("guideClaimsDesc")}</p>
              <ol className="list-decimal list-inside space-y-3 text-[#EDEDED]">
                <li>{t("guideClaimsStep1")}</li>
                <li>{t("guideClaimsStep2")}</li>
                <li>{t("guideClaimsStep3")}</li>
                <li>{t("guideClaimsStep4")}</li>
              </ol>
              <p className="mt-4 text-[#999999] text-sm">{t("guideClaimsNote")}</p>
            </DocSection>
          )}

          {mode === "guides" && active === "guide-payments" && (
            <DocSection icon={<Key className="w-6 h-6" />} title={t("guidePaymentsTitle")}>
              <p className="text-[#EDEDED] mb-4">{t("guidePaymentsDesc")}</p>

              <h3 className="mt-2 text-white font-semibold text-lg">{t("guidePaymentsOption1Title")}</h3>
              <p className="text-[#999999] text-sm mb-2">{t("guidePaymentsOption1Desc")}</p>
              <ol className="list-decimal list-inside space-y-2 text-[#EDEDED] text-sm">
                <li>{t("guidePaymentsWalletStep1")}</li>
                <li>{t("guidePaymentsWalletStep2")}</li>
                <li>{t("guidePaymentsWalletStep3")}</li>
                <li>{t("guidePaymentsWalletStep4")}</li>
              </ol>

              <h3 className="mt-8 text-white font-semibold text-lg">{t("guidePaymentsOption2Title")}</h3>
              <p className="text-[#999999] text-sm mb-2">{t("guidePaymentsOption2Desc")}</p>
              <ol className="list-decimal list-inside space-y-2 text-[#EDEDED] text-sm">
                <li>{t("guidePaymentsManualStep1")}</li>
                <li>{t("guidePaymentsManualStep2")}</li>
                <li>{t("guidePaymentsManualStep3")}</li>
              </ol>

              <h3 className="mt-8 text-white font-semibold text-lg">{t("guidePaymentsBatchTitle")}</h3>
              <p className="text-[#999999] text-sm mb-2">{t("guidePaymentsBatchDesc")}</p>

              <Callout type="warning">{t("guidePaymentsVerification")}</Callout>
            </DocSection>
          )}

          {mode === "guides" && active === "guide-leaderboard" && (
            <DocSection icon={<Rocket className="w-6 h-6" />} title={t("guideLeaderboardTitle")}>
              <p className="text-[#EDEDED] mb-4">{t("guideLeaderboardDesc")}</p>
              <div className="bg-[#171E2B] border border-[#2A3344] rounded-lg p-4">
                <p className="text-sm text-[#EDEDED]">{t("guideLeaderboardScoring")}</p>
                <ul className="mt-2 text-sm text-[#999999] space-y-1 list-disc list-inside">
                  <li>{t("guideLeaderboardScore1")}</li>
                  <li>{t("guideLeaderboardScore2")}</li>
                </ul>
              </div>
            </DocSection>
          )}

        </div>
      </main>
    </div>
  );
}

/* ─── Sub-components ──────────────────────────────────────────────────────── */

function DocSection({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#2A3344]">
        <span className="text-[#14F195]">{icon}</span>
        <h1 className="text-2xl lg:text-3xl font-bold text-white tracking-tight">{title}</h1>
      </div>
      <div>{children}</div>
    </div>
  );
}

function CodeBlock({ children }: { children: string }) {
  return (
    <pre className="mt-3 mb-4 bg-[#0A101A] border border-[#2A3344] rounded-lg p-4 overflow-x-auto text-sm text-[#EDEDED] font-mono leading-relaxed">
      {children}
    </pre>
  );
}

function Callout({
  type,
  title,
  children,
}: {
  type: "info" | "warning" | "success";
  title?: string;
  children: React.ReactNode;
}) {
  const styles = {
    info: { border: "border-[#6BAFFC]/30", bg: "bg-[#6BAFFC]/5", icon: "💡", color: "text-[#6BAFFC]" },
    warning: { border: "border-[#FF9900]/30", bg: "bg-[#FF9900]/5", icon: "⚠️", color: "text-[#FF9900]" },
    success: { border: "border-[#14F195]/30", bg: "bg-[#14F195]/5", icon: "✅", color: "text-[#14F195]" },
  };
  const s = styles[type];
  return (
    <div className={`mt-4 mb-4 ${s.bg} border ${s.border} rounded-lg p-4`}>
      {title && (
        <p className={`text-sm font-medium ${s.color} flex items-center gap-2 mb-2`}>
          <span>{s.icon}</span> {title}
        </p>
      )}
      <div className="text-sm text-[#999999]">{children}</div>
    </div>
  );
}

function EnvVar({
  name,
  desc,
  example,
  required,
}: {
  name: string;
  desc: string;
  example: string;
  required?: boolean;
}) {
  return (
    <div className="bg-[#0A101A] border border-[#2A3344] rounded-lg p-4">
      <div className="flex items-center gap-2 mb-1">
        <code className="text-[#14F195] font-mono text-sm font-semibold">{name}</code>
        {required && (
          <span className="text-[10px] font-bold uppercase bg-[#E54B4B]/20 text-[#E54B4B] px-1.5 py-0.5 rounded">
            required
          </span>
        )}
      </div>
      <p className="text-[#999999] text-sm">{desc}</p>
      <code className="block mt-2 text-xs text-[#666666] font-mono break-all">{example}</code>
    </div>
  );
}

function ApiEndpoint({
  method,
  path,
  desc,
  auth,
}: {
  method: string;
  path: string;
  desc: string;
  auth: boolean;
}) {
  const methodColors: Record<string, string> = {
    GET: "text-[#6BAFFC] bg-[#6BAFFC]/10",
    POST: "text-[#14F195] bg-[#14F195]/10",
    PUT: "text-[#FF9900] bg-[#FF9900]/10",
    PATCH: "text-[#9945FF] bg-[#9945FF]/10",
    DELETE: "text-[#E54B4B] bg-[#E54B4B]/10",
  };
  return (
    <div className="flex items-start gap-3 p-3 bg-[#0A101A] border border-[#2A3344] rounded-lg">
      <span className={`text-xs font-bold px-2 py-1 rounded font-mono ${methodColors[method] || ""}`}>
        {method}
      </span>
      <div className="flex-1 min-w-0">
        <code className="text-sm text-white font-mono">{path}</code>
        <p className="text-xs text-[#999999] mt-0.5">{desc}</p>
      </div>
      {auth && (
        <span className="text-[10px] font-bold uppercase bg-[#FF9900]/20 text-[#FF9900] px-1.5 py-0.5 rounded whitespace-nowrap">
          auth
        </span>
      )}
    </div>
  );
}
