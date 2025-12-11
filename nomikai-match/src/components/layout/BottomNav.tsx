'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, MessageCircle, User } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui';

interface NavItem {
  href: string;
  icon: React.ElementType;
  labelKey: string;
}

const navItems: NavItem[] = [
  { href: '/home', icon: Home, labelKey: 'home' },
  { href: '/explore', icon: Search, labelKey: 'explore' },
  { href: '/messages', icon: MessageCircle, labelKey: 'messages' },
  { href: '/mypage', icon: User, labelKey: 'mypage' },
];

interface BottomNavProps {
  unreadMessages?: number;
}

export function BottomNav({ unreadMessages = 0 }: BottomNavProps) {
  const pathname = usePathname();
  const t = useTranslations('nav');

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[#050816]/95 backdrop-blur-lg border-t border-white/10 pb-safe z-40">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          const Icon = item.icon;
          const showBadge = item.href === '/messages' && unreadMessages > 0;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center flex-1 h-full transition-all ${
                isActive ? 'text-emerald-400' : 'text-gray-400'
              }`}
            >
              <div
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all relative ${
                  isActive ? 'bg-white/10' : ''
                }`}
              >
                <Icon className="w-5 h-5" />
                {isActive && (
                  <span className="text-xs font-medium">{t(item.labelKey)}</span>
                )}
                {showBadge && <Badge count={unreadMessages} />}
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
