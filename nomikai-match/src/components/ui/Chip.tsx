'use client';

import React from 'react';

interface ChipProps {
  children: React.ReactNode;
  variant?: 'default' | 'active' | 'success' | 'warning' | 'error' | 'info';
  size?: 'sm' | 'md';
  onClick?: () => void;
  icon?: React.ReactNode;
  className?: string;
}

export function Chip({
  children,
  variant = 'default',
  size = 'md',
  onClick,
  icon,
  className = '',
}: ChipProps) {
  const variantStyles = {
    default: `
      bg-white/[0.05] border-white/10 text-gray-300
      hover:bg-white/[0.08] hover:border-white/15
    `,
    active: `
      bg-emerald-500/15 border-emerald-500/30 text-emerald-400
      shadow-sm shadow-emerald-500/10
    `,
    success: `
      bg-green-500/15 border-green-500/30 text-green-400
      shadow-sm shadow-green-500/10
    `,
    warning: `
      bg-amber-500/15 border-amber-500/30 text-amber-400
      shadow-sm shadow-amber-500/10
    `,
    error: `
      bg-red-500/15 border-red-500/30 text-red-400
      shadow-sm shadow-red-500/10
    `,
    info: `
      bg-blue-500/15 border-blue-500/30 text-blue-400
      shadow-sm shadow-blue-500/10
    `,
  };

  const sizeStyles = {
    sm: 'px-2.5 py-1 text-xs gap-1',
    md: 'px-3.5 py-1.5 text-xs gap-1.5 font-medium',
  };

  return (
    <span
      className={`
        inline-flex items-center rounded-full border 
        transition-all duration-200
        ${variantStyles[variant]} 
        ${sizeStyles[size]} 
        ${onClick ? 'cursor-pointer active:scale-95' : ''}
        ${className}
      `}
      onClick={onClick}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
    </span>
  );
}
