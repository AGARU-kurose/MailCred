'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Search, Calendar, MapPin, Users, Clock, SlidersHorizontal } from 'lucide-react';
import { Header } from '@/components/layout';
import { Card, Chip, Avatar, CardSkeleton, Input, Button, Modal } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore, isUserLocal } from '@/store';
import type { LocalEvent, TravelerRequest, Profile } from '@/types/database';

type EventWithHost = LocalEvent & { host: Pick<Profile, 'display_name' | 'avatar_url'> };
type RequestWithTraveler = TravelerRequest & { traveler: Pick<Profile, 'display_name' | 'avatar_url'> };

export default function ExplorePage() {
  const t = useTranslations('common');
  const tEvent = useTranslations('event');
  const tRequest = useTranslations('request');
  const tEmpty = useTranslations('empty');
  const router = useRouter();
  const { user } = useAuthStore();
  const [events, setEvents] = useState<EventWithHost[]>([]);
  const [requests, setRequests] = useState<RequestWithTraveler[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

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
          .order('created_at', { ascending: false });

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
          .order('event_date', { ascending: true });

        if (data) {
          setEvents(data as EventWithHost[]);
        }
      }

      setIsLoading(false);
    };

    fetchData();
  }, [isLocal]);

  const filteredEvents = events.filter(event =>
    event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    event.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredRequests = requests.filter(request =>
    request.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    request.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#050816]">
      <Header
        title={isLocal ? tRequest('myRequests').replace('私の', '') : tEvent('myEvents').replace('主催した', '')}
        showNotification
        rightContent={
          <button
            onClick={() => setShowFilters(true)}
            className="p-2 rounded-full hover:bg-white/5"
          >
            <SlidersHorizontal className="w-5 h-5 text-gray-300" />
          </button>
        }
      />

      <div className="px-4 py-4 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <Input
            placeholder={t('search')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Results */}
        {isLoading ? (
          <div className="space-y-4">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : isLocal ? (
          filteredRequests.length > 0 ? (
            <div className="space-y-4">
              {filteredRequests.map((request) => (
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
            <Card className="text-center py-12">
              <p className="text-gray-400">{tEmpty('requests')}</p>
              <p className="text-sm text-gray-500 mt-2">{tEmpty('tryDifferentFilter')}</p>
            </Card>
          )
        ) : filteredEvents.length > 0 ? (
          <div className="space-y-4">
            {filteredEvents.map((event) => (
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
          <Card className="text-center py-12">
            <p className="text-gray-400">{tEmpty('events')}</p>
            <p className="text-sm text-gray-500 mt-2">{tEmpty('tryDifferentFilter')}</p>
          </Card>
        )}
      </div>

      {/* Filter Modal */}
      <Modal
        isOpen={showFilters}
        onClose={() => setShowFilters(false)}
        title={t('filter')}
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-400">Filter options coming soon...</p>
          <Button onClick={() => setShowFilters(false)} className="w-full">
            {t('close')}
          </Button>
        </div>
      </Modal>

      {/* Floating Create Button */}
      <div className="fixed bottom-20 right-4 z-30">
        <Button
          onClick={() => router.push(isLocal ? '/events/create' : '/requests/create')}
          className="shadow-lg shadow-emerald-500/20"
          size="lg"
        >
          +
        </Button>
      </div>
    </div>
  );
}
