import type { DemoOrder } from "@/lib/types";

export const ORDER_STORAGE_PREFIX = "smartclick_demo_order_";
export const LAST_ORDER_KEY = "smartclick_last_demo_order";

export function generateDemoOrderNumber(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const random = Math.floor(Math.random() * 1_000_000)
    .toString()
    .padStart(6, "0");
  return `SC-${year}${month}${day}-${random}`;
}

export function saveDemoOrder(order: DemoOrder): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(`${ORDER_STORAGE_PREFIX}${order.orderNumber}`, JSON.stringify(order));
  window.localStorage.setItem(LAST_ORDER_KEY, order.orderNumber);
}

export function readDemoOrder(orderNumber: string): DemoOrder | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(`${ORDER_STORAGE_PREFIX}${orderNumber}`);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as DemoOrder;
  } catch {
    return null;
  }
}
