'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Calendar, MapPin, Users, Plus, FileQuestion } from 'lucide-react';
import { Header } from '@/components/layout';
import { Card, Chip, CardSkeleton, Button } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store';
import type { TravelerRequest } from '@/types/database';

export default function MyRequestsPage() {
  const t = useTranslations('request');
  const router = useRouter();
  const { user } = useAuthStore();
  const [requests, setRequests] = useState<TravelerRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRequests = async () => {
      if (!user) return;

      const supabase = createClient();

      const { data } = await supabase
        .from('traveler_requests')
        .select('*')
        .eq('traveler_id', user.id)
        .order('created_at', { ascending: false });

      if (data) {
        setRequests(data);
      }

      setIsLoading(false);
    };

    fetchRequests();
  }, [user]);

  return (
    <div className="min-h-screen bg-[#050816]">
      <Header 
        title={t('myRequests')} 
        showBack 
        rightContent={
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push('/requests/create')}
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
        ) : requests.length > 0 ? (
          <div className="space-y-4">
            {requests.map((request, index) => (
              <Card
                key={request.id}
                onClick={() => router.push(`/requests/${request.id}`)}
                variant="glass"
                className="animate-fadeInUp"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <h3 className="text-base font-bold text-gray-100 flex-1">{request.title}</h3>
                  <Chip
                    variant={request.is_active ? 'success' : 'default'}
                    size="sm"
                  >
                    {request.is_active ? t('active') : t('inactive')}
                  </Chip>
                </div>
                
                <div className="flex flex-wrap gap-3 text-xs text-gray-400">
                  {request.preferred_date && (
                    <span className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1.5 rounded-lg">
                      <Calendar className="w-3.5 h-3.5 text-purple-400" />
                      {request.preferred_date}
                    </span>
                  )}
                  <span className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1.5 rounded-lg">
                    <MapPin className="w-3.5 h-3.5 text-purple-400" />
                    {request.location}
                  </span>
                  <span className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1.5 rounded-lg">
                    <Users className="w-3.5 h-3.5 text-purple-400" />
                    {request.group_size}
                  </span>
                </div>

                {request.tags && request.tags.length > 0 && (
                  <div className="flex gap-2 mt-3">
                    {request.tags.slice(0, 3).map((tag) => (
                      <Chip key={tag} size="sm">{tag}</Chip>
                    ))}
                  </div>
                )}
              </Card>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-white/5 to-white/[0.02] flex items-center justify-center mb-6 shadow-xl">
              <FileQuestion className="w-10 h-10 text-gray-500" />
            </div>
            <p className="text-gray-300 font-medium">{t('noRequests')}</p>
            <p className="text-sm text-gray-500 mt-2">Create a request to find locals!</p>
            <Button
              onClick={() => router.push('/requests/create')}
              className="mt-6 bg-gradient-to-r from-purple-500 to-pink-500"
              leftIcon={<Plus className="w-4 h-4" />}
            >
              {t('createRequest')}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
