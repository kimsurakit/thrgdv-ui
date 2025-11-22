/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        charcoal: {
          DEFAULT: '#264653',
          100: '#080e11',
          200: '#0f1c22',
          300: '#172b32',
          400: '#1f3943',
          500: '#264653',
          600: '#3f7489',
          700: '#609db6',
          800: '#95bece',
          900: '#cadee7'
        },
        saffron: {
          DEFAULT: '#e9c46a',
          100: '#3b2c09',
          200: '#755912',
          300: '#b0851a',
          400: '#e0ad2e',
          500: '#e9c46a',
          600: '#edd086',
          700: '#f1dca4',
          800: '#f6e7c3',
          900: '#faf3e1'
        },
        'royal_blue_(web_color)': {
          DEFAULT: '#4e73df',
          100: '#091433',
          200: '#132766',
          300: '#1c3b99',
          400: '#254fcb',
          500: '#4e73df',
          600: '#728fe5',
          700: '#95abec',
          800: '#b8c7f2',
          900: '#dce3f9'
        }
      }
    }
  },
  plugins: [require('@tailwindcss/typography')]
}
