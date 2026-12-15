import { ContactView } from "@/components/public/ContactView";
import { getPublicSiteData } from "@/lib/data/repository";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata(
  "Contact & Feedback",
  "Official BPSU BSCE 1A channels and private feedback submission.",
  "/contact",
);

export default async function ContactPage() {
  const data = await getPublicSiteData();
  return <ContactView data={data} />;
}
