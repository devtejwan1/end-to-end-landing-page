import { checkoutHref } from "@/lib/commerce/shopify";

export function SiteHeader({ siteName }: { siteName: string }) {
  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
        <p className="text-sm font-semibold tracking-tight">{siteName}</p>
        <nav aria-label="Primary">
          <a className="text-sm text-muted underline-offset-4 hover:underline" href="#lead">
            Request
          </a>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter({ siteName, checkoutUrl }: { siteName: string; checkoutUrl?: string }) {
  const checkout = checkoutHref(checkoutUrl);
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-3xl gap-3 px-4 py-8 text-sm text-muted">
        <p>{siteName}</p>
        <nav aria-label="Legal" className="flex gap-4">
          <a className="underline-offset-4 hover:underline" href="/privacy">
            Privacy
          </a>
          <a className="underline-offset-4 hover:underline" href="/cookies">
            Cookies
          </a>
        </nav>
        {"href" in checkout ? (
          <a className="underline-offset-4 hover:underline" href={checkout.href}>
            Continue to checkout
          </a>
        ) : (
          <p>Checkout URL is a required input before a checkout link can be shown.</p>
        )}
      </div>
    </footer>
  );
}
