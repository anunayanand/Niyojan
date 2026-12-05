import React from 'react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        'max-w-2xl space-y-3',
        align === 'center' ? 'mx-auto text-center' : 'text-left',
        className
      )}
    >
      {eyebrow ? <Badge variant="blue">{eyebrow}</Badge> : null}
      <h2 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl lg:text-4xl">
        {title}
      </h2>
      {description ? (
        <p className="text-sm leading-relaxed text-secondary-text sm:text-base">
          {description}
        </p>
      ) : null}
    </div>
  );
}
