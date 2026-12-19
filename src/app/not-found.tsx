import Link from "next/link";
import { ArrowRight, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container-shell py-20">
      <div className="surface-card mx-auto max-w-xl p-10 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600">
          <SearchX className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-ink-950">
          Page or product not found
        </h1>
        <p className="mt-2 text-sm text-ink-500">
          The link may be outdated, or the product is no longer in this demo catalog.
        </p>
        <Link href="/products" className="btn-primary mt-6">
          Browse products
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
