import { PeopleView } from "@/components/public/PeopleView";
import { getPublicSiteData } from "@/lib/data/repository";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata(
  "Class Officers",
  "Meet the official student officers representing BPSU BSCE 1A — Mayor, Vice Mayor, Secretary, Treasurer, Auditor, PIO, and Council.",
  "/people",
);

export default async function PeoplePage() {
  const data = await getPublicSiteData();
  return <PeopleView data={data} />;
}
