"use client";

import { I18nextProvider } from "react-i18next";
import { useEffect, useState } from "react";
import i18next from "i18next";
import HttpBackend from 'i18next-http-backend';
import LanguageDetector from 'i18next-browser-languagedetector';

// Run `i18next-parser` to extract translation keys
i18next
  .use(HttpBackend)
  .use(LanguageDetector)
  .init({
    supportedLngs: ['en', 'hi', 'mr'],
    fallbackLng: "en",
    detection: {
      order: ['cookie', 'htmlTag', 'localStorage', 'path', 'subdomain'],
      caches: ['cookie'],
    },
    backend: {
      loadPath: '/locales/{{lng}}/{{ns}}.json',
    },
    ns: ['common'],
    defaultNS: 'common',
    react: {
      useSuspense: true,
    },
  });


export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [i18nInitialized, setI18nInitialized] = useState(false);

  useEffect(() => {
    if (i18next.isInitialized) {
      setI18nInitialized(true);
    } else {
      i18next.init().then(() => {
        setI18nInitialized(true);
      });
    }
  }, []);

  if (!i18nInitialized) {
    return <div>Loading...</div>;
  }

  return <I18nextProvider i18n={i18next}>{children}</I18nextProvider>;
}
