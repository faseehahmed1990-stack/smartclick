# Tasks: SmartClick.pk Customer Storefront

**Input**: Design documents from `/specs/001-customer-storefront/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Required by constitution Principle IV. Test tasks are included for unit, integration,
and Playwright end-to-end coverage of critical customer flows and validation rules.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/`, `tests/`, `supabase/` at repository root
- Paths follow the structure defined in plan.md

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 Create Next.js App Router TypeScript project structure per plan in package.json, src/app/layout.tsx, src/app/page.tsx, src/styles/globals.css
- [ ] T002 Install and configure dependencies (Next.js, React, Tailwind CSS, Supabase JS/SSR, Zod, ESLint/Prettier) in package.json and package-lock.json
- [ ] T003 [P] Configure Tailwind CSS and global styles in tailwind.config.ts, postcss.config.mjs, and src/styles/globals.css
- [ ] T004 [P] Configure linting, formatting, and TypeScript strict settings in eslint.config.mjs, tsconfig.json, and .prettierrc
- [ ] T005 [P] Create environment variable template and gitignore rules in .env.example and .gitignore
- [ ] T006 [P] Create static asset directories and brand placeholders in public/images/.gitkeep
- [ ] T007 [P] Configure Vitest, React Testing Library, and unit/component test scripts (`test`, `test:watch`) in vitest.config.ts, tests/setup.ts, and package.json
- [ ] T008 [P] Configure Playwright end-to-end framework and scripts (`test:e2e`, `test:e2e:ui`) including mobile/tablet/desktop projects in playwright.config.ts and package.json
- [ ] T009 [P] Add test environment variables and test database reset guidance to .env.example and tests/README.md

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**CRITICAL**: No user story work can begin until this phase is complete

- [ ] T010 Create Supabase database migration for catalog/order schema and constraints in supabase/migrations/001_storefront_schema.sql (constraints per data-model.md: Category.id, Category.name, Category.slug, Category.description, Category.display_order, Category.is_active; Product.id, Product.category_id, Product.name, Product.slug, Product.description, Product.price_pkr, Product.stock_quantity, Product.is_active, Product.is_featured, Product.is_best_seller, Product.created_at; ProductImage.id, ProductImage.product_id, ProductImage.image_url, ProductImage.alt_text, ProductImage.sort_order; ProductSpecification.id, ProductSpecification.product_id, ProductSpecification.label, ProductSpecification.value, ProductSpecification.sort_order; Order.id, Order.order_number, Order.status, Order.payment_method, Order.customer_full_name, Order.customer_mobile, Order.city, Order.delivery_address, Order.subtotal_pkr, Order.delivery_fee_pkr, Order.total_pkr, Order.created_at; OrderItem.id, OrderItem.order_id, OrderItem.product_id, OrderItem.product_name, OrderItem.unit_price_pkr, OrderItem.quantity, OrderItem.line_total_pkr)
- [ ] T011 Create atomic order placement SQL function/transaction for stock check + order insert + stock decrement in supabase/migrations/002_place_order_function.sql (enforce data-model.md: Order.order_number, Order.status, Order.payment_method, OrderItem.quantity, OrderItem.line_total_pkr, Product.stock_quantity non-negative decrement, Pricing Rules, Status Rules)
- [ ] T012 [P] Create RLS policies for public catalog reads and server-only order writes in supabase/migrations/003_rls_policies.sql
- [ ] T013 [P] Create seed data for initial categories and sample products in supabase/seed.sql (include categories per data-model.md: Category.name/Category.slug for smart home gadgets, desk accessories, mobile accessories, home convenience products; include products across multiple price bands for min/max price filtering)
- [ ] T014 [P] Implement Supabase server/browser client helpers in src/lib/supabase/server.ts and src/lib/supabase/client.ts
- [ ] T015 [P] Define shared TypeScript domain types in src/types/index.ts (align fields with data-model.md: Category, Product, ProductImage, ProductSpecification, Order, OrderItem)
- [ ] T016 [P] Implement PKR formatting and mobile normalization helpers in src/lib/format.ts (format integer PKR values; normalize/validate per data-model.md: Order.customer_mobile)
- [ ] T017 [P] Implement base cart state and local-storage persistence in src/lib/cart/cart-store.ts (constraints per data-model.md: Cart.items, Cart.subtotal_pkr, Cart.total_pkr, CartItem.product_id, CartItem.slug, CartItem.name, CartItem.unit_price_pkr, CartItem.quantity, CartItem.image_url; pricing per data-model.md "Pricing Rules")
- [ ] T018 Implement shared layout shell (header, nav, footer, mobile menu container) in src/app/layout.tsx and src/components/layout/site-header.tsx and src/components/layout/site-footer.tsx
- [ ] T019 [P] Implement reusable UI states (loading, empty, error/retry) in src/components/ui/empty-state.tsx and src/components/ui/error-state.tsx

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Discover and Choose a Product (Priority: P1) 🎯 MVP

