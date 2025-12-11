'use client';

import React from 'react';

interface SkeletonProps {
  className?: string;
  variant?: 'default' | 'circular' | 'text';
}

export function Skeleton({ className = '', variant = 'default' }: SkeletonProps) {
  const variantStyles = {
    default: 'rounded-2xl',
    circular: 'rounded-full',
    text: 'rounded-lg',
  };

  return (
    <div
      className={`
        relative overflow-hidden
        bg-gradient-to-r from-white/[0.03] via-white/[0.06] to-white/[0.03]
        ${variantStyles[variant]}
        ${className}
      `}
    >
      <div className="absolute inset-0 shimmer" />
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="rounded-3xl bg-gradient-to-br from-white/[0.05] to-white/[0.02] border border-white/[0.05] p-5 space-y-4">
      <div className="flex items-center gap-3">
        <Skeleton variant="circular" className="w-12 h-12" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-3 w-20" />
        </div>
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
      <div className="flex gap-2 pt-2">
        <Skeleton className="h-7 w-16 rounded-full" />
        <Skeleton className="h-7 w-20 rounded-full" />
        <Skeleton className="h-7 w-14 rounded-full" />
      </div>
    </div>
  );
}

export function MessageSkeleton() {
  return (
    <div className="flex items-center gap-3 p-4">
      <Skeleton variant="circular" className="w-14 h-14" />
      <div className="flex-1 space-y-2">
        <div className="flex justify-between">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-3 w-12" />
        </div>
        <Skeleton className="h-4 w-full" />
      </div>
    </div>
  );
}
