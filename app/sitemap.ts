import type { MetadataRoute } from "next";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://elevateher.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const publicRoutes = [
    "",
    "/about",
    "/faq",
    "/contact",
    "/pathways-public",
    "/learning-public",
    "/mentorship-public",
    "/community-public",
    "/opportunities-public",
    "/portfolio-public",
    "/join",
    "/signin",
    "/forgot-password",
  ];

  return publicRoutes.map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1 : route === "/join" ? 0.9 : 0.7,
  }));
}
