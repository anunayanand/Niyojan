/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primaryNavy: '#173B70',
        primaryBlue: '#2563EB',
        secondaryBlue: '#4F83E9',
        lightBlue: '#F2F7FF',
        softBlueSurface: '#E8F0FE',
        mainBackground: '#F7F9FC',
        white: '#FFFFFF',
        primaryText: '#172B4D',
        secondaryText: '#64748B',
        border: '#E2E8F0',
        success: '#15803D',
        successBg: '#ECFDF3',
        warning: '#B45309',
        warningBg: '#FFF7E6',
        error: '#DC2626',
        errorBg: '#FEF2F2',
      },
      fontFamily: {
        sans: ['System', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
      },
    },
  },
  plugins: [],
};
