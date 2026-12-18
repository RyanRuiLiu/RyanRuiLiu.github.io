import type { APIRoute } from "astro";
import { siteInfo } from "../config";

export const GET: APIRoute = () =>
  new Response(
    JSON.stringify({
      id: "/",
      name: siteInfo.fullTitle,
      short_name: siteInfo.title,
      description: siteInfo.description,
      start_url: "/",
      display: "standalone",
      background_color: siteInfo.themeColor,
      theme_color: siteInfo.themeColor,
      icons: siteInfo.icons.manifest,
    }),
    { headers: { "Content-Type": "application/manifest+json" } },
  );
