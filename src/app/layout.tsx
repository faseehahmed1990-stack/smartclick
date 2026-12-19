import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/styles/globals.css";
import { CartProvider } from "@/components/cart/cart-context";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = {
  title: {
    default: "SmartClick.pk | Smart Gadgets. Smarter Living.",
    template: "%s | SmartClick.pk",
  },
  description:
    "Shop smart home gadgets, desk accessories, mobile accessories and home convenience products in Pakistan. Free delivery and Cash on Delivery.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <CartProvider>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </CartProvider>
      </body>
    </html>
  );
}
