import type { Metadata } from "next";
import { ConfirmationView } from "@/components/order/confirmation-view";

export const metadata: Metadata = {
  title: "Order Confirmation",
  description: "Demo order confirmation for SmartClick.pk.",
};

export default function OrderConfirmationPage() {
  return (
    <div className="container-shell py-9 sm:py-12">
      <ConfirmationView />
    </div>
  );
}
