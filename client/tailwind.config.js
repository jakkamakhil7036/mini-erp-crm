/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef4ff",
          100: "#d9e6ff",
          500: "#3f6fd8",
          600: "#3159bb",
          700: "#274696",
        },
      },
    },
  },
  plugins: [],
};
