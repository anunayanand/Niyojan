import React from 'react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white p-8 text-center',
        className
      )}
    >
      {icon ? (
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-light-blue text-primary">
          {icon}
        </div>
      ) : null}
      <h3 className="text-base font-semibold text-navy">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-secondary-text">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
