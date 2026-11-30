/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: '#0f1b3d', 700: '#1c2d63', 800: '#14224d', 900: '#0b1430' },
        brand: { 50: '#f4f1ff', 100: '#e9e3ff', 200: '#d3c8ff', 500: '#7c5cff', 600: '#6d4aff', 700: '#5a39e0' },
      },
      boxShadow: {
        soft: '0 6px 24px -8px rgba(15, 27, 61, 0.18)',
        lift: '0 14px 36px -12px rgba(109, 74, 255, 0.35)',
      },
      fontFamily: {
        sans: ['ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
