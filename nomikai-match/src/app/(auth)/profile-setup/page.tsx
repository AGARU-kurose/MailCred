'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { MapPin, Globe, Sparkles, ArrowRight, Plane, Home as HomeIcon } from 'lucide-react';
import { Button, Input, Textarea, Chip, Card } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import type { UserRole } from '@/types/database';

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

export default function ProfileSetupPage() {
  const t = useTranslations('profile');
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [role, setRole] = useState<UserRole>('traveler');
  const [location, setLocation] = useState('');
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(['ja', 'en']);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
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

  const handleSubmit = async () => {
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

  const totalSteps = 3;
  const progress = (step / totalSteps) * 100;

  return (
    <div className="min-h-screen bg-[#050816] relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 mesh-gradient opacity-30" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-[150px]" />
      
      <div className="relative min-h-screen px-6 py-8">
        {/* Progress */}
        <div className="max-w-md mx-auto mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Step {step} of {totalSteps}</span>
            <span className="text-sm text-emerald-400">{Math.round(progress)}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div 
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="max-w-md mx-auto">
          {/* Step 1: Role Selection */}
          {step === 1 && (
            <div className="space-y-8 animate-fadeInUp">
              <div className="text-center space-y-2">
                <h1 className="text-2xl font-bold text-gray-100">{t('setup')}</h1>
                <p className="text-gray-400">{t('setupDescription')}</p>
              </div>

              <div className="space-y-4">
                <p className="text-sm font-medium text-gray-300 text-center">{t('role')}</p>
                <div className="grid grid-cols-1 gap-4">
                  {[
                    { value: 'traveler', icon: Plane, emoji: '✈️', label: t('traveler'), desc: t('travelerDesc') },
                    { value: 'local', icon: HomeIcon, emoji: '🏠', label: t('local'), desc: t('localDesc') },
                  ].map((option) => (
                    <Card
                      key={option.value}
                      variant={role === option.value ? 'elevated' : 'glass'}
                      padding="lg"
                      onClick={() => setRole(option.value as UserRole)}
                      className={`
                        cursor-pointer transition-all duration-300
                        ${role === option.value 
                          ? 'border-emerald-500/50 shadow-lg shadow-emerald-500/10' 
                          : 'hover:border-white/20'
                        }
                      `}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`
                          w-14 h-14 rounded-2xl flex items-center justify-center text-2xl
                          ${role === option.value 
                            ? 'bg-emerald-500/20' 
                            : 'bg-white/5'
                          }
                        `}>
                          {option.emoji}
                        </div>
                        <div className="flex-1">
                          <p className={`font-semibold ${role === option.value ? 'text-emerald-400' : 'text-gray-200'}`}>
                            {option.label}
                          </p>
                          <p className="text-sm text-gray-500 mt-0.5">{option.desc}</p>
                        </div>
                        <div className={`
                          w-6 h-6 rounded-full border-2 flex items-center justify-center
                          ${role === option.value 
                            ? 'border-emerald-500 bg-emerald-500' 
                            : 'border-gray-600'
                          }
                        `}>
                          {role === option.value && (
                            <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              <Button
                onClick={() => setStep(2)}
                variant="gradient"
                size="lg"
                className="w-full"
                rightIcon={<ArrowRight className="w-5 h-5" />}
              >
                Continue
              </Button>
            </div>
          )}

          {/* Step 2: Basic Info */}
          {step === 2 && (
            <div className="space-y-6 animate-fadeInUp">
              <div className="text-center space-y-2">
                <h1 className="text-2xl font-bold text-gray-100">Basic Info</h1>
                <p className="text-gray-400">Tell us about yourself</p>
              </div>

              {error && (
                <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                  {error}
                </div>
              )}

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
                rows={3}
              />

              <Input
                label={t('location')}
                placeholder={t('locationPlaceholder')}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                leftIcon={<MapPin className="w-5 h-5" />}
              />

              <div className="flex gap-3 pt-4">
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => setStep(1)}
                  className="flex-1"
                >
                  Back
                </Button>
                <Button
                  onClick={() => setStep(3)}
                  variant="gradient"
                  size="lg"
                  className="flex-1"
                  rightIcon={<ArrowRight className="w-5 h-5" />}
                >
                  Continue
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Languages & Interests */}
          {step === 3 && (
            <div className="space-y-6 animate-fadeInUp">
              <div className="text-center space-y-2">
                <h1 className="text-2xl font-bold text-gray-100">Preferences</h1>
                <p className="text-gray-400">Help us find the best matches</p>
              </div>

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

              <div className="flex gap-3 pt-4">
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => setStep(2)}
                  className="flex-1"
                >
                  Back
                </Button>
                <Button
                  onClick={handleSubmit}
                  variant="gradient"
                  size="lg"
                  className="flex-1"
                  isLoading={isLoading}
                  leftIcon={!isLoading && <Sparkles className="w-5 h-5" />}
                >
                  Complete
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
