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
          50: '#F5F5F7',
          100: '#EEEEF0',
          200: '#E5E5EA',
          300: '#D1D1D6',
        },
        midnight: {
          950: '#000000',
          900: '#1C1C1E',
          800: '#2C2C2E',
          700: '#3A3A3C',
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
