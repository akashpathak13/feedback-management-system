/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{ts,tsx}',  // scan all your app files
    './components/**/*.{ts,tsx}',
  ],
  darkMode: 'class', // you can toggle dark mode using 'dark' class
  theme: {
    extend: {},
  },
  plugins: [],
};
