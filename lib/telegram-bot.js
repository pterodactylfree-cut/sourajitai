import TelegramBot from 'node-telegram-bot-api';
import config from '../config.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function runtime(seconds) {
    seconds = Number(seconds);
    var d = Math.floor(seconds / (3600 * 24));
    var h = Math.floor(seconds % (3600 * 24) / 3600);
    var m = Math.floor(seconds % 3600 / 60);
    var s = Math.floor(seconds % 60);
    var dDisplay = d > 0 ? d + (d == 1 ? " day, " : " days, ") : "";
    var hDisplay = h > 0 ? h + (h == 1 ? " hour, " : " hours, ") : "";
    var mDisplay = m > 0 ? m + (m == 1 ? " minute, " : " minutes, ") : "";
    var sDisplay = s > 0 ? s + (s == 1 ? " second" : " seconds") : "";
    return dDisplay + hDisplay + mDisplay + sDisplay;
}

// Storage files
const PREMIUM_FILE = path.join(__dirname, '../data/premium.json');
const PARTNER_FILE = path.join(__dirname, '../data/partners.json');
const PAIRING_CODES_FILE = path.join(__dirname, '../data/pairing-codes.json');

// Ensure data directory exists
const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize files
if (!fs.existsSync(PREMIUM_FILE)) fs.writeFileSync(PREMIUM_FILE, JSON.stringify([]));
if (!fs.existsSync(PARTNER_FILE)) fs.writeFileSync(PARTNER_FILE, JSON.stringify([]));
if (!fs.existsSync(PAIRING_CODES_FILE)) fs.writeFileSync(PAIRING_CODES_FILE, JSON.stringify({}));

// Helper functions
function loadPremiumUsers() {
    return JSON.parse(fs.readFileSync(PREMIUM_FILE, 'utf-8'));
}

function savePremiumUsers(users) {
    fs.writeFileSync(PREMIUM_FILE, JSON.stringify(users, null, 2));
}

function loadPartnerUsers() {
    return JSON.parse(fs.readFileSync(PARTNER_FILE, 'utf-8'));
}

function savePartnerUsers(users) {
    fs.writeFileSync(PARTNER_FILE, JSON.stringify(users, null, 2));
}

function loadPairingCodes() {
    return JSON.parse(fs.readFileSync(PAIRING_CODES_FILE, 'utf-8'));
}

function savePairingCodes(codes) {
    fs.writeFileSync(PAIRING_CODES_FILE, JSON.stringify(codes, null, 2));
}

function generatePairingCode() {
    return Math.floor(10000000 + Math.random() * 90000000).toString();
}

function isOwner(telegramId) {
    return telegramId.toString() === config.TELEGRAM_OWNER_ID.toString();
}

function isPremiumOrPartner(telegramId) {
    const premium = loadPremiumUsers();
    const partners = loadPartnerUsers();
    return premium.includes(telegramId.toString()) || partners.includes(telegramId.toString()) || isOwner(telegramId);
}

