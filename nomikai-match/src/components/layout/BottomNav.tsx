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
    <nav className="fixed bottom-0 left-0 right-0 z-40">
      {/* Gradient blur background */}
      <div className="absolute inset-0 bg-[#050816]/80 backdrop-blur-xl border-t border-white/[0.05]" />
      
      {/* Nav content */}
      <div className="relative flex items-center justify-around h-20 max-w-lg mx-auto px-2 pb-safe">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          const Icon = item.icon;
          const showBadge = item.href === '/messages' && unreadMessages > 0;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`
                relative flex flex-col items-center justify-center 
                flex-1 h-full py-2
                transition-all duration-300
              `}
            >
              {/* Active indicator glow */}
              {isActive && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-1 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50" />
              )}
              
              {/* Icon container */}
              <div
                className={`
                  relative flex items-center justify-center
                  w-12 h-12 rounded-2xl
                  transition-all duration-300
                  ${isActive 
                    ? 'bg-emerald-500/15 shadow-lg shadow-emerald-500/20' 
                    : 'hover:bg-white/5'
                  }
                `}
              >
                <Icon 
                  className={`
                    w-5 h-5 transition-all duration-300
                    ${isActive ? 'text-emerald-400 scale-110' : 'text-gray-400'}
                  `}
                />
                {showBadge && <Badge count={unreadMessages} />}
              </div>
              
              {/* Label */}
              <span 
                className={`
                  mt-1 text-[10px] font-medium transition-all duration-300
                  ${isActive ? 'text-emerald-400' : 'text-gray-500'}
                `}
              >
                {t(item.labelKey)}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
