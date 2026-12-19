// Demo-only public support configuration. No secrets are stored here.
export const WHATSAPP_NUMBER = "923001234567";
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`;

export function whatsappHelpUrl(orderNumber?: string): string {
  const message = orderNumber
    ? `Hi SmartClick.pk, I need help with order ${orderNumber}.`
    : "Hi SmartClick.pk, I need help with an order.";
  return `${WHATSAPP_URL}?text=${encodeURIComponent(message)}`;
}
