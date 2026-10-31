import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#070B13",
          900: "#0B111E",
          800: "#131E33",
          700: "#1E2E4B",
          600: "#2B4066",
        },
        brand: {
          blue: "#1E40AF",
          teal: "#0D9488",
          saffron: "#F59E0B",
          green: "#16A34A",
          cyan: "#0284C7",
        },
      },
      fontFamily: {
        sans: ["system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "Noto Sans Devanagari", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
