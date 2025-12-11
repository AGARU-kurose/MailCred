'use client';

import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  variant?: 'default' | 'glass' | 'gradient' | 'elevated';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  animate?: boolean;
  style?: React.CSSProperties;
}

export function Card({ 
  children, 
  className = '', 
  onClick,
  variant = 'default',
  padding = 'md',
  animate = false,
  style,
}: CardProps) {
  const variantStyles = {
    default: `
      bg-gradient-to-br from-white/[0.07] to-white/[0.02]
      border border-white/[0.08]
      shadow-xl shadow-black/20
    `,
    glass: `
      bg-white/[0.03] backdrop-blur-xl
      border border-white/[0.08]
      shadow-xl shadow-black/20
    `,
    gradient: `
      bg-gradient-to-br from-[#0A0F1E] via-[#111827] to-[#0A0F1E]
      border border-white/[0.08]
      shadow-xl shadow-black/30
    `,
    elevated: `
      bg-gradient-to-br from-white/[0.08] to-white/[0.03]
      border border-white/10
      shadow-2xl shadow-black/40
    `,
  };

  const paddingStyles = {
    none: '',
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
  };

  return (
    <div
      className={`
        rounded-3xl 
        ${variantStyles[variant]}
        ${paddingStyles[padding]}
        ${onClick ? 'cursor-pointer transition-all duration-300 hover:border-white/20 hover:shadow-2xl hover:shadow-emerald-500/5 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99]' : ''}
        ${animate ? 'animate-fadeInUp' : ''}
        ${className}
      `}
      onClick={onClick}
      style={style}
    >
      {children}
    </div>
  );
}
