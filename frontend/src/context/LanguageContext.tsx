"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Lang, TRANSLATIONS } from "@/lib/i18n";

interface LanguageContextValue {
  lang: Lang;
  setLang: (next: Lang) => void;
  t: (typeof TRANSLATIONS)["mn"];
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "mn",
  setLang: () => {},
  t: TRANSLATIONS.mn,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("mn");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("monger_lang") as Lang | null;
      if (saved && ["mn", "ko", "en", "ja"].includes(saved)) {
        setLangState(saved);
      }
    } catch {}
  }, []);

  const setLang = (next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem("monger_lang", next);
      document.cookie = `monger_lang=${next}; path=/; max-age=31536000`;
      document.documentElement.lang = next;
    } catch {}
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: TRANSLATIONS[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
