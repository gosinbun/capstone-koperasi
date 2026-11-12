import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F6F7F4',
        surface: '#FFFFFF',
        subtle: '#F1F4EF',
        forest: {
          DEFAULT: '#15370D',
          hover: '#1F4E14',
          light: '#2A661D',
        },
        sage: {
          DEFAULT: '#728E6D',
          dark: '#4A6146',
          light: '#E6ECE4',
        },
        gold: {
          DEFAULT: '#E5CD82',
          dark: '#B89B40',
          light: '#F7EED0',
        },
        cream: '#FFF2B4',
        ink: '#111C0E',
        muted: '#52664E',
        borderDefault: '#E2E8DF',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        '3xl': '24px',
        '4xl': '28px',
      },
      boxShadow: {
        ambient: '0 8px 30px rgba(21, 55, 13, 0.05)',
        float: '0 16px 40px rgba(21, 55, 13, 0.14)',
      },
      transitionTimingFunction: {
        spring: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
