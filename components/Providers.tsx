"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { translations, Language, TranslationKey } from "../lib/i18n";
import { useAgendaNotifier } from "../hooks/useAgendaNotifier";

type Theme = "dark" | "light";

interface SettingsContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

import { NotificationToast } from "./ui/NotificationToast";

export function Providers({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("dark");
  const [language, setLanguageState] = useState<Language>("ar");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Read from localStorage on mount
    const savedTheme = localStorage.getItem("theme") as Theme;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (savedTheme) setThemeState(savedTheme);

    const savedLang = localStorage.getItem("language") as Language;
    if (savedLang) setLanguageState(savedLang);
    
    setMounted(true);
  }, []);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem("theme", newTheme);
    if (newTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const setLanguage = (newLang: Language) => {
    setLanguageState(newLang);
    localStorage.setItem("language", newLang);
    document.documentElement.lang = newLang;
    document.documentElement.dir = newLang === "ar" ? "rtl" : "ltr";
  };

  // Sync initial DOM on mount
  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  }, [theme, language]);

  const t = (key: TranslationKey) => {
    return translations[language][key] || translations["en"][key] || key;
  };

  if (!mounted) {
    return <div className="min-h-screen bg-background" />; // Fallback while loading settings
  }

  return (
    <SettingsContext.Provider value={{ theme, setTheme, language, setLanguage, t }}>
      <AgendaNotifierManager />
      <NotificationToast />
      {children}
    </SettingsContext.Provider>
  );
}

function AgendaNotifierManager() {
  useAgendaNotifier();
  return null;
}

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) throw new Error("useSettings must be used within Providers");
  return context;
};
