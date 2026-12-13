import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/siteUrl";
import { projects } from "@/lib/data/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl;
  const paths = ["", "/work", ...projects.map((p) => `/work/${p.slug}`), "/privacy", "/terms"];

  return paths.map((path) => ({
    url: `${base}${path}`,
  }));
}
