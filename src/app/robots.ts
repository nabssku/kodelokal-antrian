import type { MetadataRoute } from "next";

const base =
  process.env.NEXT_PUBLIC_SITE_URL || "https://antrian.kodelokal.store";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/dashboard", "/api/", "/masuk"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
