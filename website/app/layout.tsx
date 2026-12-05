import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { MotionProvider } from '@/components/brand/MotionProvider';
import { BRAND } from '@/lib/constants';

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.domain),
  title: {
    default: 'Niyojan — Workforce and Financial Management',
    template: '%s | Niyojan',
  },
  description:
    'Every worker, every site, every payment. Manage workforce attendance, wages, advances, billing, expenses and financial reports with Niyojan.',
  openGraph: {
    type: 'website',
    title: 'Niyojan — Workforce and Financial Management',
    description:
      'Every worker, every site, every payment. One clear picture of your business.',
    siteName: 'Niyojan',
    images: [{ url: '/logo/logo.png', width: 512, height: 512, alt: 'Niyojan' }],
  },
  icons: {
    icon: '/icon.png',
    apple: '/icon.png',
  },
  alternates: {
    canonical: '/',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans text-main-text antialiased selection:bg-primary/15 selection:text-navy">
        <MotionProvider>
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
