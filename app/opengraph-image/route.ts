import { socialPreview } from "@/components/social-preview";

export const dynamic = "force-static";

export function GET() {
  return socialPreview();
}
