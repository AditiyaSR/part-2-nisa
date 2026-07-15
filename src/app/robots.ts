import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { siteConfig } from "@/config/site";

/**
 * Dynamic robots.txt — generated via Next.js metadata route.
 * Allows all crawlers to access public pages, disallows /admin and /api.
 * References the sitemap.
 */
export const dynamic = "force-dynamic";

export default async function robots(): MetadataRoute.Robots {
  const baseUrl = siteConfig.url;

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
