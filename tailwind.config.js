/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./assets/js/*.js"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Outfit", "sans-serif"],
        display: ["Space Grotesk", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      colors: {
        void: "#000000",
        "neon-pink": "#ff2a6d",
        "neon-purple": "#d300c5",
        "cyan-bright": "#05d9e8",
        "galaxy-gold": "#ffaa00",
      },
      animation: { "spin-slow": "spin 10s linear infinite" },
    },
  },
};
