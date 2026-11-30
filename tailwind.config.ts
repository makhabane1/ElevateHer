import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./lib/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        plum: "#382044",
        lavender: "#F3E8FF",
        brand: {
          DEFAULT: "#7047EB",
          deep: "#5132B8",
          lavender: "#B9A0F6",
          light: "#F1ECFF",
        },
        pink: {
          blush: "#F6B8D0",
          rose: "#D982A9",
          baby: "#FFF0F5",
          coral: "#FF8D9E",
        },
        peach: "#FFE9DA",
        warm: "#FBFAFE",
        body: "#756D83",
        line: "#EEEAF3",
        iris: "#6E56CF",
        irislight: "#EDE9FE",
        lilac: "#A78BFA",
        blushpink: "#F472B6",
        emerald2: "#10B981",
        gold: "#F59E0B",
        night: {
          bg: "#140F1E",
          surface: "#1E1630",
          line: "#33244D",
          text: "#C9BCE0",
          heading: "#F3E8FF",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        sans: ["var(--font-body)", "sans-serif"],
      },
      boxShadow: {
        soft: "0 8px 30px rgba(112, 71, 235, 0.08)",
        card: "0 2px 12px rgba(56, 32, 68, 0.06)",
        nav: "0 4px 24px rgba(76, 29, 149, 0.10)",
      },
      borderRadius: { xl: "1rem", "2xl": "1.25rem" },
      backgroundImage: {
        "brand-gradient":
          "linear-gradient(135deg, #7047EB 0%, #B9A0F6 50%, #F6B8D0 100%)",
        "soft-gradient": "linear-gradient(135deg, #F1ECFF 0%, #FFF0F5 100%)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: { "fade-up": "fade-up 0.5s ease-out both" },
    },
  },
  plugins: [],
};
export default config;
