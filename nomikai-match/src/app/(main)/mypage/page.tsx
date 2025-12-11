'use client';

import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  User,
  Settings,
  Bell,
  Shield,
  Globe,
  HelpCircle,
  Info,
  FileText,
  ChevronRight,
  LogOut,
  Calendar,
} from 'lucide-react';
import { Header } from '@/components/layout';
import { Card, Avatar, Chip, Button } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore, isUserLocal } from '@/store';

export default function MyPage() {
  const t = useTranslations('settings');
  const tProfile = useTranslations('profile');
  const tAuth = useTranslations('auth');
  const tEvent = useTranslations('event');
  const tRequest = useTranslations('request');
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const isLocal = isUserLocal(user?.role);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    logout();
    router.replace('/login');
  };

  const menuItems = [
    {
      title: t('account'),
      icon: User,
      items: [
        {
          label: tProfile('title'),
          icon: User,
          onClick: () => router.push('/mypage/profile'),
        },
        {
          label: isLocal ? tEvent('myEvents') : tRequest('myRequests'),
          icon: Calendar,
          onClick: () => router.push(isLocal ? '/mypage/events' : '/mypage/requests'),
        },
      ],
    },
    {
      title: t('title'),
      icon: Settings,
      items: [
        {
          label: t('notifications'),
          icon: Bell,
          onClick: () => router.push('/notifications'),
        },
        {
          label: t('language'),
          icon: Globe,
          onClick: () => router.push('/mypage/language'),
          subtitle: user ? (document.cookie.includes('app_language=en') ? 'English' : '日本語') : '',
        },
        {
          label: t('privacy'),
          icon: Shield,
          onClick: () => router.push('/mypage/privacy'),
        },
      ],
    },
    {
      title: t('help'),
      icon: HelpCircle,
      items: [
        {
          label: t('help'),
          icon: HelpCircle,
          onClick: () => {},
        },
        {
          label: t('about'),
          icon: Info,
          onClick: () => {},
        },
        {
          label: t('terms'),
          icon: FileText,
          onClick: () => {},
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#050816]">
      <Header title={tProfile('title')} />

      <div className="px-4 py-4 space-y-6">
        {/* Profile Card */}
        <Card className="flex items-center gap-4 p-4">
          <Avatar src={user?.avatar_url} size="xl" />
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-semibold text-gray-100 truncate">
              {user?.display_name}
            </h2>
            <p className="text-sm text-gray-400 truncate">{user?.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <Chip variant={isLocal ? 'success' : 'active'} size="sm">
                {isLocal ? tProfile('local') : tProfile('traveler')}
              </Chip>
              {user?.location && (
                <Chip size="sm">{user.location}</Chip>
              )}
            </div>
          </div>
          <button
            onClick={() => router.push('/mypage/profile')}
            className="p-2 rounded-full hover:bg-white/5"
          >
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>
        </Card>

        {/* Menu Sections */}
        {menuItems.map((section) => (
          <div key={section.title}>
            <h3 className="text-sm font-medium text-gray-400 mb-2 px-1">
              {section.title}
            </h3>
            <Card className="divide-y divide-white/5">
              {section.items.map((item) => (
                <button
                  key={item.label}
                  onClick={item.onClick}
                  className="flex items-center gap-3 w-full p-3 hover:bg-white/5 transition-colors first:rounded-t-2xl last:rounded-b-2xl"
                >
                  <item.icon className="w-5 h-5 text-gray-400" />
                  <span className="flex-1 text-left text-gray-200">{item.label}</span>
                  {'subtitle' in item && item.subtitle && (
                    <span className="text-sm text-gray-500">{item.subtitle}</span>
                  )}
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                </button>
              ))}
            </Card>
          </div>
        ))}

        {/* Logout */}
        <Button
          variant="ghost"
          onClick={handleLogout}
          className="w-full justify-center text-red-400 hover:bg-red-500/10"
        >
          <LogOut className="w-5 h-5 mr-2" />
          {tAuth('logout')}
        </Button>

        {/* Version */}
        <p className="text-center text-xs text-gray-600">
          {t('version')} 1.0.0
        </p>
      </div>
    </div>
  );
}
