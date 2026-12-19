"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  LockKeyhole,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Wallet,
} from "lucide-react";
import { useCart } from "@/components/cart/cart-context";
import { formatPkr, isValidPakistaniMobile } from "@/lib/format";
import { generateDemoOrderNumber, saveDemoOrder } from "@/lib/order";
import type { DemoCustomer, DemoOrder } from "@/lib/types";

type CustomerErrors = Partial<Record<keyof DemoCustomer, string>>;

const emptyCustomer: DemoCustomer = {
  fullName: "",
  mobile: "",
  city: "",
  deliveryAddress: "",
};

export function CheckoutForm() {
  const router = useRouter();
  const { items, subtotal, isHydrated, clearCart } = useCart();
  const [customer, setCustomer] = useState<DemoCustomer>(emptyCustomer);
  const [errors, setErrors] = useState<CustomerErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field: keyof DemoCustomer, value: string) => {
    setCustomer((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const validate = (): CustomerErrors => {
    const next: CustomerErrors = {};
    const name = customer.fullName.trim();
    const address = customer.deliveryAddress.trim();
    const city = customer.city.trim();

    if (name.length < 2 || name.length > 100) {
      next.fullName = "Enter your full name (2–100 characters).";
    }
    if (!isValidPakistaniMobile(customer.mobile)) {
      next.mobile = "Use a valid Pakistani mobile number: 03XXXXXXXXX.";
    }
    if (!city) {
      next.city = "Enter your city.";
    }
    if (address.length < 10 || address.length > 300) {
      next.deliveryAddress = "Enter a complete address (10–300 characters).";
    }
    return next;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (items.length === 0) return;

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    const createdAt = new Date().toISOString();
    const order: DemoOrder = {
      orderNumber: generateDemoOrderNumber(),
      status: "placed",
      statusLabel: "Order Placed",
      paymentMethod: "cash_on_delivery",
      customer: {
        fullName: customer.fullName.trim(),
        mobile: customer.mobile.trim(),
        city: customer.city.trim(),
        deliveryAddress: customer.deliveryAddress.trim(),
      },
      items,
      subtotal,
      deliveryFee: 0,
      total: subtotal,
      createdAt,
    };

    saveDemoOrder(order);
    clearCart();
    router.push(`/order-confirmation/${order.orderNumber}`);
  };

  if (!isHydrated) {
    return (
      <div className="surface-card p-8 text-center text-sm text-ink-500">Loading your cart…</div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="surface-card mx-auto max-w-xl p-10 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600">
          <ShoppingBag className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-xl font-bold text-ink-900">Your cart is empty</h2>
        <p className="mt-2 text-sm text-ink-500">
          Add a few products before placing your demo order.
        </p>
        <Link href="/products" className="btn-primary mt-6">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
      <form onSubmit={handleSubmit} noValidate className="surface-card p-5 sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-600 text-white">
            <Wallet className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-ink-900">Delivery details</h2>
            <p className="text-xs text-ink-500">Guest checkout — no account required.</p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="fullName" className="mb-1.5 block text-sm font-semibold text-ink-700">
              Full name
            </label>
            <input
              id="fullName"
              value={customer.fullName}
              onChange={(event) => updateField("fullName", event.target.value)}
              placeholder="e.g. Ali Ahmed"
              aria-invalid={Boolean(errors.fullName)}
              className="input-field"
              autoComplete="name"
            />
            {errors.fullName ? <p className="mt-1.5 text-xs text-rose-600">{errors.fullName}</p> : null}
          </div>

          <div>
            <label htmlFor="mobile" className="mb-1.5 block text-sm font-semibold text-ink-700">
              Mobile number
            </label>
            <input
              id="mobile"
              type="tel"
              inputMode="numeric"
              value={customer.mobile}
              onChange={(event) => updateField("mobile", event.target.value)}
              placeholder="03XXXXXXXXX"
              aria-invalid={Boolean(errors.mobile)}
              className="input-field"
              autoComplete="tel"
            />
            {errors.mobile ? <p className="mt-1.5 text-xs text-rose-600">{errors.mobile}</p> : null}
          </div>

          <div>
            <label htmlFor="city" className="mb-1.5 block text-sm font-semibold text-ink-700">
              City
            </label>
            <input
              id="city"
              value={customer.city}
              onChange={(event) => updateField("city", event.target.value)}
              placeholder="e.g. Lahore"
              aria-invalid={Boolean(errors.city)}
              className="input-field"
              autoComplete="address-level2"
            />
            {errors.city ? <p className="mt-1.5 text-xs text-rose-600">{errors.city}</p> : null}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="deliveryAddress"
              className="mb-1.5 block text-sm font-semibold text-ink-700"
            >
              Complete delivery address
            </label>
            <textarea
              id="deliveryAddress"
              rows={4}
              value={customer.deliveryAddress}
              onChange={(event) => updateField("deliveryAddress", event.target.value)}
              placeholder="House number, street, area, landmark..."
              aria-invalid={Boolean(errors.deliveryAddress)}
              className="input-field resize-none"
              autoComplete="street-address"
            />
            {errors.deliveryAddress ? (
              <p className="mt-1.5 text-xs text-rose-600">{errors.deliveryAddress}</p>
            ) : null}
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-brand-100 bg-brand-50/70 p-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-brand-900">Cash on Delivery only</p>
              <p className="mt-1 text-xs leading-relaxed text-brand-800">
                No online payment is collected. A demo order number will be generated instantly after
                you place the order.
              </p>
              <p className="mt-3 flex items-center gap-2 text-sm font-bold text-brand-900">
                <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                Estimated delivery: 2–5 business days
              </p>
              <p className="mt-1 text-xs leading-relaxed text-brand-800">
                Estimate only; actual delivery may vary.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button type="submit" disabled={submitting} className="btn-primary flex-1 disabled:opacity-70">
            {submitting ? "Placing demo order…" : "Place Order"}
          </button>
          <Link href="/cart" className="btn-secondary">
            <ArrowLeft className="h-4 w-4" />
            Back to cart
          </Link>
        </div>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] text-ink-400">
          <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" />
          Demo checkout only — no real payment, courier or account service is used.
        </p>
      </form>

      <aside className="surface-card sticky top-28 p-5 sm:p-6">
        <h2 className="text-base font-bold text-ink-900">Order summary</h2>
        <div className="mt-4 space-y-3">
          {items.map((item) => (
            <div key={item.productId} className="flex gap-3">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-ink-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.image} alt="" className="h-full w-full object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-ink-800">{item.name}</p>
                <p className="text-[11px] text-ink-400">Qty: {item.quantity}</p>
              </div>
              <p className="text-xs font-bold text-ink-900">{formatPkr(item.price * item.quantity)}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 space-y-2 border-t border-ink-100 pt-4 text-sm">
          <div className="flex justify-between text-ink-500">
            <span>Subtotal</span>
            <span className="font-semibold text-ink-800">{formatPkr(subtotal)}</span>
          </div>
          <div className="flex justify-between text-ink-500">
            <span>Delivery</span>
            <span className="font-bold text-emerald-600">Free</span>
          </div>
          <div className="flex justify-between border-t border-ink-100 pt-3 text-base font-extrabold text-ink-950">
            <span>Total</span>
            <span>{formatPkr(subtotal)}</span>
          </div>
        </div>

        <div className="mt-5 space-y-2">
          <p className="flex items-center gap-2 text-xs font-medium text-ink-600">
            <Truck className="h-4 w-4 text-brand-600" aria-hidden="true" />
            Free delivery across Pakistan
          </p>
          <p className="flex items-center gap-2 text-xs font-medium text-ink-600">
            <Clock className="h-4 w-4 text-brand-600" aria-hidden="true" />
            Estimated delivery: 2–5 business days
          </p>
          <p className="flex items-center gap-2 text-xs font-medium text-ink-600">
            <ShieldCheck className="h-4 w-4 text-brand-600" aria-hidden="true" />
            Secure demo confirmation
          </p>
          <p className="flex items-center gap-2 text-xs font-medium text-ink-600">
            <Wallet className="h-4 w-4 text-brand-600" aria-hidden="true" />
            Cash on Delivery
          </p>
        </div>
      </aside>
    </div>
  );
}
