/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sand: {
          50: '#FAF8F4',
          100: '#F4F1EA',
          200: '#E8E2D5',
          300: '#D5CCB9',
          400: '#B8AC94',
        },
        olive: {
          50: '#F2F5F0',
          100: '#E1E8DD',
          200: '#C4D1BD',
          300: '#9EB394',
          400: '#75906A',
          500: '#556B4C',
          600: '#3D4D39',
          700: '#313E2D',
          800: '#273124',
          900: '#1D241B',
        },
        lab: {
          dark: '#141714',
          surface: '#1C201B',
          border: '#2C332B',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
}
