import type { Metadata } from "next";
import { ContactView } from "@/components/public/ContactView";
import { getPublicSiteData } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Contact & Feedback",
  description: "Official BSCE 1A links and private feedback submission.",
};

export default async function ContactPage() {
  const data = await getPublicSiteData();
  return <ContactView data={data} />;
}
