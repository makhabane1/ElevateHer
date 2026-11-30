import type { MetadataRoute } from "next";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://elevateher.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // don't index app/auth surfaces, dashboard or admin areas
        disallow: [
          "/admin",
          "/dashboard",
          "/onboarding",
          "/settings",
          "/auth",
          "/api",
        ],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
