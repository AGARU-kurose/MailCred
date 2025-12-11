'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Calendar, MapPin, Users, Clock, ChevronRight } from 'lucide-react';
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
        // Fetch traveler requests for locals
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
        // Fetch local events for travelers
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
    { key: 'tonight', label: t('tonight') },
    { key: 'weekend', label: t('thisWeekend') },
    { key: 'budget', label: t('budget') },
    { key: 'small', label: t('smallGroup') },
  ];

  return (
    <div className="min-h-screen bg-[#050816]">
      <Header
        title={isLocal ? t('localTitle') : t('travelerTitle')}
        subtitle={isLocal ? t('localSubtitle') : t('travelerSubtitle')}
        showNotification
      />

      <div className="px-4 py-4 space-y-6">
        {/* Welcome Message */}
        {user && (
          <p className="text-gray-300">
            {t('welcome', { name: user.display_name || '' })} 👋
          </p>
        )}

        {/* Quick Filters */}
        <div>
          <h3 className="text-sm font-medium text-gray-400 mb-3">{t('quickFilters')}</h3>
          <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-1">
            {filters.map((filter) => (
              <Chip
                key={filter.key}
                variant={activeFilter === filter.key ? 'active' : 'default'}
                onClick={() => setActiveFilter(activeFilter === filter.key ? null : filter.key)}
              >
                {filter.label}
              </Chip>
            ))}
          </div>
        </div>

        {/* Content Section */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-gray-100">
              {isLocal ? t('nearbyRequests') : t('recommendedEvents')}
            </h2>
            <button
              onClick={() => router.push('/explore')}
              className="flex items-center gap-1 text-sm text-emerald-400 hover:text-emerald-300"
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
                {requests.map((request) => (
                  <Card
                    key={request.id}
                    onClick={() => router.push(`/requests/${request.id}`)}
                    className="space-y-3"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar src={request.traveler?.avatar_url} size="md" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-200 truncate">
                          {request.traveler?.display_name}
                        </p>
                        <p className="text-xs text-gray-500">Traveler</p>
                      </div>
                    </div>
                    <h3 className="text-base font-semibold text-gray-100">{request.title}</h3>
                    {request.description && (
                      <p className="text-sm text-gray-400 line-clamp-2">{request.description}</p>
                    )}
                    <div className="flex flex-wrap gap-2 text-xs text-gray-400">
                      {request.preferred_date && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {request.preferred_date}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {request.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {request.group_size}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      {request.tags?.slice(0, 3).map((tag) => (
                        <Chip key={tag} size="sm">{tag}</Chip>
                      ))}
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="text-center py-8">
                <p className="text-gray-400 mb-4">{tRequest('noRequests')}</p>
              </Card>
            )
          ) : events.length > 0 ? (
            <div className="space-y-4">
              {events.map((event) => (
                <Card
                  key={event.id}
                  onClick={() => router.push(`/events/${event.id}`)}
                  className="space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <Avatar src={event.host?.avatar_url} size="md" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-200 truncate">
                        {event.host?.display_name}
                      </p>
                      <p className="text-xs text-gray-500">Host</p>
                    </div>
                    {event.max_participants - event.current_participants > 0 ? (
                      <Chip variant="success" size="sm">
                        {tEvent('spotsLeft', { count: event.max_participants - event.current_participants })}
                      </Chip>
                    ) : (
                      <Chip variant="error" size="sm">{tEvent('full')}</Chip>
                    )}
                  </div>
                  <h3 className="text-base font-semibold text-gray-100">{event.title}</h3>
                  {event.description && (
                    <p className="text-sm text-gray-400 line-clamp-2">{event.description}</p>
                  )}
                  <div className="flex flex-wrap gap-2 text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {event.event_date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {event.start_time}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {event.location}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    {event.tags?.slice(0, 3).map((tag) => (
                      <Chip key={tag} size="sm">{tag}</Chip>
                    ))}
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="text-center py-8">
              <p className="text-gray-400 mb-4">{tEvent('noEvents')}</p>
            </Card>
          )}
        </div>

        {/* Create Button for appropriate role */}
        <div className="fixed bottom-20 right-4 z-30">
          <Button
            onClick={() => router.push(isLocal ? '/events/create' : '/requests/create')}
            className="shadow-lg shadow-emerald-500/20"
            size="lg"
          >
            {isLocal ? tEvent('createEvent') : tRequest('createRequest')}
          </Button>
        </div>
      </div>
    </div>
  );
}
