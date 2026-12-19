"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/catalog/product-card";
import { categories, products } from "@/lib/products";
import type { CategorySlug } from "@/lib/types";
import { cn } from "@/lib/cn";

type SelectedCategory = CategorySlug | "all";
type SortOption = "featured" | "price-asc" | "price-desc" | "name" | "newest";

const sortOptions: Array<{ value: SortOption; label: string }> = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name: A to Z" },
  { value: "newest", label: "Newest first" },
];

export function CatalogClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialQuery = searchParams.get("q") ?? "";
  const initialCategory = searchParams.get("category");
  const initialMin = searchParams.get("minPrice") ?? "";
  const initialMax = searchParams.get("maxPrice") ?? "";
  const initialSort = searchParams.get("sort") as SortOption | null;

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<SelectedCategory>(
    categories.some((item) => item.slug === initialCategory)
      ? (initialCategory as CategorySlug)
      : "all",
  );
  const [minPrice, setMinPrice] = useState(initialMin);
  const [maxPrice, setMaxPrice] = useState(initialMax);
  const [inStockOnly, setInStockOnly] = useState(searchParams.get("availability") === "in_stock");
  const [sort, setSort] = useState<SortOption>(
    sortOptions.some((option) => option.value === initialSort) ? (initialSort as SortOption) : "featured",
  );
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (category !== "all") params.set("category", category);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (inStockOnly) params.set("availability", "in_stock");
    if (sort !== "featured") params.set("sort", sort);
    const qs = params.toString();
    router.replace(qs ? `/products?${qs}` : "/products", { scroll: false });
  }, [query, category, minPrice, maxPrice, inStockOnly, sort, router]);

  const minValue = minPrice.trim() === "" ? null : Number(minPrice);
  const maxValue = maxPrice.trim() === "" ? null : Number(maxPrice);
  const priceError =
    (minValue !== null && (!Number.isFinite(minValue) || minValue < 0)) ||
    (maxValue !== null && (!Number.isFinite(maxValue) || maxValue < 0)) ||
    (minValue !== null && maxValue !== null && maxValue < minValue);

  const filtered = useMemo(() => {
    let list = products.filter((product) => product.isActive);

    const term = query.trim().toLowerCase();
    if (term) {
      list = list.filter(
        (product) =>
          product.name.toLowerCase().includes(term) ||
          product.shortDescription.toLowerCase().includes(term) ||
          product.categoryName.toLowerCase().includes(term),
      );
    }

    if (category !== "all") {
      list = list.filter((product) => product.category === category);
    }

    if (!priceError) {
      if (minValue !== null) list = list.filter((product) => product.price >= minValue);
      if (maxValue !== null) list = list.filter((product) => product.price <= maxValue);
    }

    if (inStockOnly) {
      list = list.filter((product) => product.stock > 0);
    }

    const sorted = [...list];
    switch (sort) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "name":
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "newest":
        sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
      default:
        sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }
    return sorted;
  }, [query, category, minValue, maxValue, inStockOnly, sort, priceError]);

  const categoryOptions = useMemo(
    () => [
      { slug: "all" as SelectedCategory, name: "All categories", count: products.length },
      ...categories.map((item) => ({
        slug: item.slug as SelectedCategory,
        name: item.name,
        count: products.filter((product) => product.category === item.slug).length,
      })),
    ],
    [],
  );

  const resetFilters = () => {
    setQuery("");
    setCategory("all");
    setMinPrice("");
    setMaxPrice("");
    setInStockOnly(false);
    setSort("featured");
  };

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setShowFilters(false);
  };

  const filters = (
    <div className="space-y-6">
      <div>
        <label htmlFor="catalog-search" className="mb-2 block text-xs font-bold uppercase tracking-wider text-ink-500">
          Search
        </label>
        <form onSubmit={submitSearch} className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            id="catalog-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name..."
            className="input-field pl-9"
          />
        </form>
      </div>

      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-500">Categories</p>
        <div className="space-y-1">
          {categoryOptions.map((option) => (
            <button
              key={option.slug}
              type="button"
              onClick={() => setCategory(option.slug)}
              className={cn(
                "flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition",
                category === option.slug
                  ? "bg-brand-50 font-bold text-brand-700"
                  : "text-ink-600 hover:bg-ink-50",
              )}
            >
              <span>{option.name}</span>
              <span className="text-xs text-ink-400">{option.count}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-500">
          Price range (PKR)
        </p>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            inputMode="numeric"
            value={minPrice}
            onChange={(event) => setMinPrice(event.target.value)}
            placeholder="Min"
            aria-label="Minimum price in PKR"
            className="input-field px-3 py-2.5"
          />
          <span className="text-ink-300">–</span>
          <input
            type="number"
            min="0"
            inputMode="numeric"
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
            placeholder="Max"
            aria-label="Maximum price in PKR"
            className="input-field px-3 py-2.5"
          />
        </div>
        {priceError ? (
          <p className="mt-2 text-xs font-medium text-rose-600">
            Enter valid bounds: min ≥ 0 and max ≥ min.
          </p>
        ) : null}
      </div>

      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-500">Availability</p>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-700">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(event) => setInStockOnly(event.target.checked)}
            className="h-4 w-4 rounded border-ink-300 accent-brand-600"
          />
          In stock only
        </label>
      </div>

      <button type="button" onClick={resetFilters} className="btn-secondary w-full py-2.5">
        <X className="h-4 w-4" />
        Clear filters
      </button>
    </div>
  );

  return (
    <div className="container-shell py-9 sm:py-12">
      <nav className="mb-5 flex items-center gap-1.5 text-xs text-ink-400" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-brand-600">
          Home
        </Link>
        <span>/</span>
        <span className="font-semibold text-ink-600">Products</span>
      </nav>

      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-brand-600">
            Explore the collection
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink-950 sm:text-4xl">
            All products
          </h1>
          <p className="mt-2 text-sm text-ink-500">
            Smart picks for your home, desk and mobile life — all priced in PKR.
          </p>
        </div>
        <p className="text-sm font-semibold text-ink-500">
          <span className="text-brand-600">{filtered.length}</span> product
          {filtered.length === 1 ? "" : "s"} found
        </p>
      </div>

      <div className="mb-5 flex items-center justify-between gap-3 lg:hidden">
        <button type="button" onClick={() => setShowFilters((open) => !open)} className="btn-secondary py-2.5">
          <SlidersHorizontal className="h-4 w-4" />
          {showFilters ? "Hide filters" : "Show filters"}
        </button>
        <select
          value={sort}
          onChange={(event) => setSort(event.target.value as SortOption)}
          aria-label="Sort products"
          className="input-field w-auto py-2.5"
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-7 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="surface-card sticky top-28 p-5">{filters}</div>
        </aside>

        <div className="min-w-0">
          {showFilters ? <div className="surface-card mb-5 p-5 lg:hidden">{filters}</div> : null}

          <div className="mb-5 hidden items-center justify-between rounded-2xl border border-ink-100 bg-ink-50/60 px-4 py-3 lg:flex">
            <p className="text-xs font-semibold text-ink-500">Showing results for your selected filters</p>
            <div className="flex items-center gap-2">
              <label htmlFor="sort-desktop" className="text-xs font-semibold text-ink-500">
                Sort by
              </label>
              <select
                id="sort-desktop"
                value={sort}
                onChange={(event) => setSort(event.target.value as SortOption)}
                className="rounded-lg border border-ink-200 bg-white px-3 py-2 text-xs font-semibold text-ink-700 outline-none focus:border-brand-400"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filtered.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="surface-card grid min-h-72 place-items-center p-8 text-center">
              <div>
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                  <Search className="h-6 w-6" aria-hidden="true" />
                </span>
                <h2 className="mt-4 text-lg font-bold text-ink-900">No products found</h2>
                <p className="mt-1 text-sm text-ink-500">
                  Try a different search term or clear your filters.
                </p>
                <button type="button" onClick={resetFilters} className="btn-primary mt-5">
                  Clear filters
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
