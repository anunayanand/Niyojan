import React from 'react';
import Link from 'next/link';
import { Download, Clock } from 'lucide-react';
import { DOWNLOAD_CONFIG } from '@/lib/download-config';
import { Button, type ButtonProps } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

interface DownloadButtonProps {
  label?: string;
  size?: ButtonProps['size'];
  variant?: ButtonProps['variant'];
  className?: string;
  directDownload?: boolean;
}

export function DownloadButton({
  label = 'Download Niyojan',
  size = 'md',
  variant = 'primary',
  className,
  directDownload = false,
}: DownloadButtonProps) {
  const hasUrl = Boolean(DOWNLOAD_CONFIG.apkUrl);

  if (directDownload) {
    if (!hasUrl) {
      return (
        <Button
          variant={variant}
          size={size}
          disabled
          className={cn('cursor-not-allowed', className)}
        >
          <Clock className="h-4 w-4" />
          APK Coming Soon
        </Button>
      );
    }

    return (
      <a
        href={DOWNLOAD_CONFIG.apkUrl!}
        download="Niyojan.apk"
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
          variant === 'primary' && 'bg-primary text-white shadow-sm hover:bg-[#1D4ED8]',
          variant === 'navy' && 'bg-navy text-white shadow-sm hover:bg-[#112D57]',
          variant === 'outline' && 'border border-border bg-white text-navy hover:bg-surface-bg',
          size === 'sm' && 'h-9 px-3.5 text-xs',
          size === 'md' && 'h-11 px-5 text-sm',
          size === 'lg' && 'h-12 px-6 text-base',
          className
        )}
      >
        <Download className="h-4 w-4" />
        {label}
      </a>
    );
  }

  return (
    <Link
      href="/download/"
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
        variant === 'primary' && 'bg-primary text-white shadow-sm hover:bg-[#1D4ED8]',
        variant === 'navy' && 'bg-navy text-white shadow-sm hover:bg-[#112D57]',
        variant === 'outline' && 'border border-border bg-white text-navy hover:bg-surface-bg',
        size === 'sm' && 'h-9 px-3.5 text-xs',
        size === 'md' && 'h-11 px-5 text-sm',
        size === 'lg' && 'h-12 px-6 text-base',
        className
      )}
    >
      <Download className="h-4 w-4" />
      {label}
    </Link>
  );
}
