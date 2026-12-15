"use client";

import Image from "next/image";
import type { LibraryBook, LibraryCategory } from "@/types/oneblock";

const CATEGORY_BINDING: Record<
  LibraryCategory,
  { cover: string; spine: string; code: string }
> = {
  "Civil Engineering": {
    cover: "from-[#101D35] via-[#172A4D] to-[#0C1628]",
    spine: "bg-[#0B1426]",
    code: "CE",
  },
  "Engineering Mathematics": {
    cover: "from-[#1C3557] via-[#264673] to-[#142742]",
    spine: "bg-[#12233B]",
    code: "MATH",
  },
  Physics: {
    cover: "from-[#6E2D20] via-[#883A2A] to-[#522016]",
    spine: "bg-[#4A1C13]",
    code: "PHYS",
  },
  Chemistry: {
    cover: "from-[#1B4335] via-[#245946] to-[#133026]",
    spine: "bg-[#102920]",
    code: "CHEM",
  },
  "Architecture & Design": {
    cover: "from-[#6C5121] via-[#88662B] to-[#4E3916]",
    spine: "bg-[#453213]",
    code: "ARCH",
  },
  "Computer & Technology": {
    cover: "from-[#222B3B] via-[#2F3B52] to-[#181E2A]",
    spine: "bg-[#141A24]",
    code: "TECH",
  },
  "General Education": {
    cover: "from-[#392B4B] via-[#4C3A64] to-[#291F37]",
    spine: "bg-[#22192E]",
    code: "GE",
  },
  "Literature & References": {
    cover: "from-[#4A3222] via-[#60422D] to-[#362418]",
    spine: "bg-[#2C1D13]",
    code: "LIT",
  },
};

export function Book3D({
  book,
  size = "md",
  floatIndex = 0,
}: {
  book: LibraryBook;
  size?: "sm" | "md" | "lg";
  floatIndex?: number;
}) {
  const palette =
    CATEGORY_BINDING[book.category] ?? CATEGORY_BINDING["Civil Engineering"];

  const dimensions =
    size === "sm"
      ? "h-28 w-20"
      : size === "lg"
        ? "h-64 w-48"
        : "h-48 w-36";

  const isCompact = size === "sm";

  return (
    <div className="book-3d-stage flex flex-col items-center justify-center py-2">
      <div
        className="book-3d-float"
        style={{ animationDelay: `${(floatIndex % 5) * 0.45}s` }}
      >
        <div className={`book-3d-body ${dimensions}`}>
          {/* Left 3D Spine */}
          <div
            aria-hidden="true"
            className={`book-3d-spine flex flex-col items-center justify-between border-y border-l border-[#D7B978]/50 py-2 ${palette.spine}`}
          >
            <span className="h-1 w-3 rounded-full bg-[#D7B978]/70" />
            <span className="font-mono-code text-[8px] font-bold tracking-widest text-[#D7B978] [writing-mode:vertical-rl]">
              {palette.code}
            </span>
            <span className="h-1 w-3 rounded-full bg-[#D7B978]/70" />
          </div>

          {/* Right 3D Page Thickness */}
          <div aria-hidden="true" className="book-3d-pages" />

          {/* Front Hardcover Face */}
          <div
            className={`book-3d-front relative flex h-full w-full flex-col justify-between overflow-hidden rounded-r-sm border border-[#D7B978]/70 bg-gradient-to-br text-[#F5F3EE] shadow-[8px_12px_22px_rgba(10,18,34,0.38)] ${palette.cover}`}
          >
            {book.coverUrl ? (
              <Image
                src={book.coverUrl}
                alt={book.coverAlt ?? book.title}
                fill
                sizes={size === "lg" ? "180px" : "140px"}
                className="object-cover"
              />
            ) : (
              <div
                className={`flex h-full flex-col justify-between border border-[#D7B978]/35 ${
                  isCompact ? "m-1 p-1.5" : "m-2 p-2.5"
                }`}
              >
                <div className="flex items-center justify-between gap-1 border-b border-[#D7B978]/35 pb-1">
                  <span
                    className={`font-mono-code font-bold uppercase tracking-wider text-[#D7B978] ${
                      isCompact ? "text-[7px]" : "text-[9px]"
                    }`}
                  >
                    {palette.code} · {book.format}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[#D7B978]"
                  />
                </div>

                <div className="my-auto py-1">
                  <p
                    className={`font-editorial leading-tight font-bold text-[#F5F3EE] ${
                      isCompact
                        ? "line-clamp-3 text-[9px]"
                        : size === "lg"
                          ? "line-clamp-5 text-sm"
                          : "line-clamp-4 text-xs"
                    }`}
                  >
                    {book.title}
                  </p>
                  {!isCompact ? (
                    <p className="mt-1.5 line-clamp-2 text-[10px] leading-snug text-[#D0D7E2]">
                      {book.author}
                    </p>
                  ) : null}
                </div>

                {!isCompact ? (
                  <div className="flex items-center justify-between border-t border-[#D7B978]/35 pt-1">
                    <span className="font-mono-code text-[8px] uppercase tracking-wider text-[#D7B978]">
                      {book.availability === "free_full_access"
                        ? "Full Access"
                        : "Preview"}
                    </span>
                    <span className="font-mono-code text-[8px] text-[#F5F3EE]/70">
                      1A
                    </span>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Floating Ground Shadow */}
      <div
        aria-hidden="true"
        className={`mt-2 rounded-full bg-[#101D35]/28 blur-[5px] transition-transform duration-300 group-hover:scale-90 dark:bg-black/50 ${
          size === "sm"
            ? "h-2 w-16"
            : size === "lg"
              ? "h-3.5 w-36"
              : "h-2.5 w-28"
        }`}
      />
    </div>
  );
}
