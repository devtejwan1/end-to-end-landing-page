import type { MetadataRoute } from "next";
import { getPublicEnv } from "@/lib/env/public";

export default function sitemap(): MetadataRoute.Sitemap {
  const env = getPublicEnv();
  return ["/", "/privacy", "/cookies"].map((path) => ({
    url: new URL(path, env.siteUrl).toString(),
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : 0.4,
  }));
}
