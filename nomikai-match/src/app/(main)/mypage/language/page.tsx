'use client';

import { useMemo, useCallback, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Check } from 'lucide-react';
import { Header } from '@/components/layout';
import { Card } from '@/components/ui';
import type { Locale } from '@/i18n/config';

// External store for language
function getLocaleFromCookie(): Locale {
  if (typeof window === 'undefined') return 'ja';
  const savedLocale = document.cookie
    .split('; ')
    .find(row => row.startsWith('app_language='))
    ?.split('=')[1] as Locale;
  return savedLocale || 'ja';
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function subscribeToLocale(_callback: () => void) {
  // No-op - we don't need to subscribe since language changes cause a page reload
  return () => {};
}

function getServerLocale(): Locale {
  return 'ja';
}

export default function LanguageSettingsPage() {
  const t = useTranslations('language');
  const router = useRouter();
  
  const currentLocale = useSyncExternalStore(
    subscribeToLocale,
    getLocaleFromCookie,
    getServerLocale
  );

  const handleSelectLanguage = useCallback((locale: Locale) => {
    if (locale === currentLocale) return;
    
    // Update localStorage
    const storageData = JSON.stringify({
      state: {
        locale,
        hasSelectedLanguage: true,
      },
      version: 0,
    });
    localStorage.setItem('language-storage', storageData);

    // Update cookie
    document.cookie = `app_language=${locale};path=/;max-age=31536000`;
    
    // Refresh to apply changes
    router.refresh();
    window.location.reload();
  }, [currentLocale, router]);

  const languages = useMemo(() => [
    { code: 'ja' as Locale, name: '日本語', flag: '🇯🇵' },
    { code: 'en' as Locale, name: 'English', flag: '🇺🇸' },
  ], []);

  return (
    <div className="min-h-screen bg-[#050816]">
      <Header title={t('setting')} showBack />

      <div className="px-4 py-4">
        <Card className="divide-y divide-white/5">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => handleSelectLanguage(lang.code)}
              className="flex items-center gap-4 w-full p-4 hover:bg-white/5 transition-colors first:rounded-t-2xl last:rounded-b-2xl"
            >
              <span className="text-2xl">{lang.flag}</span>
              <span className="flex-1 text-left text-gray-200 font-medium">
                {lang.name}
              </span>
              {currentLocale === lang.code && (
                <Check className="w-5 h-5 text-emerald-400" />
              )}
            </button>
          ))}
        </Card>
      </div>
    </div>
  );
}
