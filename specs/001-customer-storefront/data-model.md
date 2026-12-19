# Data Model: SmartClick.pk Customer Storefront

**Date**: 2026-12-19  
**Spec**: [spec.md](./spec.md) | **Research**: [research.md](./research.md)

## Entities

### Category
Represents a shopper-facing product grouping.

| Field | Type | Required | Notes |
|---|---|---|---|
| id | UUID | yes | Primary identifier |
| name | text | yes | Display name |
| slug | text | yes | Unique, URL-safe |
| description | text | no | Optional |
| display_order | integer | no | Controls nav/listing order |
| is_active | boolean | yes | Default true |

**Validation**: `slug` unique. Initial categories: smart home gadgets, desk accessories,
mobile accessories, home convenience products.

### Product
Represents a purchasable catalog item.

| Field | Type | Required | Notes |
|---|---|---|---|
| id | UUID | yes | Primary identifier |
| category_id | UUID | yes | FK → Category |
| name | text | yes | Display name |
| slug | text | yes | Unique, URL-safe |
| description | text | yes | Customer-facing description |
| price_pkr | integer | yes | PKR whole rupees, >= 0 |
| stock_quantity | integer | yes | >= 0; available when > 0 |
| is_active | boolean | yes | Published/visible flag |
| is_featured | boolean | yes | Homepage featured selection |
| is_best_seller | boolean | yes | Homepage best-selling selection |
| created_at | timestamptz | yes | |

**Validation**: `slug` unique. `price_pkr >= 0`. `stock_quantity >= 0`. Not purchasable when
`stock_quantity < requested_qty` or `is_active = false`.

### ProductImage
Represents an image associated with a product.

| Field | Type | Required | Notes |
|---|---|---|---|
| id | UUID | yes | Primary identifier |
| product_id | UUID | yes | FK → Product |
| image_url | text | yes | Public/accessible image URL |
| alt_text | text | no | Accessible description |
| sort_order | integer | yes | Gallery order; lowest = primary |

### ProductSpecification
Represents a named product attribute shown on detail page.

| Field | Type | Required | Notes |
|---|---|---|---|
| id | UUID | yes | Primary identifier |
| product_id | UUID | yes | FK → Product |
| label | text | yes | e.g., "Material" |
| value | text | yes | e.g., "Aluminum" |
| sort_order | integer | yes | Display order |

### Cart (client-side persisted)
Represents a guest customer's current selection before order placement. Not persisted as a database
table in v1. Stored on the same device/browser; survives refresh and browser restart until items
are removed or an order is placed.

| Field | Type | Required | Notes |
|---|---|---|---|
| items | CartItem[] | yes | Current line items |
| subtotal_pkr | integer | derived | Sum of line totals |
| total_pkr | integer | derived | Equals subtotal because delivery_fee_pkr is 0 in v1 |

### CartItem (client-side persisted)

| Field | Type | Required | Notes |
|---|---|---|---|
| product_id | UUID | yes | Product reference |
| slug | text | yes | For linking |
| name | text | yes | Snapshot for display |
| unit_price_pkr | integer | yes | Snapshot; revalidated at checkout |
| quantity | integer | yes | >= 1 and <= available stock |
| image_url | text | no | Thumbnail |

### ConfirmationSnapshot (client-side persisted)
Customer-facing display record saved after successful order placement so the confirmation can be
refreshed or reopened on the same device. It is not an authoritative fulfillment record and MUST NOT
be used to prove order status to the business.

| Field | Type | Required | Notes |
|---|---|---|---|
| order_number | text | yes | Unique order number; local storage key |
| status | text | yes | Canonical `placed` |
| status_label | text | yes | `Order Placed` |
| delivery_estimate_label | text | yes | `2–5 business days` |
| items | OrderItem[] | yes | Purchased item snapshots for display |
| subtotal_pkr | integer | yes | Display-only copy of order subtotal |
| delivery_fee_pkr | integer | yes | 0 in v1 |
| total_pkr | integer | yes | Display-only copy of order total |
| created_at | timestamptz | yes | Placement time |

**Validation**: Stored only after server order acceptance. If the snapshot is missing when opening
`/order-confirmation/[orderNumber]`, show "order not found on this device" with WhatsApp help. Do
not store secrets, payment data (none in v1), or privileged backend tokens.

### Order
Represents a confirmed COD purchase request.

| Field | Type | Required | Notes |
|---|---|---|---|
| id | UUID | yes | Internal primary identifier |
| order_number | text | yes | Unique human-readable number |
| status | text | yes | Canonical DB value: `placed`; customer-facing label: `Order Placed` |
| payment_method | text | yes | `cash_on_delivery` only |
| customer_full_name | text | yes | Trimmed; 2-100 characters |
| customer_mobile | text | yes | Must match `^03\d{9}$` |
| city | text | yes | Any Pakistani city; trimmed, non-empty |
| delivery_address | text | yes | Trimmed; 10-300 characters |
| subtotal_pkr | integer | yes | Sum of order item line totals |
| delivery_fee_pkr | integer | yes | 0 in v1 |
| total_pkr | integer | yes | subtotal + delivery_fee (see Pricing Rules) |
| created_at | timestamptz | yes | Placement time |
| delivery_estimate | text | derived | `2–5 business days`; informational, not stored as a guarantee |

