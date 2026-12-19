"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { formatPkr } from "@/lib/format";

export type HeroShowcaseProduct = {
  slug: string;
  name: string;
  price: number;
  image: string;
};

interface HeroProductShowcaseProps {
  products: HeroShowcaseProduct[];
  intervalMs?: number;
}

export function HeroProductShowcase({
  products,
  intervalMs = 3200,
}: HeroProductShowcaseProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || products.length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % products.length);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [paused, products.length, intervalMs]);

  const current = products[index] ?? products[0];
  if (!current) return null;

  return (
    <div
      className="surface-card relative overflow-hidden rounded-4xl p-4 shadow-glow sm:p-5"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative aspect-[5/4] w-full overflow-hidden rounded-3xl bg-ink-100">
        {products.map((product, i) => (
          <div
            key={product.slug}
            className={cn(
              "absolute inset-0 transition-all duration-700 ease-out",
              i === index
                ? "scale-100 opacity-100"
                : "pointer-events-none scale-[1.03] opacity-0",
            )}
            aria-hidden={i === index ? undefined : true}
          >
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority={i === 0}
              className="object-cover"
            />
          </div>
        ))}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/20 to-transparent" />

        <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
          {products.map((product, i) => (
            <button
              key={product.slug}
              type="button"
              aria-label={`Show ${product.name}`}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              className={cn(
                "h-2 rounded-full transition-all duration-300",
                i === index ? "w-6 bg-white" : "w-2 bg-white/60 hover:bg-white/85",
              )}
            />
          ))}
        </div>
      </div>

      <div className="absolute bottom-7 left-7 right-7 z-10 flex items-center justify-between gap-3 rounded-2xl bg-white/95 p-3 shadow-card backdrop-blur sm:left-9 sm:right-9">
        <div className="min-w-0">
          <p className="truncate text-[10px] font-bold uppercase tracking-wider text-brand-600">
            Featured products
          </p>
          <p key={current.slug} className="animate-fade-up truncate text-xs font-bold text-ink-900">
            {current.name}
          </p>
          <p className="mt-0.5 text-sm font-extrabold text-brand-600">{formatPkr(current.price)}</p>
        </div>
        <Link
          href={`/products/${current.slug}`}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-600 text-white transition hover:bg-brand-700"
          aria-label={`View ${current.name}`}
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
