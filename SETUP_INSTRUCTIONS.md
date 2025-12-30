# Telegram Roulette Bot - Live Testing Setup

## Quick Start

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Start Local Server
```bash
npm start
```
The server will run on `http://localhost:3000`

### Step 3: Make it Publicly Accessible

#### Option A: Using ngrok (Recommended for Testing)
1. Download ngrok from https://ngrok.com/download
2. Install and authenticate
3. In a new terminal, run:
   ```bash
   ngrok http 3000
   ```
4. Copy the HTTPS URL (e.g., `https://abc123.ngrok.io`)
5. This URL is your public web app URL

#### Option B: Deploy to a Hosting Service
- Vercel, Netlify, or any static hosting service
- Upload all files and get your public URL

### Step 4: Configure Telegram Bot

#### Method 1: Using BotFather
1. Open Telegram and search for @BotFather
2. Send `/newapp` or `/newappshortname`
3. Select your bot
4. Follow the prompts:
   - App title: "Roulette Game"
   - Short name: "roulette" (or any unique name)
   - Description: "Casino roulette game"
   - Photo: (optional)
   - GIF: (optional)
   - **Web App URL**: Paste your public URL (from ngrok or hosting)
5. BotFather will provide you with a link like: `https://t.me/your_bot/roulette`

#### Method 2: Using Bot API Directly
```bash
curl -X POST "https://api.telegram.org/bot7793891696:AAGYnr-iU3k3cvICtWqruz_lJPcdaFhNURY/setWebhook" \
  -d "url=https://YOUR-PUBLIC-URL-HERE"
```

### Step 5: Test Your Bot
1. Open Telegram
2. Search for your bot (using the bot username)
3. Click "Start" or use the web app button
4. The roulette game should load!

## Bot Information
- **Bot Token**: `7793891696:AAGYnr-iU3k3cvICtWqruz_lJPcdaFhNURY`
- **User ID**: `8208671058`

## Testing URL Format
Once configured, your bot web app will be accessible via:
```
https://t.me/YOUR_BOT_USERNAME/YOUR_APP_NAME
```

Or you can create a deep link:
```
https://t.me/YOUR_BOT_USERNAME?start=roulette
```

## Troubleshooting
- Make sure your public URL uses HTTPS (required by Telegram)
- Check that your server is running and accessible
- Verify the web app URL in BotFather matches your public URL exactly
- Ensure CORS headers are set (already included in server.js)

