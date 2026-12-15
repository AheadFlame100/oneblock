import type { Metadata } from "next";
import { AcademicsView } from "@/components/public/AcademicsView";
import { getPublicSiteData } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Academics",
  description: "BSCE 1A subject directory and approved study references.",
};

export default async function AcademicsPage() {
  const data = await getPublicSiteData();
  return <AcademicsView data={data} />;
}
