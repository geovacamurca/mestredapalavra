/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 950: '#101d32', 900: '#16263e', 800: '#203652' },
        gold: { 400: '#dfbd78', 500: '#cba45c', 600: '#ac8340' },
        cream: '#f7f5f0',
      },
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'], serif: ['Georgia', 'serif'] },
      boxShadow: { soft: '0 12px 40px rgba(24, 39, 61, 0.08)' },
    },
  },
  plugins: [],
}
