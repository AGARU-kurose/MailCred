'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { MapPin, Calendar, Users, Wallet } from 'lucide-react';
import { Header } from '@/components/layout';
import { Button, Input, Textarea, Chip } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store';

const availableTags = [
  'izakaya', 'sake', 'beer', 'casual', 'formal',
  'food', 'music', 'cultural', 'english-ok', 'japanese-only',
  'first-time', 'solo', 'group',
];

const availableLanguages = [
  { code: 'ja', name: '日本語' },
  { code: 'en', name: 'English' },
  { code: 'zh', name: '中文' },
  { code: 'ko', name: '한국어' },
];

const timeSlots = [
  { value: 'morning', label: 'Morning (9:00-12:00)' },
  { value: 'afternoon', label: 'Afternoon (12:00-17:00)' },
  { value: 'evening', label: 'Evening (17:00-21:00)' },
  { value: 'night', label: 'Night (21:00+)' },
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
      <Header title={t('createRequest')} showBack />

      <form onSubmit={handleSubmit} className="px-4 py-6 space-y-6">
        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {error}
          </div>
        )}

        <Input
          label={t('title')}
          placeholder={t('titlePlaceholder')}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <Textarea
          label={t('description')}
          placeholder={t('descriptionPlaceholder')}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
        />

        <div className="grid grid-cols-2 gap-4">
          <div className="relative">
            <Calendar className="absolute left-3 top-[38px] w-5 h-5 text-gray-500 pointer-events-none" />
            <Input
              type="date"
              label={t('preferredDate')}
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              className="pl-10"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-1.5">
              {t('preferredTime')}
            </label>
            <select
              value={preferredTime}
              onChange={(e) => setPreferredTime(e.target.value)}
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-400"
            >
              <option value="" className="bg-gray-900">Any time</option>
              {timeSlots.map((slot) => (
                <option key={slot.value} value={slot.value} className="bg-gray-900">
                  {slot.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="relative">
          <MapPin className="absolute left-3 top-[38px] w-5 h-5 text-gray-500" />
          <Input
            label={t('location')}
            placeholder={t('locationPlaceholder')}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="pl-10"
            required
          />
        </div>

        <div className="relative">
          <Users className="absolute left-3 top-[38px] w-5 h-5 text-gray-500 pointer-events-none" />
          <Input
            type="number"
            label={t('groupSize')}
            value={groupSize}
            onChange={(e) => setGroupSize(e.target.value)}
            className="pl-10"
            min="1"
            max="10"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-200 mb-1.5">{t('budget')}</label>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Wallet className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <Input
                type="number"
                placeholder="Min"
                value={budgetMin}
                onChange={(e) => setBudgetMin(e.target.value)}
                className="pl-10"
              />
            </div>
            <span className="text-gray-500">〜</span>
            <Input
              type="number"
              placeholder="Max"
              value={budgetMax}
              onChange={(e) => setBudgetMax(e.target.value)}
              className="flex-1"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-200">{t('languages')}</label>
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

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-200">Tags</label>
          <div className="flex flex-wrap gap-2">
            {availableTags.map((tag) => (
              <Chip
                key={tag}
                variant={selectedTags.includes(tag) ? 'active' : 'default'}
                onClick={() => toggleTag(tag)}
              >
                {tag}
              </Chip>
            ))}
          </div>
        </div>

        <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
          {t('createRequest')}
        </Button>
      </form>
    </div>
  );
}
