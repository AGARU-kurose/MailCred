import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Locale } from '@/i18n/config';

interface LanguageState {
  locale: Locale;
  hasSelectedLanguage: boolean;
  setLocale: (locale: Locale) => void;
  setHasSelectedLanguage: (value: boolean) => void;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      locale: 'ja',
      hasSelectedLanguage: false,
      setLocale: (locale) => set({ locale }),
      setHasSelectedLanguage: (value) => set({ hasSelectedLanguage: value }),
    }),
    {
      name: 'language-storage',
    }
  )
);
