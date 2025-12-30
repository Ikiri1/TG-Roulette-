// Script to help set up the Telegram bot web app
// Run this after you have your public URL (from ngrok or hosting)

const BOT_TOKEN = '7793891696:AAGYnr-iU3k3cvICtWqruz_lJPcdaFhNURY';
const USER_ID = '8208671058';

// Replace this with your public URL (from ngrok or hosting service)
const WEB_APP_URL = 'https://YOUR-PUBLIC-URL-HERE';

console.log('Telegram Bot Setup Information:');
console.log('================================');
console.log(`Bot Token: ${BOT_TOKEN}`);
console.log(`User ID: ${USER_ID}`);
console.log(`\nWeb App URL: ${WEB_APP_URL}`);
console.log('\nTo set up your bot:');
console.log('1. Use the Telegram Bot API to set the web app URL');
console.log('2. Or use @BotFather to configure the web app');
console.log('\nAPI Endpoint to set web app:');
console.log(`https://api.telegram.org/bot${BOT_TOKEN}/setWebhook?url=${encodeURIComponent(WEB_APP_URL)}`);
console.log('\nOr use this curl command:');
console.log(`curl -X POST "https://api.telegram.org/bot${BOT_TOKEN}/setWebhook" -d "url=${encodeURIComponent(WEB_APP_URL)}"`);

