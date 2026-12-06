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
        canvas: "#F8F9FA",
        surface: "#FFFFFF",
        "surface-subtle": "#F3F4F6",
        border: "#E5E7EB",
        "border-strong": "#D1D5DB",
        ink: {
          primary: "#111827",
          secondary: "#4B5563",
          muted: "#6B7280",
        },
        accent: {
          money: "#059669",
          "money-soft": "#ECFDF5",
          learn: "#4F46E5",
          "learn-soft": "#EEF2FF",
          alert: "#D97706",
          "alert-soft": "#FFFBEB",
          danger: "#DC2626",
          "danger-soft": "#FEF2F2",
          physical: "#0D9488",
          "physical-soft": "#F0FDFA",
        },
      },
      borderRadius: {
        // Balanced medium corner radii: not circular pills, not sharp squares
        control: "8px",
        card: "12px",
        modal: "14px",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(17, 24, 39, 0.04), 0 1px 3px rgba(17, 24, 39, 0.03)",
        modal: "0 20px 45px rgba(17, 24, 39, 0.14), 0 4px 12px rgba(17, 24, 39, 0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
