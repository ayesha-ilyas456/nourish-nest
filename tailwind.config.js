/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Brand palette
        sand: '#d9ab78',
        olive: '#7e703f',
        rust: '#ba511f',
        bark: '#5a2c12',
        honey: '#e7b06e',
        // Neutral tints derived from the palette (page stays white / light)
        cream: '#fffaf3',
        parchment: '#f8eee0',
        line: '#eddfcc',
        // Semantic aliases (same names the reference site used)
        primary: '#ba511f',
        secondary: '#7e703f',
        accent: '#e7b06e',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        body: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        rise: { '0%': { opacity: '0', transform: 'translateY(14px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        pop: { '0%': { opacity: '0', transform: 'scale(.96) translateY(8px)' }, '100%': { opacity: '1', transform: 'scale(1) translateY(0)' } },
        dots: { '0%, 80%, 100%': { transform: 'scale(.6)', opacity: '.4' }, '40%': { transform: 'scale(1)', opacity: '1' } },
        ring: { '0%': { transform: 'scale(1)', opacity: '.5' }, '100%': { transform: 'scale(1.9)', opacity: '0' } },
        draw: { to: { strokeDashoffset: '0' } },
      },
      animation: {
        rise: 'rise .6s cubic-bezier(.2,.7,.2,1) both',
        pop: 'pop .25s ease-out both',
        dots: 'dots 1.2s infinite ease-in-out both',
        ring: 'ring 2.4s ease-out 3',
        draw: 'draw 1.4s ease-out forwards',
      },
    },
  },
  plugins: [],
}
