import { AboutView } from "@/components/public/AboutView";
import { getPublicSiteData } from "@/lib/data/repository";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata(
  "About",
  "ONEBLOCK block identity, mission, vision, values, and BPSU Main Campus BSCE 1A institutional context.",
  "/about",
);

export default async function AboutPage() {
  const data = await getPublicSiteData();
  return <AboutView data={data} />;
}
