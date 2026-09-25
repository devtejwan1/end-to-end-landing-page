export type CheckoutOwner = "shopify" | "app";

export function purchaseBlockReason(owner: CheckoutOwner): string | null {
  if (owner === "shopify") {
    return "Shopify owns checkout. Refuse Purchase in this app so the event is not sent twice.";
  }
  return null;
}

export function checkoutHref(url: string | undefined): { href: string } | { disabled: true; reason: string } {
  if (!url) {
    return { disabled: true, reason: "NEXT_PUBLIC_SHOPIFY_CHECKOUT_URL is a required input" };
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") {
      return { disabled: true, reason: "Checkout URL must use https" };
    }
    return { href: parsed.toString() };
  } catch {
    return { disabled: true, reason: "Checkout URL is not a valid URL" };
  }
}
