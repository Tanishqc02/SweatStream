module.exports = {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        primary: '#ff6b6b', // energetic coral
        accent: '#2dd4bf',  // teal
        dark: '#0f172a',
        card: '#0b1220',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'card-lg': '0 10px 30px rgba(2,6,23,0.45)'
      }
    },
  },
  plugins: [],
}
