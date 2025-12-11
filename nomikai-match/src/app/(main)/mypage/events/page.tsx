'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Calendar, Clock, MapPin, Users, Plus } from 'lucide-react';
import { Header } from '@/components/layout';
import { Card, Chip, CardSkeleton, Button } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store';
import type { LocalEvent } from '@/types/database';

export default function MyEventsPage() {
  const t = useTranslations('event');
  const router = useRouter();
  const { user } = useAuthStore();
  const [events, setEvents] = useState<LocalEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      if (!user) return;

      const supabase = createClient();

      const { data } = await supabase
        .from('local_events')
        .select('*')
        .eq('host_id', user.id)
        .order('event_date', { ascending: false });

      if (data) {
        setEvents(data);
      }

      setIsLoading(false);
    };

    fetchEvents();
  }, [user]);

  return (
    <div className="min-h-screen bg-[#050816]">
      <Header
        title={t('myEvents')}
        showBack
        rightContent={
          <Button size="sm" onClick={() => router.push('/events/create')}>
            <Plus className="w-4 h-4 mr-1" />
            {t('createEvent')}
          </Button>
        }
      />

      <div className="px-4 py-4">
        {isLoading ? (
          <div className="space-y-4">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : events.length > 0 ? (
          <div className="space-y-4">
            {events.map((event) => {
              const spotsLeft = event.max_participants - event.current_participants;
              const isPast = new Date(event.event_date) < new Date();

              return (
                <Card
                  key={event.id}
                  onClick={() => router.push(`/events/${event.id}`)}
                  className={`space-y-3 ${isPast ? 'opacity-60' : ''}`}
                >
                  <div className="flex items-start justify-between">
                    <h3 className="text-base font-semibold text-gray-100 flex-1">
                      {event.title}
                    </h3>
                    <Chip
                      variant={
                        event.status === 'completed' ? 'default' :
                        event.status === 'cancelled' ? 'error' :
                        spotsLeft > 0 ? 'success' : 'warning'
                      }
                      size="sm"
                    >
                      {event.status === 'completed' ? 'Completed' :
                       event.status === 'cancelled' ? 'Cancelled' :
                       spotsLeft > 0 ? t('spotsLeft', { count: spotsLeft }) : t('full')}
                    </Chip>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-gray-400">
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
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {event.current_participants}/{event.max_participants}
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
          <Card className="text-center py-12">
            <p className="text-gray-400 mb-4">{t('noEvents')}</p>
            <Button onClick={() => router.push('/events/create')}>
              {t('createFirst')}
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}
