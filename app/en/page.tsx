import { getHomeMetadata, HomePage } from "@/components/catalogue-pages";

export async function generateMetadata() {
  return getHomeMetadata("en");
}

export default function Page() {
  return <HomePage locale="en" />;
}
