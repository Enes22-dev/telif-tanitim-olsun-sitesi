import type { MetadataRoute } from "next";
import { env } from "@/lib/env";
import { LEGAL_SLUGS } from "@/lib/legal";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = env.NEXT_PUBLIC_SITE_URL;
  const now = new Date();

  const routes = ["", "/hakkimizda", "/rezervasyon", ...LEGAL_SLUGS.map((s) => `/${s}`)];

  return routes.map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : path === "/rezervasyon" ? 0.9 : 0.5,
  }));
}
