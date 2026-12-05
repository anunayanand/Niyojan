'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FAQItem {
  question: string;
  answer: string;
  tag?: string;
}

export function FAQAccordion({ items }: { items: FAQItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.question}
            className="clay-card overflow-hidden"
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
            >
              <span className="text-sm font-semibold text-navy sm:text-base">
                {item.question}
              </span>
              <ChevronDown
                className={cn(
                  'h-4 w-4 shrink-0 text-secondary-text transition-transform duration-200',
                  isOpen && 'rotate-180 text-primary'
                )}
              />
            </button>

            {isOpen ? (
              <div className="border-t border-border bg-surface-bg/60 px-5 py-4 text-sm leading-relaxed text-secondary-text">
                {item.answer}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
