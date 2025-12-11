'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui';
import { getLocaleFromBrowser, type Locale } from '@/i18n/config';

export default function LanguageSelectPage() {
  const router = useRouter();
  const browserLocale = useMemo(() => getLocaleFromBrowser(), []);
  const [selectedLocale, setSelectedLocale] = useState<Locale>(browserLocale);

  const handleSelectLanguage = async (locale: Locale) => {
    setSelectedLocale(locale);
    
    // Save to localStorage via Zustand store pattern
    const storageData = JSON.stringify({
      state: {
        locale,
        hasSelectedLanguage: true,
      },
      version: 0,
    });
    localStorage.setItem('language-storage', storageData);

    // Set cookie for server-side rendering
    document.cookie = `app_language=${locale};path=/;max-age=31536000`;

    // Reload to apply language change
    router.push('/login');
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#050816] to-[#0A0F1E] flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm space-y-8">
        {/* Logo / App Name */}
        <div className="text-center space-y-2">
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <span className="text-3xl">🍻</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-100">Nomikai Match</h1>
          <p className="text-sm text-gray-400">旅行者 × ローカル飲み会マッチング</p>
        </div>

        {/* Language Selection */}
        <div className="space-y-4">
          <div className="text-center space-y-1">
            <h2 className="text-lg font-semibold text-gray-100">言語を選んでください</h2>
            <p className="text-sm text-gray-400">Select your language</p>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => handleSelectLanguage('ja')}
              className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all ${
                selectedLocale === 'ja'
                  ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400'
                  : 'bg-white/5 border-white/10 text-gray-200 hover:bg-white/10'
              }`}
            >
              <span className="text-2xl">🇯🇵</span>
              <span className="text-lg font-medium">日本語</span>
              {selectedLocale === 'ja' && (
                <span className="ml-auto text-emerald-400">✓</span>
              )}
            </button>

            <button
              onClick={() => handleSelectLanguage('en')}
              className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all ${
                selectedLocale === 'en'
                  ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400'
                  : 'bg-white/5 border-white/10 text-gray-200 hover:bg-white/10'
              }`}
            >
              <span className="text-2xl">🇺🇸</span>
              <span className="text-lg font-medium">English</span>
              {selectedLocale === 'en' && (
                <span className="ml-auto text-emerald-400">✓</span>
              )}
            </button>
          </div>
        </div>

        {/* Continue Button */}
        <Button
          onClick={() => handleSelectLanguage(selectedLocale)}
          className="w-full"
          size="lg"
        >
          {selectedLocale === 'ja' ? '続ける' : 'Continue'}
        </Button>
      </div>
    </div>
  );
}
