'use client';

import React from 'react';
import { BottomNav } from './BottomNav';

interface MainLayoutProps {
  children: React.ReactNode;
  showNav?: boolean;
}

export function MainLayout({ children, showNav = true }: MainLayoutProps) {
  return (
    <div className="min-h-screen bg-[#050816] mesh-gradient">
      <main className={showNav ? 'pb-24' : ''}>{children}</main>
      {showNav && <BottomNav />}
    </div>
  );
}
