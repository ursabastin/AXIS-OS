import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Editorial Off-White palette harmonized with the charcoal AxisOS ring mark
        canvas: "#FAF9F7",
        surface: "#FFFFFF",
        "surface-subtle": "#F2F1ED",
        border: "#E6E4DF",
        "border-strong": "#D4D1C9",
        ink: {
          primary: "#1C1C1A",
          secondary: "#57534E",
          muted: "#78716C",
        },
        accent: {
          money: "#0F766E",
          "money-soft": "#F0FDFA",
          learn: "#3730A3",
          "learn-soft": "#EEF2FF",
          hardware: "#B45309",
          "hardware-soft": "#FFFBEB",
          alert: "#B45309",
          "alert-soft": "#FFFBEB",
          danger: "#B91C1C",
          "danger-soft": "#FEF2F2",
          physical: "#0F766E",
          "physical-soft": "#F0FDFA",
        },
      },
      borderRadius: {
        control: "8px",
        card: "12px",
        modal: "14px",
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "Inter", "Segoe UI", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "Cascadia Code", "ui-monospace", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(28, 28, 26, 0.04), 0 1px 3px rgba(28, 28, 26, 0.03)",
        modal: "0 20px 45px rgba(28, 28, 26, 0.14), 0 4px 12px rgba(28, 28, 26, 0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
