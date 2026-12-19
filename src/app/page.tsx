import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Headphones,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  Wallet,
  Zap,
} from "lucide-react";
import { CategoryCard } from "@/components/catalog/category-card";
import { ProductCard } from "@/components/catalog/product-card";
import { ProductImage } from "@/components/catalog/product-image";
import { HeroProductShowcase } from "@/components/home/hero-product-showcase";
import { SectionHeading } from "@/components/ui/section-heading";
import { bestSellers, categories, featuredProducts, products } from "@/lib/products";
import { formatPkr } from "@/lib/format";
import { cn } from "@/lib/cn";

const reasons = [
  {
    icon: Truck,
    title: "Free delivery",
    text: "No hidden shipping charges across Pakistan.",
  },
  {
    icon: Wallet,
    title: "Cash on Delivery",
    text: "Pay only when your order reaches you.",
  },
  {
    icon: BadgeCheck,
    title: "Curated gadgets",
    text: "Practical picks for home, desk and mobile life.",
  },
  {
    icon: Headphones,
    title: "Local support",
    text: "Questions? Our team is here to help.",
  },
];

export default function HomePage() {
  const promoProduct = featuredProducts[0] ?? products[0];
  const heroProducts = [
    ...featuredProducts,
    ...bestSellers,
    ...products,
  ]
    .filter((product, index, list) => list.findIndex((p) => p.id === product.id) === index)
    .slice(0, 5)
    .map((product) => ({
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0] ?? "",
    }))
    .filter((product) => product.image);

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-white to-brand-100/70">
        <div className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full bg-brand-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/4 h-72 w-72 rounded-full bg-brand-100/60 blur-3xl" />
        <div className="container-shell relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:gap-16 lg:py-20">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-3 py-1.5 text-xs font-bold text-brand-700 shadow-sm backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Smart Gadgets. Smarter Living.
            </span>
            <h1 className="mt-6 max-w-2xl text-4xl font-extrabold leading-[1.08] tracking-tight text-ink-950 sm:text-5xl lg:text-6xl">
              Upgrade your everyday with{" "}
              <span className="relative whitespace-nowrap text-brand-600">
                smarter tech
                <svg
                  className="absolute -bottom-2 left-0 h-3 w-full text-brand-200"
                  viewBox="0 0 200 12"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2 9C48 3 112 3 198 7"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              .
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-ink-600 sm:text-lg">
              Discover smart home essentials, desk upgrades and mobile accessories built for life in
              Pakistan. Simple shopping, fair prices and Cash on Delivery.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/products" className="btn-primary px-6 py-3.5 text-sm">
                Shop Now
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="#categories" className="btn-secondary px-6 py-3.5 text-sm">
                Browse categories
              </Link>
            </div>

            <div className="mt-9 grid max-w-lg grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { value: "15+", label: "Smart picks" },
                { value: "PKR", label: "Local pricing" },
                { value: "Free", label: "Delivery" },
                { value: "COD", label: "Pay at door" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl border border-white bg-white/70 px-3 py-2.5 backdrop-blur">
                  <p className="text-base font-extrabold text-ink-950">{stat.value}</p>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
            <div className="absolute -left-5 top-10 hidden h-24 w-24 rounded-2xl bg-brand-200/50 blur-xl sm:block" />
            <HeroProductShowcase products={heroProducts} />
            <div className="absolute -left-3 top-6 z-20 hidden items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-card sm:flex">
              <Truck className="h-4 w-4 text-brand-600" aria-hidden="true" />
              <span className="text-xs font-bold text-ink-700">Free delivery</span>
            </div>
            <div className="absolute -right-2 bottom-16 z-20 hidden items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-card sm:flex">
              <Wallet className="h-4 w-4 text-brand-600" aria-hidden="true" />
              <span className="text-xs font-bold text-ink-700">Cash on Delivery</span>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-ink-100 bg-white">
        <div className="container-shell grid grid-cols-2 gap-3 py-5 lg:grid-cols-4">
          {reasons.map((reason) => {
            const Icon = reason.icon;
            return (
              <div key={reason.title} className="flex items-center gap-3 rounded-xl px-2 py-2">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-ink-900">{reason.title}</p>
                  <p className="hidden truncate text-xs text-ink-500 sm:block">{reason.text}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section id="categories" className="section-space bg-ink-50/70">
        <div className="container-shell">
          <SectionHeading
            eyebrow="Shop by category"
            title="Find your next smart upgrade"
            description="From connected lighting to cleaner desks, every category is picked for everyday usefulness."
            href="/products"
            linkLabel="Shop all products"
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => (
              <CategoryCard
                key={category.slug}
                category={category}
                count={products.filter((product) => product.category === category.slug).length}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="section-space">
        <div className="container-shell">
          <SectionHeading
            eyebrow="Most loved"
            title="Best-selling products"
            description="Popular picks customers use to make daily routines easier, cleaner and smarter."
            href="/products?sort=featured"
            linkLabel="View all products"
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section id="featured" className="section-space bg-ink-50/70">
        <div className="container-shell">
          <div className="relative overflow-hidden rounded-4xl bg-ink-950 px-6 py-10 text-white shadow-soft sm:px-10 sm:py-12 lg:px-14">
            <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-brand-500/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-brand-400/20 blur-3xl" />
            <div className="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-brand-100">
                  <Zap className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  Featured pick of the week
                </span>
                <h2 className="mt-5 max-w-xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                  Small upgrade. Big difference in every day.
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-7 text-ink-300">
                  Meet the {promoProduct.name} — a customer favourite that brings{" "}
                  {promoProduct.shortDescription.toLowerCase()} Free delivery and Cash on Delivery
                  make it easy to try.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href={`/products/${promoProduct.slug}`} className="btn-primary">
                    View this product
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/products?category=smart-home"
                    className="inline-flex items-center justify-center rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    Explore Smart Home
                  </Link>
                </div>
              </div>

              <div className="relative mx-auto w-full max-w-sm">
                <div className="overflow-hidden rounded-3xl bg-white p-2">
                  <ProductImage
                    src={promoProduct.images[0]}
                    alt={promoProduct.name}
                    className="aspect-square w-full rounded-2xl"
                    sizes="(max-width: 1024px) 100vw, 33vw"
                  />
                </div>
                <div className="absolute -bottom-4 -left-4 rounded-xl bg-white px-4 py-3 text-ink-900 shadow-card">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-ink-400">
                    Special price
                  </p>
                  <p className="text-lg font-extrabold text-brand-600">{formatPkr(promoProduct.price)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="why-us" className="section-space">
        <div className="container-shell">
          <SectionHeading
            eyebrow="Why SmartClick.pk"
            title="A shopping experience made for Pakistan"
            description="Clear prices, local delivery and a checkout that respects how people actually shop."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: "Clear PKR pricing",
                text: "What you see is what you pay. No currency confusion.",
              },
              {
                icon: Truck,
                title: "Free delivery",
                text: "Every order ships free to any Pakistani city in this demo.",
              },
              {
                icon: Wallet,
                title: "Cash on Delivery",
                text: "No card, bank or wallet needed at checkout.",
              },
              {
                icon: PackageCheck,
                title: "Instant confirmation",
                text: "Get a professional demo order number right away.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="surface-card p-5">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-600 text-white shadow-glow">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-sm font-bold text-ink-900">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-500">{item.text}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-3xl border border-ink-100 bg-ink-50/70 p-6 text-center sm:flex-row sm:text-left">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-500">
                <Star className="h-5 w-5 fill-current" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-bold text-ink-900">Ready to upgrade your setup?</p>
                <p className="text-xs text-ink-500">Browse the full collection and build your cart.</p>
              </div>
            </div>
            <Link href="/products" className={cn("btn-primary", "w-full sm:w-auto")}>
              Start shopping
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-ink-400">
            <CheckCircle2 className="h-4 w-4 text-brand-500" aria-hidden="true" />
            Demo storefront — no real payments, courier bookings or accounts are connected.
          </p>
        </div>
      </section>
    </>
  );
}
