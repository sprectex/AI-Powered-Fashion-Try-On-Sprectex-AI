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
          DEFAULT: "#ffffff",
          surface: "#fff5f6",
          card: "#ffffff",
          elevated: "#fff1f2",
        },
        gold: {
          DEFAULT: "#e10600",
          bright: "#ff3b3b",
          dim: "#9b0000",
        },
      },
    },
  },
  plugins: ["@tailwindcss/forms"],
};