**Goal**: Let customers browse the homepage, find products by category/search/filter/sort, and view product details with clear PKR pricing and availability.

**Independent Test**: Open homepage, navigate to a category, search/filter/sort listings, and open a product detail page; confirm required content, PKR prices, availability, related products, and no-results/empty states without using cart/checkout.

### Tests for User Story 1

- [ ] T020 [P] [US1] Write unit tests for catalog query filtering/sorting, including category, name search, min/max PKR bounds, availability, and no-results behavior, in tests/unit/catalog-queries.test.ts
- [ ] T021 [P] [US1] Write component tests for product card availability/price display and product filters min/max price controls in tests/component/product-card.test.tsx and tests/component/product-filters.test.tsx
- [ ] T022 [US1] Write Playwright E2E test for product browsing: homepage → category → search → min/max price filter → sort → product detail, in tests/e2e/product-browsing.spec.ts

### Implementation for User Story 1

- [ ] T023 [P] [US1] Implement category and product catalog query functions in src/lib/catalog/queries.ts (use data-model.md: Category.id, Category.name, Category.slug, Category.display_order, Category.is_active, Product.id, Product.category_id, Product.name, Product.slug, Product.description, Product.price_pkr, Product.stock_quantity, Product.is_active, Product.is_featured, Product.is_best_seller; support contracts/storefront-contracts.md minPrice/maxPrice inclusive bounds)
- [ ] T024 [P] [US1] Implement product detail query including images/specs/related products in src/lib/catalog/product-detail.ts (use data-model.md: ProductImage.image_url, ProductImage.alt_text, ProductImage.sort_order, ProductSpecification.label, ProductSpecification.value, ProductSpecification.sort_order; related products MUST follow data-model.md "Related Products (v1)")
- [ ] T025 [P] [US1] Create homepage product/category UI components in src/components/catalog/category-card.tsx and src/components/catalog/product-card.tsx
- [ ] T026 [US1] Build homepage with branding, promo area, categories, featured and best-selling sections in src/app/page.tsx
- [ ] T027 [P] [US1] Build product listing filters/search/sort controls in src/components/catalog/product-filters.tsx with explicit minPrice/maxPrice PKR inputs and validation (min >= 0, max >= min when both provided)
- [ ] T028 [US1] Build products listing page with category/search/minPrice/maxPrice/filter/sort and empty states in src/app/products/page.tsx
- [ ] T029 [P] [US1] Build product detail UI components (gallery, specs, availability, related products) in src/components/product/product-gallery.tsx and src/components/product/product-specs.tsx and src/components/product/related-products.tsx
- [ ] T030 [US1] Build product detail page with Add to Cart action, unavailable-state handling, and related products from the same category excluding the current product in src/app/products/[slug]/page.tsx
- [ ] T031 [US1] Wire navigation search and category links to listing routes in src/components/layout/site-header.tsx and src/components/layout/search-bar.tsx

**Checkpoint**: User Story 1 is fully functional and testable independently (browse/discover/detail MVP)

---

## Phase 4: User Story 2 - Place a Cash-on-Delivery Order (Priority: P2)

**Goal**: Let customers add available products to cart, adjust quantities, complete COD checkout with valid Pakistani details, and receive an on-screen confirmation.

**Independent Test**: Add a product to cart, change quantity/remove item, submit valid checkout (`03XXXXXXXXX`, any Pakistani city/address), see confirmation with unique order number and correct PKR totals; verify invalid input, out-of-stock, and atomic stock-decrement cases are blocked or handled correctly.

### Tests for User Story 2

- [ ] T032 [P] [US2] Write unit tests for cart add/update/remove/quantity-cap and PKR subtotal/total calculations in tests/unit/cart-actions.test.ts
- [ ] T033 [P] [US2] Write unit tests for checkout validation rules (name 2-100 chars, mobile `^03\d{9}$`, city non-empty, address 10-300 chars, COD only) in tests/unit/checkout-validation.test.ts
- [ ] T034 [P] [US2] Write integration tests for POST /api/orders covering valid COD order, invalid input, insufficient stock, and rollback/no-partial-stock-decrement on failure in tests/unit/place-order.integration.test.ts
- [ ] T035 [P] [US2] Write Playwright E2E test for product → cart → COD checkout → order confirmation with PKR totals and unique order number in tests/e2e/checkout-flow.spec.ts
- [ ] T036 [US2] Write Playwright E2E tests for invalid checkout input and insufficient-stock checkout rejection in tests/e2e/checkout-errors.spec.ts

