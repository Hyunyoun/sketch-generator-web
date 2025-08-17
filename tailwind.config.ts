import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'sans': ['var(--font-nunito)', 'system-ui', 'sans-serif'],
        'display': ['var(--font-fredoka)', 'system-ui', 'sans-serif'],
      },
      colors: {
        'todo': {
          'red': {
            '400': '#d34556',
            '500': '#c23e51',
          },
          'pink': {
            '400': '#f983bb', 
            '500': '#f570b1',
          },
          'blue': {
            '400': '#455595',
            '500': '#3d4d85',
          },
          'indigo': {
            '500': '#616ea6',
            '600': '#575e96',
          },
          'beige': {
            '200': '#d3bbae',
            '600': '#635a57',
          }
        }
      },
      animation: {
        'bounce-gentle': 'bounce 2s infinite',
      }
    },
  },
  plugins: [],
} satisfies Config;