import { connectWhatsApp } from './lib/whatsapp-connection.js';
import { startTelegramBot } from './lib/telegram-bot.js';
import { loadCommands } from './lib/command-loader.js';
import config from './config.js';

console.log(`
╭━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╮
│                                  │
│      🚀 CORTANA-MD STARTING      │
│                                  │
│  👑 Owner: ${config.OWNER_NUMBER}     │
│  ⚡ Prefix: ${config.PREFIX}                     │
│  📦 Version: 2.0.0               │
│                                  │
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯
`);

let whatsappConnection = null;
let pairingCodeRequester = null;

// Function to request pairing code from WhatsApp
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
        whatsappConnection = await connectWhatsApp((handler) => {
            pairingCodeRequester = handler;
        });

        // Load commands
        console.log('📂 Loading commands...');
        const commands = loadCommands(whatsappConnection);
        console.log(`✅ Loaded ${commands.size} commands`);

        // Start Telegram bot
        console.log('🤖 Starting Telegram bot...');
        const telegramBot = await startTelegramBot(requestPairingCode);
        
        if (telegramBot) {
            console.log('✅ Telegram bot started successfully!');
        }

        console.log(`
╭━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╮
│                                  │
│   ✅ CORTANA-MD READY!           │
│                                  │
│   📱 WhatsApp: Connected         │
│   🤖 Telegram: Online            │
│   📂 Commands: Loaded            │
│                                  │
│   Get pairing code via Telegram │
│   /connect <phone_number>        │
│                                  │
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯
        `);

    } catch (error) {
        console.error('❌ Error starting bot:', error);
        process.exit(1);
    }
}

start();

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('\n👋 Shutting down gracefully...');
    process.exit(0);
});
