# Storefront Contracts: SmartClick.pk Customer Storefront

**Date**: 2026-12-19  
**Spec**: [spec.md](./spec.md) | **Data Model**: [data-model.md](../data-model.md)

This document defines user-facing routes, client persistence behavior, support routing, and server
mutation contracts for the initial customer storefront. It is implementation-guiding, not an
invitation to expose secrets or admin capabilities.

Canonical field validation, pricing, related-product, and status rules are defined in
`data-model.md` under "Canonical Validation Rules". This contract references those rules instead
of restating them.

## 1. Page Routes (Public)

| Route | Purpose | Key Inputs | Success Outcome |
|---|---|---|---|
| `/` | Homepage | none | Shows branding, nav, search, banners, categories, featured/best-selling products, and WhatsApp contact |
| `/products` | Product listing | `q` (search), `category` (slug), `sort`, `availability` (optional), `minPrice` (optional), `maxPrice` (optional) | Shows matching products with image/name/PKR price/availability |
| `/products/[slug]` | Product detail | product slug | Shows gallery, name, PKR price, description, specs, availability, Add to Cart, related products from the same category excluding current product |
| `/cart` | Cart review | local persisted cart state | Shows line items, quantity controls, remove, subtotal/total (PKR) |
| `/checkout` | Checkout | local persisted cart state | Collects name/mobile/city/address, shows order summary with 2–5 business day delivery estimate, COD only, WhatsApp help link |
| `/order-confirmation/[orderNumber]` | Confirmation | order number + local confirmation snapshot | Shows unique order number, summary, confirmation message, status `Order Placed`, 2–5 business day estimate, and WhatsApp help link |

## 2. Catalog Read Contract

### GET catalog data (server-side query / equivalent route handler)
- **Purpose**: Provide active categories/products for browsing and detail pages.
- **Filters**:
  - `category`: category slug.
  - `q`: search term matching product name.
  - `availability`: optional; in-stock only or all.
  - `minPrice`: optional integer PKR minimum; MUST be >= 0.
  - `maxPrice`: optional integer PKR maximum; MUST be >= 0 and >= `minPrice` when both provided.
  - Price filtering uses inclusive bounds against `Product.price_pkr`; results satisfy
    `price >= minPrice` and, when provided, `price <= maxPrice`.
  - Product list price range is bounded by data, not by a fixed catalog ceiling; the UI MAY
    present maximum as "Any" when no upper bound is selected.
- **Sort**: relevance/newest/price asc/price desc/name.
- **Response fields (product list item)**:
  - `id`, `slug`, `name`, `pricePkr`, `imageUrl`, `availability` (`in_stock`|`out_of_stock`), `categorySlug`
- **Response fields (product detail)**: list fields plus `description`, `images[]`,
  `specifications[]`, `stockQuantity` (or availability), `relatedProducts[]`.
  `relatedProducts[]` MUST follow `data-model.md` "Related Products (v1)": same category,
  excluding the current product, active products only, up to 4.
- **Errors/empty**:
  - No results → empty list + UI no-results state.
  - Not found slug → not-found state.
  - Temporary failure → friendly error/retry state.

## 3. Order Placement Contract

### POST `/api/orders`
Creates a COD order and decrements stock atomically.

**Request body**
```json
{
  "customer": {
    "fullName": "string",
    "mobile": "03XXXXXXXXX",
    "city": "string",
    "deliveryAddress": "string"
  },
  "items": [
    { "productId": "uuid", "quantity": 1 }
  ],
  "paymentMethod": "cash_on_delivery"
}
```

**Validation rules**
- Customer fields, payment method, and totals MUST follow `data-model.md` "Canonical
  Validation Rules" and "Pricing Rules".
- `fullName`: required, trimmed, 2-100 characters.
- `mobile`: required, matches `^03\d{9}$` (`03XXXXXXXXX`, 11 digits).
- `city`: required, trimmed, non-empty (any Pakistani city in v1).
- `deliveryAddress`: required, trimmed, 10-300 characters.
- `items`: non-empty; each quantity integer >= 1.
- `paymentMethod`: must be `cash_on_delivery`.
- Each product must exist, be active, and have sufficient stock.
- Price/total calculation and status use `data-model.md` "Pricing Rules" and "Status Rules".

**Success response (201)**
```json
{
  "orderNumber": "SC-YYYYMMDD-XXXXXX",
  "status": "placed",
  "statusLabel": "Order Placed",
  "paymentMethod": "cash_on_delivery",
  "deliveryEstimate": "2–5 business days",
  "customer": {
    "fullName": "string",
    "mobile": "03XXXXXXXXX",
    "city": "string",
    "deliveryAddress": "string"
  },
  "items": [
    {
      "productId": "uuid",
      "name": "string",
      "unitPricePkr": 0,
      "quantity": 1,
      "lineTotalPkr": 0
    }
  ],
  "subtotalPkr": 0,
  "deliveryFeePkr": 0,
  "totalPkr": 0,
  "createdAt": "ISO-8601"
}
```

**Error responses**
- `400 INVALID_INPUT`: missing/invalid fields (includes field errors).
- `400 INVALID_PAYMENT_METHOD`: payment method not COD.
- `409 OUT_OF_STOCK`: item unavailable or requested quantity exceeds stock.
- `500 ORDER_CREATION_FAILED`: unexpected failure; no partial order confirmation shown.

**Integrity contract**
- Price/total are calculated server-side from current product data per `data-model.md`
  "Pricing Rules".
- Stock check + order insert + order item inserts + stock decrement are atomic.
- On any failure, no order confirmation is returned and stock is not partially decremented.
- On success, the client creates a local confirmation snapshot and clears the persisted cart.

## 4. Client Persistence Contract

### Cart
- The cart is stored on the same device/browser and MUST survive page refresh and browser restart.
- Cart is cleared when the customer removes all items or successfully places an order.
- Cart state is display state only; server-side order placement revalidates current price, active
  status, and stock before accepting the order.

### Confirmation snapshot
- After successful order placement, a customer-facing confirmation snapshot is stored locally and
  keyed by `orderNumber`.
- `/order-confirmation/[orderNumber]` MUST render from this snapshot so the same device can refresh
  or reopen the confirmation.
- If no snapshot exists for the requested order number, show a clear "order not found on this
  device" state and a WhatsApp help link.
- No public API returns order details by order number in v1.

## 5. Support Contract

### WhatsApp contact
- A WhatsApp contact option MUST appear in the footer and order confirmation/help area.
- The contact URL is public configuration and MUST NOT contain privileged tokens.
- Phone contact and support hours are not required in v1.

### Order changes and cancellation
- No public endpoint or UI action exists for self-service cancellation or editing of an order.
- Customers needing to cancel or change an order are directed to WhatsApp support.

## 6. Non-Functional Contract Notes

- All money values are integer PKR per `data-model.md` "Pricing Rules".
- `2–5 business days` is an estimate only and MUST NOT be presented as a guaranteed delivery date.
- No online payment fields/endpoints.
- No secrets in responses.
- Public endpoints return only data needed for the customer flow.
