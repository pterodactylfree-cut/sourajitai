
const { connectWhatsApp } = require('./lib/whatsapp-connection.js');
const { startTelegramBot } = require('./lib/telegram-bot.js');

console.log(`
╭━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╮
│      🚀 CORTANA-MD STARTING      │
│                                  │
│  WhatsApp Bot Only Mode          │
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯
`);

let pairingCodeRequester = null;

async function requestPairingCode(phoneNumber) {
    if (pairingCodeRequester) {
        return await pairingCodeRequester(phoneNumber);
    }
    throw new Error('WhatsApp connection not ready');
}

async function start() {
    try {
        // Start WhatsApp connection
        console.log('📱 Initializing WhatsApp connection...');
        await connectWhatsApp((handler) => {
            pairingCodeRequester = handler;
        });

        // Start Telegram bot
        console.log('🤖 Starting Telegram bot...');
        await startTelegramBot(requestPairingCode);

        console.log(`
╭━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╮
│   ✅ CORTANA-MD READY!           │
│                                  │
│   📱 WhatsApp: Connected         │
│   🤖 Telegram: Online            │
│                                  │
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯
        `);
    } catch (error) {
        console.error('❌ Error starting bot:', error);
        process.exit(1);
    }
}

start();
