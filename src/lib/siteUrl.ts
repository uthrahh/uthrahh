import { site } from "@/lib/data/site";

/** The site's public origin, no trailing slash: custom domain, then an env override, then the live Vercel URL. */
export const siteUrl = (site.domain || process.env.NEXT_PUBLIC_SITE_URL || site.siteUrlFallback).replace(/\/$/, "");
export const siteHost = new URL(siteUrl).host;
