'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { MessageCircle } from 'lucide-react';
import { Header } from '@/components/layout';
import { Card, Avatar, CardSkeleton } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store';
import type { Match, Profile, Message, ChatRoom } from '@/types/database';
import { formatDistanceToNow } from 'date-fns';
import { ja, enUS } from 'date-fns/locale';

type ChatWithDetails = Match & {
  chat_room: ChatRoom & {
    messages: Message[];
  };
  traveler: Pick<Profile, 'id' | 'display_name' | 'avatar_url'>;
  local: Pick<Profile, 'id' | 'display_name' | 'avatar_url'>;
};

export default function MessagesPage() {
  const t = useTranslations('chat');
  const router = useRouter();
  const { user } = useAuthStore();
  const [chats, setChats] = useState<ChatWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const currentLocale = typeof window !== 'undefined' 
    ? document.cookie.split('; ').find(row => row.startsWith('app_language='))?.split('=')[1] || 'ja'
    : 'ja';

  useEffect(() => {
    const fetchChats = async () => {
      if (!user) return;

      const supabase = createClient();

      const { data } = await supabase
        .from('matches')
        .select(`
          *,
          chat_room:chat_rooms!chat_room_id (
            id,
            messages (
              id,
              content,
              sender_id,
              is_read,
              created_at
            )
          ),
          traveler:profiles!traveler_id (id, display_name, avatar_url),
          local:profiles!local_id (id, display_name, avatar_url)
        `)
        .or(`traveler_id.eq.${user.id},local_id.eq.${user.id}`)
        .eq('status', 'active')
        .order('updated_at', { ascending: false });

      if (data) {
        setChats(data as unknown as ChatWithDetails[]);
      }

      setIsLoading(false);
    };

    fetchChats();
  }, [user]);

  const getOtherUser = (chat: ChatWithDetails) => {
    return user?.id === chat.traveler?.id ? chat.local : chat.traveler;
  };

  const getLastMessage = (chat: ChatWithDetails) => {
    const messages = chat.chat_room?.messages || [];
    return messages.sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )[0];
  };

  const getUnreadCount = (chat: ChatWithDetails) => {
    const messages = chat.chat_room?.messages || [];
    return messages.filter(m => !m.is_read && m.sender_id !== user?.id).length;
  };

  return (
    <div className="min-h-screen bg-[#050816]">
      <Header title={t('title')} />

      <div className="px-4 py-4">
        {isLoading ? (
          <div className="space-y-4">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : chats.length > 0 ? (
          <div className="space-y-2">
            {chats.map((chat) => {
              const otherUser = getOtherUser(chat);
              const lastMessage = getLastMessage(chat);
              const unreadCount = getUnreadCount(chat);

              return (
                <Card
                  key={chat.id}
                  onClick={() => router.push(`/chat/${chat.chat_room_id}`)}
                  className="flex items-center gap-3 p-3"
                >
                  <div className="relative">
                    <Avatar src={otherUser?.avatar_url} size="lg" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 text-white text-xs rounded-full flex items-center justify-center">
                        {unreadCount}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-gray-100 truncate">
                        {otherUser?.display_name}
                      </p>
                      {lastMessage && (
                        <span className="text-xs text-gray-500">
                          {formatDistanceToNow(new Date(lastMessage.created_at), {
                            addSuffix: true,
                            locale: currentLocale === 'ja' ? ja : enUS,
                          })}
                        </span>
                      )}
                    </div>
                    {lastMessage ? (
                      <p className={`text-sm truncate ${
                        unreadCount > 0 ? 'text-gray-200 font-medium' : 'text-gray-400'
                      }`}>
                        {lastMessage.content}
                      </p>
                    ) : (
                      <p className="text-sm text-gray-500">{t('startConversation')}</p>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
              <MessageCircle className="w-8 h-8 text-gray-500" />
            </div>
            <p className="text-gray-400">{t('noMessages')}</p>
            <p className="text-sm text-gray-500 mt-1">{t('startConversation')}</p>
          </div>
        )}
      </div>
    </div>
  );
}
