'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui';
import { getLocaleFromBrowser, type Locale } from '@/i18n/config';
import { Sparkles, Globe } from 'lucide-react';

export default function LanguageSelectPage() {
  const router = useRouter();
  const browserLocale = useMemo(() => getLocaleFromBrowser(), []);
  const [selectedLocale, setSelectedLocale] = useState<Locale>(browserLocale);

  const handleSelectLanguage = async (locale: Locale) => {
    setSelectedLocale(locale);
    
    const storageData = JSON.stringify({
      state: {
        locale,
        hasSelectedLanguage: true,
      },
      version: 0,
    });
    localStorage.setItem('language-storage', storageData);
    document.cookie = `app_language=${locale};path=/;max-age=31536000`;
    router.push('/login');
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#050816] relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 mesh-gradient opacity-50" />
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-emerald-500/20 rounded-full blur-[120px]" />
      <div className="absolute bottom-0 right-0 w-[300px] h-[300px] bg-blue-500/10 rounded-full blur-[100px]" />
      
      <div className="relative min-h-screen flex flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm space-y-10 animate-fadeInUp">
          {/* Logo Section */}
          <div className="text-center space-y-6">
            {/* Animated Logo */}
            <div className="relative mx-auto w-24 h-24">
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-2xl shadow-emerald-500/30 animate-pulse-glow" />
              <div className="relative w-24 h-24 rounded-3xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
                <span className="text-4xl">🍻</span>
              </div>
              <div className="absolute -top-2 -right-2 p-1.5 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
            </div>
            
            <div>
              <h1 className="text-3xl font-bold text-gradient">Nomikai Match</h1>
              <p className="text-sm text-gray-400 mt-2">旅行者 × ローカル飲み会マッチング</p>
            </div>
          </div>

          {/* Language Selection */}
          <div className="space-y-6">
            <div className="text-center space-y-1">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10">
                <Globe className="w-4 h-4 text-emerald-400" />
                <span className="text-sm text-gray-300">言語を選択 / Select Language</span>
              </div>
            </div>

            <div className="space-y-3">
              {[
                { locale: 'ja' as Locale, flag: '🇯🇵', name: '日本語', desc: 'Japanese' },
                { locale: 'en' as Locale, flag: '🇺🇸', name: 'English', desc: '英語' },
              ].map((lang) => (
                <button
                  key={lang.locale}
                  onClick={() => setSelectedLocale(lang.locale)}
                  className={`
                    w-full flex items-center gap-4 p-5 rounded-2xl 
                    border transition-all duration-300
                    ${selectedLocale === lang.locale
                      ? 'bg-emerald-500/10 border-emerald-500/40 shadow-lg shadow-emerald-500/10'
                      : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06] hover:border-white/20'
                    }
                  `}
                >
                  <span className="text-4xl">{lang.flag}</span>
                  <div className="flex-1 text-left">
                    <span className={`text-lg font-semibold ${selectedLocale === lang.locale ? 'text-emerald-400' : 'text-gray-200'}`}>
                      {lang.name}
                    </span>
                    <p className="text-sm text-gray-500">{lang.desc}</p>
                  </div>
                  <div className={`
                    w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all
                    ${selectedLocale === lang.locale 
                      ? 'border-emerald-500 bg-emerald-500' 
                      : 'border-gray-600'
                    }
                  `}>
                    {selectedLocale === lang.locale && (
                      <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Continue Button */}
          <Button
            onClick={() => handleSelectLanguage(selectedLocale)}
            variant="gradient"
            size="lg"
            className="w-full"
          >
            {selectedLocale === 'ja' ? '続ける' : 'Continue'}
          </Button>

          {/* Footer */}
          <p className="text-center text-xs text-gray-600">
            Version 1.0.0
          </p>
        </div>
      </div>
    </div>
  );
}
