import { notFound } from "next/navigation";
import { HomeContent } from "@/components/home-content";
import { InstallContent } from "@/components/install-content";
import { SkinDetail } from "@/components/skin-detail";
import { homeMetadata, installMetadata, pageUrl, skinMetadata } from "@/lib/seo";
import { skinDisplay } from "@/lib/skin-display";
import { getSkin, getSkins } from "@/lib/skins";
import { languageTags, repositoryUrl, skinsTreeUrl, toAbsoluteUrl, type Locale } from "@/lib/site";
import plugin from "@/plugin/package.json";

const websiteId = toAbsoluteUrl("/#website");
const pluginId = toAbsoluteUrl("/#skin-collection");

function StructuredData({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export async function getHomeMetadata(locale: Locale) {
  return homeMetadata(locale, (await getSkins()).length);
}

export async function HomePage({ locale }: { locale: Locale }) {
  const skins = await getSkins();
  const url = pageUrl("/", locale);
  const language = languageTags[locale];
  const { title, description } = homeMetadata(locale, skins.length);
  const skinList = [
    ...skins.filter((skin) => skin.category === "classic"),
    ...skins.filter((skin) => skin.category === "featured"),
  ];

  return (
    <>
      <HomeContent skins={skins} />
      <StructuredData data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "WebSite",
            "@id": websiteId,
            url: toAbsoluteUrl("/"),
            name: "DSH Skin",
            inLanguage: Object.values(languageTags),
          },
          {
            "@type": "CollectionPage",
            url,
            name: title,
            description,
            inLanguage: language,
            isPartOf: { "@id": websiteId },
            about: { "@id": pluginId },
            mainEntity: {
              "@type": "ItemList",
              itemListElement: skinList.map((skin, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: locale === "zh" ? (skin.nameZh ?? skin.name) : skin.name,
                url: pageUrl(`/skins/${skin.slug}`, locale),
              })),
            },
          },
          {
            "@type": "SoftwareApplication",
            "@id": pluginId,
            name: locale === "zh" ? "皮肤大全" : "Skin Collection",
            alternateName: plugin.name,
            softwareVersion: plugin.version,
            applicationCategory: "UtilitiesApplication",
            isAccessibleForFree: true,
            offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
            url: pageUrl("/install", locale),
            sameAs: [repositoryUrl, `https://www.npmjs.com/package/${plugin.name}`],
          },
        ],
      }} />
    </>
  );
}

export type SkinPageProps = { params: Promise<{ slug: string }> };

export async function skinStaticParams() {
  return (await getSkins()).map(({ slug }) => ({ slug }));
}

export async function getSkinMetadata({ params }: SkinPageProps, locale: Locale) {
  const skin = await getSkin((await params).slug);
  if (!skin) notFound();
  return skinMetadata(skin, locale);
}

export async function SkinPage({ params, locale }: SkinPageProps & { locale: Locale }) {
  const skin = await getSkin((await params).slug);
  if (!skin) notFound();
  const related = (await getSkins())
    .filter((other) => other.slug !== skin.slug)
    .sort((a, b) => Number(b.category === skin.category) - Number(a.category === skin.category))
    .slice(0, 3);
  const url = pageUrl(`/skins/${skin.slug}`, locale);
  const language = languageTags[locale];
  const { title, description } = skinMetadata(skin, locale);

  return (
    <>
      <SkinDetail skin={skin} related={related} />
      <StructuredData data={{
        "@context": "https://schema.org",
        "@type": "WebPage",
        url,
        name: title,
        description,
        inLanguage: language,
        isPartOf: { "@id": websiteId },
        mainEntity: {
          "@type": "CreativeWork",
          name: locale === "zh" ? (skin.nameZh ?? skin.name) : skin.name,
          description: skinDisplay(skin, locale).description,
          genre: skinDisplay(skin, locale).style,
          url,
          sameAs: `${skinsTreeUrl}/${skin.slug}`,
          inLanguage: language,
        },
      }} />
    </>
  );
}

export function InstallPage({ locale }: { locale: Locale }) {
  const { title, description } = installMetadata(locale);
  return (
    <>
      <InstallContent />
      <StructuredData data={{
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: title,
        description,
        url: pageUrl("/install", locale),
        inLanguage: languageTags[locale],
        isPartOf: { "@id": websiteId },
        about: { "@id": pluginId, name: plugin.name },
      }} />
    </>
  );
}
