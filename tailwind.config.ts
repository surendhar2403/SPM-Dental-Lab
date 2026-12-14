import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#091a20",
          900: "#0c2229",
          800: "#12303a",
          700: "#1b4450",
          600: "#2a5b69",
        },
        porcelain: "#f3f6f7",
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        panel: "0 1px 2px rgba(12, 34, 41, 0.06), 0 8px 24px -12px rgba(12, 34, 41, 0.18)",
      },
    },
  },
  plugins: [],
};

export default config;
