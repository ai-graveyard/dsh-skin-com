import { InstallPage } from "@/components/catalogue-pages";
import { installMetadata } from "@/lib/seo";

export const metadata = installMetadata("zh");

export default function Page() {
  return <InstallPage locale="zh" />;
}
