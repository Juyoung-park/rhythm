/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#181314",
        muted: "#645c5e",
        line: "#dedada",
        edge: "#938a8c",
        surface: "#f4f3f3",
        brand: { DEFAULT: "#b0122b", dark: "#860c20", tint: "#f8e9ec" },
      },
      fontFamily: {
        display: ["var(--font-display)", "AppleMyungjo", "serif"],
        body: ["var(--font-body)", "Apple SD Gothic Neo", "Malgun Gothic", "sans-serif"],
      },
    },
  },
  plugins: [],
};
