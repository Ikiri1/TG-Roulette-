# Telegram Mini App - Casino Roulette Game

A simple casino-style roulette game for Telegram Mini Apps where users can bet on three colors (Green, Red, or Black) and double their bet if they win.

## Features

- 🎰 Three-color roulette (Green, Red, Black)
- 💰 Bet any amount (within balance limits)
- 🎯 Double your bet on a win
- 💾 Persistent balance using localStorage
- 📊 Game history tracking
- 🎨 Modern, responsive UI
- 📱 Optimized for Telegram Mini Apps

## Game Rules

1. **Place a Bet**: Enter any amount you want to bet (or use quick bet buttons: 10, 50, 100)
2. **Choose a Color**: Select Green, Red, or Black
3. **Spin**: Click "Place Bet & Spin" to play
4. **Result**: 
   - If you win: Your bet is doubled and added to your balance
   - If you lose: Your bet is deducted from your balance

## Setup Instructions

### 1. Host the Files

You need to host these files on a web server with HTTPS. You can use:
- GitHub Pages
- Netlify
- Vercel
- Any web hosting service with HTTPS

### 2. Create a Telegram Bot

1. Open Telegram and search for [@BotFather](https://t.me/botfather)
2. Send `/newbot` and follow the instructions to create a bot
3. Get your bot token from BotFather

### 3. Create a Mini App

1. Send `/newapp` to [@BotFather](https://t.me/botfather)
2. Select your bot
3. Provide the following:
   - **Title**: Casino Roulette (or any name you prefer)
   - **Short name**: roulette (or any short identifier)
   - **Description**: A fun casino roulette game
   - **Photo**: Upload a game icon (optional)
   - **Web App URL**: Your hosted URL (e.g., `https://yourdomain.com/index.html`)

### 4. Test the Mini App

1. Open your bot in Telegram
2. Click the menu button (or send `/start`)
3. Click the "Web App" button to launch the game

## File Structure

```
.
├── index.html      # Main HTML structure
├── style.css       # Styling and animations
├── script.js       # Game logic and Telegram integration
└── README.md       # This file
```

## Customization

### Change Starting Balance

Edit `script.js` line 7:
```javascript
let balance = parseInt(localStorage.getItem('rouletteBalance')) || 1000; // Change 1000 to your desired starting balance
```

### Change Quick Bet Amounts

Edit `index.html` lines 30-32:
```html
<button class="quick-bet" data-amount="10">10</button>
<button class="quick-bet" data-amount="50">50</button>
<button class="quick-bet" data-amount="100">100</button>
```

### Change Theme Colors

Edit `style.css` to modify the gradient colors in the `.header` and `.spin-button` classes.

## Technical Details

- Uses Telegram Web App API for integration
- Balance stored in browser localStorage
- Game history limited to last 10 results
- Responsive design for mobile devices
- Smooth animations and transitions
- Haptic feedback on win/loss (if supported by device)

## Browser Compatibility

Works in all modern browsers that support:
- ES6 JavaScript
- CSS Grid and Flexbox
- localStorage API

## License

Free to use and modify for your projects.