### Implementation for User Story 2

- [ ] T037 [P] [US2] Implement cart operations (add/update/remove/quantity cap) in src/lib/cart/cart-actions.ts (enforce data-model.md: Cart.items, CartItem.product_id, CartItem.slug, CartItem.name, CartItem.unit_price_pkr, CartItem.quantity, CartItem.image_url; keep Cart.subtotal_pkr and Cart.total_pkr consistent with data-model.md "Pricing Rules")
- [ ] T038 [P] [US2] Implement checkout input schema and field validation in src/lib/validation/checkout.ts (enforce data-model.md canonical customer fields: Order.customer_full_name 2-100 chars, Order.customer_mobile `03XXXXXXXXX`, Order.city non-empty, Order.delivery_address 10-300 chars, Order.payment_method COD only)
- [ ] T039 [P] [US2] Build cart UI components (line item, quantity controls, summary) in src/components/cart/cart-line-item.tsx and src/components/cart/cart-summary.tsx
- [ ] T040 [US2] Build cart page with update/remove/total behavior and empty-cart state in src/app/cart/page.tsx
- [ ] T041 [P] [US2] Build checkout form and order summary components in src/components/checkout/checkout-form.tsx and src/components/checkout/order-summary.tsx
- [ ] T042 [US2] Implement order placement service calling atomic DB transaction in src/lib/orders/place-order.ts (enforce data-model.md: Order.order_number, Order.status, Order.payment_method, Order.subtotal_pkr, Order.delivery_fee_pkr, Order.total_pkr, Order.created_at, OrderItem.order_id, OrderItem.product_id, OrderItem.product_name, OrderItem.unit_price_pkr, OrderItem.quantity, OrderItem.line_total_pkr, Product.stock_quantity; use data-model.md "Pricing Rules" and "Status Rules")
- [ ] T043 [US2] Implement POST order API route with server-side validation and error mapping in src/app/api/orders/route.ts (contract: contracts/storefront-contracts.md; enforce data-model.md: Order.customer_mobile, Order.customer_full_name, Order.city, Order.delivery_address, Order.payment_method, Order.status)
- [ ] T044 [US2] Build checkout page with COD-only submission, field-level errors, and server error handling in src/app/checkout/page.tsx
- [ ] T045 [US2] Build on-screen order confirmation page by order number in src/app/order-confirmation/[orderNumber]/page.tsx (show data-model.md: Order.order_number, Order.status displayed as customer-facing label `Order Placed`, Order.total_pkr, and order item snapshot fields OrderItem.product_name, OrderItem.unit_price_pkr, OrderItem.quantity, OrderItem.line_total_pkr)
- [ ] T046 [US2] Connect Add to Cart and cart indicator updates across product/header/cart flows in src/components/product/add-to-cart-button.tsx and src/components/layout/cart-indicator.tsx

**Checkpoint**: User Stories 1 AND 2 work independently; COD order placement and confirmation are functional

---

## Phase 5: User Story 3 - Use the Store Confidently on Any Device (Priority: P3)

**Goal**: Ensure the full browse-to-order experience is readable, accessible, and easy to use on mobile, tablet, and desktop.

**Independent Test**: Complete browse→product→cart→checkout→confirmation on small and large viewports; confirm no horizontal scroll/overlap, controls are tappable/labelled, keyboard focus is visible, and errors/empty states are clear.

### Tests for User Story 3

- [ ] T047 [US3] Write Playwright responsive-viewport tests for home/listing/product/cart/checkout/confirmation at mobile, tablet, and desktop viewports in tests/e2e/responsive-viewports.spec.ts
- [ ] T048 [US3] Write accessibility tests/checks for labels, keyboard focus, visible focus indicators, button/link names, and field-level errors in tests/e2e/accessibility.spec.ts

### Implementation for User Story 3

