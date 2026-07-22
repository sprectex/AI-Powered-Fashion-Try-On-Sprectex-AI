/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    fontFamily: {
      sans: ['"Plus Jakarta Sans"', "system-ui", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
      serif: ['"Plus Jakarta Sans"', "system-ui", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
    },
    extend: {
      colors: {
        secondaryBrown: "#8A8475",
        obsidian: {
          DEFAULT: "#0a0a0b",
          surface: "#111113",
          card: "#1a1a1e",
          elevated: "#222226",
        },
        gold: {
          DEFAULT: "#c5a059",
          bright: "#e8c872",
          dim: "#8a7340",
        },
      },
    },
  },
  plugins: ["@tailwindcss/forms"],
};
