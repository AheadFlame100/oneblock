import { AchievementsView } from "@/components/public/AchievementsView";
import { getPublicSiteData } from "@/lib/data/repository";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata(
  "Achievements",
  "Verified awards, certifications, and recognitions of BPSU BSCE 1A.",
  "/achievements",
);

export default async function AchievementsPage() {
  const data = await getPublicSiteData();
  return <AchievementsView data={data} />;
}