- [ ] T049 [P] [US3] Refine responsive header/navigation/search/mobile menu behavior in src/components/layout/site-header.tsx and src/components/layout/search-bar.tsx
- [ ] T050 [P] [US3] Refine responsive homepage and catalog grid/listing layouts in src/app/page.tsx and src/app/products/page.tsx and src/components/catalog/product-card.tsx
- [ ] T051 [P] [US3] Refine responsive product detail gallery/specs/related layout in src/app/products/[slug]/page.tsx and src/components/product/product-gallery.tsx
- [ ] T052 [P] [US3] Refine responsive cart and checkout forms/controls for touch and keyboard use in src/app/cart/page.tsx and src/app/checkout/page.tsx and src/components/checkout/checkout-form.tsx
- [ ] T053 [US3] Audit and fix accessibility semantics (labels, focus, errors, button/link names) across src/components/layout/site-header.tsx, src/components/catalog/product-filters.tsx, src/components/product/add-to-cart-button.tsx, src/components/cart/cart-line-item.tsx, and src/components/checkout/checkout-form.tsx
- [ ] T054 [US3] Optimize product image rendering/loading behavior in src/components/catalog/product-card.tsx and src/components/product/product-gallery.tsx and next.config.ts

**Checkpoint**: All user stories are independently functional and usable across mobile/tablet/desktop

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T055 [P] Add project documentation for setup, env vars, deployment, and test commands in README.md
- [ ] T056 [P] Add Vercel deployment configuration and image/domain settings in vercel.json and next.config.ts
- [ ] T057 Code cleanup and consistency pass across src/app/ and src/components/ and src/lib/
- [ ] T058 Run quickstart.md validation and record any fixes in specs/001-customer-storefront/quickstart.md
- [ ] T059 Verify constitution/security checks (no secrets, COD-only, PKR, stock/validation rules) against specs/001-customer-storefront/checklists/requirements.md

---

## Phase 7: Success Criteria Verification

**Purpose**: Explicitly verify the measurable outcomes SC-001 through SC-007 from spec.md

- [ ] T060 [P] Verify SC-001 (90% of test users find a product via category/search and open details in under 1 minute) with a timed usability check and results recorded in tests/reports/sc-001.md
- [ ] T061 [P] Verify SC-002 (90% of test users complete purchase from product page to confirmation in under 3 minutes with details ready) with a timed usability check and results recorded in tests/reports/sc-002.md
- [ ] T062 [P] Verify SC-003 (100% successful orders show unique order number and accurate item/total summary matching checkout) via E2E/order API assertions in tests/e2e/checkout-flow.spec.ts and tests/unit/place-order.integration.test.ts
- [ ] T063 [P] Verify SC-004 (100% invalid/missing-field checkouts blocked with field-level guidance) via validation unit tests and E2E assertions in tests/unit/checkout-validation.test.ts and tests/e2e/checkout-errors.spec.ts
- [ ] T064 [P] Verify SC-005 (95% primary customer-flow interactions complete successfully without assistance) with a recorded acceptance run in tests/reports/sc-005.md
- [ ] T065 [P] Verify SC-006 (all primary pages/actions usable on mobile/tablet/desktop with no blocked controls or horizontal scrolling) via tests/e2e/responsive-viewports.spec.ts and results recorded in tests/reports/sc-006.md
- [ ] T066 [P] Verify SC-007 (100% displayed prices use PKR with consistent formatting) via component/unit assertions and E2E assertions in tests/unit/format.test.ts, tests/component/product-card.test.tsx, and tests/e2e/checkout-flow.spec.ts

**Checkpoint**: All FRs and SCs have explicit implementation or verification coverage; critical tests pass before implementation is considered complete.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Foundational completion - MVP
- **User Story 2 (Phase 4)**: Depends on Foundational completion; integrates with US1 catalog/cart entry points but remains independently testable
- **User Story 3 (Phase 5)**: Depends on US1 and US2 UI surfaces existing; refines them without changing business behavior
- **Polish (Phase 6)**: Depends on all desired user stories being complete
- **Success Criteria Verification (Phase 7)**: Depends on Stories 1-3 and Polish completion

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - no dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - uses catalog/product data and Add to Cart entry from US1; independently testable once cart/checkout routes work
- **User Story 3 (P3)**: Can start after US1/US2 pages exist - independently testable as responsive/a11y acceptance pass

### Within Each User Story

- Tests are written first and MUST fail before implementation where practical
- Models/schema/types before services/queries
- Services/queries before pages
- Core implementation before integration/refinement
- Story complete before moving to next priority

### Dependency Graph (User Story Completion Order)

```text
Phase 1 (Setup + test tooling)
  -> Phase 2 (Foundational)
      -> US1 (P1, MVP: Discover/Choose Product)
          -> US2 (P2: Cart + COD Checkout + Confirmation)
              -> US3 (P3: Responsive/A11y confidence across full flow)
                  -> Polish
                      -> SC Verification
```

