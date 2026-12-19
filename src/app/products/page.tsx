import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogClient } from "@/components/catalog/catalog-client";

export const metadata: Metadata = {
  title: "Products",
  description: "Browse SmartClick.pk smart gadgets, desk accessories, mobile accessories and home convenience products.",
};

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="container-shell py-16 text-center text-sm text-ink-500">
          Loading products…
        </div>
      }
    >
      <CatalogClient />
    </Suspense>
  );
}
