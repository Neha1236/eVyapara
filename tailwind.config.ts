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
        background: "#ffffff",
        foreground: "#0f172a",
        // Royal Blue Primary
        royal: {
          50: "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#93c5fd",
          400: "#60a5fa",
          500: "#3b82f6",
          600: "#2563eb", // Primary Action
          700: "#1d4ed8",
          800: "#1e40af",
          900: "#1e3a8a",
        },
        // Light Blue Surfaces
        surface: {
          light: "#f8fafc",
          blue: "#f0f9ff",
          blueBorder: "#bae6fd",
        },
        // Yellow Accent
        accent: {
          yellow: "#f59e0b",
          yellowLight: "#fef3c7",
          yellowDark: "#b45309",
          yellowBorder: "#fde047",
        },
        zone: {
          1: {
            bg: "#fef2f2",
            text: "#991b1b",
            border: "#fecaca",
            solid: "#dc2626",
          },
          2: {
            bg: "#fffbeb",
            text: "#92400e",
            border: "#fde68a",
            solid: "#d97706",
          },
          3: {
            bg: "#f0f9ff",
            text: "#075985",
            border: "#bae6fd",
            solid: "#0284c7",
          },
          4: {
            bg: "#ecfdf5",
            text: "#065f46",
            border: "#a7f3d0",
            solid: "#059669",
          },
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "sans-serif"],
        display: ["var(--font-outfit)", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px -1px rgba(0, 0, 0, 0.05)",
        panel: "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.05)",
        highlight: "0 0 0 3px rgba(37, 99, 235, 0.15)",
      },
    },
  },
  plugins: [],
};

export default config;
