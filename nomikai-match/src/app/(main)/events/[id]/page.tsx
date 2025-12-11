'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Calendar, Clock, MapPin, Users, Wallet, MessageCircle } from 'lucide-react';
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
        
        // Check if current user has already requested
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
      // Update local state
      setEvent({
        ...event,
        event_join_requests: event.event_join_requests.map(req =>
          req.id === requestId ? { ...req, status } : req
        ),
        current_participants: status === 'approved' 
          ? event.current_participants + 1 
          : event.current_participants,
      });

      // If approved, create a match and chat room
      if (status === 'approved') {
        const request = event.event_join_requests.find(r => r.id === requestId);
        if (request) {
          // Create chat room
          const { data: chatRoom } = await supabase
            .from('chat_rooms')
            .insert({})
            .select()
            .single();

          if (chatRoom) {
            // Create match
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
        <div className="px-4 py-4">
          <CardSkeleton />
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-[#050816]">
        <Header title="" showBack />
        <div className="px-4 py-4 text-center">
          <p className="text-gray-400">Event not found</p>
        </div>
      </div>
    );
  }

  const spotsLeft = event.max_participants - event.current_participants;

  return (
    <div className="min-h-screen bg-[#050816] pb-24">
      <Header title={t('eventDetails')} showBack />

      <div className="px-4 py-4 space-y-4">
        {/* Host Info */}
        <Card className="flex items-center gap-3 p-4">
          <Avatar src={event.host?.avatar_url} size="lg" />
          <div className="flex-1">
            <p className="font-medium text-gray-100">{event.host?.display_name}</p>
            <p className="text-sm text-gray-400">
              {t('hostedBy', { name: '' }).replace(': ', '')}
            </p>
          </div>
          {!isHost && (
            <Button variant="secondary" size="sm">
              <MessageCircle className="w-4 h-4" />
            </Button>
          )}
        </Card>

        {/* Event Details */}
        <Card className="space-y-4">
          <div className="flex items-start justify-between">
            <h1 className="text-xl font-semibold text-gray-100">{event.title}</h1>
            {spotsLeft > 0 ? (
              <Chip variant="success">{t('spotsLeft', { count: spotsLeft })}</Chip>
            ) : (
              <Chip variant="error">{t('full')}</Chip>
            )}
          </div>

          {event.description && (
            <p className="text-sm text-gray-300 leading-relaxed">{event.description}</p>
          )}

          <div className="space-y-2 text-sm text-gray-400">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>{event.event_date}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>{event.start_time}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              <span>{event.location}{event.venue_name && ` - ${event.venue_name}`}</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>{event.current_participants} / {event.max_participants}</span>
            </div>
            {(event.budget_min || event.budget_max) && (
              <div className="flex items-center gap-2">
                <Wallet className="w-4 h-4" />
                <span>
                  ¥{event.budget_min || '?'} ~ ¥{event.budget_max || '?'}
                </span>
              </div>
            )}
          </div>

          {event.tags && event.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {event.tags.map((tag) => (
                <Chip key={tag} size="sm">{tag}</Chip>
              ))}
            </div>
          )}
        </Card>

        {/* Join Requests (Host View) */}
        {isHost && event.event_join_requests && event.event_join_requests.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold text-gray-100 mb-3">
              {t('manageRequests')} ({event.event_join_requests.length})
            </h2>
            <div className="space-y-3">
              {event.event_join_requests.map((request) => (
                <Card key={request.id} className="p-4">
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
                    <p className="text-sm text-gray-400 mb-3">{request.message}</p>
                  )}
                  {request.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleUpdateRequestStatus(request.id, 'approved')}
                        className="flex-1"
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
        <div className="fixed bottom-20 left-0 right-0 px-4 pb-4 bg-gradient-to-t from-[#050816] to-transparent pt-8">
          {userRequest ? (
            <Button disabled className="w-full" size="lg">
              {userRequest.status === 'approved' ? t('requestApproved') :
               userRequest.status === 'rejected' ? t('requestRejected') :
               t('requestPending')}
            </Button>
          ) : spotsLeft > 0 ? (
            <Button onClick={() => setShowJoinModal(true)} className="w-full" size="lg">
              {t('joinRequest')}
            </Button>
          ) : (
            <Button disabled className="w-full" size="lg">
              {t('full')}
            </Button>
          )}
        </div>
      )}

      {/* Join Request Modal */}
      <Modal
        isOpen={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        title={t('joinRequest')}
      >
        <div className="space-y-4">
          <Textarea
            placeholder="Introduce yourself briefly..."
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
