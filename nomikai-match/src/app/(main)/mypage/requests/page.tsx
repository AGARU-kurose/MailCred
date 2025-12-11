'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Calendar, MapPin, Users, Plus, MessageSquare } from 'lucide-react';
import { Header } from '@/components/layout';
import { Card, Chip, CardSkeleton, Button } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store';
import type { TravelerRequest, TravelerOffer } from '@/types/database';

type RequestWithOffers = TravelerRequest & {
  traveler_offers: TravelerOffer[];
};

export default function MyRequestsPage() {
  const t = useTranslations('request');
  const router = useRouter();
  const { user } = useAuthStore();
  const [requests, setRequests] = useState<RequestWithOffers[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRequests = async () => {
      if (!user) return;

      const supabase = createClient();

      const { data } = await supabase
        .from('traveler_requests')
        .select(`
          *,
          traveler_offers (*)
        `)
        .eq('traveler_id', user.id)
        .order('created_at', { ascending: false });

      if (data) {
        setRequests(data as RequestWithOffers[]);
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
          <Button size="sm" onClick={() => router.push('/requests/create')}>
            <Plus className="w-4 h-4 mr-1" />
            {t('createRequest')}
          </Button>
        }
      />

      <div className="px-4 py-4">
        {isLoading ? (
          <div className="space-y-4">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : requests.length > 0 ? (
          <div className="space-y-4">
            {requests.map((request) => {
              const pendingOffers = request.traveler_offers?.filter(o => o.status === 'pending').length || 0;
              const hasAccepted = request.traveler_offers?.some(o => o.status === 'accepted');

              return (
                <Card
                  key={request.id}
                  onClick={() => router.push(`/requests/${request.id}`)}
                  className={`space-y-3 ${!request.is_active ? 'opacity-60' : ''}`}
                >
                  <div className="flex items-start justify-between">
                    <h3 className="text-base font-semibold text-gray-100 flex-1">
                      {request.title}
                    </h3>
                    <Chip
                      variant={
                        hasAccepted ? 'success' :
                        !request.is_active ? 'default' :
                        pendingOffers > 0 ? 'warning' : 'active'
                      }
                      size="sm"
                    >
                      {hasAccepted ? 'Matched' :
                       !request.is_active ? 'Closed' :
                       pendingOffers > 0 ? `${pendingOffers} offers` : 'Active'}
                    </Chip>
                  </div>
                  {request.description && (
                    <p className="text-sm text-gray-400 line-clamp-2">{request.description}</p>
                  )}
                  <div className="flex flex-wrap gap-3 text-xs text-gray-400">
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
                    {request.traveler_offers && request.traveler_offers.length > 0 && (
                      <span className="flex items-center gap-1">
                        <MessageSquare className="w-3.5 h-3.5" />
                        {request.traveler_offers.length} {t('offers').toLowerCase()}
                      </span>
                    )}
                  </div>
                  {request.tags && request.tags.length > 0 && (
                    <div className="flex gap-2">
                      {request.tags.slice(0, 3).map((tag) => (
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
            <p className="text-gray-400 mb-4">{t('noRequests')}</p>
            <Button onClick={() => router.push('/requests/create')}>
              {t('createFirst')}
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}
