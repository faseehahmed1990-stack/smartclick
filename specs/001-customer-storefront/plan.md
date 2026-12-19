# Implementation Plan: SmartClick.pk Customer Storefront

**Branch**: `001-customer-storefront` | **Date**: 2026-12-19 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-customer-storefront/spec.md`

## Summary

Deliver the initial SmartClick.pk customer storefront: a responsive, English-language shopping
experience for Pakistani customers to discover products (smart home gadgets, desk accessories,
mobile accessories, home convenience products), manage a persisted guest cart, and place
Cash-on-Delivery orders with on-screen confirmation. Technical approach (per constitution): a
Next.js App Router TypeScript web application styled with Tailwind CSS, using Supabase (Postgres
+ Row Level Security + server-side access) for catalog and order data, deployed on Vercel, with PKR
pricing, free delivery, local-format mobile validation (`03XXXXXXXXX`), immediate stock reduction,
a displayed 2–5 business day delivery estimate, WhatsApp-only support contact, and no self-service
order cancellation or changes.

**Implementation status note**: The deliverable currently built and runnable locally is a
no-backend demo prototype. Catalog data ships in TypeScript data files; cart and order state are
held in browser `localStorage` on the same device. No Supabase project, server-side order RPC, or
Vercel deployment is provisioned. This is an explicit user requirement for the demo and is recorded
as a documented exception under Complexity Tracking. The Supabase/Vercel architecture described in
this plan remains the production target for the specified feature; the demo intentionally defers
those server-side and deployment pieces rather than abandoning them.

## Technical Context

**Language/Version**: TypeScript 5.x (strict) on Node.js 20 LTS  
**Primary Dependencies**: Next.js (App Router), React, Tailwind CSS, Supabase JS/SSR clients,
Zod (input validation), ESLint/Prettier  
**Storage**: Supabase Postgres (products, categories, orders, order_items); Supabase Storage for
product images; browser-local storage for guest cart and customer-facing confirmation snapshots;
no local database files committed  
**Testing**: Vitest + React Testing Library (unit/component), Playwright (end-to-end critical
flows), ESLint + TypeScript typecheck (`tsc --noEmit`) as CI gates  
**Target Platform**: Vercel (web), modern mobile/desktop browsers (Chrome, Safari, Edge, Firefox;
current and previous major versions)  
**Performance Goals**: Meet spec SC-001/SC-002 user timings (90% find a product and open its detail
in <1 minute; 90% complete purchase in <3 minutes); on a simulated mobile 4G profile,
home/listing/product pages reach Largest Contentful Paint <=2.5 s at the 75th percentile in
performance validation; product/category pages render meaningful content with optimized,
lazy-loaded images; cart/checkout controls show visible feedback within 200 ms of user input;
persisted cart and confirmation state restores without visible layout shift on refresh  
**Constraints**: PKR only; COD only (no online payment gateways); free delivery; accept any
Pakistani city/address at checkout (no service-area block); mobile format `03XXXXXXXXX`; stock
reduced immediately on valid order placement; on-screen confirmation only; cart and confirmation
persist on the same device/browser; 2–5 business day delivery estimate shown at checkout and
confirmation but not a delivery guarantee; WhatsApp contact only in footer and confirmation/help
area; no self-service order cancellation or changes; no secrets in client/logs/repo;
WCAG-conscious accessible controls/labels/focus; English only (v1)  
**Scale/Scope**: Initial launch catalog not fixed in v1 (plan for dozens to low-hundreds of SKUs),
bursty storefront traffic, single-storefront customer flow (home, listing, product detail, cart,
checkout, confirmation) plus minimal internal catalog seeding path

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Gate | Status |
|-----------|------|--------|
| I. Customer-First Experience | Mobile-responsive browse→cart→checkout; guest cart and confirmation survive refresh; clear delivery estimate and WhatsApp help path; no unnecessary order-edit flow | PASS |
| II. Security First | No secrets in source/client/logs; env vars for Supabase keys; server-only service role; RLS on tables; no public order lookup by order number; local confirmation snapshot contains display data only; inputs validated | PASS |
| III. Maintainable Architecture | Single Next.js app, modular `src/` structure, typed models/validation, shared persistence helpers, no speculative abstractions | PASS |
| IV. Quality and Testing | Unit/component + E2E for browse, cart persistence, checkout, confirmation refresh, stock/validation errors, delivery estimate, support routing; errors fixed not hidden | PASS |
| V. Performance and Accessibility | Optimized images (`next/image`), responsive Tailwind layouts, semantic/labelled controls, keyboard/focus support, no layout shift on restore | PASS |
| VI. Business Practicality | PKR, any Pakistani city/address, COD only, no online gateway, free delivery, 2–5 business day estimate, on-screen confirmation, WhatsApp support | PASS |
| Technical Constraints | Next.js, TypeScript, Tailwind CSS required; Supabase, Vercel, and env secrets mandated by constitution for production | EXCEPTION (demo phase) |

**Gate result (pre-research): PASS — no violations in the planned production design.**  
**Gate result (post-design): PASS with one documented exception.** The production design uses a
server-side atomic order transaction, RLS-safe public catalog reads, server-only secrets, local
customer-facing persistence for guest cart/confirmation, no public order lookup, and no out-of-scope
order-cancellation channels. The currently built demo deliberately omits Supabase/Vercel/backend
integration per explicit user direction; see Complexity Tracking.

## Project Structure

### Documentation (this feature)

```text
specs/001-customer-storefront/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   └── storefront-contracts.md
├── checklists/
│   └── requirements.md
└── tasks.md             # Phase 2 output (/speckit.tasks - NOT created here)
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                    # Homepage
│   ├── products/
│   │   ├── page.tsx                # Listing/search/filter/sort
│   │   └── [slug]/page.tsx         # Product detail
│   ├── cart/
│   │   └── page.tsx
│   ├── checkout/
│   │   └── page.tsx
│   ├── order-confirmation/
│   │   └── [orderNumber]/page.tsx
│   └── api/
│       └── orders/route.ts         # Order placement mutation
├── components/
│   ├── layout/
│   ├── catalog/
│   ├── product/
│   ├── cart/
│   ├── checkout/
│   └── order/
├── lib/
│   ├── supabase/
│   ├── catalog/
│   ├── cart/
│   ├── orders/
│   ├── persistence/
│   │   ├── cart.ts
│   │   └── confirmation.ts
│   ├── validation/
│   └── format.ts
├── types/
│   └── index.ts
└── styles/
    └── globals.css

public/
└── images/

tests/
├── unit/
├── component/
└── e2e/

supabase/
├── migrations/
└── seed.sql

.env.example
```

**Structure Decision**: Single Next.js web application at repository root. No separate backend
project; server-side logic uses Next.js route handlers/server operations and Supabase. Guest cart
and confirmation snapshot helpers live under `lib/persistence` because they are client-side display
state, not authoritative backend records.

**Demo vs. target structure**: The locally runnable demo currently contains the app, components,
catalog data, cart/checkout/order helpers, and public images under `src/` and `public/`. The
`supabase/`, `.env.example`, `src/lib/supabase/`, and `src/app/api/orders/` entries above describe
the production target and are intentionally not provisioned in the demo.

## Complexity Tracking

> One documented exception applies to the current demo deliverable; the planned production
> architecture has no violations.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Technical Constraints: Supabase Postgres/Storage, server-only secret handling, and Vercel deployment | The user explicitly requires a self-contained, no-backend demo storefront that runs locally with `npm run dev`; the catalog ships in code and cart/order state is kept in browser `localStorage` on the same device | Provisioning Supabase credentials, migrations/RPC, and a Vercel project adds operational ownership and external dependencies outside the demo scope; the production backend is retained as the target architecture and deferred, not abandoned |
