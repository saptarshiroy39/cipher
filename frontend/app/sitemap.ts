import type { MetadataRoute } from "next";

const SITE_URL = "https://cipher.saptarshiroy.com";

const ROUTES = [
  { path: "", priority: 1.0 },
  { path: "/playground", priority: 0.9 },
  { path: "/encrypt", priority: 0.8 },
  { path: "/decrypt", priority: 0.8 },
  { path: "/attack", priority: 0.8 },
  { path: "/report", priority: 0.8 },
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map(({ path, priority }) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "weekly",
    priority,
  }));
}
