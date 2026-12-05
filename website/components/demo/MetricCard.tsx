import React from 'react';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  label: string;
  value: string;
  sublabel?: string;
  icon: React.ReactNode;
  iconBgClass?: string;
  valueClass?: string;
}

export function MetricCard({
  label,
  value,
  sublabel,
  icon,
  iconBgClass = 'bg-light-blue text-primary',
  valueClass = 'text-navy',
}: MetricCardProps) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between gap-2">
        <span className={cn('inline-flex h-9 w-9 items-center justify-center rounded-xl', iconBgClass)}>
          {icon}
        </span>
      </div>
      <p className={cn('mt-3 text-xl font-bold tabular-nums', valueClass)}>{value}</p>
      <p className="mt-0.5 text-xs font-semibold text-main-text">{label}</p>
      {sublabel ? (
        <p className="mt-0.5 text-[11px] text-secondary-text">{sublabel}</p>
      ) : null}
    </Card>
  );
}
