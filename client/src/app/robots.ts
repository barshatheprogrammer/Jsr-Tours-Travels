import type { MetadataRoute } from "next";
import { BUSINESS_INFO } from "@/lib/business-config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/admin"],
      },
    ],
    sitemap: `${BUSINESS_INFO.domain}/sitemap.xml`,
  };
}
