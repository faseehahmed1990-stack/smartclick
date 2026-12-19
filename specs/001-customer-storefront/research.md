# Phase 0 Research: SmartClick.pk Customer Storefront

**Date**: 2026-12-19  
**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

## Summary

No `NEEDS CLARIFICATION` items remain in Technical Context. Research confirms the
constitution-mandated stack and resolves implementation-safe patterns for all clarified
decisions: free delivery, any Pakistani city/address, local-format mobile validation
(`03XXXXXXXXX`), immediate stock reduction, on-screen confirmation only, persisted guest cart,
persisted confirmation snapshot on the same device, a 2–5 business day delivery estimate,
WhatsApp-only support contact, and no self-service order changes.

## Decisions

### 1. Application stack
- **Decision**: Next.js App Router + TypeScript + Tailwind CSS on Vercel.
- **Rationale**: Mandated by the constitution. App Router supports server-rendered catalog pages,
  route handlers/server mutations for order placement, and good mobile performance defaults.
- **Alternatives considered**: Separate SPA + API (rejected as unnecessary complexity for v1);
  Pages Router (rejected because App Router is the current default and fits server-first rendering).

### 2. Data and backend
- **Decision**: Supabase Postgres for catalog and orders; Supabase Storage for product images;
  Supabase JS/SSR clients. Server-only privileged operations use a service role key kept in
  environment variables.
- **Rationale**: Mandated by the constitution; managed Postgres fits relational catalog/order data;
  Row Level Security supports the security-first posture.
- **Behavior notes**:
  - Enable RLS on all tables with deny-by-default for orders/order_items: allow public `SELECT` only
    on active catalog rows (`products.is_active = true`), and grant no anon/authenticated write
    access to catalog or order tables.
  - Create two clients: a browser client using the publishable/anon key for catalog reads, and a
    server client marked `import "server-only"` using the secret/service-role key for order writes.
    Never import the admin client into a Client Component; never prefix a secret with `NEXT_PUBLIC_`.
  - Store secrets in Vercel Project Env Vars (separate Production/Preview/Development) and in local
    `.env.local`; keep `.env*` gitignored. Verify after build that no secret appears in the client bundle.
- **Alternatives considered**: Custom backend (rejected: overhead); local JSON/file storage
  (rejected: not durable or multi-user safe for orders); single service-role client everywhere
  (rejected: catastrophic RLS bypass exposure).

### 3. Order placement and stock integrity
- **Decision**: Place orders through a server-side mutation (Next.js route handler/server action)
  that validates input and calls a Postgres RPC (for example, `place_cod_order`) which, in one
  transaction, locks product rows (`SELECT ... FOR UPDATE`, ordered by id), verifies active status
  and sufficient stock, computes totals from database prices, inserts order and order-item
  snapshots, decrements stock, generates a unique order number, and returns the confirmation summary.
- **Rationale**: Satisfies FR-010/FR-015 by reducing stock immediately at valid order placement and
  prevents oversell/race conditions. Row locks protect the last item; database-sourced totals cannot
  be tampered with by the client. Server-side execution keeps secrets and business rules off the client.
- **Behavior notes**:
  - `RAISE EXCEPTION` on any failure so the whole transaction rolls back (no partial order or stock change).
  - Keep the order-placement RPC non-public: revoke `EXECUTE` from `PUBLIC`/`anon`/`authenticated` and
    invoke only through the server-only secret client. If `SECURITY DEFINER` is used, set
    `search_path = ''`, schema-qualify objects, and tightly restrict `EXECUTE`.
  - Recalculate prices/totals server-side; ignore client-submitted totals. Add a unique constraint
    on `order_number` and retry/generate in the database to avoid collisions under concurrency.
  - Add server-side rate limiting (IP/device), field-length/quantity caps, and an idempotency key for
    retries. Log failures without PII leakage.
- **Alternatives considered**: Client-direct inserts (rejected: exposes rules/keys and weak
  integrity); multiple client-side queries without a transaction (rejected: race/partial-write risk);
  optimistic stock versioning (rejected: more moving parts; still needs an atomic commit); payment-first
  flow (not applicable: COD only).

### 4. Guest cart persistence
- **Decision**: Persist the guest cart in browser-local storage under a versioned key such as
  `smartclick.cart.v1`. Store a minimal model: product id/slug, display snapshot, unit price
  snapshot, quantity, and image. Rehydrate on app load; revalidate lines against current
  catalog/stock/price when viewing the cart and before order placement.
