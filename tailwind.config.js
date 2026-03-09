/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        solar: {
          gold: {
            300: '#93c5fd',
            400: '#60a5fa',
            500: '#3b82f6',
            600: '#2563eb',
          }
        }
      },
      fontFamily: {
        hebrew: ['Heebo', 'Arial Hebrew', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
