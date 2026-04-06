# Solana Onboarding — Tech Stack & Deployment Guide

> Multi-language onboarding website that guides new users into the Solana ecosystem.

---

## Runtime

| Tool        | Version   |
|-------------|-----------|
| **Node.js** | >= 22.x   |
| **npm**     | >= 10.x   |

---

## Framework & UI

| Package            | Version  | Purpose                                   |
|--------------------|----------|-------------------------------------------|
| **Next.js**        | 16.x     | Full-stack React framework (App Router)   |
| **React**          | 19.x     | UI library                                |
| **React DOM**      | 19.x     | React DOM renderer                        |
| **TypeScript**     | 5.x      | Type-safe JavaScript                      |
| **Tailwind CSS**   | 3.4.x    | Utility-first CSS framework               |
| **Lucide React**   | latest   | Icon library                              |

---

## i18n

| Package            | Version  | Purpose                                   |
|--------------------|----------|-------------------------------------------|
| **next-intl**      | latest   | Internationalization for Next.js App Router |

- Default locale: `pt-BR`
- Supported locales: `pt-BR`, `en`
- Language switcher in the top navbar (globe icon + dropdown)

---

## Backend Services (all run inside Next.js API Routes)

| Package              | Version  | Purpose                                    |
|----------------------|----------|--------------------------------------------|
| **Mongoose**         | 8.x      | MongoDB ODM                                |
| **Zod**              | 3.x      | Schema validation for API inputs           |
| **bcryptjs**         | 2.x      | Password hashing for admin auth            |
| **jose**             | 5.x      | JWT token creation/verification (admin sessions) |

---

## External Services

### 1. MongoDB Atlas (Database)

- **Collections**: `onboarding`, `admins`, `click_events`
- Setup:
  1. Create free cluster at https://cloud.mongodb.com
  2. Create database user and whitelist IP (`0.0.0.0/0` for dev)
  3. Copy connection string into `MONGODB_URI` in `.env.local`

### 2. Discord Webhook (Lead Notifications)

- Sends a formatted embed to a Discord channel when a new lead is submitted.
- Setup:
  1. In your Discord server, go to Channel Settings → Integrations → Webhooks
  2. Create webhook, copy URL
  3. Set `DISCORD_WEBHOOK_URL` in `.env.local`

---

## Environment Variables (`.env.local`)

```env
# MongoDB Atlas
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/solana-onboarding?retryWrites=true&w=majority

# Discord Webhook
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...

# Admin Auth
JWT_SECRET=<random-secret-min-32-chars>
```

---

## Project Structure

```
src/
├── app/
│   └── [locale]/
│       ├── page.tsx                 # Landing page (hero + companies + opportunities + CTA)
│       ├── layout.tsx               # Root layout with navbar + language switcher
│       ├── onboarding/
│       │   └── page.tsx             # Multi-step lead capture wizard
│       ├── welcome/
│       │   └── page.tsx             # Post-onboarding social links page
│       ├── next-steps/
│       │   └── page.tsx             # Wallet, bridge, fiat on-ramp guides
│       └── onboarding_details/
│           └── page.tsx             # Admin panel (auth required)
├── app/
│   └── api/
│       ├── leads/                   # CRUD leads
│       ├── auth/                    # Admin login/logout
│       ├── admin/                   # Admin-only endpoints
│       ├── track/                   # Click event tracking
│       └── webhook/                 # Discord notification
├── components/                      # Shared UI components
├── lib/
│   ├── models/                      # Mongoose models (Lead, Admin, ClickEvent)
│   ├── db.ts                        # MongoDB connection singleton
│   ├── discord.ts                   # Discord webhook helper
│   ├── auth.ts                      # JWT helpers (sign, verify)
│   └── validations.ts              # Zod schemas
├── messages/
│   ├── pt-BR.json                   # Portuguese (default)
│   └── en.json                      # English
├── middleware.ts                     # Locale routing + admin auth check
└── i18n/
    └── request.ts                   # next-intl config
```

---

## Commands

```bash
# Install dependencies
npm install

# Development (with Turbopack)
npm run dev
# → http://localhost:3000

# Production build
npm run build

# Start production server
npm start

# Lint
npm run lint
```

---

## Deployment (Vercel — recommended)

1. Push repo to GitHub
2. Import project at https://vercel.com/new
3. Set all environment variables from `.env.local` in Vercel dashboard
4. Deploy — Vercel auto-detects Next.js

---

## Key Architecture Decisions

- **Unified Next.js** — No separate backend. API routes handle all server logic.
- **No Supabase** — Admin auth uses MongoDB `admins` collection + bcrypt + JWT.
- **Mobile-first** — All layouts designed for mobile, fully responsive on desktop.
- **Progressive lead capture** — Data saved at each step so partial leads are not lost.
- **White-label ready** — Config-based branding (future roadmap).
