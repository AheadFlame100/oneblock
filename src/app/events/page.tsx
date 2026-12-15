import type { Metadata } from "next";
import { EventsView } from "@/components/public/EventsView";
import { getPublicSiteData } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Events & Activities",
  description: "BSCE 1A event briefings and activity documentation.",
};

export default async function EventsPage() {
  const data = await getPublicSiteData();
  return <EventsView data={data} />;
}
