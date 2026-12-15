import type { Metadata } from "next";
import { AchievementsView } from "@/components/public/AchievementsView";
import { getPublicSiteData } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Achievements",
  description: "Verified awards, certifications, and recognitions of BSCE 1A.",
};

export default async function AchievementsPage() {
  const data = await getPublicSiteData();
  return <AchievementsView data={data} />;
}
