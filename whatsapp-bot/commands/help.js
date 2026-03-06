const settings = require('../settings');
const fs = require('fs');
const path = require('path');

async function menuCommand(sock, chatId, message, args) {
    const menuText = `╭━━〔 🚀 *CORTANA MD* 〕━━┈⊷
┃◈╭─────────────────·๏
┃◈┃• 👑 Owner : *Mr Unique Hacker*
┃◈┃• 📱 Contact : *wa.me/255757407601*
┃◈┃• ⚙️ Prefix : *.*
┃◈┃• 📦 Version : *2.0.0*
┃◈╰─────────────────┈⊷
╰━━━━━━━━━━━━━━━━━━━┈⊷

📂 *COMMAND CATEGORIES:*

🤖 *AI & Chatbot*
• .gpt <query> - ChatGPT AI
• .gemini <query> - Google Gemini
• .chatbot on/off - Auto AI chat

📥 *Downloaders*
• .play <song> - Download song
• .song <title> - Search & download
• .tiktok <url> - TikTok video
• .instagram <url> - IG download
• .facebook <url> - FB video
• .spotify <url> - Spotify track

🖼️ *Media & Stickers*
• .sticker - Image to sticker
• .take <name> - Edit sticker
• .toimg - Sticker to image
• .emojimix <emoji+emoji>

👥 *Group Management*
• .tagall - Mention everyone
• .hidetag <text> - Hidden tag
• .promote @user - Make admin
• .demote @user - Remove admin
• .kick @user - Remove member
• .mute / .unmute - Group chat
• .antilink on/off - Block links
• .warn @user - Warn member

🎮 *Games & Fun*
• .truth - Truth question
• .dare - Dare challenge
• .ship @user1 @user2
• .compliment @user
• .insult @user
• .joke - Random joke
• .meme - Random meme

🛡️ *Anti Features*
• .antilink on/off
• .antibadword on/off
• .anticall on/off
• .antitag on/off
• .antidelete on/off

🔄 *Auto Features*
• .autoread on/off
• .autostatus on/off
• .autotyping on/off

🎨 *Image Tools*
• .imagine <prompt> - AI image
• .removebg - Remove background
• .blur - Blur image
• .remini - Enhance quality
• .wasted - Wasted effect

🔧 *Utility*
• .translate <lang> <text>
• .lyrics <song>
• .weather <city>
• .news - Latest news
• .quote - Random quote
• .fact - Random fact

👑 *Owner Only*
• .ban / .unban @user
• .broadcast <msg>
• .eval <code>
• .update - Update bot

⚙️ *System*
• .ping - Check speed
• .alive - Bot status
• .settings - Bot config
• .clear - Clear messages

Type *.help <command>* for details

${config.FOOTER || 'Cortana MD © 2025'}`;

    await sock.sendMessage(chatId, {
        text: menuText
    }, { quoted: message });
}

