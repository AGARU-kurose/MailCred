'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Bell, MessageCircle, Calendar, User, Check, CheckCheck } from 'lucide-react';
import { Header } from '@/components/layout';
import { Card, Button, CardSkeleton } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store';
import type { Notification, Json } from '@/types/database';
import { formatDistanceToNow } from 'date-fns';
import { ja, enUS } from 'date-fns/locale';

interface NotificationData {
  related_id?: string;
  [key: string]: Json | undefined;
}

export default function NotificationsPage() {
  const t = useTranslations('notification');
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
        .order('created_at', { ascending: false });

      if (data) {
        setNotifications(data);
        
        // Mark all as read
        const unreadIds = data.filter(n => !n.is_read).map(n => n.id);
        if (unreadIds.length > 0) {
          await supabase
            .from('notifications')
            .update({ is_read: true })
            .in('id', unreadIds);
        }
      }

      setIsLoading(false);
    };

    fetchNotifications();
  }, [user]);

  const getRelatedId = (notification: Notification): string | undefined => {
    const data = notification.data as NotificationData | null;
    return data?.related_id;
  };

  const handleNotificationClick = (notification: Notification) => {
    const relatedId = getRelatedId(notification);
    if (relatedId) {
      switch (notification.type) {
        case 'new_match':
        case 'new_message':
          router.push(`/chat/${relatedId}`);
          break;
        case 'join_request':
        case 'request_approved':
          router.push(`/events/${relatedId}`);
          break;
        case 'new_offer':
        case 'offer_accepted':
          router.push(`/requests/${relatedId}`);
          break;
      }
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'new_match':
        return { icon: User, color: 'text-emerald-400', bg: 'bg-emerald-500/15' };
      case 'new_message':
        return { icon: MessageCircle, color: 'text-blue-400', bg: 'bg-blue-500/15' };
      case 'join_request':
      case 'new_offer':
        return { icon: Calendar, color: 'text-purple-400', bg: 'bg-purple-500/15' };
      case 'request_approved':
      case 'offer_accepted':
        return { icon: Check, color: 'text-green-400', bg: 'bg-green-500/15' };
      default:
        return { icon: Bell, color: 'text-gray-400', bg: 'bg-gray-500/15' };
    }
  };

  const markAllAsRead = async () => {
    if (!user) return;
    
    const supabase = createClient();
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', user.id);
    
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className="min-h-screen bg-[#050816]">
      <Header 
        title={t('title')} 
        large
        rightContent={
          unreadCount > 0 && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={markAllAsRead}
              leftIcon={<CheckCheck className="w-4 h-4" />}
            >
              Mark all
            </Button>
          )
        }
      />

      <div className="px-5 pb-8">
        {isLoading ? (
          <div className="space-y-3">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : notifications.length > 0 ? (
          <div className="space-y-3">
            {notifications.map((notification, index) => {
              const { icon: Icon, color, bg } = getIcon(notification.type);
              
              return (
                <Card
                  key={notification.id}
                  variant={notification.is_read ? 'glass' : 'elevated'}
                  padding="sm"
                  onClick={() => handleNotificationClick(notification)}
                  className={`
                    flex items-start gap-4 animate-fadeInUp
                    ${!notification.is_read ? 'border-emerald-500/20' : ''}
                  `}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className={`p-3 rounded-2xl ${bg}`}>
                    <Icon className={`w-5 h-5 ${color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm leading-relaxed ${notification.is_read ? 'text-gray-300' : 'text-gray-100 font-medium'}`}>
                        {notification.title}
                      </p>
                      {!notification.is_read && (
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50 flex-shrink-0 mt-1" />
                      )}
                    </div>
                    {notification.message && (
                      <p className="text-sm text-gray-500 mt-1 line-clamp-2">{notification.message}</p>
                    )}
                    <p className="text-xs text-gray-600 mt-2">
                      {formatDistanceToNow(new Date(notification.created_at), {
                        addSuffix: true,
                        locale: currentLocale === 'ja' ? ja : enUS,
                      })}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-white/5 to-white/[0.02] flex items-center justify-center mb-6 shadow-xl">
              <Bell className="w-10 h-10 text-gray-500" />
            </div>
            <p className="text-gray-300 font-medium">{t('noNotifications')}</p>
            <p className="text-sm text-gray-500 mt-2">We&apos;ll notify you when something happens</p>
          </div>
        )}
      </div>
    </div>
  );
}
