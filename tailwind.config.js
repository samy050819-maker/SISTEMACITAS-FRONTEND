/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        sapphire: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
          950: '#172554',
        },
        clinical: {
          canvas: '#f8fafc',
          surface: '#ffffff',
          container: '#eaedff',
          'container-low': '#f2f3ff',
          'container-high': '#e2e7ff',
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
          950: '#1e1b4b',
        },
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(30, 64, 175, 0.04), 0 1px 2px -1px rgba(30, 64, 175, 0.02)',
        elevated: '0 10px 15px -3px rgba(30, 64, 175, 0.07), 0 4px 6px -4px rgba(30, 64, 175, 0.04)',
        bento: '0 25px 60px -15px rgba(15, 23, 42, 0.12), 0 0 0 1px rgba(226, 232, 240, 0.8)',
        'glow-sapphire': '0 10px 30px -10px rgba(37, 99, 235, 0.45)',
      },
    },
  },
  plugins: [],
}
