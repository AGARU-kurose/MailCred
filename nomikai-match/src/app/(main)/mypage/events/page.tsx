'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Calendar, MapPin, Users, Plus, CalendarPlus } from 'lucide-react';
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
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push('/events/create')}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            New
          </Button>
        }
      />

      <div className="px-5 pb-8">
        {isLoading ? (
          <div className="space-y-4">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : events.length > 0 ? (
          <div className="space-y-4">
            {events.map((event, index) => {
              const isUpcoming = new Date(event.event_date) >= new Date();
              const spotsLeft = event.max_participants - event.current_participants;
              
              return (
                <Card
                  key={event.id}
                  onClick={() => router.push(`/events/${event.id}`)}
                  variant="glass"
                  className="animate-fadeInUp"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <h3 className="text-base font-bold text-gray-100 flex-1">{event.title}</h3>
                    <Chip
                      variant={
                        event.status === 'cancelled' ? 'error' :
                        event.status === 'completed' ? 'default' :
                        isUpcoming ? 'success' : 'warning'
                      }
                      size="sm"
                    >
                      {event.status === 'cancelled' ? 'Cancelled' :
                       event.status === 'completed' ? 'Completed' :
                       isUpcoming ? 'Upcoming' : 'Past'}
                    </Chip>
                  </div>
                  
                  <div className="flex flex-wrap gap-3 text-xs text-gray-400">
                    <span className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1.5 rounded-lg">
                      <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                      {event.event_date}
                    </span>
                    <span className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1.5 rounded-lg">
                      <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                      {event.location}
                    </span>
                    <span className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1.5 rounded-lg">
                      <Users className="w-3.5 h-3.5 text-emerald-400" />
                      {event.current_participants}/{event.max_participants}
                    </span>
                  </div>

                  {spotsLeft > 0 && isUpcoming && (
                    <p className="text-xs text-emerald-400 mt-3">
                      {t('spotsLeft', { count: spotsLeft })}
                    </p>
                  )}
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-white/5 to-white/[0.02] flex items-center justify-center mb-6 shadow-xl">
              <CalendarPlus className="w-10 h-10 text-gray-500" />
            </div>
            <p className="text-gray-300 font-medium">{t('noEvents')}</p>
            <p className="text-sm text-gray-500 mt-2">Create your first event to start hosting!</p>
            <Button
              onClick={() => router.push('/events/create')}
              className="mt-6"
              variant="gradient"
              leftIcon={<Plus className="w-4 h-4" />}
            >
              {t('createEvent')}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