- **Rationale**: Satisfies FR-008 and SC-008 (cart survives refresh/restart) without requiring
  accounts. `localStorage` is simple and appropriate for small cart payloads; revalidation prevents
  stale-price or stale-stock checkout.
- **Behavior notes**: Clear only on successful order placement or explicit removal. If a stored item
  is unavailable or changed, keep it visible but flag it, cap quantity to stock, and require user
  action before checkout. If storage is unavailable or full, fall back to in-memory state for the
  session and show a non-blocking notice.
- **Alternatives considered**: `sessionStorage` (rejected: fails browser-restart requirement);
  cookies (rejected: 4KB limit and request overhead); IndexedDB (rejected: over-engineered for a
  small cart); server-persisted carts (rejected: needs guest identity/session scope not in v1).

### 5. Confirmation snapshot persistence
- **Decision**: After successful order placement, save an immutable customer-facing confirmation
  snapshot in browser-local storage under a keyed entry such as
  `smartclick.order.<orderNumber>.v1`, with a `smartclick.lastOrder.v1` pointer for the common
  refresh case. Render `/order-confirmation/[orderNumber]` from this snapshot on the same device.
  Keep at least the latest order; a bounded recent-order list (for example, last 5 snapshots) is
  acceptable. If the snapshot is absent, show "order not found on this device" with a WhatsApp help
  link.
- **Rationale**: Satisfies FR-016 and SC-008 while honoring no-notifications and avoiding a public
  order-number lookup that could expose customer data. The snapshot is a display artifact, not an
  authoritative fulfillment record, and preserves exactly what the customer saw at placement.
- **Behavior notes**: Store snapshots at the same moment the order is accepted. Include only
  confirmation-needed data (order number, placement time, status label, item snapshot, PKR totals,
  delivery estimate, and customer-entered delivery details as needed for display). Do not store
  secrets, payment data, or privileged tokens. Clearing the cart MUST NOT clear the confirmation.
- **Alternatives considered**: Public order lookup by order number (rejected: order numbers are
  guessable and customer data exposure risk); encoded order data in the URL (rejected: leaks PII in
  history/referrers/logs); `sessionStorage` (rejected: fails reopen/restart case); IndexedDB
  (rejected: unnecessary for a single small snapshot).

### 6. Delivery estimate
- **Decision**: Display `Estimated delivery: 2–5 business days` on checkout and confirmation, with
  qualifier copy such as "Estimate only; business days after order confirmation. Actual delivery
  may vary." Do not compute or display a calendar promised-by date.
- **Rationale**: Resolves Business Q3 with a specific customer-facing expectation while preserving
  the assumption that no delivery-date guarantee is promised in v1. Fixed wording avoids false
  precision around weekends, holidays, and courier cutoffs.
- **Alternatives considered**: No timing information (rejected by clarified answer); specific
  calendar-date promise (rejected: unsupported guarantee and operational risk); wider vague ranges
  (rejected: conflicts with resolved 2–5 business day value).

