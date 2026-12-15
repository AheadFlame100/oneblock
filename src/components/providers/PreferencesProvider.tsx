"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getDictionary } from "@/lib/i18n";
import type { FontScale, Language, ThemeMode } from "@/types/oneblock";

interface PreferencesContextValue {
  language: Language;
  theme: ThemeMode;
  fontScale: FontScale;
  reducedMotion: boolean;
  logoAvailable: boolean;
  setLanguage: (lang: Language) => void;
  setTheme: (theme: ThemeMode) => void;
  setFontScale: (scale: FontScale) => void;
  setReducedMotion: (enabled: boolean) => void;
  t: ReturnType<typeof getDictionary>;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function writeCookie(name: string, value: string) {
  if (typeof document === "undefined") return;
  const maxAge = 60 * 60 * 24 * 365;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
}

export function PreferencesProvider({
  children,
  initialLanguage = "en",
  initialTheme = "light",
  initialFontScale = "md",
  initialReducedMotion = false,
  logoAvailable = false,
}: {
  children: ReactNode;
  initialLanguage?: Language;
  initialTheme?: ThemeMode;
  initialFontScale?: FontScale;
  initialReducedMotion?: boolean;
  logoAvailable?: boolean;
}) {
  const [language, setLanguageState] = useState<Language>(initialLanguage);
  const [theme, setThemeState] = useState<ThemeMode>(initialTheme);
  const [fontScale, setFontScaleState] = useState<FontScale>(initialFontScale);
  const [reducedMotion, setReducedMotionState] =
    useState<boolean>(initialReducedMotion);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = language;
    root.setAttribute("data-theme", theme);
    root.setAttribute("data-font-scale", fontScale);
    root.setAttribute("data-reduced-motion", String(reducedMotion));
  }, [language, theme, fontScale, reducedMotion]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    writeCookie("oneblock_lang", lang);
    try {
      localStorage.setItem("oneblock_lang", lang);
    } catch {
      // ignore
    }
  }, []);

  const setTheme = useCallback((nextTheme: ThemeMode) => {
    setThemeState(nextTheme);
    writeCookie("oneblock_theme", nextTheme);
    try {
      localStorage.setItem("oneblock_theme", nextTheme);
    } catch {
      // ignore
    }
  }, []);

  const setFontScale = useCallback((scale: FontScale) => {
    setFontScaleState(scale);
    writeCookie("oneblock_font_scale", scale);
    try {
      localStorage.setItem("oneblock_font_scale", scale);
    } catch {
      // ignore
    }
  }, []);

  const setReducedMotion = useCallback((enabled: boolean) => {
    setReducedMotionState(enabled);
    writeCookie("oneblock_reduced_motion", String(enabled));
    try {
      localStorage.setItem("oneblock_reduced_motion", String(enabled));
    } catch {
      // ignore
    }
  }, []);

  const value = useMemo<PreferencesContextValue>(
    () => ({
      language,
      theme,
      fontScale,
      reducedMotion,
      logoAvailable,
      setLanguage,
      setTheme,
      setFontScale,
      setReducedMotion,
      t: getDictionary(language),
    }),
    [
      language,
      theme,
      fontScale,
      reducedMotion,
      logoAvailable,
      setLanguage,
      setTheme,
      setFontScale,
      setReducedMotion,
    ],
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error("usePreferences must be used within PreferencesProvider");
  }
  return ctx;
}
