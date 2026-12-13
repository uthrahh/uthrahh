import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/siteUrl";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl;

  return ["", "/work", "/privacy", "/terms"].map((path) => ({
    url: `${base}${path}`,
  }));
}
