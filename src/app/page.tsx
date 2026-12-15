import { HomeView } from "@/components/public/HomeView";
import { getPublicSiteData } from "@/lib/data/repository";

export default async function HomePage() {
  const data = await getPublicSiteData();
  return <HomeView data={data} />;
}
