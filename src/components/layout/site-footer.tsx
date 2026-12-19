import Link from "next/link";
import {
  Facebook,
  Instagram,
  MapPin,
  Send,
  ShieldCheck,
  Truck,
  Wallet,
  Youtube,
  Zap,
} from "lucide-react";
import { WHATSAPP_URL } from "@/lib/contact";
import { categories } from "@/lib/products";

const socials = [
  { label: "Facebook", href: "https://facebook.com", icon: Facebook },
  { label: "Instagram", href: "https://instagram.com", icon: Instagram },
  { label: "YouTube", href: "https://youtube.com", icon: Youtube },
  { label: "WhatsApp", href: WHATSAPP_URL, icon: Send },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-ink-100 bg-ink-950 text-ink-300">
      <div className="container-shell py-12 sm:py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2.5 text-white" aria-label="SmartClick.pk home">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600 text-white shadow-glow">
                <Zap className="h-5 w-5 fill-current" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-base font-extrabold tracking-tight">
                  SmartClick<span className="text-brand-400">.pk</span>
                </span>
                <span className="mt-0.5 block text-[10px] text-ink-400">
                  Smart Gadgets. Smarter Living.
                </span>
              </span>
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-ink-400">
              A curated collection of smart home gadgets, desk upgrades and mobile accessories for
              everyday life in Pakistan.
            </p>
            <div className="mt-5 flex gap-2">
              {socials.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                    className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-ink-300 transition hover:border-brand-400 hover:text-white"
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold text-white">Shop</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/products" className="transition hover:text-brand-300">
                  All products
                </Link>
              </li>
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/products?category=${category.slug}`}
                    className="transition hover:text-brand-300"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold text-white">Helpful links</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/cart" className="transition hover:text-brand-300">
                  View cart
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="transition hover:text-brand-300">
                  Guest checkout
                </Link>
              </li>
              <li>
                <Link href="/#why-us" className="transition hover:text-brand-300">
                  Why shop with us
                </Link>
              </li>
              <li>
                <Link href="/#featured" className="transition hover:text-brand-300">
                  Featured picks
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold text-white">Contact</h3>
            <ul className="space-y-3 text-sm text-ink-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" aria-hidden="true" />
                Lahore, Pakistan
              </li>
              <li className="flex items-center gap-2.5">
                <Send className="h-4 w-4 shrink-0 text-brand-400" aria-hidden="true" />
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="transition hover:text-white"
                >
                  Chat on WhatsApp
                </a>
              </li>
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-ink-500">
              WhatsApp is our only support channel for order help.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 text-[10px] font-semibold text-ink-300">
                <Truck className="h-3 w-3 text-brand-400" /> Free delivery
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 text-[10px] font-semibold text-ink-300">
                <Wallet className="h-3 w-3 text-brand-400" /> Cash on Delivery
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 text-[10px] font-semibold text-ink-300">
                <ShieldCheck className="h-3 w-3 text-brand-400" /> Secure demo
              </span>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-ink-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} SmartClick.pk. Demo storefront for presentation.</p>
          <p>Prices shown in PKR. No real payments are processed.</p>
        </div>
      </div>
    </footer>
  );
}
