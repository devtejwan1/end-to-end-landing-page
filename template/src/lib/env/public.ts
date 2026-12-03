import { z } from "zod";
import type { RegionCode } from "../consent/types";
import type { CheckoutOwner } from "../commerce/shopify";

const emptyToUndefined = (value: unknown) => {
  if (typeof value === "string" && value.trim() === "") return undefined;
  return value;
};

const optional = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess(emptyToUndefined, schema.optional());

const PublicSchema = z.object({
  siteUrl: z.string().url().default("http://localhost:3000"),
  siteName: z.string().min(1).max(80).default("Landing page"),
  siteId: z
    .string()
    .regex(/^[a-z0-9-]{2,64}$/)
    .default("unset-site"),
  defaultRegion: z.enum(["eea", "uk", "us", "unknown"]).default("unknown"),
  legalEntityName: optional(z.string().min(1).max(120)),
  contactEmail: optional(z.string().email()),
  metaPixelId: optional(z.string().regex(/^\d{5,20}$/)),
  ga4MeasurementId: optional(z.string().regex(/^G-[A-Z0-9]+$/)),
  gtmContainerId: optional(z.string().regex(/^GTM-[A-Z0-9]+$/)),
  tiktokPixelId: optional(z.string().regex(/^[A-Za-z0-9]+$/)),
  checkoutOwner: z.enum(["shopify", "app"]).default("shopify"),
  shopifyCheckoutUrl: optional(z.string().url()),
  formEndpoint: optional(z.string().url()),
  osanoCustomerId: optional(z.string().regex(/^[A-Za-z0-9_-]{4,128}$/)),
  osanoConfigId: optional(z.string().regex(/^[A-Za-z0-9_-]{4,128}$/)),
});

export interface PublicConfig {
  siteUrl: string;
  siteName: string;
  siteId: string;
  defaultRegion: RegionCode;
  legalEntityName?: string;
  contactEmail?: string;
  metaPixelId?: string;
  ga4MeasurementId?: string;
  gtmContainerId?: string;
  tiktokPixelId?: string;
  checkoutOwner: CheckoutOwner;
  shopifyCheckoutUrl?: string;
  formEndpoint?: string;
  osanoCustomerId?: string;
  osanoConfigId?: string;
}

export function parsePublicEnv(source: Record<string, string | undefined>): PublicConfig {
  const parsed = PublicSchema.parse({
    siteUrl: source.NEXT_PUBLIC_SITE_URL,
    siteName: source.NEXT_PUBLIC_SITE_NAME,
    siteId: source.NEXT_PUBLIC_SITE_ID,
    defaultRegion: source.NEXT_PUBLIC_DEFAULT_REGION,
    legalEntityName: source.NEXT_PUBLIC_LEGAL_ENTITY_NAME,
    contactEmail: source.NEXT_PUBLIC_CONTACT_EMAIL,
    metaPixelId: source.NEXT_PUBLIC_META_PIXEL_ID,
    ga4MeasurementId: source.NEXT_PUBLIC_GA4_MEASUREMENT_ID,
    gtmContainerId: source.NEXT_PUBLIC_GTM_CONTAINER_ID,
    tiktokPixelId: source.NEXT_PUBLIC_TIKTOK_PIXEL_ID,
    checkoutOwner: source.NEXT_PUBLIC_CHECKOUT_OWNER,
    shopifyCheckoutUrl: source.NEXT_PUBLIC_SHOPIFY_CHECKOUT_URL,
    formEndpoint: source.NEXT_PUBLIC_FORM_ENDPOINT,
    osanoCustomerId: source.NEXT_PUBLIC_OSANO_CUSTOMER_ID,
    osanoConfigId: source.NEXT_PUBLIC_OSANO_CONFIG_ID,
  });
  return parsed;
}

export function getPublicEnv(): PublicConfig {
  return parsePublicEnv(process.env);
}
