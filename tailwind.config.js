/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Text"',
          '"SF Pro Display"',
          '"Inter"',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
        ],
        display: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Display"',
          '"Inter"',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
        ],
        mono: ['"SF Mono"', '"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        ivory: {
          50: '#F2F4F8',
          100: '#E7EBF2',
          200: '#DCE1EB',
          300: '#CBD2DF',
        },
        midnight: {
          950: '#06070B',
          900: '#10121B',
          800: '#181B28',
          700: '#262B3E',
        },
        apple: {
          blue: '#0071E3',
          blueHover: '#0077ED',
          darkBlue: '#0A84FF',
          ink: '#1D1D1F',
          secondary: '#6E6E73',
          tertiary: '#86868B',
          red: '#FF3B30',
          pink: '#FF2D55',
          green: '#34C759',
        },
      },
    },
  },
  plugins: [],
};
