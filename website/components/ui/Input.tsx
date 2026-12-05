import React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div className="space-y-1.5">
        {label ? (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold text-main-text"
          >
            {label}
          </label>
        ) : null}
        <input
          id={inputId}
          ref={ref}
          className={cn(
            'h-10 w-full rounded-xl border border-border bg-white px-3.5 text-sm text-main-text placeholder:text-secondary-text/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 disabled:bg-surface-bg',
            error && 'border-danger focus:border-danger focus:ring-danger/15',
            className
          )}
          {...props}
        />
        {error ? <p className="text-xs font-medium text-danger">{error}</p> : null}
      </div>
    );
  }
);
Input.displayName = 'Input';
