'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { MessageCircle, Search } from 'lucide-react';
import { Header } from '@/components/layout';
import { Card, Avatar, MessageSkeleton } from '@/components/ui';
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
  const [searchQuery, setSearchQuery] = useState('');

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

  const filteredChats = chats.filter(chat => {
    const otherUser = getOtherUser(chat);
    return otherUser?.display_name?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-[#050816]">
      <Header title={t('title')} large />

      <div className="px-5">
        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input
            type="text"
            placeholder="Search conversations..."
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
        </div>

        {isLoading ? (
          <div className="space-y-2">
            <MessageSkeleton />
            <MessageSkeleton />
            <MessageSkeleton />
          </div>
        ) : filteredChats.length > 0 ? (
          <div className="space-y-2">
            {filteredChats.map((chat, index) => {
              const otherUser = getOtherUser(chat);
              const lastMessage = getLastMessage(chat);
              const unreadCount = getUnreadCount(chat);

              return (
                <Card
                  key={chat.id}
                  onClick={() => router.push(`/chat/${chat.chat_room_id}`)}
                  variant="glass"
                  padding="sm"
                  className="flex items-center gap-4 animate-fadeInUp"
                  style={{ animationDelay: `${index * 50}ms` } as React.CSSProperties}
                >
                  <div className="relative">
                    <Avatar src={otherUser?.avatar_url} size="lg" online />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/50">
                        {unreadCount}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-semibold text-gray-100 truncate">
                        {otherUser?.display_name}
                      </p>
                      {lastMessage && (
                        <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
                          {formatDistanceToNow(new Date(lastMessage.created_at), {
                            addSuffix: false,
                            locale: currentLocale === 'ja' ? ja : enUS,
                          })}
                        </span>
                      )}
                    </div>
                    {lastMessage ? (
                      <p className={`text-sm truncate ${
                        unreadCount > 0 ? 'text-gray-200 font-medium' : 'text-gray-500'
                      }`}>
                        {lastMessage.sender_id === user?.id && (
                          <span className="text-gray-500">You: </span>
                        )}
                        {lastMessage.content}
                      </p>
                    ) : (
                      <p className="text-sm text-gray-500 italic">{t('startConversation')}</p>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-white/5 to-white/[0.02] flex items-center justify-center mb-6 shadow-xl">
              <MessageCircle className="w-10 h-10 text-gray-500" />
            </div>
            <p className="text-gray-300 font-medium">{t('noMessages')}</p>
            <p className="text-sm text-gray-500 mt-2 max-w-xs">{t('startConversation')}</p>
          </div>
        )}
      </div>
    </div>
  );
}
