import Link from "next/link";
import { ArrowUpRight, Home, Laptop, Smartphone, Sparkles } from "lucide-react";
import type { Category } from "@/lib/types";

const iconMap = {
  home: Home,
  laptop: Laptop,
  smartphone: Smartphone,
  sparkles: Sparkles,
} as const;

export function CategoryCard({ category, count }: { category: Category; count: number }) {
  const Icon = iconMap[category.icon];

  return (
    <Link
      href={`/products?category=${category.slug}`}
      className="group relative flex min-h-[190px] flex-col justify-between overflow-hidden rounded-3xl border border-ink-100 bg-white p-5 shadow-card transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-soft"
    >
      <div className="absolute -right-12 -top-12 h-36 w-36 rounded-full bg-brand-50 transition duration-500 group-hover:scale-125" />
      <div className="absolute -bottom-16 -left-10 h-32 w-32 rounded-full bg-brand-100/60 blur-2xl" />
      <div className="relative flex items-start justify-between">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-600 text-white shadow-glow">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
        <ArrowUpRight className="h-5 w-5 text-ink-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-600" />
      </div>
      <div className="relative mt-8">
        <h3 className="text-base font-bold text-ink-900">{category.name}</h3>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-500">
          {category.description}
        </p>
        <p className="mt-3 text-xs font-semibold text-brand-600">{count} products</p>
      </div>
    </Link>
  );
}
