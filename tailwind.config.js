/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts}"],
  theme: {
    extend: {
      colors: {
        parchment: {
          bg: "#f7f4ee",
          card: "#fdfbf7",
          raised: "#efe9df",
          text: "#1f1b16",
          secondary: "#5e554a",
          muted: "#7b7266",
        },
        royal: {
          50: "#f1f5f9",
          100: "#e2e8f0",
          500: "#1e3a5f",
          600: "#172d4b",
          700: "#12233b",
          800: "#0d1a2c",
          900: "#0a1320",
        },
        brass: {
          50: "#fffbeb",
          100: "#fef3c7",
          600: "#b45309",
          700: "#92400e",
        },
      },
      fontFamily: {
        sans: ["DM Sans", "system-ui", "sans-serif"],
        display: ["Cinzel", "Georgia", "serif"],
        mono: ["IBM Plex Mono", "ui-monospace", "monospace"],
      },
      transitionTimingFunction: {
        ledger: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};
