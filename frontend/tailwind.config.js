/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          '"SF Pro Text"',
          '"SF Pro Display"',
          "Inter",
          "system-ui",
          "sans-serif",
        ],
      },
      colors: {
        apple: {
          gray: {
            50: "#fbfbfd",
            100: "#f5f5f7",
            200: "#e8e8ed",
            300: "#d2d2d7",
            400: "#86868b",
            500: "#6e6e73",
            600: "#424245",
            700: "#1d1d1f",
            800: "#151516",
            900: "#000000",
          },
          blue: {
            DEFAULT: "#0071e3",
            hover: "#0077ed",
            light: "#e8f2fe",
          },
          green: {
            DEFAULT: "#34c759",
            light: "#eaf9ee",
            dark: "#248a3d",
          },
          amber: {
            DEFAULT: "#ff9500",
            light: "#fff6e5",
            dark: "#b26800",
          },
          red: {
            DEFAULT: "#ff3b30",
            light: "#feeceb",
            dark: "#c9241a",
          },
          river: {
            50: "#eff8ff",
            100: "#dbeafe",
            500: "#0066cc",
            800: "#0b3c61",
            900: "#062238",
          }
        },
      },
      boxShadow: {
        'apple-sm': '0 1px 3px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.02)',
        'apple': '0 4px 14px 0 rgba(0, 0, 0, 0.06)',
        'apple-hover': '0 8px 26px rgba(0, 0, 0, 0.09)',
        'apple-modal': '0 20px 48px rgba(0, 0, 0, 0.16)',
      },
    },
  },
  plugins: [],
}

