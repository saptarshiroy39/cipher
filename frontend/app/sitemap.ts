import type { MetadataRoute } from "next";

const lastModified = new Date();

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://cipher.saptarshiroy.com",
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: "https://cipher.saptarshiroy.com/playground",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: "https://cipher.saptarshiroy.com/encrypt",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: "https://cipher.saptarshiroy.com/decrypt",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: "https://cipher.saptarshiroy.com/attack",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: "https://cipher.saptarshiroy.com/report",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];
}
