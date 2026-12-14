/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        display: ['"Bricolage Grotesque"', '"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        ivory: {
          50: '#FFFBF2',
          100: '#FFF4DE',
          200: '#FDE8C4',
          300: '#F5D5A3',
        },
        midnight: {
          950: '#131728',
          900: '#1C223B',
          800: '#252D4D',
          700: '#313C63',
        },
      },
    },
  },
  plugins: [],
};
