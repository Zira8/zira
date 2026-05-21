import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: { sans: ["Inter", "sans-serif"] },
      colors: {
        gold: { 300: "#FFD700", 400: "#E5C100", 500: "#D4AF37", 600: "#B8960B", 700: "#B8860B", 900: "#7A5C00" },
        purple: { 400: "#C084FC", 500: "#A855F7", 600: "#9333EA", 700: "#6B21A8", 800: "#581C87", 900: "#3B0764" },
        zira: { black: "#0A0A0A", surface: "#111111", card: "#1A1A1A", border: "rgba(255,255,255,0.08)" }
      },
      backgroundImage: {
        "zira-gradient": "linear-gradient(135deg, #6B21A8 0%, #0A0A0A 52%, #B8860B 100%)",
        "gold-gradient": "linear-gradient(135deg, #D4AF37 0%, #FFD700 50%, #B8860B 100%)",
        "card-gradient": "linear-gradient(180deg, rgba(107,33,168,0.08) 0%, rgba(10,10,10,0.5) 100%)",
      },
      boxShadow: {
        glow: "0 0 40px rgba(212,175,55,0.18)",
        "glow-purple": "0 0 40px rgba(147,51,234,0.18)",
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out",
        "slide-up": "slideUp 0.5s ease-out",
        "pulse-glow": "pulseGlow 2s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        slideUp: { "0%": { opacity: "0", transform: "translateY(20px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        pulseGlow: { "0%, 100%": { boxShadow: "0 0 20px rgba(212,175,55,0.1)" }, "50%": { boxShadow: "0 0 40px rgba(212,175,55,0.3)" } },
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