### Parallel Opportunities

- Setup: T003-T009 can run in parallel after T001/T002.
- Foundational: T012-T017 and T019 can run in parallel after T010/T011 schema decisions.
- US1 tests: T020 and T021 can run in parallel before implementation; T022 after pages exist.
- US1 implementation: T023-T025, T027, and T029 can run in parallel; then T026/T028/T030/T031.
- US2 tests: T032-T034 can run in parallel before implementation; T035/T036 after pages exist.
- US2 implementation: T037-T039 and T041 can run in parallel; then T040/T042/T043/T044/T045/T046.
- US3: T047-T048 test design can run in parallel; T049-T052 can run in parallel; then T053/T054.
- Polish: T055 and T056 can run in parallel.
- SC Verification: T060-T066 can run in parallel after their target artifacts are complete.

---

## Parallel Example: User Story 1

```text
# Parallel test-first prep for US1:
T020 [US1] Catalog filtering/sorting unit tests in tests/unit/catalog-queries.test.ts
T021 [US1] Product card/filter component tests in tests/component/product-card.test.tsx and tests/component/product-filters.test.tsx

# Parallel model/query/UI prep for US1:
T023 [US1] Catalog query functions in src/lib/catalog/queries.ts
T024 [US1] Product detail query in src/lib/catalog/product-detail.ts
T025 [US1] Category/product card components in src/components/catalog/category-card.tsx and src/components/catalog/product-card.tsx
T027 [US1] Filters/search/sort controls in src/components/catalog/product-filters.tsx
T029 [US1] Product detail UI components in src/components/product/product-gallery.tsx etc.

# Then integrate pages:
T026 [US1] Homepage in src/app/page.tsx
T028 [US1] Listing page in src/app/products/page.tsx
T030 [US1] Product detail page in src/app/products/[slug]/page.tsx
T022 [US1] Product browsing E2E in tests/e2e/product-browsing.spec.ts
```

## Parallel Example: User Story 2

```text
# Parallel test-first prep for US2:
T032 [US2] Cart logic tests in tests/unit/cart-actions.test.ts
T033 [US2] Checkout validation tests in tests/unit/checkout-validation.test.ts
T034 [US2] Order integration tests in tests/unit/place-order.integration.test.ts

# Parallel cart/checkout prep for US2:
T037 [US2] Cart actions in src/lib/cart/cart-actions.ts
T038 [US2] Checkout validation in src/lib/validation/checkout.ts
T039 [US2] Cart UI components in src/components/cart/cart-line-item.tsx and src/components/cart/cart-summary.tsx
T041 [US2] Checkout UI components in src/components/checkout/checkout-form.tsx and src/components/checkout/order-summary.tsx

# Then integrate flow:
T040 [US2] Cart page in src/app/cart/page.tsx
T042 [US2] Order placement service in src/lib/orders/place-order.ts
T043 [US2] Order API route in src/app/api/orders/route.ts
T044 [US2] Checkout page in src/app/checkout/page.tsx
T045 [US2] Confirmation page in src/app/order-confirmation/[orderNumber]/page.tsx
T035/T036 [US2] Checkout E2E and error E2E in tests/e2e/
```

## Parallel Example: User Story 3

```text
# Parallel responsive/a11y tests and refinements:
T047 [US3] Responsive viewport tests in tests/e2e/responsive-viewports.spec.ts
T048 [US3] Accessibility tests in tests/e2e/accessibility.spec.ts
T049 [US3] Header/search in src/components/layout/site-header.tsx and src/components/layout/search-bar.tsx
T050 [US3] Homepage/listing in src/app/page.tsx and src/app/products/page.tsx
T051 [US3] Product detail in src/app/products/[slug]/page.tsx
T052 [US3] Cart/checkout in src/app/cart/page.tsx and src/app/checkout/page.tsx
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup and test tooling
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Run T020-T022 and quickstart scenarios 1-3
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP)
3. Add User Story 2 → Test independently → Deploy/Demo (core revenue flow)
4. Add User Story 3 → Test independently → Deploy/Demo (mobile/accessibility hardening)
5. Complete Polish → Complete SC Verification
6. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1
   - Developer B: User Story 2 (after US1 cart entry points/contracts are ready)
   - Developer C: User Story 3 (after US1/US2 UI surfaces exist)
3. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Tests are required by constitution; write tests first and ensure they fail before implementation where practical
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
