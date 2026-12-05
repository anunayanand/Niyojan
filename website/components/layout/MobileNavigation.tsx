'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, ArrowRight } from 'lucide-react';
import { NAV_LINKS } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface MobileNavigationProps {
  open: boolean;
  onClose: () => void;
}

export function MobileNavigation({ open, onClose }: MobileNavigationProps) {
  const pathname = usePathname();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.98 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="pointer-events-auto mt-2.5 overflow-hidden rounded-3xl border border-border bg-white p-3.5 shadow-[0_24px_48px_-12px_rgba(23,59,112,0.22),inset_0_2px_4px_rgba(255,255,255,1)] lg:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
            {NAV_LINKS.map((link) => {
              const isActive =
                link.href === '/'
                  ? pathname === '/' || pathname === ''
                  : pathname.startsWith(link.href.replace(/\/$/, ''));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={onClose}
                  className={cn(
                    'flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-light-blue font-semibold text-primary shadow-[inset_0_1px_2px_rgba(23,59,112,0.06)]'
                      : 'text-main-text hover:bg-surface-bg'
                  )}
                >
                  <span>{link.label}</span>
                  <ArrowRight className="h-3.5 w-3.5 opacity-45" />
                </Link>
              );
            })}
            <div className="mt-2 border-t border-border pt-3">
              <Link
                href="/download/"
                onClick={onClose}
                className="clay-btn-primary flex w-full items-center justify-center gap-2 px-4 py-3 text-sm font-semibold"
              >
                <Download className="h-4 w-4" />
                <span>Download Niyojan</span>
              </Link>
            </div>
          </nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
