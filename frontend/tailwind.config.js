/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          500: '#4f46e5',
          600: '#3b48e0',
          700: '#2e38b8',
          900: '#1e1b4b',
        },
        violetx: {
          500: '#7c3aed',
          600: '#6d28d9',
        },
      },
      boxShadow: {
        soft: '0 8px 30px rgba(37, 99, 235, 0.08)',
        card: '0 4px 20px rgba(15, 23, 42, 0.05)',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        fadeInUp: 'fadeInUp 0.35s ease-out',
      },
    },
  },
  plugins: [],
};
