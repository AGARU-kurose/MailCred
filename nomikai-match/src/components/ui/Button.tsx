'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'gradient';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  children: React.ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  children,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const baseStyles = `
    relative inline-flex items-center justify-center font-semibold 
    transition-all duration-200 ease-out
    disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
    focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050816]
  `;
  
  const variantStyles = {
    primary: `
      rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 
      text-white shadow-lg shadow-emerald-500/25
      hover:from-emerald-400 hover:to-emerald-500 hover:shadow-emerald-500/40
      active:scale-[0.98] active:shadow-emerald-500/20
    `,
    secondary: `
      rounded-2xl bg-white/5 border border-white/10 
      text-gray-100 backdrop-blur-sm
      hover:bg-white/10 hover:border-white/20
      active:scale-[0.98]
    `,
    ghost: `
      rounded-xl text-gray-100 
      hover:bg-white/5
      active:bg-white/10
    `,
    danger: `
      rounded-2xl bg-gradient-to-r from-red-500 to-red-600 
      text-white shadow-lg shadow-red-500/25
      hover:from-red-400 hover:to-red-500 hover:shadow-red-500/40
      active:scale-[0.98]
    `,
    gradient: `
      rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500
      text-white shadow-lg shadow-emerald-500/25
      hover:shadow-emerald-500/40 hover:brightness-110
      active:scale-[0.98]
    `,
  };

  const sizeStyles = {
    sm: 'px-4 py-2 text-sm gap-1.5',
    md: 'px-5 py-2.5 text-sm gap-2',
    lg: 'px-6 py-3.5 text-base gap-2',
  };

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <>
          {leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
          {children}
          {rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
        </>
      )}
    </button>
  );
}
