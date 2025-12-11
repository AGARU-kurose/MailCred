'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Bell, MessageCircle, UserPlus, Calendar } from 'lucide-react';
import { Header } from '@/components/layout';
import { Card, CardSkeleton } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store';
import type { Notification } from '@/types/database';
import { formatDistanceToNow } from 'date-fns';
import { ja, enUS } from 'date-fns/locale';

const getNotificationIcon = (type: string) => {
  switch (type) {
    case 'new_offer':
    case 'offer_accepted':
      return UserPlus;
    case 'join_request':
    case 'request_approved':
      return Calendar;
    case 'new_message':
      return MessageCircle;
    default:
      return Bell;
  }
};

export default function NotificationsPage() {
  const t = useTranslations('settings');
  const router = useRouter();
  const { user } = useAuthStore();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const currentLocale = typeof window !== 'undefined' 
    ? document.cookie.split('; ').find(row => row.startsWith('app_language='))?.split('=')[1] || 'ja'
    : 'ja';

  useEffect(() => {
    const fetchNotifications = async () => {
      if (!user) return;

      const supabase = createClient();

      const { data } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (data) {
        setNotifications(data);
      }

      setIsLoading(false);

      // Mark all as read
      await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', user.id)
        .eq('is_read', false);
    };

    fetchNotifications();
  }, [user]);

  const handleNotificationClick = (notification: Notification) => {
    const data = notification.data as Record<string, string> | null;
    
    switch (notification.type) {
      case 'new_offer':
      case 'offer_accepted':
        if (data?.request_id) {
          router.push(`/requests/${data.request_id}`);
        }
        break;
      case 'join_request':
      case 'request_approved':
        if (data?.event_id) {
          router.push(`/events/${data.event_id}`);
        }
        break;
      case 'new_message':
        if (data?.chat_room_id) {
          router.push(`/chat/${data.chat_room_id}`);
        }
        break;
    }
  };

  return (
    <div className="min-h-screen bg-[#050816]">
      <Header title={t('notifications')} showBack />

      <div className="px-4 py-4">
        {isLoading ? (
          <div className="space-y-3">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : notifications.length > 0 ? (
          <div className="space-y-2">
            {notifications.map((notification) => {
              const Icon = getNotificationIcon(notification.type);
              return (
                <Card
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification)}
                  className={`flex items-start gap-3 p-3 ${
                    !notification.is_read ? 'border-emerald-500/30' : ''
                  }`}
                >
                  <div className={`p-2 rounded-full ${
                    !notification.is_read ? 'bg-emerald-500/20' : 'bg-white/5'
                  }`}>
                    <Icon className={`w-5 h-5 ${
                      !notification.is_read ? 'text-emerald-400' : 'text-gray-400'
                    }`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm ${
                      !notification.is_read ? 'text-gray-100 font-medium' : 'text-gray-300'
                    }`}>
                      {notification.title}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                      {notification.message}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      {formatDistanceToNow(new Date(notification.created_at), {
                        addSuffix: true,
                        locale: currentLocale === 'ja' ? ja : enUS,
                      })}
                    </p>
                  </div>
                  {!notification.is_read && (
                    <div className="w-2 h-2 rounded-full bg-emerald-500 mt-2" />
                  )}
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
              <Bell className="w-8 h-8 text-gray-500" />
            </div>
            <p className="text-gray-400">No notifications yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
