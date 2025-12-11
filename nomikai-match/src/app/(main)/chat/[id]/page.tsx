'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Send, Phone, Video, MoreVertical, Image as ImageIcon, Smile } from 'lucide-react';
import { Avatar } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store';
import type { Message, Profile } from '@/types/database';
import { format, isToday, isYesterday } from 'date-fns';
import { ja, enUS } from 'date-fns/locale';

type MessageWithSender = Message & {
  sender: Pick<Profile, 'display_name' | 'avatar_url'>;
};

export default function ChatPage() {
  const params = useParams();
  const chatRoomId = params.id as string;
  const t = useTranslations('chat');
  const { user } = useAuthStore();
  const [messages, setMessages] = useState<MessageWithSender[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [otherUser, setOtherUser] = useState<Pick<Profile, 'display_name' | 'avatar_url'> | null>(null);
  const [, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currentLocale = typeof window !== 'undefined' 
    ? document.cookie.split('; ').find(row => row.startsWith('app_language='))?.split('=')[1] || 'ja'
    : 'ja';

  useEffect(() => {
    const fetchChatData = async () => {
      if (!user || !chatRoomId) return;

      const supabase = createClient();

      const { data: messagesData } = await supabase
        .from('messages')
        .select(`
          *,
          sender:profiles!sender_id (display_name, avatar_url)
        `)
        .eq('chat_room_id', chatRoomId)
        .order('created_at', { ascending: true });

      if (messagesData) {
        setMessages(messagesData as MessageWithSender[]);
      }

      const { data: matchData } = await supabase
        .from('matches')
        .select(`
          traveler:profiles!traveler_id (display_name, avatar_url),
          local:profiles!local_id (display_name, avatar_url),
          traveler_id,
          local_id
        `)
        .eq('chat_room_id', chatRoomId)
        .single();

      if (matchData) {
        const other = matchData.traveler_id === user.id 
          ? matchData.local 
          : matchData.traveler;
        const otherProfile = Array.isArray(other) ? other[0] : other;
        setOtherUser(otherProfile as Pick<Profile, 'display_name' | 'avatar_url'>);
      }

      await supabase
        .from('messages')
        .update({ is_read: true })
        .eq('chat_room_id', chatRoomId)
        .neq('sender_id', user.id);

      setIsLoading(false);
    };

    fetchChatData();

    const supabase = createClient();
    const channel = supabase
      .channel(`chat:${chatRoomId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `chat_room_id=eq.${chatRoomId}`,
        },
        async (payload) => {
          const { data: newMsg } = await supabase
            .from('messages')
            .select(`
              *,
              sender:profiles!sender_id (display_name, avatar_url)
            `)
            .eq('id', payload.new.id)
            .single();

          if (newMsg) {
            setMessages((prev) => [...prev, newMsg as MessageWithSender]);
            
            if (newMsg.sender_id !== user?.id) {
              await supabase
                .from('messages')
                .update({ is_read: true })
                .eq('id', newMsg.id);
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [chatRoomId, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!newMessage.trim() || !user || isSending) return;

    setIsSending(true);
    const supabase = createClient();

    const { error } = await supabase.from('messages').insert({
      chat_room_id: chatRoomId,
      sender_id: user.id,
      content: newMessage.trim(),
    });

    if (!error) {
      setNewMessage('');
    }
    setIsSending(false);
  };

  const formatMessageDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const locale = currentLocale === 'ja' ? ja : enUS;

    if (isToday(date)) return t('today');
    if (isYesterday(date)) return t('yesterday');
    return format(date, 'MMM d', { locale });
  };

  const formatMessageTime = (dateStr: string) => {
    return format(new Date(dateStr), 'HH:mm');
  };

  const groupedMessages = messages.reduce((groups, message) => {
    const date = format(new Date(message.created_at), 'yyyy-MM-dd');
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(message);
    return groups;
  }, {} as Record<string, MessageWithSender[]>);

  return (
    <div className="min-h-screen bg-[#050816] flex flex-col">
      {/* Custom Header */}
      <header className="sticky top-0 z-30 bg-[#050816]/80 backdrop-blur-xl border-b border-white/[0.05]">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => window.history.back()}
              className="p-2 -ml-2 rounded-xl hover:bg-white/5 transition-colors"
            >
              <svg className="w-5 h-5 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <Avatar src={otherUser?.avatar_url} size="md" online />
            <div>
              <p className="font-semibold text-gray-100">{otherUser?.display_name}</p>
              <p className="text-xs text-emerald-400">{t('online')}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button className="p-2.5 rounded-xl hover:bg-white/5 transition-colors">
              <Phone className="w-5 h-5 text-gray-400" />
            </button>
            <button className="p-2.5 rounded-xl hover:bg-white/5 transition-colors">
              <Video className="w-5 h-5 text-gray-400" />
            </button>
            <button className="p-2.5 rounded-xl hover:bg-white/5 transition-colors">
              <MoreVertical className="w-5 h-5 text-gray-400" />
            </button>
          </div>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        {Object.entries(groupedMessages).map(([date, dateMessages]) => (
          <div key={date}>
            <div className="flex justify-center mb-6">
              <span className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-gray-400 font-medium">
                {formatMessageDate(dateMessages[0].created_at)}
              </span>
            </div>
            <div className="space-y-4">
              {dateMessages.map((message, index) => {
                const isOwn = message.sender_id === user?.id;
                const showAvatar = !isOwn && (
                  index === 0 || 
                  dateMessages[index - 1]?.sender_id !== message.sender_id
                );
                
                return (
                  <div
                    key={message.id}
                    className={`flex items-end gap-2 animate-fadeInUp ${isOwn ? 'flex-row-reverse' : ''}`}
                  >
                    {!isOwn && (
                      <div className="w-8">
                        {showAvatar && <Avatar src={message.sender?.avatar_url} size="sm" />}
                      </div>
                    )}
                    <div className={`max-w-[75%] ${isOwn ? 'items-end' : 'items-start'}`}>
                      <div
                        className={`
                          px-4 py-3 rounded-2xl
                          ${isOwn
                            ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-br-md shadow-lg shadow-emerald-500/20'
                            : 'bg-white/[0.05] text-gray-100 rounded-bl-md border border-white/10'
                          }
                        `}
                      >
                        <p className="text-sm leading-relaxed">{message.content}</p>
                      </div>
                      <span className={`text-[10px] text-gray-500 mt-1 block ${isOwn ? 'text-right' : 'text-left'}`}>
                        {formatMessageTime(message.created_at)}
                        {isOwn && message.is_read && ' ✓✓'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="sticky bottom-0 bg-[#050816]/80 backdrop-blur-xl border-t border-white/[0.05] p-4 pb-safe">
        <div className="flex items-end gap-3">
          <button className="p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
            <ImageIcon className="w-5 h-5 text-gray-400" />
          </button>
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder={t('typeMessage')}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
              className="
                w-full px-4 py-3 pr-12
                rounded-2xl bg-white/[0.03] 
                border border-white/10 
                text-base text-gray-100 
                placeholder:text-gray-500
                focus:outline-none focus:border-emerald-500/50
                transition-all
              "
            />
            <button className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-400">
              <Smile className="w-5 h-5" />
            </button>
          </div>
          <button
            onClick={handleSend}
            disabled={!newMessage.trim() || isSending}
            className="
              p-3.5 rounded-2xl 
              bg-gradient-to-r from-emerald-500 to-emerald-600
              text-white shadow-lg shadow-emerald-500/25
              hover:from-emerald-400 hover:to-emerald-500
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-all active:scale-95
            "
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