### 7. WhatsApp-only support and order change boundary
- **Decision**: Show a single WhatsApp contact option in the global footer and a prominent WhatsApp
  help CTA in the order confirmation/help area and order-help error states. Use `https://wa.me/<E164_NUMBER>`
  with a prefilled message that includes the order number on confirmation (for example, "Hi
  SmartClick, I need help with order <ORDER_NUMBER>"). Do not show phone contacts or support hours
  in v1. Do not implement self-service order cancellation or edits; show copy such as "Need to
  cancel or change your order? Contact us on WhatsApp" and "We'll confirm if changes are possible."
- **Rationale**: Resolves Business Q7 and Q9. It gives customers a familiar support channel in
  Pakistan, reduces back-and-forth with prefilled context, and avoids new authorization and
  order-mutation requirements in the guest flow.
- **Alternatives considered**: Self-service cancellation/edit (rejected: requires identity proof,
  authorization, editable order states, stock/total recalculation, and concurrency handling out of
  v1 scope); floating WhatsApp FAB (rejected for v1: can obscure mobile CTAs/cart/checkout);
  phone/email support (rejected: adds unowned channels and conflicts with clarified answer).

### 8. Validation
- **Decision**: Use Zod schemas for checkout/cart payloads, shared between client (UX) and server
  (authoritative). Mobile rule: `^03\d{9}$` (local `03XXXXXXXXX`, 11 digits). Required fields: full
  name (2-100 chars), mobile, city (any Pakistani city), complete address (10-300 chars).
- **Rationale**: Clear, testable rule per clarification; shared schemas avoid duplicated logic. Server
  validation is authoritative because client checks are bypassable.
- **Behavior notes**: Accept user input containing spaces/dashes, strip non-digits, and optionally
  normalize a leading `+92`/`0092` country code to `0` before enforcing the regex. Store one canonical
  format (`03XXXXXXXXX`). On validation failure, associate errors with fields and focus the first
  invalid field; preserve entered form data.
- **Alternatives considered**: Ad-hoc regex checks spread across UI (rejected: inconsistent and
  error-prone); loose `\d+` (rejected: accepts invalid/foreign numbers); full libphonenumber rules
  (deferred: extra dependency; revisit if the business expands beyond Pakistan).

### 9. Pricing and totals
- **Decision**: Store and display prices as integer PKR. Order total = sum of line totals; delivery
  fee = 0 (free). Format PKR consistently across all customer-facing pages.
- **Rationale**: Spec clarifications require free delivery and PKR-only pricing; integer rupees
  avoid floating-point currency errors.
- **Alternatives considered**: Floating-point decimals (rejected: rounding risk); adding a delivery
  fee (rejected by clarification).

### 10. Confirmation identity
- **Decision**: Generate a unique, human-readable order number at creation (for example,
  `SC-YYYYMMDD-XXXXXX`). Store it on the order and in the local confirmation snapshot.
- **Rationale**: Satisfies FR-015/FR-016/SC-003 and gives support a reference customers can quote
  over WhatsApp.
- **Alternatives considered**: Internal numeric id only (rejected: less usable for customers and
  support).

### 11. Catalog management (v1 boundary)
- **Decision**: No public admin UI in this feature. Initial catalog is seeded/managed via Supabase
  dashboard or migration/seed SQL; the storefront reads published products only.
- **Rationale**: Catalog management is outside the customer-facing specification; this keeps v1
  focused and reduces security surface.
- **Alternatives considered**: Full admin CMS in v1 (rejected: out of scope).

### 12. Testing strategy
- **Decision**: Three layers: (1) Vitest + React Testing Library for pure logic and components
  (PKR formatting, Zod validation, cart/persistence helpers); (2) Playwright E2E for browse → PDP →
  cart persistence → checkout validation → COD order success → confirmation refresh, stock decrement,
  confirmation-snapshot absence, and support routing; (3) automated + manual accessibility checks
  across mobile/tablet/desktop. Run lint, typecheck, unit, and E2E checks in CI.
- **Rationale**: Constitution IV requires important features to be tested. E2E covers the critical
  revenue flow and newly persisted behaviors; fast unit/component tests cover formatting and validation
  edge cases; accessibility needs both automated rules and keyboard/visual checks.
- **Behavior notes**:
  - Configure Playwright `projects` for mobile/tablet/desktop viewports (for example, 390x844, 768x1024,
    1280x800), `trace: 'on-first-retry'`, and screenshots/video on failure. Tag tests `@smoke` (critical)
    vs `@regression`; gate PRs on smoke + unit + a11y smoke, with full regression nightly. Retries only
    for diagnosis, never to mask failures.
  - Run E2E against a seeded test environment with deterministic fixtures (known products, PKR prices,
    stock levels, categories) reset before the suite; assert stock at the DB/API boundary (`before - N`)
    rather than only in the UI, and confirm over-ordering is rejected with no negative stock.
  - Assert confirmation refresh renders the same snapshot, creates no duplicate order, and that
    back-navigation does not resubmit. Verify WhatsApp CTAs by checking `href`/prefilled message and
    safe external-link attributes rather than launching the external app.
  - Use `@axe-core/playwright` on key templates, failing on serious/critical violations; manually check
    tab order, focus visibility, labels/accessible names, `aria-describedby`/`aria-invalid` error
    association, and focus-to-first-invalid-field. Guard responsive overflow with
    `scrollWidth <= clientWidth + 1` at 320/390/768/1280 widths.
- **Alternatives considered**: Manual-only testing (rejected: regression risk); E2E-only (rejected:
  slow/flaky for currency/validation edge cases); unit-only (rejected: misses integration failures);
  axe-only (rejected: misses keyboard/focus/overflow realities); Cypress/Selenium (viable, but Playwright's
  device emulation and traces fit the responsive/COD requirements better).

## Resolved Clarifications

All clarified decisions are resolved and reflected in `spec.md`, including cart persistence,
confirmation refresh behavior, delivery estimate, WhatsApp contact, and no self-service order
changes. No `NEEDS CLARIFICATION` items remain. Low-impact business items deferred past v1 are
initial catalog size and returns/exchange policy; neither blocks design.
