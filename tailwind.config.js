/** @type {import('tailwindcss').Config} */
function withOpacity(variableName) {
  return ({ opacityValue }) => {
    if (opacityValue !== undefined) {
      return `rgb(var(${variableName}) / ${opacityValue})`;
    }
    return `rgb(var(${variableName}))`;
  };
}

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: withOpacity('--color-canvas'),
          subtle: withOpacity('--color-canvas-subtle'),
          muted: withOpacity('--color-canvas-muted'),
          elevated: withOpacity('--color-canvas-elevated'),
          dark: withOpacity('--color-canvas-dark'),
        },
        sand: {
          50: withOpacity('--color-sand-50'),
          100: withOpacity('--color-sand-100'),
          200: withOpacity('--color-sand-200'),
          300: withOpacity('--color-sand-300'),
          400: withOpacity('--color-sand-400'),
          500: withOpacity('--color-sand-500'),
          600: withOpacity('--color-sand-600'),
          700: withOpacity('--color-sand-700'),
          800: withOpacity('--color-sand-800'),
          900: withOpacity('--color-sand-900'),
        },
        brown: {
          soft: withOpacity('--color-brown-soft'),
          muted: withOpacity('--color-brown-muted'),
          deep: withOpacity('--color-brown-deep'),
          espresso: withOpacity('--color-brown-espresso'),
        },
        accent: {
          DEFAULT: withOpacity('--color-accent'),
          hover: withOpacity('--color-accent-hover'),
          soft: withOpacity('--color-accent-soft'),
          border: withOpacity('--color-accent-border'),
        },
        sage: {
          DEFAULT: withOpacity('--color-sage'),
          soft: withOpacity('--color-sage-soft'),
          border: withOpacity('--color-sage-border'),
        }
      },
      fontFamily: {
        sans: ['"IBM Plex Sans Arabic"', '"Inter"', 'system-ui', 'sans-serif'],
        display: ['"Alexandria"', '"IBM Plex Sans Arabic"', 'sans-serif'],
      },
      boxShadow: {
        'soft-sm': '0 1px 2px 0 rgba(45, 38, 33, 0.03)',
        'soft': '0 2px 8px -1px rgba(45, 38, 33, 0.04), 0 1px 4px -1px rgba(45, 38, 33, 0.03)',
        'soft-md': '0 6px 16px -3px rgba(45, 38, 33, 0.06), 0 3px 6px -2px rgba(45, 38, 33, 0.04)',
        'soft-lg': '0 12px 28px -5px rgba(45, 38, 33, 0.08), 0 6px 12px -3px rgba(45, 38, 33, 0.05)',
        'editorial': '0 20px 40px -15px rgba(45, 38, 33, 0.07)',
      },
      borderRadius: {
        'book': '14px',
        'sheet': '20px',
      }
    },
  },
  plugins: [],
}
