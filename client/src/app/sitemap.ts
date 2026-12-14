import type { MetadataRoute } from "next";
import { SEED_BLOG_POSTS, SEED_DESTINATIONS, SEED_PACKAGES } from "@/data/seed-data";
import { BUSINESS_INFO } from "@/lib/business-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = BUSINESS_INFO.domain;
  const staticRoutes = [
    "",
    "/about",
    "/destinations",
    "/packages",
    "/compare",
    "/car-rental",
    "/services",
    "/trip-planner",
    "/offers",
    "/gallery",
    "/travel-guide",
    "/book-now",
    "/contact",
    "/wishlist",
    "/privacy-policy",
    "/terms",
    "/cancellation-policy",
    "/cookie-policy",
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : 0.8,
  }));

  for (const d of SEED_DESTINATIONS) {
    entries.push({
      url: `${base}/destinations/${d.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.85,
    });
  }

  for (const p of SEED_PACKAGES) {
    entries.push({
      url: `${base}/packages/${p.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    });
  }

  for (const post of SEED_BLOG_POSTS) {
    entries.push({
      url: `${base}/travel-guide/${post.slug}`,
      lastModified: new Date(post.publishedAt),
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  return entries;
}
