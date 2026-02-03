/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      colors: {
        primary: {
          DEFAULT: '#2E7D32',
          dark: '#1B5E20'
        },
        accent: {
          DEFAULT: '#81C784',
          dark: '#66BB6A'
        },
        expense: {
          DEFAULT: '#C62828',
          dark: '#8E0000'
        },
        themeBg: '#F1F8E9'
      }
    }
  },
  darkMode: 'class',
  plugins: []
};