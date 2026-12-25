import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          black: "#0a0a0a",
          dark: "#121212",
          card: "#181818",
          red: "#c41e2a",
          redDark: "#8f141c",
          gold: "#d4a853",
          goldLight: "#e8c97a",
          muted: "#a3a3a3",
        },
      },
      fontFamily: {
        cairo: ["var(--font-cairo)", "sans-serif"],
      },
      backgroundImage: {
        "hero-gradient": "linear-gradient(to top, #0a0a0a 0%, rgba(10,10,10,0.85) 25%, rgba(10,10,10,0.2) 60%, rgba(10,10,10,0.4) 100%)",
        "card-gradient": "linear-gradient(to top, rgba(10,10,10,0.95) 0%, rgba(10,10,10,0.1) 60%)",
      },
      boxShadow: {
        glow: "0 0 30px rgba(196, 30, 42, 0.25)",
        gold: "0 0 20px rgba(212, 168, 83, 0.2)",
      },
    },
  },
  plugins: [],
};
export default config;
