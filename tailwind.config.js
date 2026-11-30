/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        shopify: {
          green: '#008060',
          'green-dark': '#004c3f',
          'green-light': '#95c9b4',
          'green-hover': '#006e52',
          surface: '#f6f6f7',
          'surface-dark': '#1a1a1a',
          border: '#e1e3e5',
          text: '#202223',
          'text-subdued': '#6d7175',
          critical: '#d72c0d',
          warning: '#ffc453',
          success: '#008060',
          highlight: '#5bcdda',
          info: '#00a0ac',
        }
      },
      fontFamily: {
        shopify: ['-apple-system', 'BlinkMacSystemFont', 'San Francisco', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
