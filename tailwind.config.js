/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        canvas: {
          DEFAULT: "#FAFAF8",
          subtle: "#F4F4F0",
          pure: "#FFFFFF",
          muted: "#EBEBE6",
        },
        charcoal: {
          DEFAULT: "#181820",
          surface: "#212129",
          card: "#262835",
          border: "rgba(76, 82, 101, 0.3)",
        },
        winter: {
          1: "#212129",
          2: "#323949",
          3: "#3d3e51",
          4: "#40445a",
          5: "#4c5265",
          frame: "#181820",
          ice: "#38BDF8",
        },
        brand: {
          orange: {
            DEFAULT: "#38BDF8",
            hover: "#0284C7",
            dark: "#0369A1",
            light: "#7DD3FC",
            subtle: "rgba(56, 189, 248, 0.12)",
            glow: "rgba(56, 189, 248, 0.35)",
          },
          accent: {
            DEFAULT: "#38BDF8",
            hover: "#0284C7",
            glow: "rgba(56, 189, 248, 0.35)",
          },
          mint: "#7CE38B",
          lavender: "#BABAFB",
          chalk: "#F4F2FF",
          teal: {
            DEFAULT: "#323949",
            hover: "#3d3e51",
            subtle: "rgba(76, 82, 101, 0.12)",
          },
          dark: "#181820",
          muted: "#9499AB",
        },
        border: {
          light: "rgba(244, 242, 255, 0.12)",
          subtle: "rgba(244, 242, 255, 0.06)",
          dark: "rgba(244, 242, 255, 0.16)",
        },
      },
      fontFamily: {
        display: ["'Syne'", "'Sora'", "'Plus Jakarta Sans'", "sans-serif"],
        heading: ["'Sora'", "'Syne'", "'Plus Jakarta Sans'", "sans-serif"],
        sans: ["'Plus Jakarta Sans'", "'Sora'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      borderRadius: {
        lg: "0.75rem",
        md: "0.5rem",
        sm: "0.375rem",
        xl: "1rem",
        "2xl": "1.25rem",
        "3xl": "1.5rem",
      },
      boxShadow: {
        card: "0 1px 3px rgba(0,0,0,0.04), 0 4px 12px rgba(0,0,0,0.03)",
        "card-hover": "0 8px 30px rgba(0,0,0,0.08)",
        orange: "0 4px 20px rgba(13, 153, 255, 0.3)",
        cyan: "0 4px 24px rgba(13, 153, 255, 0.35)",
        dark: "0 20px 40px -15px rgba(0,0,0,0.5)",
      },
    },
  },
  plugins: [],
};
