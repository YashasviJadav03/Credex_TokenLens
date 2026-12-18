import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (
    process.env.NEXT_PUBLIC_APP_URL ?? "https://tokenlens.vercel.app"
  ).replace(/\/$/, "");

  return [
    { url: `${baseUrl}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/analyze`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/report/sample`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/privacy`, changeFrequency: "monthly", priority: 0.5 },
  ];
}
