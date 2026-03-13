/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Poppins", "Segoe UI", "sans-serif"],
      },
      colors: {
        brand: {
          50: "#eaf0ff",
          100: "#d3ddff",
          200: "#a8bbff",
          300: "#7e98ff",
          400: "#4f6df6",
          500: "#1d44f2",
          600: "#1738d7",
          700: "#142dae",
          800: "#13298a",
          900: "#142868",
        },
        accent: {
          400: "#37c94a",
          500: "#23b63d",
          600: "#189733",
        },
      },
      boxShadow: {
        soft: "0 12px 30px rgba(15, 39, 94, 0.12)",
        card: "0 10px 24px rgba(15, 39, 94, 0.08)",
      },
      backgroundImage: {
        "brand-gradient":
          "linear-gradient(120deg, #1d44f2 0%, #215ff7 35%, #23b63d 100%)",
        "hero-gradient":
          "linear-gradient(90deg, rgba(29,68,242,0.72) 0%, rgba(33,95,247,0.52) 45%, rgba(35,182,61,0.54) 100%)",
      },
    },
  },
  plugins: [],
};
