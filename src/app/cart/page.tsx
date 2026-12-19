"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ShoppingBag,
  Trash2,
  Truck,
  Wallet,
} from "lucide-react";
import { ProductImage } from "@/components/catalog/product-image";
import { QuantitySelector } from "@/components/product/quantity-selector";
import { useCart } from "@/components/cart/cart-context";
import { formatPkr } from "@/lib/format";

export default function CartPage() {
  const { items, subtotal, isHydrated, updateQuantity, removeItem, clearCart } = useCart();

  if (!isHydrated) {
    return <div className="container-shell py-16 text-center text-sm text-ink-500">Loading cart…</div>;
  }

  if (items.length === 0) {
    return (
      <div className="container-shell py-12 sm:py-16">
        <div className="surface-card mx-auto max-w-xl p-10 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand-50 text-brand-600">
            <ShoppingBag className="h-7 w-7" aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-ink-950">
            Your cart is empty
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-500">
            Add something useful from our smart home, desk, mobile or convenience collection.
          </p>
          <Link href="/products" className="btn-primary mt-6">
            Browse products
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-shell py-9 sm:py-12">
      <div className="mb-8">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-brand-600">
          Your selection
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink-950 sm:text-4xl">
          Shopping cart
        </h1>
        <p className="mt-2 text-sm text-ink-500">
          {items.length} item{items.length === 1 ? "" : "s"} ready for demo checkout.
        </p>
      </div>

      <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <section className="surface-card p-4 sm:p-6">
          <div className="flex items-center justify-between border-b border-ink-100 pb-4">
            <h2 className="text-sm font-bold text-ink-900">Cart items</h2>
            <button
              type="button"
              onClick={clearCart}
              className="text-xs font-semibold text-ink-400 transition hover:text-rose-600"
            >
              Clear cart
            </button>
          </div>

          <div className="divide-y divide-ink-100">
            {items.map((item) => (
              <div key={item.productId} className="flex gap-3 py-4 sm:gap-5">
                <ProductImage
                  src={item.image}
                  alt={item.name}
                  className="h-20 w-20 shrink-0 rounded-xl sm:h-24 sm:w-24"
                  sizes="96px"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-400">
                        {item.categoryName}
                      </p>
                      <Link
                        href={`/products/${item.slug}`}
                        className="mt-0.5 block truncate text-sm font-bold text-ink-900 hover:text-brand-600"
                      >
                        {item.name}
                      </Link>
                    </div>
                    <p className="shrink-0 text-sm font-extrabold text-ink-950">
                      {formatPkr(item.price * item.quantity)}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <QuantitySelector
                        value={item.quantity}
                        max={Math.max(1, item.stock)}
                        onChange={(quantity) => updateQuantity(item.productId, quantity)}
                        compact
                      />
                      <span className="text-[11px] text-ink-400">{formatPkr(item.price)} each</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-ink-400 transition hover:text-rose-600"
                      aria-label={`Remove ${item.name} from cart`}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Link href="/products" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-800">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Continue shopping
          </Link>
        </section>

        <aside className="surface-card sticky top-28 p-5 sm:p-6">
          <h2 className="text-base font-bold text-ink-900">Order summary</h2>
          <div className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between text-ink-500">
              <span>Subtotal</span>
              <span className="font-semibold text-ink-800">{formatPkr(subtotal)}</span>
            </div>
            <div className="flex justify-between text-ink-500">
              <span>Delivery</span>
              <span className="font-bold text-emerald-600">Free</span>
            </div>
            <div className="border-t border-ink-100 pt-3">
              <div className="flex justify-between text-base font-extrabold text-ink-950">
                <span>Total</span>
                <span>{formatPkr(subtotal)}</span>
              </div>
              <p className="mt-1 text-[11px] text-ink-400">All prices include PKR.</p>
            </div>
          </div>

          <div className="mt-5 space-y-2 rounded-2xl bg-brand-50/70 p-4 text-xs text-brand-800">
            <p className="flex items-center gap-2 font-semibold">
              <Truck className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Free delivery across Pakistan
            </p>
            <p className="flex items-center gap-2 font-semibold">
              <Wallet className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Cash on Delivery
            </p>
            <p className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Instant demo confirmation
            </p>
          </div>

          <Link href="/checkout" className="btn-primary mt-5 w-full">
            Checkout
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </aside>
      </div>
    </div>
  );
}
