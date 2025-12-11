'use client';

import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  User,
  Bell,
  Shield,
  Globe,
  HelpCircle,
  Info,
  FileText,
  ChevronRight,
  LogOut,
  Calendar,
  Crown,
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

  const currentLocale = typeof window !== 'undefined' 
    ? document.cookie.split('; ').find(row => row.startsWith('app_language='))?.split('=')[1] || 'ja'
    : 'ja';

  const menuItems = [
    {
      title: t('account'),
      items: [
        {
          label: tProfile('title'),
          icon: User,
          onClick: () => router.push('/mypage/profile'),
          color: 'text-blue-400',
          bg: 'bg-blue-500/10',
        },
        {
          label: isLocal ? tEvent('myEvents') : tRequest('myRequests'),
          icon: Calendar,
          onClick: () => router.push(isLocal ? '/mypage/events' : '/mypage/requests'),
          color: 'text-purple-400',
          bg: 'bg-purple-500/10',
        },
      ],
    },
    {
      title: t('title'),
      items: [
        {
          label: t('notifications'),
          icon: Bell,
          onClick: () => router.push('/notifications'),
          color: 'text-amber-400',
          bg: 'bg-amber-500/10',
        },
        {
          label: t('language'),
          icon: Globe,
          onClick: () => router.push('/mypage/language'),
          color: 'text-emerald-400',
          bg: 'bg-emerald-500/10',
          subtitle: currentLocale === 'en' ? 'English' : '日本語',
        },
        {
          label: t('privacy'),
          icon: Shield,
          onClick: () => router.push('/mypage/privacy'),
          color: 'text-red-400',
          bg: 'bg-red-500/10',
        },
      ],
    },
    {
      title: t('help'),
      items: [
        {
          label: t('help'),
          icon: HelpCircle,
          onClick: () => {},
          color: 'text-cyan-400',
          bg: 'bg-cyan-500/10',
        },
        {
          label: t('about'),
          icon: Info,
          onClick: () => {},
          color: 'text-gray-400',
          bg: 'bg-gray-500/10',
        },
        {
          label: t('terms'),
          icon: FileText,
          onClick: () => {},
          color: 'text-gray-400',
          bg: 'bg-gray-500/10',
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#050816]">
      <Header title="" transparent />

      <div className="px-5 pb-8 -mt-2">
        {/* Profile Card */}
        <Card 
          variant="gradient" 
          className="relative overflow-hidden mb-8"
          onClick={() => router.push('/mypage/profile')}
        >
          {/* Background decoration */}
          <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-500/10 rounded-full blur-[60px]" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/10 rounded-full blur-[50px]" />
          
          <div className="relative">
            <div className="flex items-start gap-4 mb-4">
              <Avatar src={user?.avatar_url} size="xl" verified={user?.is_verified} />
              <div className="flex-1 min-w-0 pt-1">
                <div className="flex items-center gap-2 mb-1">
                  <h2 className="text-xl font-bold text-gray-100 truncate">
                    {user?.display_name}
                  </h2>
                  {user?.is_verified && (
                    <Crown className="w-5 h-5 text-amber-400" />
                  )}
                </div>
                <p className="text-sm text-gray-400 truncate">{user?.email}</p>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-500 mt-2" />
            </div>
            
            <div className="flex items-center gap-2 flex-wrap">
              <Chip 
                variant={isLocal ? 'success' : 'active'} 
                size="md"
                icon={isLocal ? <span>🏠</span> : <span>✈️</span>}
              >
                {isLocal ? tProfile('local') : tProfile('traveler')}
              </Chip>
              {user?.location && (
                <Chip size="md" icon={<span>📍</span>}>
                  {user.location}
                </Chip>
              )}
            </div>

            {user?.bio && (
              <p className="text-sm text-gray-400 mt-4 line-clamp-2">{user.bio}</p>
            )}
          </div>
        </Card>

        {/* Menu Sections */}
        <div className="space-y-6">
          {menuItems.map((section, sectionIndex) => (
            <div key={section.title} className="animate-fadeInUp" style={{ animationDelay: `${sectionIndex * 100}ms` }}>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-1">
                {section.title}
              </h3>
              <Card variant="glass" padding="none" className="divide-y divide-white/5 overflow-hidden">
                {section.items.map((item) => (
                  <button
                    key={item.label}
                    onClick={item.onClick}
                    className="flex items-center gap-4 w-full p-4 hover:bg-white/[0.03] transition-colors"
                  >
                    <div className={`p-2.5 rounded-xl ${item.bg}`}>
                      <item.icon className={`w-5 h-5 ${item.color}`} />
                    </div>
                    <span className="flex-1 text-left text-gray-200 font-medium">{item.label}</span>
                    {'subtitle' in item && item.subtitle && (
                      <span className="text-sm text-gray-500">{item.subtitle}</span>
                    )}
                    <ChevronRight className="w-4 h-4 text-gray-600" />
                  </button>
                ))}
              </Card>
            </div>
          ))}
        </div>

        {/* Logout */}
        <div className="mt-8 animate-fadeInUp" style={{ animationDelay: '400ms' }}>
          <Button
            variant="ghost"
            onClick={handleLogout}
            className="w-full justify-center text-red-400 hover:bg-red-500/10 border border-red-500/20"
            leftIcon={<LogOut className="w-5 h-5" />}
          >
            {tAuth('logout')}
          </Button>
        </div>

        {/* Version */}
        <p className="text-center text-xs text-gray-600 mt-6">
          {t('version')} 1.0.0
        </p>
      </div>
    </div>
  );
}
