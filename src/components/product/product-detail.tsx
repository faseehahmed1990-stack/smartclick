"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronRight,
  PackageCheck,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  Wallet,
} from "lucide-react";
import { ProductCard } from "@/components/catalog/product-card";
import { ProductImage } from "@/components/catalog/product-image";
import { QuantitySelector } from "@/components/product/quantity-selector";
import { useCart } from "@/components/cart/cart-context";
import { formatPkr } from "@/lib/format";
import type { Product } from "@/lib/types";

interface ProductDetailProps {
  product: Product;
  related: Product[];
}

export function ProductDetail({ product, related }: ProductDetailProps) {
  const { addItem } = useCart();
  const [selectedImage, setSelectedImage] = useState(product.images[0] ?? "");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const handleAdd = () => {
    if (product.stock === 0) return;
    addItem(product, quantity);
    setAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="container-shell py-8 sm:py-10">
      <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-ink-400" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-brand-600">
          Home
        </Link>
        <ChevronRight className="h-3 w-3" aria-hidden="true" />
        <Link href="/products" className="transition hover:text-brand-600">
          Products
        </Link>
        <ChevronRight className="h-3 w-3" aria-hidden="true" />
        <Link
          href={`/products?category=${product.category}`}
          className="transition hover:text-brand-600"
        >
          {product.categoryName}
        </Link>
        <ChevronRight className="h-3 w-3" aria-hidden="true" />
        <span className="truncate font-semibold text-ink-600">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div>
          <div className="surface-card overflow-hidden p-2 sm:p-3">
            <ProductImage
              src={selectedImage}
              alt={product.name}
              className="aspect-square w-full rounded-2xl"
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
            />
          </div>
          {product.images.length > 1 ? (
            <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
              {product.images.map((image, index) => (
                <button
                  key={image}
                  type="button"
                  onClick={() => setSelectedImage(image)}
                  aria-label={`View image ${index + 1}`}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    selectedImage === image ? "border-brand-600" : "border-transparent"
                  }`}
                >
                  <ProductImage
                    src={image}
                    alt={`${product.name} thumbnail ${index + 1}`}
                    className="h-full w-full"
                    sizes="80px"
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/products?category=${product.category}`}
              className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700"
            >
              {product.categoryName}
            </Link>
            {product.badge ? (
              <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                {product.badge}
              </span>
            ) : null}
          </div>

          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-ink-950 sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-500">
              <Star className="h-4 w-4 fill-current" aria-hidden="true" />
              {product.rating.toFixed(1)}
            </span>
            <span className="text-ink-400">{product.reviews} customer reviews</span>
            <span className="h-4 w-px bg-ink-200" />
            <span
              className={`font-semibold ${
                product.stock > 5
                  ? "text-emerald-600"
                  : product.stock > 0
                    ? "text-amber-600"
                    : "text-ink-400"
              }`}
            >
              {product.stock > 5
                ? "In stock"
                : product.stock > 0
                  ? `Only ${product.stock} left`
                  : "Out of stock"}
            </span>
          </div>

          <div className="mt-6 flex flex-wrap items-end gap-3">
            <p className="text-3xl font-extrabold tracking-tight text-ink-950">
              {formatPkr(product.price)}
            </p>
            <span className="mb-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
              Free delivery
            </span>
          </div>
          <p className="mt-1 text-xs text-ink-400">Cash on Delivery available across Pakistan</p>

          <p className="mt-6 text-sm leading-7 text-ink-600">{product.description}</p>

          <div className="mt-7 grid gap-2 sm:grid-cols-3">
            {[
              { icon: Truck, label: "Free delivery" },
              { icon: Wallet, label: "Cash on Delivery" },
              { icon: ShieldCheck, label: "Secure demo order" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center gap-2 rounded-xl border border-ink-100 bg-ink-50/60 px-3 py-2.5 text-xs font-semibold text-ink-700"
                >
                  <Icon className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                  {item.label}
                </div>
              );
            })}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <QuantitySelector value={quantity} max={Math.max(1, product.stock)} onChange={setQuantity} />
            <button
              type="button"
              onClick={handleAdd}
              disabled={product.stock === 0}
              className="btn-primary min-w-52 disabled:cursor-not-allowed disabled:bg-ink-200 disabled:text-ink-500 disabled:shadow-none"
            >
              {added ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
              {added ? "Added to cart" : product.stock > 0 ? "Add to cart" : "Out of stock"}
            </button>
            <Link href="/cart" className="btn-secondary">
              View cart
            </Link>
          </div>

          <div className="mt-8 border-t border-ink-100 pt-7">
            <h2 className="text-sm font-bold text-ink-900">Product specifications</h2>
            <dl className="mt-4 divide-y divide-ink-100 overflow-hidden rounded-2xl border border-ink-100">
              {product.specs.map((spec) => (
                <div key={spec.label} className="grid grid-cols-2 gap-4 px-4 py-3 text-sm">
                  <dt className="text-ink-500">{spec.label}</dt>
                  <dd className="font-semibold text-ink-800">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-6 flex items-center gap-2 rounded-2xl bg-brand-50 px-4 py-3 text-xs text-brand-800">
            <PackageCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            Demo order confirmation is shown instantly after checkout. No payment is collected.
          </div>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="section-space">
          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-brand-600">
                More from {product.categoryName}
              </p>
              <h2 className="text-2xl font-extrabold tracking-tight text-ink-950">Related products</h2>
            </div>
            <Link
              href={`/products?category=${product.category}`}
              className="hidden text-sm font-semibold text-brand-600 hover:text-brand-800 sm:block"
            >
              View category
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
