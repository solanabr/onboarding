# Project Guidelines — Solana Onboarding

## Important: Next.js Version

This project uses Next.js 16 which has breaking changes — APIs, conventions, and file structure may differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

## Project Overview

Multi-language, white-labelable onboarding website that guides new users into the Solana ecosystem through a step-by-step flow. Captures leads, qualifies them, and directs them to wallets, bridges, and fiat on-ramps.

## Mandatory Pre-Work

Before writing ANY code, the agent MUST:

1. **Read all skills**: Load and read every available SKILL.md file before starting work.
2. **Read the tech stack**: Read `.github/TECH_STACK.md` to understand allowed packages and architecture.
3. **Read visual identity**: Read `.github/visual_identity.md` and follow all design rules strictly.

## Mandatory Post-Work

After completing ANY code change, the agent MUST:

1. **Update `.github/updates.md`**: Append a dated entry to `.github/updates.md` describing what was changed, added, or fixed. Create the file if it doesn't exist. Format:
   ```
   ## YYYY-MM-DD
   - Description of change
   ```

## Tech Stack

- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript
- **Styling**: Tailwind CSS 3.4 — follow `.github/visual_identity.md` strictly (Solana dark theme: #0A101A bg, white text, #14F195 green CTA buttons, zero gradients)
- **Icons**: Lucide React
- **Database**: MongoDB via Mongoose
- **i18n**: next-intl — default locale `pt-BR`, supported: `en`
- **Auth (admin)**: MongoDB `admins` collection + bcrypt + JWT (no Supabase)
- **Notifications**: Discord webhook for new leads
- **Deployment**: Vercel

## Architecture

- Unified Next.js — no separate backend. API routes handle all server logic.
- App Router with `[locale]` dynamic segment for i18n.
- All pages must support PT-BR and EN via next-intl message files.
- Language selector in the top navbar — globe icon with dropdown.
- The onboarding flow uses a multi-step wizard pattern without showing total step count.
- Lead data is captured progressively (personal → socials → intent → qualification).
- Admin panel at `/onboarding_details` requires JWT auth backed by MongoDB `admins` collection.

## Code Conventions

- Use TypeScript strict mode. No `any` types.
- Use server components by default; client components only when needed (interactivity, hooks).
- API routes validate all input. Use Zod for schema validation.
- Mongoose models go in `src/lib/models/`.
- All user-facing strings must use next-intl `useTranslations()` — never hardcode text.
- Tailwind only — no CSS modules, no styled-components.
- All form inputs must have proper labels and ARIA attributes for accessibility.
- Admin routes must check JWT in middleware AND in the API handler (defense in depth).

## File Structure Convention

```
src/
├── app/
│   └── [locale]/
│       ├── page.tsx                 # Landing page (hero + companies + jobs + CTA)
│       ├── onboarding/              # Multi-step lead capture flow
│       ├── welcome/                 # Post-onboarding social links page
│       ├── next-steps/              # Wallet, bridge, fiat on-ramp guides
│       └── onboarding_details/      # Admin panel (auth required)
├── components/                      # Shared UI components
├── lib/
│   ├── models/                      # Mongoose models
│   ├── db.ts                        # MongoDB connection
│   └── discord.ts                   # Discord webhook helper
├── messages/                        # i18n JSON files (pt-BR.json, en.json)
└── proxy.ts                         # Auth + locale routing (Next.js 16 proxy, replaces middleware.ts)
```

## Security Rules

- Never expose MongoDB connection strings or API keys on the client.
- Admin panel (`/onboarding_details`) must be behind JWT auth with server-side verification.
- Admin passwords must be hashed with bcrypt before storing.
- Rate-limit the lead submission API endpoint.
- Sanitize all user input before storing in MongoDB.
- CSRF protection on all mutation endpoints.
- Never trust client-side data for authorization decisions.
