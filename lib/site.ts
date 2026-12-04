export const repositoryUrl = "https://github.com/ai-graveyard/dsh-skin-com";
const configuredOrigin = process.env.NEXT_PUBLIC_SITE_ORIGIN?.trim();
const cleanedOrigin = configuredOrigin ? configuredOrigin.replace(/\/+$/, "") : "";
export const siteOrigin = cleanedOrigin.length > 0 ? cleanedOrigin : "https://dshskin.com";
export const contributingUrl = `${repositoryUrl}/blob/main/CONTRIBUTING.md`;
export const skinsTreeUrl = `${repositoryUrl}/tree/main/plugin/skins`;

export const locales = ["zh", "en"] as const;
export type Locale = (typeof locales)[number];
export const languageTags = { zh: "zh-Hans", en: "en" } as const;

export function localizedPath(pathname: string, locale: Locale): string {
  return locale === "en" ? `/en${pathname === "/" ? "" : pathname}` : pathname;
}

export function languageAlternates(pathname: string) {
  const chineseUrl = toAbsoluteUrl(localizedPath(pathname, "zh"));
  return {
    [languageTags.zh]: chineseUrl,
    [languageTags.en]: toAbsoluteUrl(localizedPath(pathname, "en")),
    "x-default": chineseUrl,
  };
}

export function toAbsoluteUrl(pathname = "/"): string {
  return `${siteOrigin}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
}
