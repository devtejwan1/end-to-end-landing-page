import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1c1917",
        muted: "#57534e",
        line: "#e7e5e4",
        paper: "#f7f7f5",
        accent: "#0f766e",
      },
    },
  },
  plugins: [],
};

export default config;
