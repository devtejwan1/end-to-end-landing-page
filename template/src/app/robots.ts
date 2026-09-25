import type { MetadataRoute } from "next";
import { getPublicEnv } from "@/lib/env/public";

export default function robots(): MetadataRoute.Robots {
  const env = getPublicEnv();
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: new URL("/sitemap.xml", env.siteUrl).toString(),
  };
}
