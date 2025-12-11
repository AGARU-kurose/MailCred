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
}

export function Header({
  title,
  subtitle,
  showBack = false,
  showNotification = false,
  notificationCount = 0,
  rightContent,
}: HeaderProps) {
  const router = useRouter();

  return (
    <header className="sticky top-0 bg-[#050816]/95 backdrop-blur-lg border-b border-white/5 z-30">
      <div className="flex items-center justify-between px-4 h-14">
        <div className="flex items-center gap-3">
          {showBack && (
            <button
              onClick={() => router.back()}
              className="p-1.5 -ml-1.5 rounded-full hover:bg-white/5 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-300" />
            </button>
          )}
          <div>
            <h1 className="text-lg font-semibold text-gray-100">{title}</h1>
            {subtitle && (
              <p className="text-xs text-gray-400">{subtitle}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {rightContent}
          {showNotification && (
            <button
              onClick={() => router.push('/notifications')}
              className="relative p-2 rounded-full hover:bg-white/5 transition-colors"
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
