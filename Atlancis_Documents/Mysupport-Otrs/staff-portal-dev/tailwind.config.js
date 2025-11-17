/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html','./src/**/*.{js,ts,jsx,tsx}'],
  theme: { 
    extend: {
      colors: {
        primary: {
          DEFAULT: '#292563',
          dark: '#292563',
        },
        accent: {
          DEFAULT: '#FBAB04',
          yellow: '#FBAB04',
          hover: '#e09a03',
        },
        grey: {
          light: '#eae8e8',
          medium: '#a3a3a3',
          dark: '#6b7280',
        },
        neutral: {
          light: '#eae8e8',
          medium: '#a3a3a3',
          dark: '#6b7280',
        }
      },
      borderRadius: {
        'input': '8px',
        'button': '8px',
        'card': '10px',
      },
      spacing: {
        'input-x': '20px',
        'input-y': '14px',
      }
    } 
  },
  plugins: []
}
