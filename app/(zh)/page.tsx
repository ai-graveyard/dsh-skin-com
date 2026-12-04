import { getHomeMetadata, HomePage } from "@/components/catalogue-pages";

export async function generateMetadata() {
  return getHomeMetadata("zh");
}

export default function Page() {
  return <HomePage locale="zh" />;
}
