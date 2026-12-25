/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        tar: '#26282C', // asphalt
        tar2: '#2F3237',
        paint: '#F4F4F0', // white line paint
        line: '#474A50',
        edge: '#7F838B', // borders of form fields (3:1 against both backgrounds)
        muted: '#A9ACB3',
        flag: '#FFD400', // yellow flag
      },
      fontFamily: {
        body: ['Barlow', '"Barlow Fallback"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        cond: ['"Barlow Condensed"', '"Barlow Condensed Fallback"', 'Barlow', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