**Validation**: `order_number` unique. `payment_method = cash_on_delivery`. Mobile matches
`03XXXXXXXXX`. Customer name and delivery address follow the field constraints above. Totals
follow the Pricing Rules below. Database status is `placed`; customer-facing label is
`Order Placed`.

### OrderItem
Represents a purchased product snapshot.

| Field | Type | Required | Notes |
|---|---|---|---|
| id | UUID | yes | Primary identifier |
| order_id | UUID | yes | FK → Order |
| product_id | UUID | yes | FK → Product (reference) |
| product_name | text | yes | Snapshot at purchase time |
| unit_price_pkr | integer | yes | Snapshot at purchase time |
| quantity | integer | yes | >= 1 |
| line_total_pkr | integer | yes | unit_price_pkr * quantity |

### SupportContact (static configuration)
Customer-facing support channel shown in the footer and confirmation/help area.

| Field | Type | Required | Notes |
|---|---|---|---|
| whatsapp_url | text | yes | Configured WhatsApp deep link (for example `https://wa.me/<number>`) |
| label | text | yes | Display label, e.g. "Chat on WhatsApp" |

**Validation**: WhatsApp is the only required support contact in v1. Phone number and support hours
are not required. The URL is public configuration, not a secret; it MUST NOT contain privileged
tokens.

## Relationships

- Category 1 ── * Product
- Product 1 ── * ProductImage
- Product 1 ── * ProductSpecification
- Order 1 ── * OrderItem
- Product 1 ── * OrderItem (reference/snapshot link)
- Product * ── * Product (related products, curated association; v1 can use same-category or explicit links)
- Order 1 ── 1 ConfirmationSnapshot (client-side display copy, same device only)

## Canonical Validation Rules

These rules are the single canonical source for implementation and contracts.

### Customer Fields
- `Order.customer_full_name`: required, trimmed, 2-100 characters.
- `Order.customer_mobile`: required, must match `^03\d{9}$` (`03XXXXXXXXX`, 11 digits).
- `Order.city`: required, trimmed, non-empty; any Pakistani city in v1.
- `Order.delivery_address`: required, trimmed, 10-300 characters.

### Pricing Rules
- All money values are integer PKR.
- `CartItem.unit_price_pkr` and `OrderItem.unit_price_pkr` are snapshots taken from
  `Product.price_pkr` at selection/purchase time.
- `OrderItem.line_total_pkr = unit_price_pkr * quantity`.
- `Cart.subtotal_pkr` and `Order.subtotal_pkr` = sum of line totals.
- `Order.delivery_fee_pkr = 0` in v1; therefore `Cart.total_pkr` and `Order.total_pkr` equal
  the respective subtotal.
- Server-side order placement recalculates totals from current product data before creating
  the order.

### Delivery Estimate
- Display `2–5 business days` at checkout and confirmation.
- The estimate is informational only; it MUST NOT be described as a guaranteed delivery date.

### Client Persistence
- Cart contents persist on the same device/browser across refresh and browser restart.
- Cart is cleared when the customer removes items or successfully places an order.
- Confirmation snapshot persists on the same device/browser and can be reopened from the
  order-number route.
- Local cart/confirmation state is not authoritative; checkout revalidates price and availability
  against current catalog data.

### Support and Order Changes
- Show a WhatsApp contact in the footer and order confirmation/help area.
- Do not implement self-service order cancellation or item/address changes in v1.
- Customers who need to cancel or change an order are directed to WhatsApp support.

### Related Products (v1)
- Related products are products from the same `Product.category_id` as the current product,
  excluding the current `Product.id`.
- Related products MUST include only active products (`Product.is_active = true`).
- Optional limit for v1: up to 4 related products; if fewer exist, show only available matches.

### Status Rules
- Canonical database value: `Order.status = placed`.
- Customer-facing label: `Order Placed`.

## State Transitions

### Product availability (derived)
- `available`: `is_active = true` AND `stock_quantity > 0`
- `unavailable/out_of_stock`: `is_active = false` OR `stock_quantity = 0`
- On valid order placement: `stock_quantity` decremented by ordered quantity atomically.

### Order status (v1)
- `placed` (initial and only required status at confirmation; displayed as `Order Placed`).
- No self-service transitions from `placed` in v1. Cancellation/change requests are handled by
  WhatsApp support outside this application flow.
- Future states (out of scope): confirmed, dispatched, delivered, cancelled.

## Integrity Rules

- Order creation and stock decrement MUST occur in one atomic transaction.
- Stock MUST NOT go below zero.
- Order item price/name are snapshots; later product edits do not change past orders.
- Public read access: active categories/products/images/specs only.
- Public write access: order placement only through server-side validated operation; no direct
  public updates/deletes to catalog or orders.
- No public order lookup by order number; confirmation refresh uses the local snapshot only.
