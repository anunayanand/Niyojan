import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold',
  {
    variants: {
      variant: {
        blue: 'bg-light-blue text-primary border border-[#D8E5FB]',
        navy: 'bg-[#E9EFF8] text-navy',
        success: 'bg-[#EAF8F1] text-success',
        warning: 'bg-[#FEF6E7] text-[#B87314]',
        danger: 'bg-[#FDECEC] text-danger',
        neutral: 'bg-surface-bg text-secondary-text border border-border',
      },
    },
    defaultVariants: {
      variant: 'blue',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
