import type { Metadata } from "next";
import { PeopleView } from "@/components/public/PeopleView";
import { getPublicSiteData } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "People — Class Officers",
  description: "Official BSCE 1A student leadership profiles.",
};

export default async function PeoplePage() {
  const data = await getPublicSiteData();
  return <PeopleView data={data} />;
}
