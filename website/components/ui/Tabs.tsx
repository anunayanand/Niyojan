import React from 'react';
import { cn } from '@/lib/utils';

interface TabItem {
  id: string;
  label: string;
}

interface TabsProps {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
}

export function Tabs({ items, activeId, onChange, className }: TabsProps) {
  return (
    <div
      className={cn(
        'inline-flex flex-wrap gap-1 rounded-xl border border-border bg-surface-bg p-1',
        className
      )}
      role="tablist"
    >
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={cn(
              'rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all',
              active
                ? 'bg-primary text-white shadow-sm'
                : 'text-secondary-text hover:text-navy'
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
