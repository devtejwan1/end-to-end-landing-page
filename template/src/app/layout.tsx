import type { Metadata } from "next";
import { ConsentBanner } from "@/components/ConsentBanner";
import { ConsentProvider } from "@/components/ConsentProvider";
import { MarketingScripts } from "@/components/MarketingScripts";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getPublicEnv } from "@/lib/env/public";
import "./globals.css";

const env = getPublicEnv();

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: {
    default: env.siteName,
    template: `%s · ${env.siteName}`,
  },
  description: "Landing page starter. Account and site values are required inputs.",
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const vendors = {
    metaPixelId: env.metaPixelId,
    ga4MeasurementId: env.ga4MeasurementId,
    gtmContainerId: env.gtmContainerId,
    tiktokPixelId: env.tiktokPixelId,
    metaCapiConfigured: Boolean(env.metaPixelId),
  };

  return (
    <html lang="en">
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:px-3 focus:py-2"
        >
          Skip to content
        </a>
        <ConsentProvider
          siteId={env.siteId}
          region={env.defaultRegion}
          checkoutOwner={env.checkoutOwner}
          vendors={vendors}
          osanoCustomerId={env.osanoCustomerId}
          osanoConfigId={env.osanoConfigId}
        >
          <SiteHeader siteName={env.siteName} />
          {children}
          <SiteFooter siteName={env.siteName} checkoutUrl={env.shopifyCheckoutUrl} />
          <ConsentBanner region={env.defaultRegion} />
          <MarketingScripts vendors={vendors} />
        </ConsentProvider>
      </body>
    </html>
  );
}
