'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Calendar, MapPin, Users, Clock, ChevronRight, Plus, Sparkles, TrendingUp } from 'lucide-react';
import { Header } from '@/components/layout';
import { Card, Chip, Avatar, CardSkeleton, Button } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore, isUserLocal } from '@/store';
import type { LocalEvent, TravelerRequest, Profile } from '@/types/database';

type EventWithHost = LocalEvent & { host: Pick<Profile, 'display_name' | 'avatar_url'> };
type RequestWithTraveler = TravelerRequest & { traveler: Pick<Profile, 'display_name' | 'avatar_url'> };

export default function HomePage() {
  const t = useTranslations('home');
  const tEvent = useTranslations('event');
  const tRequest = useTranslations('request');
  const tCommon = useTranslations('common');
  const router = useRouter();
  const { user } = useAuthStore();
  const [events, setEvents] = useState<EventWithHost[]>([]);
  const [requests, setRequests] = useState<RequestWithTraveler[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<string | null>(null);

  const isLocal = isUserLocal(user?.role);

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient();

      if (isLocal) {
        const { data } = await supabase
          .from('traveler_requests')
          .select(`
            *,
            traveler:profiles!traveler_id (display_name, avatar_url)
          `)
          .eq('is_active', true)
          .order('created_at', { ascending: false })
          .limit(5);

        if (data) {
          setRequests(data as RequestWithTraveler[]);
        }
      } else {
        const { data } = await supabase
          .from('local_events')
          .select(`
            *,
            host:profiles!host_id (display_name, avatar_url)
          `)
          .eq('status', 'published')
          .gte('event_date', new Date().toISOString().split('T')[0])
          .order('event_date', { ascending: true })
          .limit(5);

        if (data) {
          setEvents(data as EventWithHost[]);
        }
      }

      setIsLoading(false);
    };

    fetchData();
  }, [isLocal]);

  const filters = [
    { key: 'tonight', label: t('tonight'), icon: '🌙' },
    { key: 'weekend', label: t('thisWeekend'), icon: '📅' },
    { key: 'budget', label: t('budget'), icon: '💰' },
    { key: 'small', label: t('smallGroup'), icon: '👥' },
  ];

  return (
    <div className="min-h-screen bg-[#050816]">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/10 via-transparent to-transparent" />
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/20 rounded-full blur-[100px]" />
        
        <div className="relative px-5 pt-safe">
          <Header
            title=""
            showNotification
            transparent
          />
          
          {/* Welcome Section */}
          <div className="py-6">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">👋</span>
              <p className="text-gray-400">
                {t('welcome', { name: user?.display_name || '' })}
              </p>
            </div>
            <h1 className="text-3xl font-bold text-white leading-tight">
              {isLocal ? t('localTitle') : t('travelerTitle')}
            </h1>
            <p className="text-gray-400 mt-2">
              {isLocal ? t('localSubtitle') : t('travelerSubtitle')}
            </p>
          </div>
        </div>
      </div>

      <div className="px-5 pb-6 space-y-8">
        {/* Quick Filters */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-gray-300">{t('quickFilters')}</h3>
          </div>
          <div className="flex gap-2.5 overflow-x-auto hide-scrollbar pb-1">
            {filters.map((filter, index) => (
              <button
                key={filter.key}
                onClick={() => setActiveFilter(activeFilter === filter.key ? null : filter.key)}
                className={`
                  flex items-center gap-2 px-4 py-2.5 rounded-2xl
                  whitespace-nowrap transition-all duration-300
                  border
                  animate-fadeInUp
                  ${activeFilter === filter.key
                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400 shadow-lg shadow-emerald-500/10'
                    : 'bg-white/[0.03] border-white/10 text-gray-300 hover:bg-white/[0.06] hover:border-white/20'
                  }
                `}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <span className="text-lg">{filter.icon}</span>
                <span className="text-sm font-medium">{filter.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <h2 className="text-lg font-semibold text-gray-100">
                {isLocal ? t('nearbyRequests') : t('recommendedEvents')}
              </h2>
            </div>
            <button
              onClick={() => router.push('/explore')}
              className="flex items-center gap-1 text-sm text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              {tCommon('seeAll')}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : isLocal ? (
            requests.length > 0 ? (
              <div className="space-y-4">
                {requests.map((request, index) => (
                  <Card
                    key={request.id}
                    onClick={() => router.push(`/requests/${request.id}`)}
                    variant="glass"
                    className="space-y-4 animate-fadeInUp"
                    style={{ animationDelay: `${index * 100}ms` } as React.CSSProperties}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar src={request.traveler?.avatar_url} size="md" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-200 truncate">
                          {request.traveler?.display_name}
                        </p>
                        <p className="text-xs text-emerald-400/80">Traveler</p>
                      </div>
                      <Chip variant="info" size="sm">New</Chip>
                    </div>
                    <h3 className="text-base font-bold text-gray-100">{request.title}</h3>
                    {request.description && (
                      <p className="text-sm text-gray-400 line-clamp-2">{request.description}</p>
                    )}
                    <div className="flex flex-wrap gap-3 text-xs text-gray-400">
                      {request.preferred_date && (
                        <span className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1.5 rounded-lg">
                          <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                          {request.preferred_date}
                        </span>
                      )}
                      <span className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1.5 rounded-lg">
                        <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                        {request.location}
                      </span>
                      <span className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1.5 rounded-lg">
                        <Users className="w-3.5 h-3.5 text-emerald-400" />
                        {request.group_size}
                      </span>
                    </div>
                    {request.tags && request.tags.length > 0 && (
                      <div className="flex gap-2 pt-1">
                        {request.tags.slice(0, 3).map((tag) => (
                          <Chip key={tag} size="sm">{tag}</Chip>
                        ))}
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            ) : (
              <EmptyState
                icon="📋"
                title={tRequest('noRequests')}
                action={
                  <Button onClick={() => router.push('/explore')} variant="secondary">
                    Browse Requests
                  </Button>
                }
              />
            )
          ) : events.length > 0 ? (
            <div className="space-y-4">
              {events.map((event, index) => {
                const spotsLeft = event.max_participants - event.current_participants;
                return (
                  <Card
                    key={event.id}
                    onClick={() => router.push(`/events/${event.id}`)}
                    variant="glass"
                    className="space-y-4 animate-fadeInUp"
                    style={{ animationDelay: `${index * 100}ms` } as React.CSSProperties}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar src={event.host?.avatar_url} size="md" verified />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-200 truncate">
                          {event.host?.display_name}
                        </p>
                        <p className="text-xs text-emerald-400/80">Local Host</p>
                      </div>
                      {spotsLeft > 0 ? (
                        <Chip variant="success" size="sm">
                          {tEvent('spotsLeft', { count: spotsLeft })}
                        </Chip>
                      ) : (
                        <Chip variant="error" size="sm">{tEvent('full')}</Chip>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-gray-100">{event.title}</h3>
                    {event.description && (
                      <p className="text-sm text-gray-400 line-clamp-2">{event.description}</p>
                    )}
                    <div className="flex flex-wrap gap-3 text-xs text-gray-400">
                      <span className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1.5 rounded-lg">
                        <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                        {event.event_date}
                      </span>
                      <span className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1.5 rounded-lg">
                        <Clock className="w-3.5 h-3.5 text-emerald-400" />
                        {event.start_time}
                      </span>
                      <span className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1.5 rounded-lg">
                        <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                        {event.location}
                      </span>
                    </div>
                    {event.tags && event.tags.length > 0 && (
                      <div className="flex gap-2 pt-1">
                        {event.tags.slice(0, 3).map((tag) => (
                          <Chip key={tag} size="sm">{tag}</Chip>
                        ))}
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon="🎉"
              title={tEvent('noEvents')}
              action={
                <Button onClick={() => router.push('/explore')} variant="secondary">
                  Browse Events
                </Button>
              }
            />
          )}
        </div>
      </div>

      {/* Floating Action Button */}
      <div className="fixed bottom-28 right-5 z-30">
        <Button
          onClick={() => router.push(isLocal ? '/events/create' : '/requests/create')}
          variant="gradient"
          size="lg"
          className="shadow-2xl shadow-emerald-500/30 animate-pulse-glow"
          leftIcon={<Plus className="w-5 h-5" />}
        >
          {isLocal ? tEvent('createEvent') : tRequest('createRequest')}
        </Button>
      </div>
    </div>
  );
}

function EmptyState({ 
  icon, 
  title, 
  action 
}: { 
  icon: string; 
  title: string; 
  action?: React.ReactNode;
}) {
  return (
    <Card variant="glass" className="text-center py-12">
      <div className="text-5xl mb-4">{icon}</div>
      <p className="text-gray-400 mb-6">{title}</p>
      {action}
    </Card>
  );
}
