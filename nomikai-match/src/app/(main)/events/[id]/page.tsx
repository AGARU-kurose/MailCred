'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Calendar, Clock, MapPin, Users, Wallet, Share2, Heart, CheckCircle } from 'lucide-react';
import { Header } from '@/components/layout';
import { Card, Avatar, Chip, Button, CardSkeleton, Modal, Textarea } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore, isUserLocal } from '@/store';
import type { LocalEvent, Profile, EventJoinRequest } from '@/types/database';

type EventWithDetails = LocalEvent & {
  host: Profile;
  event_join_requests: (EventJoinRequest & { traveler: Profile })[];
};

export default function EventDetailPage() {
  const params = useParams();
  const eventId = params.id as string;
  const t = useTranslations('event');
  const tCommon = useTranslations('common');

  const { user } = useAuthStore();

  const [event, setEvent] = useState<EventWithDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joinMessage, setJoinMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userRequest, setUserRequest] = useState<EventJoinRequest | null>(null);

  const isLocal = isUserLocal(user?.role);
  const isHost = event?.host_id === user?.id;

  useEffect(() => {
    const fetchEvent = async () => {
      const supabase = createClient();

      const { data } = await supabase
        .from('local_events')
        .select(`
          *,
          host:profiles!host_id (*),
          event_join_requests (
            *,
            traveler:profiles!traveler_id (*)
          )
        `)
        .eq('id', eventId)
        .single();

      if (data) {
        setEvent(data as EventWithDetails);
        
        if (user && !isLocal) {
          const existingRequest = data.event_join_requests?.find(
            (req: EventJoinRequest) => req.traveler_id === user.id
          );
          setUserRequest(existingRequest || null);
        }
      }

      setIsLoading(false);
    };

    fetchEvent();
  }, [eventId, user, isLocal]);

  const handleJoinRequest = async () => {
    if (!user || !event) return;
    
    setIsSubmitting(true);

    try {
      const supabase = createClient();

      const { data, error } = await supabase
        .from('event_join_requests')
        .insert({
          event_id: event.id,
          traveler_id: user.id,
          message: joinMessage.trim() || null,
        })
        .select()
        .single();

      if (error) throw error;

      setUserRequest(data);
      setShowJoinModal(false);
      setJoinMessage('');
    } catch (err) {
      console.error('Failed to send join request:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateRequestStatus = async (requestId: string, status: 'approved' | 'rejected') => {
    const supabase = createClient();

    const { error } = await supabase
      .from('event_join_requests')
      .update({ status })
      .eq('id', requestId);

    if (!error && event) {
      setEvent({
        ...event,
        event_join_requests: event.event_join_requests.map(req =>
          req.id === requestId ? { ...req, status } : req
        ),
        current_participants: status === 'approved' 
          ? event.current_participants + 1 
          : event.current_participants,
      });

      if (status === 'approved') {
        const request = event.event_join_requests.find(r => r.id === requestId);
        if (request) {
          const { data: chatRoom } = await supabase
            .from('chat_rooms')
            .insert({})
            .select()
            .single();

          if (chatRoom) {
            await supabase.from('matches').insert({
              event_id: event.id,
              traveler_id: request.traveler_id,
              local_id: event.host_id,
              chat_room_id: chatRoom.id,
            });
          }
        }
      }
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#050816]">
        <Header title="" showBack />
        <div className="px-5 py-4">
          <CardSkeleton />
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-[#050816]">
        <Header title="" showBack />
        <div className="px-5 py-4 text-center">
          <p className="text-gray-400">Event not found</p>
        </div>
      </div>
    );
  }

  const spotsLeft = event.max_participants - event.current_participants;

  return (
    <div className="min-h-screen bg-[#050816] pb-32">
      {/* Hero Section */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/10 via-transparent to-transparent" />
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/15 rounded-full blur-[80px]" />
        <Header title="" showBack transparent />
      </div>

      <div className="px-5 pb-6 -mt-4 space-y-5">
        {/* Host Info */}
        <Card variant="glass" className="flex items-center gap-4">
          <Avatar src={event.host?.avatar_url} size="lg" verified />
          <div className="flex-1">
            <p className="font-semibold text-gray-100">{event.host?.display_name}</p>
            <p className="text-sm text-emerald-400">{t('hostedBy', { name: '' }).replace(': ', '')}</p>
          </div>
          <div className="flex gap-2">
            <button className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all">
              <Heart className="w-5 h-5 text-gray-400" />
            </button>
            <button className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all">
              <Share2 className="w-5 h-5 text-gray-400" />
            </button>
          </div>
        </Card>

        {/* Event Details */}
        <Card variant="elevated" className="space-y-5">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-xl font-bold text-gray-100 leading-tight">{event.title}</h1>
            {spotsLeft > 0 ? (
              <Chip variant="success" size="md">{t('spotsLeft', { count: spotsLeft })}</Chip>
            ) : (
              <Chip variant="error" size="md">{t('full')}</Chip>
            )}
          </div>

          {event.description && (
            <p className="text-sm text-gray-400 leading-relaxed">{event.description}</p>
          )}

          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Calendar, label: 'Date', value: event.event_date },
              { icon: Clock, label: 'Time', value: event.start_time },
              { icon: MapPin, label: 'Location', value: event.location },
              { icon: Users, label: 'Spots', value: `${event.current_participants}/${event.max_participants}` },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5">
                <div className="p-2 rounded-lg bg-emerald-500/10">
                  <item.icon className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">{item.label}</p>
                  <p className="text-sm font-medium text-gray-200">{item.value}</p>
                </div>
              </div>
            ))}
          </div>

          {(event.budget_min || event.budget_max) && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5">
              <div className="p-2 rounded-lg bg-amber-500/10">
                <Wallet className="w-4 h-4 text-amber-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Budget</p>
                <p className="text-sm font-medium text-gray-200">
                  ¥{event.budget_min || '?'} ~ ¥{event.budget_max || '?'}
                </p>
              </div>
            </div>
          )}

          {event.tags && event.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {event.tags.map((tag) => (
                <Chip key={tag} size="md">{tag}</Chip>
              ))}
            </div>
          )}
        </Card>

        {/* Join Requests (Host View) */}
        {isHost && event.event_join_requests && event.event_join_requests.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold text-gray-100 mb-4 flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-purple-500/10">
                <Users className="w-4 h-4 text-purple-400" />
              </span>
              {t('manageRequests')} ({event.event_join_requests.length})
            </h2>
            <div className="space-y-3">
              {event.event_join_requests.map((request) => (
                <Card key={request.id} variant="glass">
                  <div className="flex items-center gap-3 mb-3">
                    <Avatar src={request.traveler?.avatar_url} size="md" />
                    <div className="flex-1">
                      <p className="font-medium text-gray-100">
                        {request.traveler?.display_name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {request.traveler?.location}
                      </p>
                    </div>
                    <Chip
                      variant={
                        request.status === 'approved' ? 'success' :
                        request.status === 'rejected' ? 'error' : 'warning'
                      }
                      size="sm"
                    >
                      {request.status === 'approved' ? t('requestApproved') :
                       request.status === 'rejected' ? t('requestRejected') :
                       t('requestPending')}
                    </Chip>
                  </div>
                  {request.message && (
                    <p className="text-sm text-gray-400 mb-4 p-3 rounded-xl bg-white/[0.02]">
                      &ldquo;{request.message}&rdquo;
                    </p>
                  )}
                  {request.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleUpdateRequestStatus(request.id, 'approved')}
                        className="flex-1"
                        leftIcon={<CheckCircle className="w-4 h-4" />}
                      >
                        {t('approve')}
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleUpdateRequestStatus(request.id, 'rejected')}
                        className="flex-1"
                      >
                        {t('reject')}
                      </Button>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Action Button */}
      {!isHost && !isLocal && (
        <div className="fixed bottom-24 left-0 right-0 px-5">
          <div className="max-w-lg mx-auto">
            {userRequest ? (
              <Button 
                disabled 
                className="w-full" 
                size="lg"
                leftIcon={<CheckCircle className="w-5 h-5" />}
              >
                {userRequest.status === 'approved' ? t('requestApproved') :
                 userRequest.status === 'rejected' ? t('requestRejected') :
                 t('requestPending')}
              </Button>
            ) : spotsLeft > 0 ? (
              <Button 
                onClick={() => setShowJoinModal(true)} 
                className="w-full shadow-2xl shadow-emerald-500/30" 
                size="lg"
                variant="gradient"
              >
                {t('joinRequest')}
              </Button>
            ) : (
              <Button disabled className="w-full" size="lg">
                {t('full')}
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Join Request Modal */}
      <Modal
        isOpen={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        title={t('joinRequest')}
      >
        <div className="space-y-5">
          <p className="text-sm text-gray-400">
            Introduce yourself to the host and let them know why you&apos;d like to join!
          </p>
          <Textarea
            placeholder="Hi! I'm visiting Japan and would love to join your event..."
            value={joinMessage}
            onChange={(e) => setJoinMessage(e.target.value)}
            rows={4}
          />
          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={() => setShowJoinModal(false)}
              className="flex-1"
            >
              {tCommon('cancel')}
            </Button>
            <Button
              onClick={handleJoinRequest}
              isLoading={isSubmitting}
              className="flex-1"
            >
              {tCommon('submit')}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
