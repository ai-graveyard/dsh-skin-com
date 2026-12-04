import { InstallPage } from "@/components/catalogue-pages";
import { installMetadata } from "@/lib/seo";

export const metadata = installMetadata("en");

export default function Page() {
  return <InstallPage locale="en" />;
}
