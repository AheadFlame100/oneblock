import { LogoMark } from "@/components/brand/LogoMark";

interface BrandLoaderProps {
  label?: string;
  hasLogoAsset?: boolean;
}

export function BrandLoader({
  label = "Loading ONEBLOCK...",
  hasLogoAsset = true,
}: BrandLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[44vh] flex-col items-center justify-center gap-5 px-6 py-16 text-center"
    >
      <div className="relative flex h-24 w-24 items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border-2 border-[var(--accent-gold)]/25 border-t-[var(--accent-gold)] motion-safe:animate-spin"
        />
        <span
          aria-hidden="true"
          className="absolute inset-2 rounded-full border border-[#101D35]/20 border-b-[#101D35]/60 dark:border-[#F5F3EE]/20 dark:border-b-[#D7B978]"
        />
        <LogoMark size={64} hasLogoAsset={hasLogoAsset} />
      </div>
      <div className="space-y-1">
        <p className="font-editorial text-sm font-bold tracking-wider uppercase text-[var(--ink-primary)]">
          ONEBLOCK · BSCE 1A
        </p>
        <p className="font-mono-code text-[11px] tracking-widest uppercase text-[var(--ink-secondary)]">
          {label}
        </p>
      </div>
    </div>
  );
}
