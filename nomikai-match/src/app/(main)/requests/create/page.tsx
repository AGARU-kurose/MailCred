'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { MapPin, Calendar, Users, Wallet, Sparkles } from 'lucide-react';
import { Header } from '@/components/layout';
import { Button, Input, Textarea, Chip, Card } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store';

const availableTags = [
  { id: 'izakaya', emoji: '🏮', label: 'Izakaya' },
  { id: 'sake', emoji: '🍶', label: 'Sake' },
  { id: 'beer', emoji: '🍺', label: 'Beer' },
  { id: 'casual', emoji: '😊', label: 'Casual' },
  { id: 'food', emoji: '🍣', label: 'Food' },
  { id: 'music', emoji: '🎵', label: 'Music' },
  { id: 'cultural', emoji: '⛩️', label: 'Cultural' },
  { id: 'first-time', emoji: '🌟', label: 'First time' },
  { id: 'solo', emoji: '🙋', label: 'Solo' },
  { id: 'group', emoji: '👥', label: 'Group' },
];

const availableLanguages = [
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'zh', name: '中文', flag: '🇨🇳' },
  { code: 'ko', name: '한국어', flag: '🇰🇷' },
];

const timeSlots = [
  { value: 'morning', label: '🌅 Morning', desc: '9:00-12:00' },
  { value: 'afternoon', label: '☀️ Afternoon', desc: '12:00-17:00' },
  { value: 'evening', label: '🌆 Evening', desc: '17:00-21:00' },
  { value: 'night', label: '🌙 Night', desc: '21:00+' },
];

export default function CreateRequestPage() {
  const t = useTranslations('request');
  const router = useRouter();
  const { user } = useAuthStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const [location, setLocation] = useState('');
  const [groupSize, setGroupSize] = useState('1');
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(['en']);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const toggleLanguage = (code: string) => {
    setSelectedLanguages(prev =>
      prev.includes(code)
        ? prev.filter(l => l !== code)
        : [...prev, code]
    );
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !location.trim()) {
      setError('Please fill in all required fields');
      return;
    }

    setIsLoading(true);

    try {
      const supabase = createClient();

      const { data, error } = await supabase
        .from('traveler_requests')
        .insert({
          traveler_id: user?.id,
          title: title.trim(),
          description: description.trim(),
          preferred_date: preferredDate || null,
          preferred_time: preferredTime || null,
          location: location.trim(),
          group_size: parseInt(groupSize),
          budget_min: budgetMin ? parseInt(budgetMin) : null,
          budget_max: budgetMax ? parseInt(budgetMax) : null,
          languages: selectedLanguages,
          tags: selectedTags,
          is_active: true,
        })
        .select()
        .single();

      if (error) throw error;

      router.push(`/requests/${data.id}`);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create request';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050816]">
      {/* Hero */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-500/10 via-transparent to-transparent" />
        <div className="absolute top-0 left-0 w-64 h-64 bg-purple-500/15 rounded-full blur-[80px]" />
        <Header title={t('createRequest')} showBack transparent />
      </div>

      <form onSubmit={handleSubmit} className="px-5 py-6 space-y-6 -mt-4">
        {error && (
          <Card variant="glass" className="bg-red-500/10 border-red-500/20">
            <p className="text-red-400 text-sm flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {error}
            </p>
          </Card>
        )}

        {/* What are you looking for? */}
        <div className="text-center mb-8">
          <div className="text-4xl mb-3">🎉</div>
          <h2 className="text-xl font-bold text-gray-100">What kind of experience?</h2>
          <p className="text-sm text-gray-400 mt-1">Tell locals what you&apos;re looking for</p>
        </div>

        <Input
          label={t('title')}
          placeholder={t('titlePlaceholder')}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <Textarea
          label={t('description')}
          placeholder={t('descriptionPlaceholder')}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
        />

        <Input
          label={t('location')}
          placeholder={t('locationPlaceholder')}
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          leftIcon={<MapPin className="w-5 h-5" />}
        />

        <Input
          type="date"
          label={t('preferredDate')}
          value={preferredDate}
          onChange={(e) => setPreferredDate(e.target.value)}
          leftIcon={<Calendar className="w-5 h-5" />}
        />

        <div className="space-y-3">
          <label className="text-sm font-medium text-gray-300">{t('preferredTime')}</label>
          <div className="grid grid-cols-2 gap-3">
            {timeSlots.map((slot) => (
              <button
                key={slot.value}
                type="button"
                onClick={() => setPreferredTime(preferredTime === slot.value ? '' : slot.value)}
                className={`
                  p-3 rounded-2xl border text-left transition-all
                  ${preferredTime === slot.value
                    ? 'bg-purple-500/10 border-purple-500/30 shadow-lg shadow-purple-500/10'
                    : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06]'
                  }
                `}
              >
                <p className={`text-sm font-medium ${preferredTime === slot.value ? 'text-purple-400' : 'text-gray-200'}`}>
                  {slot.label}
                </p>
                <p className="text-xs text-gray-500">{slot.desc}</p>
              </button>
            ))}
          </div>
        </div>

        <Input
          type="number"
          label={t('groupSize')}
          value={groupSize}
          onChange={(e) => setGroupSize(e.target.value)}
          leftIcon={<Users className="w-5 h-5" />}
        />

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">{t('budget')}</label>
          <div className="flex items-center gap-3">
            <Input
              type="number"
              placeholder="Min"
              value={budgetMin}
              onChange={(e) => setBudgetMin(e.target.value)}
              leftIcon={<Wallet className="w-5 h-5" />}
            />
            <span className="text-gray-500">〜</span>
            <Input
              type="number"
              placeholder="Max"
              value={budgetMax}
              onChange={(e) => setBudgetMax(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-sm font-medium text-gray-300">{t('languages')}</label>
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
          <label className="text-sm font-medium text-gray-300">Tags</label>
          <div className="flex flex-wrap gap-2">
            {availableTags.map((tag) => (
              <Chip
                key={tag.id}
                variant={selectedTags.includes(tag.id) ? 'active' : 'default'}
                onClick={() => toggleTag(tag.id)}
                icon={<span>{tag.emoji}</span>}
                size="md"
              >
                {tag.label}
              </Chip>
            ))}
          </div>
        </div>

        <div className="pt-4">
          <Button 
            type="submit" 
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-400 hover:to-pink-400 shadow-lg shadow-purple-500/25" 
            size="lg" 
            isLoading={isLoading}
            leftIcon={!isLoading && <Sparkles className="w-5 h-5" />}
          >
            {t('createRequest')}
          </Button>
        </div>
      </form>
    </div>
  );
}
