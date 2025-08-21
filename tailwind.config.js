// tailwind.config.js
module.exports = {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'light-yellow': '#fefbf0',
        'dark-green-900': '#064e3b',
        'orange-pink': '#feccb0',
        'light-green': '#a8ccb9',
        'light-green-600': '#689e7e',
        'light-peach': '#fde5cd'
      },
      keyframes: {
        'ping-shadow': {
          '0%': {
            'box-shadow': '0 0 0 0 rgba(255, 0, 0, 0.8)'
          },
          '50%': {
            'box-shadow': '0 0 20px 20px rgba(255, 0, 0, 0.3)'
          },
          '100%': {
            'box-shadow': '0 0 0 0 rgba(255, 0, 0, 0.8)'
          }
        }
      },
      animation: {
        'ping-shadow': 'ping-shadow 1.2s infinite ease-in-out'
      },
      spacing: {
        12: '4rem'
      }
    }
  },
  plugins: []
}
