import Image from "next/image";
import { BRAND } from "@/lib/brand";

interface LogoMarkProps {
  size?: number;
  hasLogoAsset?: boolean;
  className?: string;
}

/**
 * Displays the approved circular ONEBLOCK logo if supplied in
 * public/images/; otherwise renders a clean circular
 * placeholder slot without fabricating or replacing the official emblem.
 */
export function LogoMark({
  size = 40,
  hasLogoAsset = false,
  className = "",
}: LogoMarkProps) {
  if (hasLogoAsset) {
    return (
      <span
        className={`relative inline-flex shrink-0 overflow-hidden rounded-full border border-[var(--accent-gold)] bg-[#101D35] ${className}`}
        style={{ width: size, height: size }}
      >
        <Image
          src={BRAND.approvedLogoPath}
          alt="ONEBLOCK — BPSU BSCE 1A official circular logo"
          width={size}
          height={size}
          className="h-full w-full object-cover"
          priority
        />
      </span>
    );
  }

  return (
    <span
      role="img"
      aria-label="ONEBLOCK circular logo placeholder pending official asset"
      className={`inline-flex shrink-0 flex-col items-center justify-center rounded-full border border-dashed border-[var(--accent-gold)] bg-[#101D35] text-center text-[#F5F3EE] select-none ${className}`}
      style={{ width: size, height: size }}
    >
      <span
        className="font-mono-code font-semibold tracking-wider text-[#D7B978]"
        style={{ fontSize: Math.max(8, Math.round(size * 0.22)) }}
      >
        1A
      </span>
    </span>
  );
}
