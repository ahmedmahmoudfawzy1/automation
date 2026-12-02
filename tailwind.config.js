/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './assets/js/**/*.js'],
  theme: {
    extend: {
      colors: {
        // EraaSoft identity — light theme built around the logo's royal blue + gold
        ink: { DEFAULT: '#f6f8fd', 900: '#ffffff', 800: '#ffffff', 700: '#ffffff', 600: '#eef3fc' },
        navy: { DEFAULT: '#0f1d40', 950: '#0a1530' },
        line: '#dde5f3',
        muted: '#5b6782',
        brand: {
          primary: '#2244a2', // logo blue
          dark: '#1a3580',
          sky: '#3b6fd8',
          gold: '#f5b120',    // logo accent dots
          violet: '#6d5bd0',
          green: '#0f8a5a',
        },
      },
      fontFamily: {
        sans: ['Cairo', 'system-ui', 'Segoe UI', 'Tahoma', 'sans-serif'],
        display: ['"Space Grotesk"', 'Cairo', 'system-ui', 'sans-serif'],
      },
      maxWidth: { site: '1160px' },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-14px)' } },
        dash: { to: { strokeDashoffset: '-40' } },
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        shine: { '0%': { transform: 'translateX(-120%) skewX(-20deg)' }, '60%,100%': { transform: 'translateX(220%) skewX(-20deg)' } },
        ping2: { '0%': { transform: 'scale(1)', opacity: '.7' }, '100%': { transform: 'scale(2.4)', opacity: '0' } },
        flow: { '0%': { top: '0%', opacity: '0' }, '10%': { opacity: '1' }, '90%': { opacity: '1' }, '100%': { top: '100%', opacity: '0' } },
      },
      animation: {
        float: 'float 7s ease-in-out infinite',
        'float-slow': 'float 11s ease-in-out infinite',
        dash: 'dash 1.2s linear infinite',
        marquee: 'marquee 32s linear infinite',
        shine: 'shine 3.5s ease-in-out infinite',
        ping2: 'ping2 1.8s cubic-bezier(0,0,.2,1) infinite',
        flow: 'flow 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
