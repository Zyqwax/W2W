/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      fontFamily: {
        syne: ["var(--font-syne-family)", "Georgia", "serif"],
        inter: ["var(--font-inter-family)", "sans-serif"],
        mono: ["var(--font-mono-family)", "ui-monospace", "monospace"],
      },
      colors: {
        bg: "var(--color-bg)",
        surface: "var(--color-surface)",
        "surface-2": "var(--color-surface-2)",
        border: "var(--color-border)",
        text: "var(--color-text)",
        accent: "var(--color-accent)",
        "accent-alt": "var(--color-accent-alt)",
        muted: "var(--color-text-muted)",
        faint: "var(--color-text-faint)",
        success: "var(--color-success)",
        warning: "var(--color-warning)",
        danger: "var(--color-danger)",
        info: "var(--color-info)",
        orange: "var(--color-orange)",
      },
    },
  },
};
