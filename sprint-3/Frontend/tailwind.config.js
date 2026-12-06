/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          bg: '#F8FAFC',
          card: '#FFFFFF',
          border: '#E2E8F0',
          indigo: '#4F46E5',
          emerald: '#10B981',
        },
      },
    },
  },
  plugins: [],
};
