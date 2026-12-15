import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001";
  const routes = [
    "",
    "/about",
    "/people",
    "/academics",
    "/library",
    "/achievements",
    "/events",
    "/notice-wall",
    "/gallery",
    "/contact",
  ];
  return routes.map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
  }));
}
