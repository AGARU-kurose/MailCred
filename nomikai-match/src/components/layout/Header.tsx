'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Bell } from 'lucide-react';
import { Badge } from '@/components/ui';

interface HeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  showNotification?: boolean;
  notificationCount?: number;
  rightContent?: React.ReactNode;
  transparent?: boolean;
  large?: boolean;
}

export function Header({
  title,
  subtitle,
  showBack = false,
  showNotification = false,
  notificationCount = 0,
  rightContent,
  transparent = false,
  large = false,
}: HeaderProps) {
  const router = useRouter();

  return (
    <header 
      className={`
        sticky top-0 z-30
        ${transparent 
          ? 'bg-transparent' 
          : 'bg-[#050816]/80 backdrop-blur-xl border-b border-white/[0.05]'
        }
      `}
    >
      <div className={`flex items-center justify-between px-4 ${large ? 'py-6' : 'py-4'}`}>
        <div className="flex items-center gap-3">
          {showBack && (
            <button
              onClick={() => router.back()}
              className="
                p-2 -ml-2 rounded-xl
                bg-white/5 hover:bg-white/10
                border border-white/10
                transition-all duration-200
                active:scale-95
              "
            >
              <ArrowLeft className="w-5 h-5 text-gray-300" />
            </button>
          )}
          <div>
            <h1 
              className={`
                font-semibold text-gray-100
                ${large ? 'text-2xl' : 'text-lg'}
              `}
            >
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {rightContent}
          {showNotification && (
            <button
              onClick={() => router.push('/notifications')}
              className="
                relative p-2.5 rounded-xl
                bg-white/5 hover:bg-white/10
                border border-white/10
                transition-all duration-200
                active:scale-95
              "
            >
              <Bell className="w-5 h-5 text-gray-300" />
              <Badge count={notificationCount} />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
