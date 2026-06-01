/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f5ff',
          100: '#e0ebff',
          200: '#c7dcff',
          300: '#9ec1ff',
          400: '#6b9cff',
          500: '#3b71fe',
          600: '#2551f5',
          700: '#1d3ee1',
          800: '#1e33b6',
          900: '#1e2f90',
        }
      }
    },
  },
  plugins: [],
}
