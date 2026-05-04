/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      boxShadow: {
        glow: "0 20px 70px rgba(20, 184, 166, 0.16)",
        "button-glow": "0 16px 36px rgba(45, 212, 191, 0.18)"
      },
      colors: {
        ink: "#07080d",
        panel: "rgba(17, 24, 39, 0.68)"
      }
    }
  },
  plugins: []
};