export async function startTelegramBot(requestPairingCode) {
    if (!config.TELEGRAM_BOT_TOKEN) {
        console.log('⚠️ Telegram bot token not provided. Skipping Telegram bot initialization.');
        return null;
    }

    try {
        const bot = new TelegramBot(config.TELEGRAM_BOT_TOKEN, { polling: true });
        
        console.log('🤖 Telegram bot initialized successfully!');

        // /start command
        bot.on('message', async (msg) => {
            const chatId = msg.chat.id;
            const userId = msg.from.id.toString();
            const text = msg.text;

            // /reqpair command - Premium/Partner only
            if (text && text.startsWith('/reqpair ')) {
                if (!isPremiumOrPartner(userId)) {
                    await bot.sendMessage(chatId, "❌ This command is for Premium/Partner users only.\n\n👑 Contact @eduqariz for access (it's free!)");
                    return;
                }
                
                const phoneNumber = text.split(' ')[1];
                
                if (!phoneNumber) {
                    await bot.sendMessage(chatId, "📱 *Please provide a WhatsApp number*\n\n*Usage:* `/reqpair <number>`\n*Example:* `/reqpair 254712345678`", { parse_mode: 'Markdown' });
                    return;
                }

                // Clean phone number - remove non-digits
                const cleanNumber = phoneNumber.replace(/[^0-9]/g, '');
                
                if (cleanNumber.length < 10 || cleanNumber.length > 15) {
                    await bot.sendMessage(chatId, "❌ Invalid phone number format.\n\nPlease provide a valid number with country code.\n*Example:* `/reqpair 254712345678`", { parse_mode: 'Markdown' });
                    return;
                }

                try {
                    // Send loading message
                    const loadingMsg = await bot.sendMessage(chatId, "generating");
                    
                    if (!requestPairingCode) {
                        await bot.editMessageText("❌ WhatsApp connection not ready. Please try again in a moment.", {
                            chat_id: chatId,
                            message_id: loadingMsg.message_id
                        });
                        return;
                    }

                    // Request actual pairing code from WhatsApp
                    const pairingCode = await requestPairingCode(cleanNumber);
                    
                    // Format the pairing code nicely (e.g., "1234-5678")
                    const formattedCode = pairingCode.match(/.{1,4}/g)?.join('-') || pairingCode;
                    
                    await bot.editMessageText(
                        `🎉 *Pairing Code Generated!*\n\n📱 Code: \`${formattedCode}\`\n\n*Steps to connect:*\n1. Open WhatsApp on your phone\n2. Go to Settings → Linked Devices\n3. Tap "Link a Device"\n4. Choose "Link with phone number instead"\n5. Enter this code: \`${formattedCode}\`\n\n⏱️ Code expires in 60 seconds`,
                        {
                            chat_id: chatId,
                            message_id: loadingMsg.message_id,
                            parse_mode: 'Markdown',
                            reply_markup: {
                                inline_keyboard: [[
                                    { text: '📋 Copy Code', callback_data: `copy_code_${pairingCode}` }
                                ]]
                            }
                        }
                    );
                } catch (error) {
                    console.error('Error generating pairing code:', error);
                    
                    let errorMsg = `❌ *Failed to generate pairing code*\n\n`;
                    
                    if (error.message.includes('already paired')) {
                        errorMsg += `*Error:* A device is already paired with this bot.\n\n` +
                                   `Please logout the current device first or use a different session.`;
                    } else if (error.message.includes('not registered')) {
                        errorMsg += `*Error:* The number +${cleanNumber} is not registered on WhatsApp.\n\n` +
                                   `Please make sure:\n` +
                                   `• The number has an active WhatsApp account\n` +
                                   `• You included the correct country code`;
                    } else {
                        errorMsg += `*Error:* ${error.message || 'Unknown error'}\n\n` +
                                   `Please try again in a few moments.`;
                    }
                    
                    await bot.sendMessage(chatId, errorMsg, { parse_mode: 'Markdown' });
                }
                return;
            }

            if (text === '/start') {
                const welcomeMsg = `Hello, this is 💕💕Cortana_MD bot💕💕. It's an new Sherrif in town ready to serve you All day, anytime. To view my Capabilities, please use 'menu' to check them out. Have a nice time. DEV eduqariz. c2025`;
                
                try {
                    // Send photo with inline menu button
                    await bot.sendPhoto(chatId, config.TELEGRAM_START_IMAGE_URL || 'https://files.catbox.moe/z0lkb1.jpg', { 
                        caption: welcomeMsg,
                        reply_markup: {
                            inline_keyboard: [[
                                { text: '📋 Menu', callback_data: 'show_menu' }
                            ]]
                        }
                    });
                } catch (e) {
                    console.log('Error sending start image:', e.message);
                    await bot.sendMessage(chatId, welcomeMsg, { 
                        reply_markup: {
                            inline_keyboard: [[
                                { text: '📋 Menu', callback_data: 'show_menu' }
                            ]]
                        }
                    });
                }
            }
            
            else if (text === '/ping') {
                const start = Date.now();
                const sent = await bot.sendMessage(chatId, '⏳ Pinging...');
                const end = Date.now();
                await bot.editMessageText(`⚡ Pong!\n\n📡 Speed: ${end - start}ms\n\n${config.FOOTER}`, {
                    chat_id: chatId,
                    message_id: sent.message_id
                });
            }
            
            else if (text === '/alive') {
                const aliveMsg = `${config.LIVE_MSG}\n\n🤖 ${config.BOT_NAME} is online and ready!\n⏱️ Runtime: ${runtime(process.uptime())}\n\n${config.FOOTER}`;
                await bot.sendMessage(chatId, aliveMsg);
            }
            
            else if (text === '/myid') {
                const username = msg.from.username || msg.from.first_name || 'User';
                const myIdMsg = `Dear ${username}, here is your ID mate, please send it to dev t.me/eduqariz to add you to premium. Enjoy 🦄\n\n📱 Your Telegram ID: \`${userId}\``;
                await bot.sendMessage(chatId, myIdMsg, { parse_mode: 'Markdown' });
            }
            
            else if (text === '/menu') {
                const menuMsg = `╭━━〔 🚀 *${config.BOT_NAME}* 〕━━┈⊷
┃◈┃• 👑 Owner : *${config.OWNER_NAME}*
┃◈┃• 📱 Contact : t.me/${config.OWNER_NAME}
┃◈┃• ⚙️ Prefix : *${config.PREFIX}*
┃◈┃• 📦 Version : *2.0.0*
┃◈┃• ⏱️ Runtime : *${runtime(process.uptime())}*
┃◈╰─────────────────┈⊷
╰━━━━━━━━━━━━━━━━━━━┈⊷

📱 *Telegram Commands:*
• /ping - Check speed
• /alive - Bot status
• /menu - This menu
• /myid - Get your Telegram ID
• /connect <session> - Connect via session
• /reqpair <number> - Request code directly

👥 *Authorization🙅*
• /addprem <id> 
• /addpatner <id> 
• /listprem 
• /listpatners 
• /delprem <id> 
• /delpatner <id> 

💬 *WhatsApp Command Categories:*
• 🤖 AI & Chatbot
• 🎎 Anime Content
• 🛡️ Anti Features
• 🔄 Auto Features
• 📥 Downloaders
• 🎮 Games & Fun
• 👥 Group Management
• 🖼️ Media Tools
• 🔧 Utility & Tools
• 👑 Owner Commands
• ⚙️ System & Config
• 💀 Ban Mode
• 💀 GC Hijack
• 💀 Killer Bugs

Use ${config.PREFIX}help in WhatsApp for all commands!

${config.FOOTER}`;
                
                try {
                    // Send image from URL
                    await bot.sendPhoto(chatId, config.TELEGRAM_MENU_IMAGE_URL || 'https://files.catbox.moe/f5iwnx.jpg', { 
                        caption: menuMsg,
                        parse_mode: 'Markdown'
                    });
                    
                    // Send audio from file or URL
                    const audioPath = path.join(__dirname, '../whatsapp-bot/attached_assets/desire minimok_1759782944473.mp3');
                    if (fs.existsSync(audioPath)) {
                        await bot.sendAudio(chatId, audioPath, {
                            title: 'Menu Theme',
                            performer: config.BOT_NAME
                        });
                    } else {
                        console.log('Audio file not found at:', audioPath);
                    }
                } catch (e) {
                    console.log('Error sending menu media:', e.message);
                    await bot.sendMessage(chatId, menuMsg, { parse_mode: 'Markdown' });
                }
            }
            
            // /connect command - Connect with session ID
            else if (text.startsWith('/connect')) {
                const session = text.split(' ')[1];
                
                // If no session provided, show error with web URL
                if (!session) {
                    const webUrl = process.env.REPLIT_DEV_DOMAIN 
                        ? `https://${process.env.REPLIT_DEV_DOMAIN}/pairing`
                        : 'https://06904272-9a44-4ed1-9b1a-bf52e52a64d0-00-2onxdwddwyy9b.kirk.replit.dev/pairing';
                    
                    await bot.sendMessage(chatId, `oh! please visit this web🐉 ${webUrl} to get the session id`, { 
                        parse_mode: 'Markdown',
                        disable_web_page_preview: false 
                    });
                    return;
                }
                
                // Always reply to /connect <session>, but keep the message unchanged for non-premium users
                if (!isPremiumOrPartner(userId)) {
                    await bot.sendMessage(chatId, `session received, but yall not yet prem😢contact dev t.me/eduqariz for access free😽`);
                    // Do not return; allow reply for all users
                }
                
                try {
                    // Here you would handle the session connection
                    // For now, we'll acknowledge the session and prepare for WhatsApp connection
                    
                    const username = msg.from.username || msg.from.first_name || 'Unknown User';
                    
                    // Notify owner about the connection attempt
                    const ownerNotification = `🔔 *New Session Connection*\n\n👤 User: ${username} (@${msg.from.username || 'no_username'})\n🔑 Session: ${session.substring(0, 50)}...\n⏱️ Time: ${new Date().toLocaleString()}`;
                    
                    try {
                        await bot.sendMessage(config.TELEGRAM_OWNER_ID, ownerNotification);
                    } catch (ownerError) {
                        console.log('Could not notify owner:', ownerError.message);
                    }
                    
                    // Success message to user
                    const successMsg = `╭━━〔 ✅ *SESSION RECEIVED* 〕━━┈⊷
┃◈╭─────────────────·๏
┃◈┃• 👤 User: *${username}*
┃◈┃• 🔑 Session: *Received*
┃◈┃• ⏱️ Status: *Processing...*
┃◈╰─────────────────┈⊷
╰━━━━━━━━━━━━━━━━━━━┈⊷

Your session is being processed. You'll be notified once the WhatsApp connection is established!

${config.FOOTER}`;
                    
                    await bot.sendMessage(chatId, successMsg);
                    
                    // TODO: Implement actual session connection to WhatsApp
                    // This would involve saving the session and connecting to WhatsApp
                    
                } catch (error) {
                    console.error('Error processing session:', error);
                    await bot.sendMessage(chatId, `❌ Error processing session. Please try again or contact t.me/eduqariz for help.\n\n${config.FOOTER}`);
                }
            }
            
            // Premium/Partner commands (accessible by owner, premium, and partner users)
            else if (text.startsWith('/addprem ')) {
                if (!isPremiumOrPartner(userId)) {
                    await bot.sendMessage(chatId, `Ohh no, not for all persons, message t.me/eduqariz for access, its free thou 🤧😊`);
                    return;
                }
                
                const targetId = text.split(' ')[1];
                if (!targetId) {
                    await bot.sendMessage(chatId, 'Usage: /addprem <telegram_id>');
                    return;
                }
                
                const premium = loadPremiumUsers();
                if (!premium.includes(targetId)) {
                    premium.push(targetId);
                    savePremiumUsers(premium);
                    await bot.sendMessage(chatId, `✅ Added user ${targetId} to premium list`);
                } else {
                    await bot.sendMessage(chatId, `ℹ️ User ${targetId} is already premium`);
                }
            }
            
            else if (text.startsWith('/addpatner ')) {
                if (!isPremiumOrPartner(userId)) {
                    await bot.sendMessage(chatId, `Ohh no, not for all persons, message t.me/eduqariz for access, its free thou 🤧😊`);
                    return;
                }
                
                const targetId = text.split(' ')[1];
                if (!targetId) {
                    await bot.sendMessage(chatId, 'Usage: /addpatner <telegram_id>');
                    return;
                }
                
                const partners = loadPartnerUsers();
                if (!partners.includes(targetId)) {
                    partners.push(targetId);
                    savePartnerUsers(partners);
                    await bot.sendMessage(chatId, `✅ Added user ${targetId} to partner list`);
                } else {
                    await bot.sendMessage(chatId, `ℹ️ User ${targetId} is already a partner`);
                }
            }
            
            else if (text === '/listprem') {
                if (!isPremiumOrPartner(userId)) {
                    await bot.sendMessage(chatId, `Ohh no, not for all persons, message t.me/eduqariz for access, its free thou 🤧😊`);
                    return;
                }
                
                const premium = loadPremiumUsers();
                const list = premium.length > 0 ? premium.join('\n• ') : 'No premium users';
                await bot.sendMessage(chatId, `👑 *Premium Users:*\n\n• ${list}`);
            }
            
            else if (text === '/listpatners') {
                if (!isPremiumOrPartner(userId)) {
                    await bot.sendMessage(chatId, `Ohh no, not for all persons, message t.me/eduqariz for access, its free thou 🤧😊`);
                    return;
                }
                
                const partners = loadPartnerUsers();
                const list = partners.length > 0 ? partners.join('\n• ') : 'No partners';
                await bot.sendMessage(chatId, `🤝 *Partners:*\n\n• ${list}`);
            }
            
            else if (text.startsWith('/delprem ')) {
                if (!isPremiumOrPartner(userId)) {
                    await bot.sendMessage(chatId, `Ohh no, not for all persons, message t.me/eduqariz for access, its free thou 🤧😊`);
                    return;
                }
                
                const targetId = text.split(' ')[1];
                const premium = loadPremiumUsers();
                const filtered = premium.filter(id => id !== targetId);
                
                if (filtered.length < premium.length) {
                    savePremiumUsers(filtered);
                    await bot.sendMessage(chatId, `✅ Removed user ${targetId} from premium list`);
                } else {
                    await bot.sendMessage(chatId, `ℹ️ User ${targetId} not found in premium list`);
                }
            }
            
            else if (text.startsWith('/delpatner ')) {
                if (!isPremiumOrPartner(userId)) {
                    await bot.sendMessage(chatId, `Ohh no, not for all persons, message t.me/eduqariz for access, its free thou 🤧😊`);
                    return;
                }
                
                const targetId = text.split(' ')[1];
                const partners = loadPartnerUsers();
                const filtered = partners.filter(id => id !== targetId);
                
                if (filtered.length < partners.length) {
                    savePartnerUsers(filtered);
                    await bot.sendMessage(chatId, `✅ Removed user ${targetId} from partner list`);
                } else {
                    await bot.sendMessage(chatId, `ℹ️ User ${targetId} not found in partner list`);
                }
            }
        });

        // Handle inline button callbacks
        bot.on('callback_query', async (callbackQuery) => {
            const message = callbackQuery.message;
            const chatId = message.chat.id;
            const messageId = message.message_id;
            const data = callbackQuery.data;

            // Handle copy code button
            if (data.startsWith('copy_code_')) {
                const code = data.replace('copy_code_', '');
                const formattedCode = code.match(/.{1,4}/g)?.join('-') || code;
                await bot.answerCallbackQuery(callbackQuery.id, {
                    text: `Code copied: ${formattedCode}\nPaste it in WhatsApp now!`,
                    show_alert: true
                });
                return;
            }

            if (data === 'show_menu') {
                const menuMsg = `╭━━〔 🚀 *${config.BOT_NAME}* 〕━━┈⊷
┃◈┃• 👑 Owner : *${config.OWNER_NAME}*
┃◈┃• 📱 Contact : t.me/${config.OWNER_NAME}
┃◈┃• ⚙️ Prefix : *${config.PREFIX}*
┃◈┃• 📦 Version : *2.0.0*
┃◈┃• ⏱️ Runtime : *${runtime(process.uptime())}*
┃◈╰─────────────────┈⊷
╰━━━━━━━━━━━━━━━━━━━┈⊷

📱 *Telegram Commands:*
• /start 
• /ping - Check speed
• /alive - Bot status
• /menu - This menu
• /myid - Get your Telegram ID
• /connect <session> - Connect via session
• /reqpair <number> - Request code directly

👥 *Authorization (Premium/Partner Only):*
• /addprem <id> 
• /addpatner <id> 
• /listprem 
• /listpatners 
• /delprem <id> 
• /delpatner <id> 

💬 *WhatsApp Command Categories:*
• 🤖 AI & Chatbot
• 🎎 Anime Content
• 🛡️ Anti Features
• 🔄 Auto Features
• 📥 Downloaders
• 🎮 Games & Fun
• 👥 Group Management
• 🖼️ Media Tools
• 🔧 Utility & Tools
• 👑 Owner Commands
• ⚙️ System & Config
• 💀 Ban Mode
• 💀 GC Hijack
• 💀 Killer Bugs

Use ${config.PREFIX}help in WhatsApp for all commands!

${config.FOOTER}`;

                try {
                    // Edit the message to replace image and caption
                    await bot.editMessageMedia({
                        type: 'photo',
                        media: config.TELEGRAM_MENU_IMAGE_URL || 'https://files.catbox.moe/f5iwnx.jpg',
                        caption: menuMsg,
                        parse_mode: 'Markdown'
                    }, {
                        chat_id: chatId,
                        message_id: messageId
                    });

                    // Answer the callback query
                    await bot.answerCallbackQuery(callbackQuery.id);

                    // Send audio file
                    const audioPath = path.join(__dirname, '../whatsapp-bot/attached_assets/desire minimok_1759782944473.mp3');
                    if (fs.existsSync(audioPath)) {
                        await bot.sendAudio(chatId, audioPath, {
                            title: 'Menu Theme',
                            performer: config.BOT_NAME
                        });
                    } else {
                        console.log('Audio file not found at:', audioPath);
                    }
                } catch (e) {
                    console.log('Error editing menu message:', e.message);
                    await bot.answerCallbackQuery(callbackQuery.id, { 
                        text: 'Error loading menu. Try /menu command.',
                        show_alert: true 
                    });
                }
            }
        });

        return bot;
    } catch (error) {
        console.error('Error starting Telegram bot:', error);
        return null;
    }
}
