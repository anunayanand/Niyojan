import React from 'react';
import Link from 'next/link';
import { Download, ArrowRight } from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';

export function FinalCTA() {
  return (
    <section className="bg-navy py-20 text-white sm:py-24">
      <PageContainer>
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-wide text-secondary">
              Get Started
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Bring order to every site, worker, and rupee.
            </h2>
            <p className="mt-3 text-base text-white/75">
              Download the Android application for field use or test every workflow in the
              browser-only interactive demo.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center shrink-0">
            <Link
              href="/download/"
              className="clay-btn-primary inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold"
            >
              <Download className="h-4 w-4" />
              <span>Download Niyojan</span>
            </Link>

            <Link
              href="/demo/"
              className="clay-navy-card inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
            >
              <span>Explore interactive demo</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </PageContainer>
    </section>
  );
}
