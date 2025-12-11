'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Calendar, Clock, MapPin, Users, Wallet, MessageCircle, Share2, Heart, CheckCircle, Send } from 'lucide-react';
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
      setRequest({
        ...request,
        traveler_offers: request.traveler_offers.map(offer =>
          offer.id === offerId ? { ...offer, status } : offer
        ),
      });

      if (status === 'accepted') {
        const offer = request.traveler_offers.find(o => o.id === offerId);
        if (offer) {
          const { data: chatRoom } = await supabase
            .from('chat_rooms')
            .insert({})
            .select()
            .single();

          if (chatRoom) {
            await supabase.from('matches').insert({
              request_id: request.id,
              traveler_id: request.traveler_id,
              local_id: offer.local_id,
              chat_room_id: chatRoom.id,
            });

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
        <div className="px-5 py-4">
          <CardSkeleton />
        </div>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="min-h-screen bg-[#050816]">
        <Header title="" showBack />
        <div className="px-5 py-4 text-center">
          <p className="text-gray-400">Request not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050816] pb-32">
      {/* Hero Section */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-500/10 via-transparent to-transparent" />
        <div className="absolute top-0 left-0 w-64 h-64 bg-purple-500/15 rounded-full blur-[80px]" />
        <Header title="" showBack transparent />
      </div>

      <div className="px-5 pb-6 -mt-4 space-y-5">
        {/* Traveler Info */}
        <Card variant="glass" className="flex items-center gap-4">
          <Avatar src={request.traveler?.avatar_url} size="lg" />
          <div className="flex-1">
            <p className="font-semibold text-gray-100">{request.traveler?.display_name}</p>
            <p className="text-sm text-purple-400">Traveler • {request.traveler?.location}</p>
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

        {/* Request Details */}
        <Card variant="elevated" className="space-y-5">
          <h1 className="text-xl font-bold text-gray-100 leading-tight">{request.title}</h1>

          {request.description && (
            <p className="text-sm text-gray-400 leading-relaxed">{request.description}</p>
          )}

          <div className="grid grid-cols-2 gap-3">
            {request.preferred_date && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5">
                <div className="p-2 rounded-lg bg-purple-500/10">
                  <Calendar className="w-4 h-4 text-purple-400" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Preferred Date</p>
                  <p className="text-sm font-medium text-gray-200">{request.preferred_date}</p>
                </div>
              </div>
            )}
            {request.preferred_time && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5">
                <div className="p-2 rounded-lg bg-purple-500/10">
                  <Clock className="w-4 h-4 text-purple-400" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Time</p>
                  <p className="text-sm font-medium text-gray-200">{request.preferred_time}</p>
                </div>
              </div>
            )}
            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5">
              <div className="p-2 rounded-lg bg-purple-500/10">
                <MapPin className="w-4 h-4 text-purple-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Location</p>
                <p className="text-sm font-medium text-gray-200">{request.location}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5">
              <div className="p-2 rounded-lg bg-purple-500/10">
                <Users className="w-4 h-4 text-purple-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Group Size</p>
                <p className="text-sm font-medium text-gray-200">{request.group_size} person(s)</p>
              </div>
            </div>
          </div>

          {(request.budget_min || request.budget_max) && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5">
              <div className="p-2 rounded-lg bg-amber-500/10">
                <Wallet className="w-4 h-4 text-amber-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Budget</p>
                <p className="text-sm font-medium text-gray-200">
                  ¥{request.budget_min || '?'} ~ ¥{request.budget_max || '?'}
                </p>
              </div>
            </div>
          )}

          {request.languages && request.languages.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {request.languages.map((lang) => (
                <Chip key={lang} variant="info" size="md">{lang.toUpperCase()}</Chip>
              ))}
            </div>
          )}

          {request.tags && request.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {request.tags.map((tag) => (
                <Chip key={tag} size="md">{tag}</Chip>
              ))}
            </div>
          )}
        </Card>

        {/* Offers (Owner View) */}
        {isOwner && request.traveler_offers && request.traveler_offers.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold text-gray-100 mb-4 flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-emerald-500/10">
                <MessageCircle className="w-4 h-4 text-emerald-400" />
              </span>
              {t('offers')} ({request.traveler_offers.length})
            </h2>
            <div className="space-y-3">
              {request.traveler_offers.map((offer) => (
                <Card key={offer.id} variant="glass">
                  <div className="flex items-center gap-3 mb-3">
                    <Avatar src={offer.local?.avatar_url} size="md" verified />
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
                    <p className="text-sm text-gray-400 mb-3 p-3 rounded-xl bg-white/[0.02]">
                      &ldquo;{offer.message}&rdquo;
                    </p>
                  )}
                  {offer.proposed_venue && (
                    <p className="text-sm text-gray-300 mb-4 flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-emerald-400" />
                      {offer.proposed_venue}
                    </p>
                  )}
                  {offer.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleUpdateOfferStatus(offer.id, 'accepted')}
                        className="flex-1"
                        leftIcon={<CheckCircle className="w-4 h-4" />}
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
          <Card variant="glass" className="text-center py-10">
            <div className="text-4xl mb-3">💭</div>
            <p className="text-gray-400">{t('noOffers')}</p>
            <p className="text-sm text-gray-500 mt-1">Locals will see your request and send offers soon!</p>
          </Card>
        )}
      </div>

      {/* Action Button */}
      {!isOwner && isLocal && (
        <div className="fixed bottom-24 left-0 right-0 px-5">
          <div className="max-w-lg mx-auto">
            {userOffer ? (
              <Button 
                disabled 
                className="w-full" 
                size="lg"
                leftIcon={<CheckCircle className="w-5 h-5" />}
              >
                {userOffer.status === 'accepted' ? t('offerAccepted') :
                 userOffer.status === 'declined' ? t('offerDeclined') :
                 t('offerPending')}
              </Button>
            ) : (
              <Button 
                onClick={() => setShowOfferModal(true)} 
                className="w-full shadow-2xl shadow-purple-500/30 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-400 hover:to-pink-400" 
                size="lg"
                leftIcon={<Send className="w-5 h-5" />}
              >
                {t('sendOffer')}
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Send Offer Modal */}
      <Modal
        isOpen={showOfferModal}
        onClose={() => setShowOfferModal(false)}
        title={t('sendOffer')}
      >
        <div className="space-y-5">
          <p className="text-sm text-gray-400">
            Introduce yourself and let them know what kind of experience you can offer!
          </p>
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
            leftIcon={<MapPin className="w-5 h-5" />}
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
