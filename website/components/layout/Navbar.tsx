'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Download } from 'lucide-react';
import { NAV_LINKS } from '@/lib/constants';
import { Logo } from '@/components/brand/Logo';
import { MobileNavigation } from './MobileNavigation';
import { cn } from '@/lib/utils';

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-6 no-print">
      <div className="mx-auto max-w-4xl">
        <div
          className={cn(
            'pointer-events-auto flex h-12 items-center justify-between gap-3 rounded-full px-3 transition-all duration-200 sm:h-13 sm:px-4',
            scrolled || mobileOpen ? 'nav-glass-scrolled' : 'nav-glass'
          )}
        >
          <Link
            href="/"
            aria-label="Niyojan Home"
            className="flex shrink-0 items-center rounded-full py-1 pl-0.5 pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Logo variant="wordmark" size="sm" />
          </Link>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const isActive =
                link.href === '/'
                  ? pathname === '/' || pathname === ''
                  : pathname.startsWith(link.href.replace(/\/$/, ''));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors duration-150',
                    isActive
                      ? 'bg-light-blue font-semibold text-primary'
                      : 'text-secondary-text hover:text-navy'
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/download/"
              className="hidden sm:inline-flex items-center gap-1.5 clay-btn-primary px-4 py-1.5 text-[13px] font-semibold"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-white text-navy transition-colors hover:bg-light-blue lg:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <MobileNavigation open={mobileOpen} onClose={() => setMobileOpen(false)} />
      </div>
    </header>
  );
}
