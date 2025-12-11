'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { MapPin, Globe, Camera } from 'lucide-react';
import { Header } from '@/components/layout';
import { Button, Input, Textarea, Chip, Avatar } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store';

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

export default function ProfileEditPage() {
  const t = useTranslations('profile');
  const tCommon = useTranslations('common');
  const router = useRouter();
  const { user, setUser } = useAuthStore();
  
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setDisplayName(user.display_name || '');
      setBio(user.bio || '');
      setLocation(user.location || '');
      setSelectedLanguages(user.languages || []);
      setSelectedInterests(user.interests || []);
    }
  }, [user]);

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

  const handleSubmit = async () => {
    if (!displayName.trim()) {
      setError('Display name is required');
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      const supabase = createClient();

      const { data, error } = await supabase
        .from('profiles')
        .update({
          display_name: displayName,
          bio,
          location,
          languages: selectedLanguages,
          interests: selectedInterests,
        })
        .eq('id', user?.id)
        .select()
        .single();

      if (error) throw error;

      setUser(data);
      router.back();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update profile';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050816]">
      <Header
        title={t('title')}
        showBack
        rightContent={
          <Button size="sm" onClick={handleSubmit} isLoading={isLoading}>
            {tCommon('save')}
          </Button>
        }
      />

      <div className="px-4 py-6 space-y-6">
        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Avatar */}
        <div className="flex flex-col items-center">
          <div className="relative">
            <Avatar src={user?.avatar_url} size="xl" />
            <button className="absolute bottom-0 right-0 p-2 rounded-full bg-emerald-500 text-white shadow-lg">
              <Camera className="w-4 h-4" />
            </button>
          </div>
          <button className="mt-2 text-sm text-emerald-400">
            {t('changeAvatar')}
          </button>
        </div>

        {/* Form */}
        <div className="space-y-4">
          <Input
            label={t('displayName')}
            placeholder={t('displayNamePlaceholder')}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />

          <Textarea
            label={t('bio')}
            placeholder={t('bioPlaceholder')}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={4}
          />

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
        </div>
      </div>
    </div>
  );
}
