import { readFile } from "node:fs/promises";
import path from "node:path";
import { getSkin, getSkins } from "@/lib/skins";

export const dynamic = "force-static";
export const dynamicParams = false;

// Export from the same files bundled into the offline client.
export async function generateStaticParams() {
  return (await getSkins()).flatMap(({ slug, artwork, motion }) =>
    motion ? ["motion.svg", ...(artwork ? [artwork] : [])].map(file => ({ slug, file })) : []
  );
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string; file: string }> }) {
  const { slug, file } = await params;
  const skin = await getSkin(slug);
  if (!skin?.motion || (file !== "motion.svg" && file !== skin.artwork)) {
    return new Response(null, { status: 404 });
  }
  const data = await readFile(path.join(process.cwd(), "plugin", "skins", slug, file));
  return new Response(data, {
    headers: { "Content-Type": file === "motion.svg" ? "image/svg+xml" : "image/webp" },
  });
}
