'use client';

import { useState, useCallback, useEffect, useSyncExternalStore } from 'react';
import { useTranslations } from 'next-intl';
import { Globe, Check } from 'lucide-react';
import { Header } from '@/components/layout';
import { Card, Button } from '@/components/ui';
import type { Locale } from '@/i18n/config';

const languages = [
  { code: 'ja' as Locale, name: '日本語', native: 'Japanese', flag: '🇯🇵' },
  { code: 'en' as Locale, name: 'English', native: '英語', flag: '🇺🇸' },
];

function getServerSnapshot() {
  return 'ja' as Locale;
}

function subscribeToLocale(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _callback: () => void
) {
  return () => {};
}

function getLocaleSnapshot(): Locale {
  if (typeof document === 'undefined') return 'ja';
  const match = document.cookie.match(/app_language=(\w+)/);
  return (match?.[1] as Locale) || 'ja';
}

export default function LanguageSettingsPage() {
  const t = useTranslations('settings');
  
  const currentLocale = useSyncExternalStore(
    subscribeToLocale,
    getLocaleSnapshot,
    getServerSnapshot
  );

  const [selectedLocale, setSelectedLocale] = useState<Locale>(currentLocale);
  const [pendingLocale, setPendingLocale] = useState<Locale | null>(null);

  useEffect(() => {
    if (pendingLocale && pendingLocale !== currentLocale) {
      const storageData = JSON.stringify({
        state: {
          locale: pendingLocale,
          hasSelectedLanguage: true,
        },
        version: 0,
      });
      localStorage.setItem('language-storage', storageData);
      document.cookie = `app_language=${pendingLocale};path=/;max-age=31536000`;
      window.location.reload();
    }
  }, [pendingLocale, currentLocale]);

  const handleSelectLanguage = useCallback(() => {
    if (selectedLocale !== currentLocale) {
      setPendingLocale(selectedLocale);
    }
  }, [selectedLocale, currentLocale]);

  const hasChanges = selectedLocale !== currentLocale;

  return (
    <div className="min-h-screen bg-[#050816]">
      <Header title={t('language')} showBack />

      <div className="px-5 pb-8 space-y-6">
        {/* Header */}
        <div className="text-center py-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 flex items-center justify-center mx-auto mb-4">
            <Globe className="w-8 h-8 text-emerald-400" />
          </div>
          <h2 className="text-xl font-bold text-gray-100">{t('languageSettings')}</h2>
          <p className="text-sm text-gray-500 mt-1">Choose your preferred language</p>
        </div>

        {/* Language Options */}
        <div className="space-y-3">
          {languages.map((lang) => (
            <Card
              key={lang.code}
              variant={selectedLocale === lang.code ? 'elevated' : 'glass'}
              padding="lg"
              onClick={() => setSelectedLocale(lang.code)}
              className={`
                transition-all duration-300
                ${selectedLocale === lang.code 
                  ? 'border-emerald-500/40 shadow-lg shadow-emerald-500/10' 
                  : 'hover:border-white/20'
                }
              `}
            >
              <div className="flex items-center gap-4">
                <span className="text-4xl">{lang.flag}</span>
                <div className="flex-1">
                  <p className={`font-semibold ${selectedLocale === lang.code ? 'text-emerald-400' : 'text-gray-200'}`}>
                    {lang.name}
                  </p>
                  <p className="text-sm text-gray-500">{lang.native}</p>
                </div>
                <div className={`
                  w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all
                  ${selectedLocale === lang.code 
                    ? 'border-emerald-500 bg-emerald-500' 
                    : 'border-gray-600'
                  }
                `}>
                  {selectedLocale === lang.code && (
                    <Check className="w-3.5 h-3.5 text-white" />
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Save Button */}
        {hasChanges && (
          <div className="pt-4 animate-fadeInUp">
            <Button
              onClick={handleSelectLanguage}
              className="w-full"
              size="lg"
              variant="gradient"
            >
              {t('save')}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
