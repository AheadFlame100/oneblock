import { LogoMark } from "@/components/brand/LogoMark";

interface BrandLoaderProps {
  label?: string;
  hasLogoAsset?: boolean;
}

export function BrandLoader({
  label = "Loading ONEBLOCK...",
  hasLogoAsset = false,
}: BrandLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[38vh] flex-col items-center justify-center gap-4 px-6 py-12 text-center"
    >
      <div className="relative flex items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute h-16 w-16 rounded-full border-2 border-[var(--accent-gold)]/30 border-t-[var(--accent-gold)] motion-safe:animate-spin"
        />
        <LogoMark size={48} hasLogoAsset={hasLogoAsset} />
      </div>
      <p className="text-xs font-medium tracking-widest uppercase text-[var(--ink-secondary)]">
        {label}
      </p>
    </div>
  );
}
