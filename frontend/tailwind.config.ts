import type { Config } from "tailwindcss";

const config: Config = {
    darkMode: ["class"],
    content: [
        "./app/**/*.{ts,tsx}",
        "./components/**/*.{ts,tsx}",
        "./lib/**/*.{ts,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ["Manrope", "ui-sans-serif", "system-ui"],
            },
            boxShadow: {
                soft: "0 12px 30px -12px rgba(0, 0, 0, 0.22)",
                card: "0 10px 24px -16px rgba(0, 0, 0, 0.35)",
            },
            keyframes: {
                "fade-in-up": {
                    "0%": { opacity: "0", transform: "translateY(10px)" },
                    "100%": { opacity: "1", transform: "translateY(0)" },
                },
            },
            animation: {
                "fade-in-up": "fade-in-up 0.45s ease-out both",
            },
        },
    },
    plugins: [],
};

export default config;
