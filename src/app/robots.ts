import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.APP_URL || "http://localhost:3000";
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/desk", "/bullets", "/posts", "/drafts", "/tailor", "/overlap", "/account", "/profile"] },
    sitemap: `${base}/sitemap.xml`,
  };
}
