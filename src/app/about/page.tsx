import type { Metadata } from "next";
import { AboutView } from "@/components/public/AboutView";
import { getPublicSiteData } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "About",
  description: "Block identity, mission, vision, values, and BPSU Main Campus context.",
};

export default async function AboutPage() {
  const data = await getPublicSiteData();
  return <AboutView data={data} />;
}
