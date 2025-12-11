'use client';

import React from 'react';
import { User } from 'lucide-react';

interface AvatarProps {
  src?: string | null;
  alt?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
  online?: boolean;
  verified?: boolean;
}

export function Avatar({ 
  src, 
  alt = 'Avatar', 
  size = 'md', 
  className = '',
  online,
  verified,
}: AvatarProps) {
  const sizeStyles = {
    xs: 'w-6 h-6',
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
    xl: 'w-20 h-20',
    '2xl': 'w-28 h-28',
  };

  const iconSizes = {
    xs: 'w-3 h-3',
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-7 h-7',
    xl: 'w-10 h-10',
    '2xl': 'w-14 h-14',
  };

  const indicatorSizes = {
    xs: 'w-1.5 h-1.5 border',
    sm: 'w-2 h-2 border',
    md: 'w-2.5 h-2.5 border-2',
    lg: 'w-3 h-3 border-2',
    xl: 'w-4 h-4 border-2',
    '2xl': 'w-5 h-5 border-2',
  };

  return (
    <div className={`relative inline-block ${className}`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          className={`
            ${sizeStyles[size]} 
            rounded-full object-cover 
            ring-2 ring-white/10
            shadow-lg shadow-black/20
          `}
        />
      ) : (
        <div
          className={`
            ${sizeStyles[size]} 
            rounded-full 
            bg-gradient-to-br from-white/10 to-white/5
            ring-2 ring-white/10 
            flex items-center justify-center
            shadow-lg shadow-black/20
          `}
        >
          <User className={`${iconSizes[size]} text-gray-400`} />
        </div>
      )}
      
      {/* Online indicator */}
      {online !== undefined && (
        <span 
          className={`
            absolute bottom-0 right-0 
            ${indicatorSizes[size]}
            rounded-full border-[#050816]
            ${online ? 'bg-emerald-500 shadow-lg shadow-emerald-500/50' : 'bg-gray-500'}
          `}
        />
      )}

      {/* Verified badge */}
      {verified && (
        <span 
          className={`
            absolute -bottom-0.5 -right-0.5 
            ${size === 'xs' || size === 'sm' ? 'w-3 h-3' : 'w-5 h-5'}
            rounded-full bg-emerald-500 
            flex items-center justify-center
            shadow-lg shadow-emerald-500/50
          `}
        >
          <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        </span>
      )}
    </div>
  );
}
