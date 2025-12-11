'use client';

import React from 'react';

interface ChipProps {
  children: React.ReactNode;
  variant?: 'default' | 'active' | 'success' | 'warning' | 'error';
  size?: 'sm' | 'md';
  onClick?: () => void;
  className?: string;
}

export function Chip({
  children,
  variant = 'default',
  size = 'md',
  onClick,
  className = '',
}: ChipProps) {
  const variantStyles = {
    default: 'bg-white/5 border-white/10 text-gray-200',
    active: 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400',
    success: 'bg-green-500/20 border-green-500/30 text-green-400',
    warning: 'bg-orange-500/20 border-orange-500/30 text-orange-400',
    error: 'bg-red-500/20 border-red-500/30 text-red-400',
  };

  const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-xs',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border ${variantStyles[variant]} ${sizeStyles[size]} ${
        onClick ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''
      } ${className}`}
      onClick={onClick}
    >
      {children}
    </span>
  );
}
