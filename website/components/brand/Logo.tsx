import React from 'react';
import { cn } from '@/lib/utils';

interface LogoProps {
  variant?: 'icon' | 'wordmark';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function Logo({ variant = 'wordmark', size = 'md', className }: LogoProps) {
  const iconDimensions =
    size === 'sm' ? 'h-8 w-8 rounded-lg' : size === 'lg' ? 'h-12 w-12 rounded-2xl' : 'h-9 w-9 rounded-xl';

  const textSize =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <span
        className={cn(
          'inline-flex shrink-0 items-center justify-center overflow-hidden bg-white shadow-sm ring-1 ring-border',
          iconDimensions
        )}
      >
        <img
          src="/logo/logo.png"
          alt="Niyojan logo"
          className="h-full w-full object-cover"
        />
      </span>
      {variant === 'wordmark' ? (
        <span className="flex flex-col leading-none">
          <span className={cn('font-bold tracking-tight text-navy', textSize)}>
            Niyojan
          </span>
        </span>
      ) : null}
    </span>
  );
}
