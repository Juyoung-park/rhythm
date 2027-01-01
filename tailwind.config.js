/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1f1719",
        muted: "#6a5d60",
        line: "#ddd3d4",
        edge: "#938488",
        surface: "#faf4f3",
        brand: { DEFAULT: "#8c1027", dark: "#650a1b", tint: "#f8e9ea" },
        rose: "#f4dad6",
      },
      // 모서리는 어디서나 같게 한다.
      borderRadius: { DEFAULT: "2px", md: "2px", lg: "2px" },
      fontFamily: {
        display: ["var(--font-display)", "AppleMyungjo", "serif"],
        body: ["var(--font-body)", "Apple SD Gothic Neo", "Malgun Gothic", "sans-serif"],
      },
    },
  },
  plugins: [],
};
