"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, ShoppingCart, Star } from "lucide-react";
import { ProductImage } from "@/components/catalog/product-image";
import { useCart } from "@/components/cart/cart-context";
import { formatPkr } from "@/lib/format";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const handleAdd = () => {
    addItem(product, 1);
    setAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1400);
  };

  const lowStock = product.stock > 0 && product.stock <= 5;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-soft">
      <Link href={`/products/${product.slug}`} className="relative block">
        <ProductImage
          src={product.images[0] ?? ""}
          alt={product.name}
          className="aspect-[4/3] w-full"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        />
        {product.badge ? (
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-brand-700 shadow-sm backdrop-blur">
            {product.badge}
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-400">
            {product.categoryName}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-500">
            <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <Link href={`/products/${product.slug}`} className="group/title">
          <h3 className="line-clamp-2 text-sm font-bold leading-snug text-ink-900 transition group-hover/title:text-brand-700">
            {product.name}
          </h3>
        </Link>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-500">
          {product.shortDescription}
        </p>

        <div className="mt-3 flex items-center gap-2 text-[11px] font-semibold">
          {product.stock > 0 ? (
            lowStock ? (
              <span className="rounded-full bg-amber-50 px-2 py-1 text-amber-700">
                Only {product.stock} left
              </span>
            ) : (
              <span className="rounded-full bg-emerald-50 px-2 py-1 text-emerald-700">In stock</span>
            )
          ) : (
            <span className="rounded-full bg-ink-100 px-2 py-1 text-ink-500">Out of stock</span>
          )}
        </div>

        <div className="mt-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-lg font-extrabold tracking-tight text-ink-950">
              {formatPkr(product.price)}
            </p>
            <p className="text-[10px] text-ink-400">Free delivery included</p>
          </div>
          <Link
            href={`/products/${product.slug}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 transition hover:text-brand-800"
          >
            Details
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={product.stock === 0}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-brand-700 focus:outline-none focus:ring-4 focus:ring-brand-100 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-ink-200 disabled:text-ink-500"
        >
          {added ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
          {added ? "Added to cart" : product.stock > 0 ? "Add to cart" : "Out of stock"}
        </button>
      </div>
    </article>
  );
}
