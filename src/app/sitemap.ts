import type { MetadataRoute } from "next";

const base =
  process.env.NEXT_PUBLIC_SITE_URL || "https://antrian.kodelokal.store";

export default function sitemap(): MetadataRoute.Sitemap {
  const sekarang = new Date();
  return [
    { url: `${base}/`, lastModified: sekarang, changeFrequency: "daily", priority: 1 },
    { url: `${base}/display`, lastModified: sekarang, changeFrequency: "daily", priority: 0.8 },
  ];
}
