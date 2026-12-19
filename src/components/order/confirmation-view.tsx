"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clipboard,
  Clock,
  Copy,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  ShoppingBag,
  User,
  Wallet,
} from "lucide-react";
import { whatsappHelpUrl } from "@/lib/contact";
import { formatPkr } from "@/lib/format";
import { readDemoOrder } from "@/lib/order";
import type { DemoOrder } from "@/lib/types";

export function ConfirmationView() {
  const params = useParams();
  const rawOrderNumber = params.orderNumber;
  const orderNumber = Array.isArray(rawOrderNumber)
    ? (rawOrderNumber[0] ?? "")
    : typeof rawOrderNumber === "string"
      ? rawOrderNumber
      : "";
  const [order, setOrder] = useState<DemoOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setOrder(readDemoOrder(orderNumber));
    setLoading(false);
  }, [orderNumber]);

  const copyOrderNumber = async () => {
    try {
      await navigator.clipboard.writeText(orderNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  if (loading) {
    return <div className="surface-card p-8 text-center text-sm text-ink-500">Loading order…</div>;
  }

  if (!order) {
    return (
      <div className="surface-card mx-auto max-w-xl p-10 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-50 text-amber-600">
          <Clipboard className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-xl font-bold text-ink-900">Order not found</h1>
        <p className="mt-2 text-sm text-ink-500">
          This demo order is not available in this browser. Demo orders are stored locally.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Link href="/products" className="btn-primary flex-1">
            Continue shopping
          </Link>
          <a
            href={whatsappHelpUrl()}
            target="_blank"
            rel="noreferrer"
            className="btn-secondary flex-1"
          >
            <MessageCircle className="h-4 w-4" />
            Get help on WhatsApp
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <section className="surface-card overflow-hidden">
        <div className="bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 px-6 py-9 text-center text-white sm:px-10 sm:py-11">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-white/15 ring-8 ring-white/10">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Thank you, {order.customer.fullName.split(" ")[0]}!
          </h1>
          <p className="mt-2 text-sm text-brand-50">
            Your demo order has been placed successfully.
          </p>
          <div className="mx-auto mt-6 flex max-w-sm flex-col gap-2 rounded-2xl bg-white/10 p-4 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-brand-100">
                Order number
              </p>
              <p className="mt-1 font-mono text-sm font-bold">{order.orderNumber}</p>
            </div>
            <button
              type="button"
              onClick={copyOrderNumber}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-white/15 px-3 py-2 text-xs font-bold transition hover:bg-white/25"
            >
              {copied ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>

        <div className="grid gap-6 p-6 sm:p-8 md:grid-cols-2">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-bold text-ink-900">
              <Package className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Order summary
            </h2>
            <div className="mt-4 space-y-3">
              {order.items.map((item) => (
                <div key={item.productId} className="flex items-start justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink-800">{item.name}</p>
                    <p className="text-xs text-ink-400">Quantity: {item.quantity}</p>
                  </div>
                  <p className="shrink-0 font-bold text-ink-900">
                    {formatPkr(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-2 border-t border-ink-100 pt-4 text-sm">
              <div className="flex justify-between text-ink-500">
                <span>Subtotal</span>
                <span>{formatPkr(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink-500">
                <span>Delivery</span>
                <span className="font-bold text-emerald-600">Free</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-ink-950">
                <span>Total</span>
                <span>{formatPkr(order.total)}</span>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-bold text-ink-900">
                <User className="h-4 w-4 text-brand-600" aria-hidden="true" />
                Customer details
              </h2>
              <div className="mt-4 space-y-3 rounded-2xl bg-ink-50 p-4 text-sm text-ink-600">
                <p className="flex items-start gap-2">
                  <User className="mt-0.5 h-4 w-4 shrink-0 text-ink-400" aria-hidden="true" />
                  {order.customer.fullName}
                </p>
                <p className="flex items-start gap-2">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-ink-400" aria-hidden="true" />
                  {order.customer.mobile}
                </p>
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ink-400" aria-hidden="true" />
                  {order.customer.deliveryAddress}, {order.customer.city}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-brand-100 bg-brand-50/70 p-4">
              <p className="flex items-center gap-2 text-sm font-bold text-brand-900">
                <Wallet className="h-4 w-4" aria-hidden="true" />
                Payment method: Cash on Delivery
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-brand-800">
                Status: {order.statusLabel}. This is a demonstration order; no payment or courier
                service has been contacted.
              </p>
              <div className="mt-3 border-t border-brand-100 pt-3">
                <p className="flex items-center gap-2 text-sm font-bold text-brand-900">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                  Estimated delivery: 2–5 business days
                </p>
                <p className="mt-1 text-xs leading-relaxed text-brand-800">
                  Estimate only; actual delivery may vary.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-ink-100 bg-ink-50 p-4">
              <p className="text-sm font-bold text-ink-900">Need help with this order?</p>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-600">
                Contact us on WhatsApp for order help. This website cannot cancel or change an
                order; message us and we will confirm what is possible.
              </p>
              <a
                href={whatsappHelpUrl(order.orderNumber)}
                target="_blank"
                rel="noreferrer"
                className="btn-primary mt-3 w-full"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp about this order
              </a>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <Link href="/products" className="btn-primary flex-1">
                <ShoppingBag className="h-4 w-4" />
                Continue shopping
              </Link>
              <Link href="/products" className="btn-secondary flex-1">
                Explore more gadgets
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
