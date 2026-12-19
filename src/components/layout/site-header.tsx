"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Menu, Search, ShoppingCart, Truck, Wallet, X, Zap } from "lucide-react";
import { useCart } from "@/components/cart/cart-context";
import { categories } from "@/lib/products";
import { cn } from "@/lib/cn";

const mainLinks = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Shop All" },
  { href: "/#why-us", label: "Why Us" },
];

export function SiteHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const { count } = useCart();
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const term = query.trim();
    router.push(term ? `/products?q=${encodeURIComponent(term)}` : "/products");
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-ink-100 bg-white/95 backdrop-blur-md">
      <div className="hidden bg-ink-950 text-white md:block">
        <div className="container-shell flex h-8 items-center justify-between text-[11px] font-medium">
          <p className="flex items-center gap-2">
            <Truck className="h-3.5 w-3.5 text-brand-300" aria-hidden="true" />
            Free delivery across Pakistan
          </p>
          <p className="flex items-center gap-2">
            <Wallet className="h-3.5 w-3.5 text-brand-300" aria-hidden="true" />
            Cash on Delivery available
          </p>
        </div>
      </div>

      <div className="container-shell flex h-16 items-center gap-4 lg:h-[72px]">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="SmartClick.pk home">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600 text-white shadow-glow">
            <Zap className="h-5 w-5 fill-current" aria-hidden="true" />
          </span>
          <span className="leading-none">
            <span className="block text-[17px] font-extrabold tracking-tight text-ink-950">
              SmartClick<span className="text-brand-600">.pk</span>
            </span>
            <span className="mt-1 hidden text-[10px] font-medium tracking-wide text-ink-400 sm:block">
              Smart Gadgets. Smarter Living.
            </span>
          </span>
        </Link>

        <nav className="ml-4 hidden items-center gap-5 lg:flex">
          {mainLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-semibold transition hover:text-brand-600",
                pathname === link.href ? "text-brand-600" : "text-ink-600",
              )}
            >
              {link.label}
            </Link>
          ))}
          <div className="h-5 w-px bg-ink-200" />
          {categories.slice(0, 3).map((category) => (
            <Link
              key={category.slug}
              href={`/products?category=${category.slug}`}
              className="text-sm font-medium text-ink-600 transition hover:text-brand-600"
            >
              {category.name}
            </Link>
          ))}
        </nav>

        <form onSubmit={submitSearch} className="ml-auto hidden w-full max-w-xs md:block">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search gadgets..."
              aria-label="Search products"
              className="h-10 w-full rounded-xl border border-ink-200 bg-ink-50 pl-9 pr-3 text-sm outline-none transition placeholder:text-ink-400 focus:border-brand-400 focus:bg-white focus:ring-4 focus:ring-brand-50"
            />
          </div>
        </form>

        <Link
          href="/cart"
          className="relative ml-auto grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-ink-200 text-ink-700 transition hover:border-brand-300 hover:text-brand-600 md:ml-0"
          aria-label={`Cart with ${count} items`}
        >
          <ShoppingCart className="h-5 w-5" aria-hidden="true" />
          {count > 0 ? (
            <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white ring-2 ring-white">
              {count}
            </span>
          ) : null}
        </Link>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-ink-200 text-ink-700 transition hover:border-brand-300 hover:text-brand-600 lg:hidden"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen ? (
        <div className="border-t border-ink-100 bg-white lg:hidden">
          <div className="container-shell space-y-4 py-4">
            <form onSubmit={submitSearch} className="md:hidden">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search gadgets..."
                  aria-label="Search products"
                  className="h-11 w-full rounded-xl border border-ink-200 bg-ink-50 pl-9 pr-3 text-sm outline-none focus:border-brand-400 focus:bg-white focus:ring-4 focus:ring-brand-50"
                />
              </div>
            </form>

            <div className="grid grid-cols-2 gap-2">
              {mainLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-xl bg-ink-50 px-3 py-2.5 text-sm font-semibold text-ink-700"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <div>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-ink-400">
                Categories
              </p>
              <div className="grid grid-cols-2 gap-2">
                {categories.map((category) => (
                  <Link
                    key={category.slug}
                    href={`/products?category=${category.slug}`}
                    className="rounded-xl border border-ink-100 px-3 py-2.5 text-sm font-medium text-ink-700"
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
