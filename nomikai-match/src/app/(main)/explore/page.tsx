'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Search, Calendar, MapPin, Users, Clock, SlidersHorizontal, X, Sparkles } from 'lucide-react';
import { Card, Chip, Avatar, CardSkeleton, Input, Button, Modal } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore, isUserLocal } from '@/store';
import type { LocalEvent, TravelerRequest, Profile } from '@/types/database';

type EventWithHost = LocalEvent & { host: Pick<Profile, 'display_name' | 'avatar_url'> };
type RequestWithTraveler = TravelerRequest & { traveler: Pick<Profile, 'display_name' | 'avatar_url'> };

export default function ExplorePage() {
  const tEvent = useTranslations('event');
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
      {/* Search Header */}
      <div className="sticky top-0 z-30 bg-[#050816]/80 backdrop-blur-xl border-b border-white/[0.05]">
        <div className="px-5 py-4 space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="text"
                placeholder={isLocal ? "Search traveler requests..." : "Search events..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="
                  w-full pl-12 pr-4 py-3.5 
                  rounded-2xl bg-white/[0.03] 
                  border border-white/10 
                  text-base text-gray-100 
                  placeholder:text-gray-500
                  focus:outline-none focus:border-emerald-500/50 focus:bg-white/[0.05]
                  transition-all
                "
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-400"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              onClick={() => setShowFilters(true)}
              className="
                p-3.5 rounded-2xl
                bg-white/[0.03] border border-white/10
                text-gray-300 hover:bg-white/[0.06] hover:border-white/20
                transition-all
              "
            >
              <SlidersHorizontal className="w-5 h-5" />
            </button>
          </div>

          {/* Result count */}
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span className="text-sm text-gray-400">
              {isLocal 
                ? `${filteredRequests.length} requests found`
                : `${filteredEvents.length} events found`
              }
            </span>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="px-5 py-4">
        {isLoading ? (
          <div className="space-y-4">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : isLocal ? (
          filteredRequests.length > 0 ? (
            <div className="space-y-4">
              {filteredRequests.map((request, index) => (
                <Card
                  key={request.id}
                  onClick={() => router.push(`/requests/${request.id}`)}
                  variant="glass"
                  className="space-y-4 animate-fadeInUp"
                  style={{ animationDelay: `${index * 50}ms` } as React.CSSProperties}
                >
                  <div className="flex items-center gap-3">
                    <Avatar src={request.traveler?.avatar_url} size="md" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-200 truncate">
                        {request.traveler?.display_name}
                      </p>
                      <p className="text-xs text-gray-500">Traveler</p>
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-gray-100">{request.title}</h3>
                  {request.description && (
                    <p className="text-sm text-gray-400 line-clamp-2">{request.description}</p>
                  )}
                  <div className="flex flex-wrap gap-2 text-xs text-gray-400">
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
                    <div className="flex gap-2">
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
              icon="🔍"
              title={tEmpty('requests')}
              subtitle={tEmpty('tryDifferentFilter')}
            />
          )
        ) : filteredEvents.length > 0 ? (
          <div className="space-y-4">
            {filteredEvents.map((event, index) => {
              const spotsLeft = event.max_participants - event.current_participants;
              return (
                <Card
                  key={event.id}
                  onClick={() => router.push(`/events/${event.id}`)}
                  variant="glass"
                  className="space-y-4 animate-fadeInUp"
                  style={{ animationDelay: `${index * 50}ms` } as React.CSSProperties}
                >
                  <div className="flex items-center gap-3">
                    <Avatar src={event.host?.avatar_url} size="md" verified />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-200 truncate">
                        {event.host?.display_name}
                      </p>
                      <p className="text-xs text-gray-500">Host</p>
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
                  <div className="flex flex-wrap gap-2 text-xs text-gray-400">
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
                    <div className="flex gap-2">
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
            icon="🔍"
            title={tEmpty('events')}
            subtitle={tEmpty('tryDifferentFilter')}
          />
        )}
      </div>

      {/* Filter Modal */}
      <Modal
        isOpen={showFilters}
        onClose={() => setShowFilters(false)}
        title="Filters"
      >
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">Location</label>
            <Input placeholder="Enter area or city" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">Date</label>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="secondary" size="sm">Today</Button>
              <Button variant="secondary" size="sm">Tomorrow</Button>
              <Button variant="secondary" size="sm">This Week</Button>
              <Button variant="secondary" size="sm">Next Week</Button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">Tags</label>
            <div className="flex flex-wrap gap-2">
              {['izakaya', 'sake', 'beer', 'casual', 'food'].map(tag => (
                <Chip key={tag} onClick={() => {}}>{tag}</Chip>
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-4">
            <Button variant="secondary" onClick={() => setShowFilters(false)} className="flex-1">
              Reset
            </Button>
            <Button onClick={() => setShowFilters(false)} className="flex-1">
              Apply Filters
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function EmptyState({ 
  icon, 
  title, 
  subtitle 
}: { 
  icon: string; 
  title: string; 
  subtitle: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-6xl mb-4">{icon}</div>
      <p className="text-gray-300 font-medium">{title}</p>
      <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
    </div>
  );
}
