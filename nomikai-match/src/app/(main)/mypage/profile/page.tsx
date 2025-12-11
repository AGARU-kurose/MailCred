'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Camera, MapPin, Globe, Sparkles, Save } from 'lucide-react';
import { Header } from '@/components/layout';
import { Button, Input, Textarea, Chip, Avatar } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store';

const availableLanguages = [
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'zh', name: '中文', flag: '🇨🇳' },
  { code: 'ko', name: '한국어', flag: '🇰🇷' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
];

const availableInterests = [
  { id: 'sake', emoji: '🍶', label: 'Sake' },
  { id: 'beer', emoji: '🍺', label: 'Beer' },
  { id: 'wine', emoji: '🍷', label: 'Wine' },
  { id: 'whiskey', emoji: '🥃', label: 'Whiskey' },
  { id: 'cocktails', emoji: '🍸', label: 'Cocktails' },
  { id: 'izakaya', emoji: '🏮', label: 'Izakaya' },
  { id: 'food', emoji: '🍣', label: 'Food' },
  { id: 'music', emoji: '🎵', label: 'Music' },
  { id: 'anime', emoji: '🎌', label: 'Anime' },
  { id: 'sports', emoji: '⚽', label: 'Sports' },
  { id: 'photography', emoji: '📸', label: 'Photo' },
  { id: 'travel', emoji: '🌏', label: 'Travel' },
];

export default function ProfileEditPage() {
  const t = useTranslations('profile');
  const { user, setUser } = useAuthStore();

  const [displayName, setDisplayName] = useState(user?.display_name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [location, setLocation] = useState(user?.location || '');
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(user?.languages || []);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(user?.interests || []);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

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

  const handleSave = async () => {
    if (!user) return;
    setIsLoading(true);

    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('profiles')
        .update({
          display_name: displayName,
          bio,
          location,
          languages: selectedLanguages,
          interests: selectedInterests,
        })
        .eq('id', user.id);

      if (error) throw error;

      setUser({
        ...user,
        display_name: displayName,
        bio,
        location,
        languages: selectedLanguages,
        interests: selectedInterests,
      });

      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    } catch (err) {
      console.error('Failed to update profile:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050816]">
      <Header title={t('editProfile')} showBack />

      <div className="px-5 pb-8 space-y-6">
        {/* Avatar Section */}
        <div className="flex flex-col items-center py-6">
          <div className="relative">
            <Avatar src={user?.avatar_url} size="2xl" />
            <button className="absolute bottom-0 right-0 p-3 rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 hover:bg-emerald-400 transition-colors">
              <Camera className="w-5 h-5" />
            </button>
          </div>
          <p className="text-sm text-gray-500 mt-4">Tap to change photo</p>
        </div>

        {/* Form */}
        <div className="space-y-5">
          <Input
            label={t('displayName')}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder={t('displayNamePlaceholder')}
          />

          <Textarea
            label={t('bio')}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder={t('bioPlaceholder')}
            rows={4}
          />

          <Input
            label={t('location')}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder={t('locationPlaceholder')}
            leftIcon={<MapPin className="w-5 h-5" />}
          />

          <div className="space-y-3">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
              <Globe className="w-4 h-4 text-emerald-400" />
              {t('languages')}
            </label>
            <div className="flex flex-wrap gap-2">
              {availableLanguages.map((lang) => (
                <Chip
                  key={lang.code}
                  variant={selectedLanguages.includes(lang.code) ? 'active' : 'default'}
                  onClick={() => toggleLanguage(lang.code)}
                  icon={<span>{lang.flag}</span>}
                  size="md"
                >
                  {lang.name}
                </Chip>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              {t('interests')}
            </label>
            <div className="flex flex-wrap gap-2">
              {availableInterests.map((interest) => (
                <Chip
                  key={interest.id}
                  variant={selectedInterests.includes(interest.id) ? 'active' : 'default'}
                  onClick={() => toggleInterest(interest.id)}
                  icon={<span>{interest.emoji}</span>}
                  size="md"
                >
                  {interest.label}
                </Chip>
              ))}
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="pt-4">
          <Button
            onClick={handleSave}
            isLoading={isLoading}
            className="w-full"
            size="lg"
            variant="gradient"
            leftIcon={isSaved ? <Sparkles className="w-5 h-5" /> : <Save className="w-5 h-5" />}
          >
            {isSaved ? 'Saved!' : t('save')}
          </Button>
        </div>
      </div>
    </div>
  );
}
