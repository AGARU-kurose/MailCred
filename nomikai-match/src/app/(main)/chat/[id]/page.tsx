'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Send } from 'lucide-react';
import { Header } from '@/components/layout';
import { Avatar, Input } from '@/components/ui';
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

      // Fetch messages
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

      // Fetch other user info from match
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
        // Handle both array and object return types from Supabase
        const otherProfile = Array.isArray(other) ? other[0] : other;
        setOtherUser(otherProfile as Pick<Profile, 'display_name' | 'avatar_url'>);
      }

      // Mark messages as read
      await supabase
        .from('messages')
        .update({ is_read: true })
        .eq('chat_room_id', chatRoomId)
        .neq('sender_id', user.id);

      setIsLoading(false);
    };

    fetchChatData();

    // Subscribe to new messages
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
            
            // Mark as read if from other user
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

  // Group messages by date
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
      <Header
        title={otherUser?.display_name || ''}
        showBack
      />

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {Object.entries(groupedMessages).map(([date, dateMessages]) => (
          <div key={date}>
            <div className="flex justify-center mb-4">
              <span className="px-3 py-1 rounded-full bg-white/5 text-xs text-gray-400">
                {formatMessageDate(dateMessages[0].created_at)}
              </span>
            </div>
            <div className="space-y-3">
              {dateMessages.map((message) => {
                const isOwn = message.sender_id === user?.id;
                return (
                  <div
                    key={message.id}
                    className={`flex items-end gap-2 ${isOwn ? 'flex-row-reverse' : ''}`}
                  >
                    {!isOwn && (
                      <Avatar src={message.sender?.avatar_url} size="sm" />
                    )}
                    <div
                      className={`max-w-[70%] px-4 py-2 rounded-2xl ${
                        isOwn
                          ? 'bg-emerald-500 text-white rounded-br-md'
                          : 'bg-white/10 text-gray-100 rounded-bl-md'
                      }`}
                    >
                      <p className="text-sm">{message.content}</p>
                    </div>
                    <span className="text-xs text-gray-500 mb-1">
                      {formatMessageTime(message.created_at)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="sticky bottom-0 bg-[#050816] border-t border-white/10 p-4 pb-safe">
        <div className="flex items-center gap-2">
          <Input
            placeholder={t('typeMessage')}
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            className="flex-1"
          />
          <button
            onClick={handleSend}
            disabled={!newMessage.trim() || isSending}
            className="p-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>
    </div>
  );
}
