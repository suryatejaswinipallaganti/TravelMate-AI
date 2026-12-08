/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: { colors: { canvas:'#F4F0E8', ink:'#242820', muted:'#686B62', line:'#DCD8CE', accent:'#B85F43', forest:'#344B40', surface:'#FFFFFF' }, fontFamily: { sans:['Inter','sans-serif'], display:['DM Serif Display','serif'], heading:['DM Sans','sans-serif'] } } },
  plugins: [],
}
