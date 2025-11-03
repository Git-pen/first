import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#6366F1',
          foreground: '#FFFFFF'
        },
        secondary: {
          DEFAULT: '#14B8A6',
          foreground: '#0F172A'
        }
      },
      backdropBlur: {
        xs: '2px'
      },
      boxShadow: {
        glass: '0 30px 60px -10px rgba(99,102,241,0.25)'
      }
    }
  },
  plugins: []
};

export default config;
