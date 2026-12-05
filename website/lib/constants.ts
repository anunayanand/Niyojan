export const BRAND = {
  name: 'Niyojan',
  tagline: 'Every Worker. Every Day. Every Rupee.',
  description:
    'Manage your workforce, track attendance, handle payments and understand your business finances — all from one place.',
  domain: process.env.NEXT_PUBLIC_SITE_URL || 'https://niyojan.app',
  colors: {
    primaryNavy: '#173B70',
    primaryBlue: '#2563EB',
    secondaryBlue: '#4F83E9',
    lightBlue: '#F2F7FF',
    white: '#FFFFFF',
    mainText: '#172033',
    secondaryText: '#7B8496',
    border: '#E8EDF5',
    success: '#16A36A',
    warning: '#E99A27',
    danger: '#DC5252',
  },
} as const;

export const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Features', href: '/features/' },
  { label: 'Interactive Demo', href: '/demo/' },
  { label: 'About', href: '/about/' },
  { label: 'FAQ', href: '/faq/' },
] as const;
