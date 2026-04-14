/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#ef4444",
        slate: {
          950: '#020617',
          900: '#0b0f1a',
          800: '#1e293b',
        }
      },
    },
  },
  plugins: [],
}   