# Niyojan Static Website & Interactive Demo

Production-quality, mobile-first static SaaS website and browser-only interactive product demo for **Niyojan** (*Every Worker. Every Day. Every Rupee.*).

## Tech Stack

- **Framework**: Next.js 15 (App Router, `output: 'export'`)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Charts**: Recharts
- **Forms & Validation**: React Hook Form + Zod
- **State (Interactive Demo)**: Zustand (100% client-side, local sample data)

## Getting Started

```bash
cd website
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Static Build & Verification

```bash
npm run typecheck
npm run lint
npm run build
```

`npm run build` outputs a pure static site to `website/out/` that can be deployed to Cloudflare Pages, Vercel Static, Netlify, GitHub Pages, or any static file server.

## Routes

- `/` — Homepage
- `/features` — Complete feature overview
- `/demo` — Interactive browser-only product demo (Overview, Workers, Attendance, Wages & Advances, Company Billing, Expenses, Projects, Reports)
- `/about` — About Niyojan
- `/faq` — Frequently asked questions
- `/download` — Download Android APK & platform availability

## Where to Update Configuration

- **APK Download URL, Version, File Size & Release Date**: [`lib/download-config.ts`](lib/download-config.ts)
- **Site Domain, Navigation Links & Brand Constants**: [`lib/constants.ts`](lib/constants.ts)
- **Brand Colours**: [`app/globals.css`](app/globals.css) and [`tailwind.config.ts`](tailwind.config.ts)
- **Logo & App Icon**: [`public/logo/logo.png`](public/logo/logo.png) and [`public/icon.png`](public/icon.png) (rendered via [`components/brand/Logo.tsx`](components/brand/Logo.tsx))
- **Demo Sample Data**: `data/demo-*.ts`
