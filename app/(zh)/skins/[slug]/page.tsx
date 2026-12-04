import { getSkinMetadata, SkinPage, skinStaticParams, type SkinPageProps } from "@/components/catalogue-pages";

export const dynamicParams = false;

export async function generateStaticParams() {
  return skinStaticParams();
}

export async function generateMetadata(props: SkinPageProps) {
  return getSkinMetadata(props, "zh");
}

export default function Page(props: SkinPageProps) {
  return <SkinPage {...props} locale="zh" />;
}
