'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { MapPin, Calendar, Clock, Users, Wallet, Sparkles, Image as ImageIcon } from 'lucide-react';
import { Header } from '@/components/layout';
import { Button, Input, Textarea, Chip, Card } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store';

const availableTags = [
  { id: 'izakaya', emoji: '🏮', label: 'Izakaya' },
  { id: 'sake', emoji: '🍶', label: 'Sake' },
  { id: 'beer', emoji: '🍺', label: 'Beer' },
  { id: 'casual', emoji: '😊', label: 'Casual' },
  { id: 'formal', emoji: '👔', label: 'Formal' },
  { id: 'food', emoji: '🍣', label: 'Food' },
  { id: 'music', emoji: '🎵', label: 'Music' },
  { id: 'cultural', emoji: '⛩️', label: 'Cultural' },
  { id: 'english-ok', emoji: '🇬🇧', label: 'English OK' },
];

const availableLanguages = [
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'zh', name: '中文', flag: '🇨🇳' },
  { code: 'ko', name: '한국어', flag: '🇰🇷' },
];

export default function CreateEventPage() {
  const t = useTranslations('event');
  const router = useRouter();
  const { user } = useAuthStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [location, setLocation] = useState('');
  const [venueName, setVenueName] = useState('');
  const [maxParticipants, setMaxParticipants] = useState('5');
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(['ja', 'en']);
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

    if (!title.trim() || !eventDate || !startTime || !location.trim()) {
      setError('Please fill in all required fields');
      return;
    }

    setIsLoading(true);

    try {
      const supabase = createClient();

      const { data, error } = await supabase
        .from('local_events')
        .insert({
          host_id: user?.id,
          title: title.trim(),
          description: description.trim(),
          event_date: eventDate,
          start_time: startTime,
          location: location.trim(),
          venue_name: venueName.trim() || null,
          max_participants: parseInt(maxParticipants),
          budget_min: budgetMin ? parseInt(budgetMin) : null,
          budget_max: budgetMax ? parseInt(budgetMax) : null,
          languages: selectedLanguages,
          tags: selectedTags,
          status: 'published',
        })
        .select()
        .single();

      if (error) throw error;

      router.push(`/events/${data.id}`);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create event';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050816]">
      <Header title={t('createEvent')} showBack />

      <form onSubmit={handleSubmit} className="px-5 py-6 space-y-6">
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

        {/* Cover Image Placeholder */}
        <div className="relative aspect-video rounded-3xl bg-gradient-to-br from-white/[0.05] to-white/[0.02] border border-white/10 border-dashed flex flex-col items-center justify-center gap-3">
          <div className="p-4 rounded-2xl bg-white/5">
            <ImageIcon className="w-8 h-8 text-gray-500" />
          </div>
          <p className="text-sm text-gray-500">Add cover image (optional)</p>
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

        <div className="grid grid-cols-2 gap-4">
          <Input
            type="date"
            label={t('date')}
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            leftIcon={<Calendar className="w-5 h-5" />}
          />
          <Input
            type="time"
            label={t('time')}
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            leftIcon={<Clock className="w-5 h-5" />}
          />
        </div>

        <Input
          label={t('location')}
          placeholder={t('locationPlaceholder')}
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          leftIcon={<MapPin className="w-5 h-5" />}
        />

        <Input
          label={t('venue')}
          placeholder={t('venuePlaceholder')}
          value={venueName}
          onChange={(e) => setVenueName(e.target.value)}
        />

        <Input
          type="number"
          label={t('maxParticipants')}
          value={maxParticipants}
          onChange={(e) => setMaxParticipants(e.target.value)}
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
          <label className="text-sm font-medium text-gray-300">{t('tags')}</label>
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
            className="w-full" 
            size="lg" 
            isLoading={isLoading}
            variant="gradient"
            leftIcon={!isLoading && <Sparkles className="w-5 h-5" />}
          >
            {t('createEvent')}
          </Button>
        </div>
      </form>
    </div>
  );
}
