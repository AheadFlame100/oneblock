import { AcademicsView } from "@/components/public/AcademicsView";
import { getPublicSiteData } from "@/lib/data/repository";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata(
  "Academics",
  "BSCE 1A subject directory, approved study references, and student engineering showcases.",
  "/academics",
);

export default async function AcademicsPage() {
  const data = await getPublicSiteData();
  return <AcademicsView data={data} />;
}
