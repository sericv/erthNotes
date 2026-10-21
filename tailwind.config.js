/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: '#FAF8F5',   // Off-white / Warm Ivory
          subtle: '#F4EFEA',    // Warm Beige background
          muted: '#EBE4DC',     // Soft Sand surface
          elevated: '#FFFFFF',  // Pure soft paper white
          dark: '#1C1917',
        },
        sand: {
          50: '#FDFBF9',
          100: '#F7F3EE',
          200: '#EEE6DC',
          300: '#E0D4C5',
          400: '#C7B5A0',
          500: '#A9947D',
          600: '#8A7560',
          700: '#6C5A48',
          800: '#4D3E32',
          900: '#2F261E',
        },
        brown: {
          soft: '#A89279',
          muted: '#7C6B58',
          deep: '#3D342C',
          espresso: '#231E1A',
        },
        accent: {
          DEFAULT: '#A3684E',   // Warm Terracotta / Clay - tasteful single accent
          hover: '#8E5740',
          soft: '#F4ECE7',
          border: '#E8D2C7',
        },
        sage: {
          DEFAULT: '#6E8270',   // Gentle olive/sage for completed tasks or calm tags
          soft: '#EDF1EE',
          border: '#D0DDD2',
        }
      },
      fontFamily: {
        sans: ['"IBM Plex Sans Arabic"', '"Alexandria"', 'system-ui', 'sans-serif'],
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
