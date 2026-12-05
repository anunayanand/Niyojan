import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
    './data/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: '#173B70',
        primary: '#2563EB',
        secondary: '#4F83E9',
        'light-blue': '#F2F7FF',
        'surface-bg': '#F7F9FD',
        'main-text': '#172033',
        'secondary-text': '#7B8496',
        border: '#E8EDF5',
        success: '#16A36A',
        warning: '#E99A27',
        danger: '#DC5252',
      },
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 2px 12px -2px rgba(23, 59, 112, 0.06), 0 1px 3px 0 rgba(23, 32, 51, 0.04)',
        elevated: '0 16px 40px -8px rgba(23, 59, 112, 0.14), 0 4px 14px -2px rgba(23, 32, 51, 0.06)',
        glass: '0 8px 32px -4px rgba(23, 59, 112, 0.12), inset 0 1px 0 0 rgba(255, 255, 255, 0.85)',
        'glow-blue': '0 20px 50px -12px rgba(37, 99, 235, 0.25)',
      },
      borderRadius: {
        card: '20px',
      },
    },
  },
  plugins: [],
};

export default config;
