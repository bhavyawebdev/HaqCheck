/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#F4F4EF',
        canvasBg: '#FAF9F5',
        graphite: '#191919',
        forest: {
          50: '#f0f7f4',
          100: '#dceee5',
          500: '#1e5a48',
          700: '#163e35',
          800: '#12362b',
          900: '#0e2921',
        },
        sage: '#e2ede7',
        borderMuted: '#e4e7e2',
      },
      fontFamily: {
        sans: ['"Schibsted Grotesk"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
