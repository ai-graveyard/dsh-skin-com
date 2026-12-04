import type { Metadata } from "next";
import { skinDisplay } from "@/lib/skin-display";
import type { Skin } from "@/lib/skins";
import { languageAlternates, localizedPath, siteOrigin, toAbsoluteUrl, type Locale } from "@/lib/site";
import { english, installDescription, installTitle } from "@/lib/translations";

const openGraphLocales = { zh: "zh_CN", en: "en_US" } as const;
const socialImage = {
  url: toAbsoluteUrl("/opengraph-image"),
  width: 1200,
  height: 630,
  alt: "DSH Skin — community skins for DeepSeek Harness",
};

export function pageUrl(pathname: string, locale: Locale) {
  return toAbsoluteUrl(localizedPath(pathname, locale));
}

function pageMetadata(
  pathname: string,
  locale: Locale,
  title: string,
  description: string,
): Metadata {
  const url = pageUrl(pathname, locale);
  const alternate = locale === "zh" ? "en" : "zh";
  return {
    title,
    description,
    alternates: { canonical: url, languages: languageAlternates(pathname) },
    icons: { icon: "/icon.svg" },
    manifest: "/manifest.webmanifest",
    metadataBase: new URL(siteOrigin),
    openGraph: {
      type: "website",
      url,
      title,
      description,
      siteName: "DSH Skin",
      locale: openGraphLocales[locale],
      alternateLocale: openGraphLocales[alternate],
      images: [socialImage],
    },
    twitter: { card: "summary_large_image", title, description, images: [socialImage] },
  };
}

export function homeMetadata(locale: Locale, count: number) {
  return pageMetadata(
    "/",
    locale,
    locale === "zh"
      ? "DeepSeek Harness 桌面皮肤与主题 — DSH Skin"
      : "DeepSeek Harness Desktop Skins & Themes — DSH Skin",
    locale === "zh"
      ? `预览 ${count} 款免费开源的 DeepSeek Harness 桌面主题。通过皮肤大全（dsh-skin-com）安装全部皮肤，随时切换主题或恢复默认外观。`
      : `Preview ${count} free, open-source themes for DeepSeek Harness Desktop. Install Skin Collection (dsh-skin-com) to switch themes or restore the original look.`,
  );
}

export function skinMetadata(skin: Skin, locale: Locale) {
  const { description } = skinDisplay(skin, locale);
  const name = locale === "zh" && skin.nameZh && skin.nameZh !== skin.name
    ? `${skin.nameZh}（${skin.name}）`
    : skin.name;
  return pageMetadata(
    `/skins/${skin.slug}`,
    locale,
    locale === "zh"
      ? `${name} — DeepSeek Harness 皮肤 · DSH Skin`
      : `${name} — DeepSeek Harness Desktop Skin · DSH Skin`,
    locale === "zh"
      ? `${description} 在 DSH Skin 预览${skin.nameZh ?? skin.name}，并通过免费的皮肤大全插件在 DeepSeek Harness 桌面端安装。`
      : `${description} Preview ${skin.name} and install it with the free Skin Collection plugin for DeepSeek Harness Desktop.`,
  );
}

export function installMetadata(locale: Locale) {
  return pageMetadata(
    "/install",
    locale,
    `${locale === "zh" ? installTitle : english[installTitle]} — DSH Skin`,
    locale === "zh" ? installDescription : english[installDescription],
  );
}
