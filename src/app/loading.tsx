import { BrandLoader } from "@/components/brand/BrandLoader";
import { hasApprovedLogoAsset } from "@/lib/brand-server";

export default function Loading() {
  return <BrandLoader hasLogoAsset={hasApprovedLogoAsset()} />;
}
