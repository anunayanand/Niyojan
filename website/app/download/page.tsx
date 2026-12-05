import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Smartphone,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  Clock,
  Info,
} from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { SectionHeading } from '@/components/marketing/SectionHeading';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { DownloadButton } from '@/components/brand/DownloadButton';
import { DOWNLOAD_CONFIG } from '@/lib/download-config';

export const metadata: Metadata = {
  title: 'Download Android App',
  description:
    'Download the Niyojan Android application APK, view release notes, version details, and installation guidance.',
};

export default function DownloadPage() {
  const isAvailable = Boolean(DOWNLOAD_CONFIG.apkUrl);

  return (
    <section className="bg-surface-bg pt-28 pb-16 sm:pt-32 sm:pb-24">
      <PageContainer>
        <SectionHeading
          eyebrow="Android Application"
          title="Download Niyojan for Android"
          description="Manage your workforce, attendance, worker wages, client billing, and reports directly from your Android phone."
        />

        <div className="mx-auto mt-10 grid max-w-4xl gap-6 lg:grid-cols-12">
          <Card className="p-6 sm:p-8 lg:col-span-7">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-light-blue text-primary">
                  <Smartphone className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-navy">Niyojan Android APK</h2>
                  <p className="text-xs text-secondary-text">
                    Version {DOWNLOAD_CONFIG.appVersion} • {DOWNLOAD_CONFIG.minAndroidVersion}
                  </p>
                </div>
              </div>
              <Badge variant={isAvailable ? 'success' : 'warning'}>
                {isAvailable ? 'Available' : 'Coming Soon'}
              </Badge>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-border bg-surface-bg p-4 text-xs sm:grid-cols-3">
              <div>
                <p className="text-secondary-text">Version</p>
                <p className="mt-0.5 font-bold text-navy">{DOWNLOAD_CONFIG.appVersion}</p>
              </div>
              <div>
                <p className="text-secondary-text">Release Date</p>
                <p className="mt-0.5 font-bold text-navy">{DOWNLOAD_CONFIG.releaseDate}</p>
              </div>
              <div>
                <p className="text-secondary-text">Package</p>
                <p className="mt-0.5 font-bold text-navy">{DOWNLOAD_CONFIG.fileSize}</p>
              </div>
            </div>

            {!isAvailable ? (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#F3D8A8] bg-[#FEF6E7] p-4 text-xs text-[#91590E]">
                <Clock className="mt-0.5 h-4 w-4 shrink-0" />
                <p>
                  The Android APK download link is not configured yet. Once a release build is
                  published in <code className="font-mono">lib/download-config.ts</code>, the
                  direct download button will become active here.
                </p>
              </div>
            ) : null}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <DownloadButton
                label="Download Niyojan.apk"
                size="lg"
                directDownload
                className="flex-1"
              />
              <Link
                href="/demo/"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-white px-5 text-sm font-semibold text-navy hover:bg-light-blue"
              >
                Try Web Demo
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 border-t border-border pt-6">
              <h3 className="text-sm font-bold text-navy">Release Notes</h3>
              <ul className="mt-3 space-y-2">
                {DOWNLOAD_CONFIG.releaseNotes.map((note) => (
                  <li key={note} className="flex items-start gap-2 text-xs text-main-text sm:text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>

          <Card className="p-6 sm:p-8 lg:col-span-5 bg-white">
            <div className="flex items-center gap-2.5 text-navy">
              <Info className="h-5 w-5 text-primary" />
              <h2 className="text-base font-bold">Android Installation Guide</h2>
            </div>

            <ol className="mt-4 space-y-4 text-sm text-secondary-text">
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-light-blue text-xs font-bold text-primary">
                  1
                </span>
                <span>Tap <strong>Download Niyojan.apk</strong> to save the installer to your Android device.</span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-light-blue text-xs font-bold text-primary">
                  2
                </span>
                <span>Open the downloaded <code className="font-mono text-xs text-navy">Niyojan.apk</code> file from your browser or Downloads app.</span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-light-blue text-xs font-bold text-primary">
                  3
                </span>
                <span>If prompted by Android, allow installation from your browser / file manager, then tap <strong>Install</strong>.</span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-light-blue text-xs font-bold text-primary">
                  4
                </span>
                <span>Launch Niyojan, create or sign in to your administrator account, and set your 4-digit security PIN.</span>
              </li>
            </ol>

            <div className="mt-6 rounded-xl border border-border bg-light-blue/70 p-4 text-xs text-navy">
              <div className="flex items-center gap-2 font-semibold">
                <ShieldCheck className="h-4 w-4 text-primary" />
                <span>Minimum Requirement</span>
              </div>
              <p className="mt-1 text-secondary-text">
                {DOWNLOAD_CONFIG.minAndroidVersion}. Offline attendance works locally even when
                field connectivity is unavailable.
              </p>
            </div>
          </Card>
        </div>
      </PageContainer>
    </section>
  );
}
