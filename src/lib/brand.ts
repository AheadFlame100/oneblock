import type { LibraryCategory } from "@/types/oneblock";

export const BRAND = {
  name: "ONEBLOCK",
  taglineEn: "One Identity. One Community. One Standard.",
  taglineFil: "Isang Pagkakakilanlan. Isang Komunidad. Isang Pamantayan.",
  institution: "Bataan Peninsula State University — Main Campus",
  programSection: "Bachelor of Science in Civil Engineering (BSCE) 1A",
  shortCode: "BPSU · BSCE 1A",
  approvedLogoPath: "/images/oneblock-logo.jpg",
  palette: {
    midnightNavy: "#101D35",
    academicGold: "#D7B978",
    ivory: "#F5F3EE",
    slate: "#526174",
  },
} as const;

export const LIBRARY_CATEGORIES: LibraryCategory[] = [
  "Civil Engineering",
  "Engineering Mathematics",
  "Physics",
  "Chemistry",
  "Architecture & Design",
  "Computer & Technology",
  "General Education",
  "Literature & References",
];
