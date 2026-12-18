# Meerzad App

A web application built with **Next.js (App Router)**, **TypeScript**, and **Supabase**, combining an AI assistant workflow (`MeerzadAgentWidget`) with operational order management (`PurchaseOrdersAndDelivery`)[span_3](start_span)[span_3](end_span)[span_4](start_span)[span_4](end_span).

## Key UI/UX & Product Areas
- **Purchase Orders & Delivery (`src/components/PurchaseOrdersAndDelivery.tsx`):** Order tracking, status clarity, and operational workflows[span_5](start_span)[span_5](end_span)[span_6](start_span)[span_6](end_span).
- **AI Agent Assistant (`src/components/MeerzadAgentWidget.tsx` & `src/app/api/agent/route.ts`):** Conversational actions backed by tool definitions in `src/lib/agent-tools.ts` and data helpers in `src/lib/meerzad-data.ts`[span_7](start_span)[span_7](end_span)[span_8](start_span)[span_8](end_span).
- **Design System & Foundation:** Global styling and layout in `src/app/globals.css` and `src/app/layout.tsx`, with font optimization via [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) ([Geist](https://vercel.com/font))[span_9](start_span)[span_9](end_span)[span_10](start_span)[span_10](end_span).

## Getting Started

First, install dependencies and configure local environment variables in `.env.local` (never commit real secrets)[span_11](start_span)[span_11](end_span)[span_12](start_span)[span_12](end_span):

```bash
npm install
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev