'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { MapPin, Globe } from 'lucide-react';
import { Button, Input, Textarea, Chip } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import type { UserRole } from '@/types/database';

const availableLanguages = [
  { code: 'ja', name: '日本語' },
  { code: 'en', name: 'English' },
  { code: 'zh', name: '中文' },
  { code: 'ko', name: '한국어' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
];

const availableInterests = [
  'sake', 'beer', 'wine', 'whiskey', 'cocktails',
  'izakaya', 'food', 'music', 'anime', 'sports',
  'photography', 'travel', 'culture', 'technology',
];

export default function ProfileSetupPage() {
  const t = useTranslations('profile');
  const router = useRouter();
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [role, setRole] = useState<UserRole>('traveler');
  const [location, setLocation] = useState('');
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(['ja', 'en']);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Pre-fill from existing profile if available
    const loadProfile = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (profile) {
          setDisplayName(profile.display_name || '');
          setBio(profile.bio || '');
          setRole(profile.role);
          setLocation(profile.location || '');
          setSelectedLanguages(profile.languages || ['ja', 'en']);
          setSelectedInterests(profile.interests || []);
        }
      }
    };

    loadProfile();
  }, []);

  const toggleLanguage = (code: string) => {
    setSelectedLanguages(prev =>
      prev.includes(code)
        ? prev.filter(l => l !== code)
        : [...prev, code]
    );
  };

  const toggleInterest = (interest: string) => {
    setSelectedInterests(prev =>
      prev.includes(interest)
        ? prev.filter(i => i !== interest)
        : [...prev, interest]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!displayName.trim()) {
      setError('Display name is required');
      return;
    }

    setIsLoading(true);

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.push('/login');
        return;
      }

      const { error } = await supabase
        .from('profiles')
        .update({
          display_name: displayName,
          bio,
          role,
          location,
          languages: selectedLanguages,
          interests: selectedInterests,
        })
        .eq('id', user.id);

      if (error) throw error;

      router.push('/home');
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save profile';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#050816] to-[#0A0F1E] px-6 py-8">
      <div className="w-full max-w-md mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-semibold text-gray-100">{t('setup')}</h1>
          <p className="text-sm text-gray-400">{t('setupDescription')}</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          {/* Role Selection */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-200">{t('role')}</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('traveler')}
                className={`p-4 rounded-xl border text-left transition-all ${
                  role === 'traveler'
                    ? 'bg-emerald-500/10 border-emerald-500/50'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}
              >
                <span className="text-2xl block mb-2">✈️</span>
                <span className={`font-medium ${role === 'traveler' ? 'text-emerald-400' : 'text-gray-200'}`}>
                  {t('traveler')}
                </span>
                <p className="text-xs text-gray-400 mt-1">{t('travelerDesc')}</p>
              </button>
              <button
                type="button"
                onClick={() => setRole('local')}
                className={`p-4 rounded-xl border text-left transition-all ${
                  role === 'local'
                    ? 'bg-emerald-500/10 border-emerald-500/50'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}
              >
                <span className="text-2xl block mb-2">🏠</span>
                <span className={`font-medium ${role === 'local' ? 'text-emerald-400' : 'text-gray-200'}`}>
                  {t('local')}
                </span>
                <p className="text-xs text-gray-400 mt-1">{t('localDesc')}</p>
              </button>
            </div>
          </div>

          {/* Display Name */}
          <Input
            label={t('displayName')}
            placeholder={t('displayNamePlaceholder')}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
          />

          {/* Bio */}
          <Textarea
            label={t('bio')}
            placeholder={t('bioPlaceholder')}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
          />

          {/* Location */}
          <div className="relative">
            <MapPin className="absolute left-3 top-[38px] w-5 h-5 text-gray-500" />
            <Input
              label={t('location')}
              placeholder={t('locationPlaceholder')}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Languages */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-200">
              <Globe className="w-4 h-4" />
              {t('languages')}
            </label>
            <div className="flex flex-wrap gap-2">
              {availableLanguages.map((lang) => (
                <Chip
                  key={lang.code}
                  variant={selectedLanguages.includes(lang.code) ? 'active' : 'default'}
                  onClick={() => toggleLanguage(lang.code)}
                >
                  {lang.name}
                </Chip>
              ))}
            </div>
          </div>

          {/* Interests */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-200">{t('interests')}</label>
            <div className="flex flex-wrap gap-2">
              {availableInterests.map((interest) => (
                <Chip
                  key={interest}
                  variant={selectedInterests.includes(interest) ? 'active' : 'default'}
                  onClick={() => toggleInterest(interest)}
                >
                  {interest}
                </Chip>
              ))}
            </div>
          </div>

          <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
            {t('setup')}
          </Button>
        </form>
      </div>
    </div>
  );
}
