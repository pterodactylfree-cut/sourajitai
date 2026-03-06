
const settings = require('../settings');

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

async function menuCommand(sock, chatId, message) {
    const menuText = `╭━━〔 🚀 *CORTANA MD* 〕━━┈⊷
┃◈╭─────────────────·๏
┃◈┃• 👑 Owner : *Mr Unique Hacker*
┃◈┃• 📱 Contact : *wa.me/255757407601*
┃◈┃• ⚙️ Prefix : *.*
┃◈┃• 📦 Version : *2.0.0*
┃◈┃• ⏱️ Runtime : *${runtime(process.uptime())}*
┃◈╰─────────────────┈⊷
╰━━━━━━━━━━━━━━━━━━━┈⊷

📂 *ALL COMMANDS:*

╔═══════════════════╗
🌐 *General Commands*:
║ ➤ .help or .menu
║ ➤ .ping - Check speed
║ ➤ .alive - Bot status
║ ➤ .owner - Owner info
║ ➤ .settings - Bot settings
╚═══════════════════╝

╔═══════════════════╗
👮‍♂️ *Admin Commands*:
║ ➤ .ban @user
║ ➤ .unban @user
║ ➤ .promote @user
║ ➤ .demote @user
║ ➤ .mute [minutes]
║ ➤ .unmute
║ ➤ .kick @user
║ ➤ .warn @user
║ ➤ .warnings @user
║ ➤ .delete (reply to msg)
║ ➤ .tagall
║ ➤ .tagnotadmin
║ ➤ .hidetag <text>
║ ➤ .tag <text>
║ ➤ .antilink on/off
║ ➤ .antitag on/off
║ ➤ .antibadword on/off
║ ➤ .chatbot on/off
║ ➤ .welcome on/off
║ ➤ .goodbye on/off
║ ➤ .resetlink
║ ➤ .staff
║ ➤ .groupinfo
║ ➤ .setgdesc <text>
║ ➤ .setgname <text>
║ ➤ .setgpp (reply to image)
║ ➤ .clear
╚═══════════════════╝

╔═══════════════════╗
🔒 *Owner Commands*:
║ ➤ .mode public/private
║ ➤ .clearsession
║ ➤ .antidelete on/off
║ ➤ .cleartmp
║ ➤ .update
║ ➤ .setpp (reply to image)
║ ➤ .autoreact on/off
║ ➤ .autostatus on/off
║ ➤ .autotyping on/off
║ ➤ .autoread on/off
║ ➤ .anticall on/off
║ ➤ .pmblocker on/off
║ ➤ .mention on/off
║ ➤ .setmention (reply to msg)
║ ➤ .sudo (add sudo users)
╚═══════════════════╝

╔═══════════════════╗
🎨 *Media & Stickers*:
║ ➤ .sticker (reply to image)
║ ➤ .s (reply to image)
║ ➤ .take <packname>
║ ➤ .simage (reply to sticker)
║ ➤ .crop (reply to image)
║ ➤ .emojimix <emoji>+<emoji>
║ ➤ .tgsticker <link>
╚═══════════════════╝

╔═══════════════════╗
🖼️ *Image Tools*:
║ ➤ .blur (reply to image)
║ ➤ .removebg (reply to image)
║ ➤ .remini (reply to image)
║ ➤ .imagine <prompt>
║ ➤ .flux <prompt>
║ ➤ .wasted @user
║ ➤ .character @user
╚═══════════════════╝

╔═══════════════════╗
📥 *Downloaders*:
║ ➤ .play <song>
║ ➤ .song <title>
║ ➤ .video <title>
║ ➤ .ytmp4 <title>
║ ➤ .tiktok <url>
║ ➤ .instagram <url>
║ ➤ .igs <url>
║ ➤ .igsc <url>
║ ➤ .facebook <url>
║ ➤ .spotify <url>
╚═══════════════════╝

╔═══════════════════╗
🤖 *AI Commands*:
║ ➤ .gpt <question>
║ ➤ .gemini <question>
║ ➤ .sora <prompt>
╚═══════════════════╝

╔═══════════════════╗
🎮 *Games & Fun*:
║ ➤ .tictactoe @user
║ ➤ .hangman
║ ➤ .guess <letter>
║ ➤ .trivia
║ ➤ .answer <answer>
║ ➤ .truth
║ ➤ .dare
║ ➤ .ship @user
║ ➤ .compliment @user
║ ➤ .insult @user
║ ➤ .flirt
║ ➤ .8ball <question>
║ ➤ .simp @user
║ ➤ .stupid @user
║ ➤ .joke
║ ➤ .meme
║ ➤ .quote
║ ➤ .fact
╚═══════════════════╝

╔═══════════════════╗
🔤 *Text Maker*:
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
🔧 *Utility*:
║ ➤ .translate <text>
║ ➤ .trt <text>
║ ➤ .lyrics <song>
║ ➤ .weather <city>
║ ➤ .news
║ ➤ .ss <url>
║ ➤ .url (reply to media)
║ ➤ .tts <text>
║ ➤ .attp <text>
║ ➤ .vv (reply to view once)
║ ➤ .jid
╚═══════════════════╝

╔═══════════════════╗
🧩 *MISC Effects*:
║ ➤ .heart
║ ➤ .horny
║ ➤ .circle
║ ➤ .lgbt
║ ➤ .lolice
║ ➤ .simpcard
║ ➤ .tonikawa
║ ➤ .its-so-stupid
║ ➤ .namecard
║ ➤ .oogway
║ ➤ .oogway2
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
🎎 *Anime*:
║ ➤ .animu <category>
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
🖼️ *Pies*:
║ ➤ .pies <country>
║ ➤ .china
║ ➤ .indonesia
║ ➤ .japan
║ ➤ .korea
║ ➤ .hijab
╚═══════════════════╝

╔═══════════════════╗
💝 *Special*:
║ ➤ .goodnight
║ ➤ .shayari
║ ➤ .roseday
║ ➤ .git / .github / .repo
╚═══════════════════╝

*Cortana MD © 2025*
_by Mr Unique Hacker_`;

    await sock.sendMessage(chatId, {
        text: menuText,
        contextInfo: {
            forwardingScore: 1,
            isForwarded: true,
            forwardedNewsletterMessageInfo: {
                newsletterJid: '120363161513685998@newsletter',
                newsletterName: 'Cortana MD',
                serverMessageId: -1
            }
        }
    }, { quoted: message });
}

module.exports = menuCommand;
