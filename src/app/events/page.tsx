import { EventsView } from "@/components/public/EventsView";
import { getPublicSiteData } from "@/lib/data/repository";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata(
  "Events & Activities",
  "Official BPSU BSCE 1A event briefings and activity documentation.",
  "/events",
);

export default async function EventsPage() {
  const data = await getPublicSiteData();
  return <EventsView data={data} />;
}
