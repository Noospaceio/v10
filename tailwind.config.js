/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./pages/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}", "./MinimalNoosphere.jsx"],
  theme: {
    extend: {
      fontFamily: { mono: ['ui-monospace','SFMono-Regular','Menlo','Monaco','Consolas','Liberation Mono','Courier New','monospace'] },
      backgroundImage: {
        'cosmic': 'radial-gradient(1200px 600px at 10% 10%, rgba(147,51,234,.2), transparent), radial-gradient(800px 400px at 90% 20%, rgba(34,197,94,.15), transparent), radial-gradient(1000px 500px at 50% 100%, rgba(56,189,248,.12), transparent)',
      }
    },
  },
  plugins: [],
}
