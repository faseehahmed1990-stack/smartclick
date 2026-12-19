import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { CheckoutForm } from "@/components/checkout/checkout-form";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Guest checkout with Cash on Delivery for SmartClick.pk demo orders.",
};

export default function CheckoutPage() {
  return (
    <div className="container-shell py-9 sm:py-12">
      <nav className="mb-5 flex items-center gap-1.5 text-xs text-ink-400" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-brand-600">
          Home
        </Link>
        <ChevronRight className="h-3 w-3" aria-hidden="true" />
        <Link href="/cart" className="hover:text-brand-600">
          Cart
        </Link>
        <ChevronRight className="h-3 w-3" aria-hidden="true" />
        <span className="font-semibold text-ink-600">Checkout</span>
      </nav>

      <div className="mb-8">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-brand-600">
          Almost there
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink-950 sm:text-4xl">
          Guest checkout
        </h1>
        <p className="mt-2 text-sm text-ink-500">
          Enter your delivery details and place a demo Cash on Delivery order.
        </p>
      </div>

      <CheckoutForm />
    </div>
  );
}
