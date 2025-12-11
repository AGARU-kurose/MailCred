'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Calendar, Clock, MapPin, Users, Wallet, MessageCircle } from 'lucide-react';
import { Header } from '@/components/layout';
import { Card, Avatar, Chip, Button, CardSkeleton, Modal, Textarea, Input } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore, isUserLocal } from '@/store';
import type { TravelerRequest, Profile, TravelerOffer } from '@/types/database';

type RequestWithDetails = TravelerRequest & {
  traveler: Profile;
  traveler_offers: (TravelerOffer & { local: Profile })[];
};

export default function RequestDetailPage() {
  const params = useParams();
  const requestId = params.id as string;
  const t = useTranslations('request');
  const tCommon = useTranslations('common');
  const { user } = useAuthStore();

  const [request, setRequest] = useState<RequestWithDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [offerMessage, setOfferMessage] = useState('');
  const [proposedVenue, setProposedVenue] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userOffer, setUserOffer] = useState<TravelerOffer | null>(null);

  const isLocal = isUserLocal(user?.role);
  const isOwner = request?.traveler_id === user?.id;

  useEffect(() => {
    const fetchRequest = async () => {
      const supabase = createClient();

      const { data } = await supabase
        .from('traveler_requests')
        .select(`
          *,
          traveler:profiles!traveler_id (*),
          traveler_offers (
            *,
            local:profiles!local_id (*)
          )
        `)
        .eq('id', requestId)
        .single();

      if (data) {
        setRequest(data as RequestWithDetails);
        
        // Check if current user has already sent an offer
        if (user && isLocal) {
          const existingOffer = data.traveler_offers?.find(
            (offer: TravelerOffer) => offer.local_id === user.id
          );
          setUserOffer(existingOffer || null);
        }
      }

      setIsLoading(false);
    };

    fetchRequest();
  }, [requestId, user, isLocal]);

  const handleSendOffer = async () => {
    if (!user || !request) return;
    
    setIsSubmitting(true);

    try {
      const supabase = createClient();

      const { data, error } = await supabase
        .from('traveler_offers')
        .insert({
          request_id: request.id,
          local_id: user.id,
          message: offerMessage.trim() || null,
          proposed_venue: proposedVenue.trim() || null,
          proposed_date: request.preferred_date,
          proposed_time: request.preferred_time,
        })
        .select()
        .single();

      if (error) throw error;

      setUserOffer(data);
      setShowOfferModal(false);
      setOfferMessage('');
      setProposedVenue('');
    } catch (err) {
      console.error('Failed to send offer:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateOfferStatus = async (offerId: string, status: 'accepted' | 'declined') => {
    const supabase = createClient();

    const { error } = await supabase
      .from('traveler_offers')
      .update({ status })
      .eq('id', offerId);

    if (!error && request) {
      // Update local state
      setRequest({
        ...request,
        traveler_offers: request.traveler_offers.map(offer =>
          offer.id === offerId ? { ...offer, status } : offer
        ),
      });

      // If accepted, create a match and chat room
      if (status === 'accepted') {
        const offer = request.traveler_offers.find(o => o.id === offerId);
        if (offer) {
          // Create chat room
          const { data: chatRoom } = await supabase
            .from('chat_rooms')
            .insert({})
            .select()
            .single();

          if (chatRoom) {
            // Create match
            await supabase.from('matches').insert({
              request_id: request.id,
              traveler_id: request.traveler_id,
              local_id: offer.local_id,
              chat_room_id: chatRoom.id,
            });

            // Mark request as inactive
            await supabase
              .from('traveler_requests')
              .update({ is_active: false })
              .eq('id', request.id);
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

  if (!request) {
    return (
      <div className="min-h-screen bg-[#050816]">
        <Header title="" showBack />
        <div className="px-4 py-4 text-center">
          <p className="text-gray-400">Request not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050816] pb-24">
      <Header title={t('requestDetails')} showBack />

      <div className="px-4 py-4 space-y-4">
        {/* Traveler Info */}
        <Card className="flex items-center gap-3 p-4">
          <Avatar src={request.traveler?.avatar_url} size="lg" />
          <div className="flex-1">
            <p className="font-medium text-gray-100">{request.traveler?.display_name}</p>
            <p className="text-sm text-gray-400">{request.traveler?.location}</p>
          </div>
          {!isOwner && (
            <Button variant="secondary" size="sm">
              <MessageCircle className="w-4 h-4" />
            </Button>
          )}
        </Card>

        {/* Request Details */}
        <Card className="space-y-4">
          <h1 className="text-xl font-semibold text-gray-100">{request.title}</h1>

          {request.description && (
            <p className="text-sm text-gray-300 leading-relaxed">{request.description}</p>
          )}

          <div className="space-y-2 text-sm text-gray-400">
            {request.preferred_date && (
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>{request.preferred_date}</span>
              </div>
            )}
            {request.preferred_time && (
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>{request.preferred_time}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              <span>{request.location}</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>{request.group_size} person(s)</span>
            </div>
            {(request.budget_min || request.budget_max) && (
              <div className="flex items-center gap-2">
                <Wallet className="w-4 h-4" />
                <span>
                  ¥{request.budget_min || '?'} ~ ¥{request.budget_max || '?'}
                </span>
              </div>
            )}
          </div>

          {request.languages && request.languages.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {request.languages.map((lang) => (
                <Chip key={lang} variant="active" size="sm">{lang}</Chip>
              ))}
            </div>
          )}

          {request.tags && request.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {request.tags.map((tag) => (
                <Chip key={tag} size="sm">{tag}</Chip>
              ))}
            </div>
          )}
        </Card>

        {/* Offers (Owner View) */}
        {isOwner && request.traveler_offers && request.traveler_offers.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold text-gray-100 mb-3">
              {t('offers')} ({request.traveler_offers.length})
            </h2>
            <div className="space-y-3">
              {request.traveler_offers.map((offer) => (
                <Card key={offer.id} className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Avatar src={offer.local?.avatar_url} size="md" />
                    <div className="flex-1">
                      <p className="font-medium text-gray-100">
                        {offer.local?.display_name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {offer.local?.location}
                      </p>
                    </div>
                    <Chip
                      variant={
                        offer.status === 'accepted' ? 'success' :
                        offer.status === 'declined' ? 'error' : 'warning'
                      }
                      size="sm"
                    >
                      {offer.status === 'accepted' ? t('offerAccepted') :
                       offer.status === 'declined' ? t('offerDeclined') :
                       t('offerPending')}
                    </Chip>
                  </div>
                  {offer.message && (
                    <p className="text-sm text-gray-400 mb-2">{offer.message}</p>
                  )}
                  {offer.proposed_venue && (
                    <p className="text-sm text-gray-300 mb-3">
                      📍 {offer.proposed_venue}
                    </p>
                  )}
                  {offer.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleUpdateOfferStatus(offer.id, 'accepted')}
                        className="flex-1"
                      >
                        {t('acceptOffer')}
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleUpdateOfferStatus(offer.id, 'declined')}
                        className="flex-1"
                      >
                        {t('declineOffer')}
                      </Button>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* No Offers Message */}
        {isOwner && (!request.traveler_offers || request.traveler_offers.length === 0) && (
          <Card className="text-center py-8">
            <p className="text-gray-400">{t('noOffers')}</p>
          </Card>
        )}
      </div>

      {/* Action Button */}
      {!isOwner && isLocal && (
        <div className="fixed bottom-20 left-0 right-0 px-4 pb-4 bg-gradient-to-t from-[#050816] to-transparent pt-8">
          {userOffer ? (
            <Button disabled className="w-full" size="lg">
              {userOffer.status === 'accepted' ? t('offerAccepted') :
               userOffer.status === 'declined' ? t('offerDeclined') :
               t('offerPending')}
            </Button>
          ) : (
            <Button onClick={() => setShowOfferModal(true)} className="w-full" size="lg">
              {t('sendOffer')}
            </Button>
          )}
        </div>
      )}

      {/* Send Offer Modal */}
      <Modal
        isOpen={showOfferModal}
        onClose={() => setShowOfferModal(false)}
        title={t('sendOffer')}
      >
        <div className="space-y-4">
          <Textarea
            label={t('offerMessage')}
            placeholder={t('offerMessagePlaceholder')}
            value={offerMessage}
            onChange={(e) => setOfferMessage(e.target.value)}
            rows={4}
          />
          <Input
            label="Proposed Venue (optional)"
            placeholder="Restaurant or bar name"
            value={proposedVenue}
            onChange={(e) => setProposedVenue(e.target.value)}
          />
          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={() => setShowOfferModal(false)}
              className="flex-1"
            >
              {tCommon('cancel')}
            </Button>
            <Button
              onClick={handleSendOffer}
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
