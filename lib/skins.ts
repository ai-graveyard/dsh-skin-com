import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { locales, type Locale } from "@/lib/site";

type DesktopPreview = { src: string; srcSet: string };

export type Skin = {
  slug: string;
  order: number;
  category: "classic" | "featured";
  motion?: boolean;
  artwork?: string;
  name: string;
  nameZh?: string;
  official?: boolean;
  designPattern?: string;
  tagline: string;
  description: string;
  author: {
    name: string;
    url?: string;
  };
  license: string;
  compatibility: string;
  verifiedAt: string;
  verifiedStates: string[];
  style: string[];
  colors: string[];
  preview: {
    label: string;
    surface: string;
    layer: string;
    line: string;
    muted: string;
    radius?: number;
    cardRadius?: number;
    onAccent?: string;
  };
  dark?: {
    colors: string[];
    preview: Partial<Skin["preview"]>;
  };
  desktopPreviews?: Partial<Record<Locale, DesktopPreview>>;
  screenshots?: Array<{
    src: string;
    alt: string;
    label: string;
    viewport: "desktop" | "mobile";
    width: number;
    height: number;
  }>;
  featured?: boolean;
};

const skinsDirectory = path.join(process.cwd(), "plugin", "skins");
const desktopPreviewsDirectory = path.join(process.cwd(), "public", "desktop-previews");
let cachedSkins: Skin[] | null = null;

export async function getSkins(): Promise<Skin[]> {
  if (cachedSkins) return cachedSkins;

  const [entries, ...previewFiles] = await Promise.all([
    readdir(skinsDirectory, { withFileTypes: true }),
    ...locales.map(async (locale) => {
      try {
        const files = await readdir(path.join(desktopPreviewsDirectory, locale), {
          withFileTypes: true,
        });
        return new Set(files.filter((file) => file.isFile()).map((file) => file.name));
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
        return new Set<string>();
      }
    }),
  ] as const);
  const skins = await Promise.all(
    entries
      .filter((entry) => entry.isDirectory())
      .map(async (entry) => {
        const file = path.join(skinsDirectory, entry.name, "skin.json");

        try {
          const skin = JSON.parse(await readFile(file, "utf8")) as Skin;
          const filename = `${skin.slug}.webp`;
          const desktopPreviews: Skin["desktopPreviews"] = {};
          locales.forEach((locale, index) => {
            const files = previewFiles[index];
            if (!files.has(filename)) return;

            const directory = `/desktop-previews/${locale}`;
            const src = `${directory}/${filename}`;
            const variants = [400, 800].flatMap((width) => {
              const variant = `${skin.slug}.${width}.webp`;
              return files.has(variant) ? [`${directory}/${variant} ${width}w`] : [];
            });
            desktopPreviews[locale] = { src, srcSet: [...variants, `${src} 1280w`].join(", ") };
          });
          return { ...skin, desktopPreviews } satisfies Skin;
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code === "ENOENT") {
            console.warn(`[skins] Missing skin manifest: ${file}. Skipping "${entry.name}".`);
            return null;
          }

          throw new Error(`[skins] Failed to read ${file}: ${(error as Error).message}`);
        }
      }),
  );

  cachedSkins = skins
    .filter((skin) => skin !== null)
    .sort((a, b) => {
      const featured = Number(Boolean(b.featured)) - Number(Boolean(a.featured));
      if (featured !== 0) return featured;
      return a.order - b.order || a.name.localeCompare(b.name);
    });

  return cachedSkins;
}

export async function getSkin(slug: string): Promise<Skin | undefined> {
  return (await getSkins()).find((skin) => skin.slug === slug);
}
