'use client';

import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export function Card({ children, className = '', onClick }: CardProps) {
  return (
    <div
      className={`rounded-2xl bg-gradient-to-b from-[#0A0F1E] to-[#111827] border border-white/10 p-4 shadow-lg ${
        onClick ? 'cursor-pointer hover:border-white/20 transition-all' : ''
      } ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
}