async function helpCommand(sock, chatId, message, args) {
    const helpMessage = `
╔═══════════════════╗
   *🤖 ${settings.botName || 'KnightBot-MD'}*
   Version: *${settings.version || '3.0.0'}*
   by ${settings.botOwner || 'Mr Unique Hacker'}
   YT : ${global.ytch}
╚═══════════════════╝

*Available Commands:*

╔═══════════════════╗
🌐 *General Commands*:
║ ➤ .help or .menu
║ ➤ .ping
║ ➤ .alive
║ ➤ .tts <text>
║ ➤ .owner
║ ➤ .joke
║ ➤ .quote
║ ➤ .fact
║ ➤ .weather <city>
║ ➤ .news
║ ➤ .attp <text>
║ ➤ .lyrics <song_title>
║ ➤ .8ball <question>
║ ➤ .groupinfo
║ ➤ .staff or .admins
║ ➤ .vv
║ ➤ .trt <text> <lang>
║ ➤ .ss <link>
║ ➤ .jid
║ ➤ .url
╚═══════════════════╝

╔═══════════════════╗
👮‍♂️ *Admin Commands*:
║ ➤ .ban @user
║ ➤ .promote @user
║ ➤ .demote @user
║ ➤ .mute <minutes>
║ ➤ .unmute
║ ➤ .delete or .del
║ ➤ .kick @user
║ ➤ .warnings @user
║ ➤ .warn @user
║ ➤ .antilink
║ ➤ .antibadword
║ ➤ .clear
║ ➤ .tag <message>
║ ➤ .tagall
║ ➤ .tagnotadmin
║ ➤ .hidetag <message>
║ ➤ .chatbot
║ ➤ .resetlink
║ ➤ .antitag <on/off>
║ ➤ .welcome <on/off>
║ ➤ .goodbye <on/off>
║ ➤ .setgdesc <description>
║ ➤ .setgname <new name>
║ ➤ .setgpp (reply to image)
╚═══════════════════╝

╔═══════════════════╗
🔒 *Owner Commands*:
║ ➤ .mode <public/private>
║ ➤ .clearsession
║ ➤ .antidelete
║ ➤ .cleartmp
║ ➤ .update
║ ➤ .settings
║ ➤ .setpp <reply to image>
║ ➤ .autoreact <on/off>
║ ➤ .autostatus <on/off>
║ ➤ .autostatus react <on/off>
║ ➤ .autotyping <on/off>
║ ➤ .autoread <on/off>
║ ➤ .anticall <on/off>
║ ➤ .pmblocker <on/off/status>
║ ➤ .pmblocker setmsg <text>
║ ➤ .setmention <reply to msg/media>
║ ➤ .mention <on/off>
╚═══════════════════╝

╔═══════════════════╗
🎨 *Image/Sticker Commands*:
║ ➤ .blur <image>
║ ➤ .simage <reply to sticker>
║ ➤ .sticker <reply to image>
║ ➤ .removebg
║ ➤ .remini
║ ➤ .crop <reply to image>
║ ➤ .tgsticker <Link>
║ ➤ .meme
║ ➤ .take <packname>
║ ➤ .emojimix <emj1>+<emj2>
║ ➤ .igs <insta link>
║ ➤ .igsc <insta link>
╚═══════════════════╝

╔═══════════════════╗
🖼️ *Pies Commands*:
║ ➤ .pies <country>
║ ➤ .china
║ ➤ .indonesia
║ ➤ .japan
║ ➤ .korea
║ ➤ .hijab
╚═══════════════════╝

╔═══════════════════╗
🎮 *Game Commands*:
║ ➤ .tictactoe @user
║ ➤ .hangman
║ ➤ .guess <letter>
║ ➤ .trivia
║ ➤ .answer <answer>
║ ➤ .truth
║ ➤ .dare
╚═══════════════════╝

╔═══════════════════╗
🤖 *AI Commands*:
║ ➤ .gpt <question>
║ ➤ .gemini <question>
║ ➤ .imagine <prompt>
║ ➤ .flux <prompt>
║ ➤ .sora <prompt>
╚═══════════════════╝

╔═══════════════════╗
🎯 *Fun Commands*:
║ ➤ .compliment @user
║ ➤ .insult @user
║ ➤ .flirt
║ ➤ .shayari
║ ➤ .goodnight
║ ➤ .roseday
║ ➤ .character @user
║ ➤ .wasted @user
║ ➤ .ship @user
║ ➤ .simp @user
║ ➤ .stupid @user [text]
╚═══════════════════╝

╔═══════════════════╗
🔤 *Textmaker*:
║ ➤ .metallic <text>
║ ➤ .ice <text>
║ ➤ .snow <text>
║ ➤ .impressive <text>
║ ➤ .matrix <text>
║ ➤ .light <text>
║ ➤ .neon <text>
║ ➤ .devil <text>
║ ➤ .purple <text>
║ ➤ .thunder <text>
║ ➤ .leaves <text>
║ ➤ .1917 <text>
║ ➤ .arena <text>
║ ➤ .hacker <text>
║ ➤ .sand <text>
║ ➤ .blackpink <text>
║ ➤ .glitch <text>
║ ➤ .fire <text>
╚═══════════════════╝

╔═══════════════════╗
📥 *Downloader*:
║ ➤ .play <song_name>
║ ➤ .song <song_name>
║ ➤ .spotify <query>
║ ➤ .instagram <link>
║ ➤ .facebook <link>
║ ➤ .tiktok <link>
║ ➤ .video <song name>
║ ➤ .ytmp4 <Link>
╚═══════════════════╝

╔═══════════════════╗
🧩 *MISC*:
║ ➤ .heart
║ ➤ .horny
║ ➤ .circle
║ ➤ .lgbt
║ ➤ .lolice
║ ➤ .its-so-stupid
║ ➤ .namecard
║ ➤ .oogway
║ ➤ .tweet
║ ➤ .ytcomment
║ ➤ .comrade
║ ➤ .gay
║ ➤ .glass
║ ➤ .jail
║ ➤ .passed
║ ➤ .triggered
╚═══════════════════╝

╔═══════════════════╗
🖼️ *ANIME*:
║ ➤ .neko
║ ➤ .waifu
║ ➤ .loli
║ ➤ .nom
║ ➤ .poke
║ ➤ .cry
║ ➤ .kiss
║ ➤ .pat
║ ➤ .hug
║ ➤ .wink
║ ➤ .facepalm
╚═══════════════════╝

╔═══════════════════╗
💻 *Github Commands:*
║ ➤ .git
║ ➤ .github
║ ➤ .sc
║ ➤ .script
║ ➤ .repo
╚═══════════════════╝

Join our channel for updates:`;

    try {
        const audioPath = path.join(__dirname, '../attached_assets/desire minimok_1759782944473.mp3');
        const imagePath = path.join(__dirname, '../assets/bot_image.jpg');

        // Try to send audio with menu
        if (fs.existsSync(audioPath)) {
            const audioBuffer = fs.readFileSync(audioPath);
            const imageBuffer = fs.existsSync(imagePath) ? fs.readFileSync(imagePath) : null;

            await sock.sendMessage(chatId, {
                audio: audioBuffer,
                mimetype: 'audio/mp4',
                ptt: false,
                jpegThumbnail: imageBuffer,
                contextInfo: {
                    externalAdReply: {
                        title: `${settings.botName || 'KnightBot-MD'} Menu`,
                        body: helpMessage.substring(0, 200) + '...',
                        thumbnail: imageBuffer,
                        mediaType: 1,
                        sourceUrl: global.ytch || 'https://youtube.com/@mr_unique_hacker'
                    }
                }
            }, { quoted: message });
        } else if (fs.existsSync(imagePath)) {
            const imageBuffer = fs.readFileSync(imagePath);

            await sock.sendMessage(chatId, {
                image: imageBuffer,
                caption: helpMessage,
                contextInfo: {
                    forwardingScore: 1,
                    isForwarded: true,
                    forwardedNewsletterMessageInfo: {
                        newsletterJid: '120363161513685998@newsletter',
                        newsletterName: 'KnightBot MD',
                        serverMessageId: -1
                    }
                }
            },{ quoted: message });
        } else {
            console.error('Bot media not found');
            await sock.sendMessage(chatId, {
                text: helpMessage,
                contextInfo: {
                    forwardingScore: 1,
                    isForwarded: true,
                    forwardedNewsletterMessageInfo: {
                        newsletterJid: '120363161513685998@newsletter',
                        newsletterName: 'KnightBot MD by Mr Unique Hacker',
                        serverMessageId: -1
                    }
                }
            });
        }
    } catch (error) {
        console.error('Error in help command:', error);
        await sock.sendMessage(chatId, { text: helpMessage });
    }
}

module.exports = {
    menuCommand,
    helpCommand
};