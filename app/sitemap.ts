import type { MetadataRoute } from "next";
import { getSkins } from "@/lib/skins";
import { languageAlternates, locales, localizedPath, toAbsoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const skins = await getSkins();
  const pages = ["/", "/install", ...skins.map(({ slug }) => `/skins/${slug}`)];

  return pages.flatMap((pathname) => locales.map((locale) => ({
    url: toAbsoluteUrl(localizedPath(pathname, locale)),
    alternates: { languages: languageAlternates(pathname) },
  })));
}
