import { createContext, useContext, useState } from "react";

const LanguageContext = createContext(null);

// lang is "en", "si" (Sinhala) or "ta" (Tamil)
export function LanguageProvider({ children }) {
  const [lang, setLang] = useState("en");
  return (
    <LanguageContext.Provider value={{ lang, setLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
