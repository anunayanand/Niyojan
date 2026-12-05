import React from 'react';
import Link from 'next/link';
import { Download, ArrowRight } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { BRAND, NAV_LINKS } from '@/lib/constants';
import { PageContainer } from './PageContainer';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-surface-bg py-12 sm:py-16 no-print">
      <PageContainer>
        <div className="clay-card p-6 sm:p-10">
          {/* Top Brand + Quick Action Strip */}
          <div className="flex flex-col justify-between gap-6 border-b border-border pb-8 lg:flex-row lg:items-center">
            <div className="max-w-md space-y-2.5">
              <Link href="/" className="inline-block">
                <Logo variant="wordmark" size="md" />
              </Link>
              <p className="text-sm font-semibold text-navy">{BRAND.tagline}</p>
              <p className="text-xs leading-relaxed text-secondary-text sm:text-sm">
                {BRAND.description}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center shrink-0">
              <Link
                href="/download/"
                className="clay-btn-primary inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold sm:text-sm"
              >
                <Download className="h-4 w-4" />
                <span>Download App</span>
              </Link>
              <Link
                href="/demo/"
                className="clay-btn-secondary inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold sm:text-sm"
              >
                <span>Open Demo</span>
                <ArrowRight className="h-3.5 w-3.5 text-primary" />
              </Link>
            </div>
          </div>

          {/* Compact Link Columns */}
          <div className="mt-8 grid grid-cols-2 gap-8 sm:grid-cols-3">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-navy">
                Navigation
              </h3>
              <ul className="mt-3 space-y-2">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-xs sm:text-sm text-secondary-text transition-colors hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-navy">
                Product
              </h3>
              <ul className="mt-3 space-y-2">
                <li>
                  <Link
                    href="/download/"
                    className="text-xs sm:text-sm text-secondary-text transition-colors hover:text-primary"
                  >
                    Android APK
                  </Link>
                </li>
                <li>
                  <Link
                    href="/demo/"
                    className="text-xs sm:text-sm text-secondary-text transition-colors hover:text-primary"
                  >
                    Interactive Demo
                  </Link>
                </li>
                <li>
                  <Link
                    href="/features/"
                    className="text-xs sm:text-sm text-secondary-text transition-colors hover:text-primary"
                  >
                    All Features
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-navy">
                Information
              </h3>
              <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 sm:block sm:space-y-2">
                <li>
                  <Link
                    href="/about/#privacy"
                    className="text-xs sm:text-sm text-secondary-text transition-colors hover:text-primary"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/about/#terms"
                    className="text-xs sm:text-sm text-secondary-text transition-colors hover:text-primary"
                  >
                    Terms of Use
                  </Link>
                </li>
                <li>
                  <Link
                    href="/faq/"
                    className="text-xs sm:text-sm text-secondary-text transition-colors hover:text-primary"
                  >
                    FAQ
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Legal Strip */}
          <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-border pt-6 text-xs text-secondary-text sm:flex-row sm:items-center">
            <p>© {currentYear} Niyojan. All rights reserved.</p>
            <p>Workforce, Attendance &amp; Financial Management</p>
          </div>
        </div>
      </PageContainer>
    </footer>
  );
}
