/** @type {import("tailwindcss").Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      colors: {
        uptcYellow: '#FFD700',
        uptcYellowHover: '#E6C200',
        uptcBlack: '#0a0a0a',
        uptcDarkGray: '#1a1a1a',
        uptcBorder: '#333333',
      },
      fontFamily: {
        sans: ['Inter', 'Roboto', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
