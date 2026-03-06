import settings from '../settings.js';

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

export default {
    pattern: 'menu',
    desc: 'Show bot menu with all commands',
    category: 'General',
    async execute(sock, msg, args, { from, config }) {
        const categories = settings.COMMAND_CATEGORIES;
        
        const menuText = `╭━━〔 🚀 *${config.BOT_NAME.toUpperCase()}* 〕━━┈⊷
┃◈╭─────────────────·๏
┃◈┃• 👑 Owner : *${config.OWNER_NAME}*
┃◈┃• 📱 Contact : *t.me/${config.OWNER_NAME}*
┃◈┃• ⚙️ Prefix : *[${config.PREFIX}]*
┃◈┃• 📦 Version : *2.0.0*
┃◈┃• ⏱️ Runtime : *${runtime(process.uptime())}*
┃◈╰─────────────────┈⊷
╰━━━━━━━━━━━━━━━━━━━┈⊷

╭━━〔 📂 *COMMAND CATEGORIES* 〕━━┈⊷
┃◈╭─────────────────·๏
┃◈┃• ${categories.AI_CHATBOT}
┃◈┃• ${categories.ANIME}
┃◈┃• ${categories.ANTI_FEATURES}
┃◈┃• ${categories.AUTO_FEATURES}
┃◈┃• ${categories.DOWNLOADERS}
┃◈┃• ${categories.GAMES_FUN}
┃◈┃• ${categories.GROUP_MANAGEMENT}
┃◈┃• ${categories.MEDIA_TOOLS}
┃◈┃• ${categories.UTILITY}
┃◈┃• ${categories.OWNER}
┃◈┃• ${categories.SYSTEM}
┃◈┃• 💀 Ban Mode
┃◈┃• 💀 GC Hijack
┃◈┃• 💀 Killer Bugs
┃◈╰─────────────────┈⊷
╰━━━━━━━━━━━━━━━━━━━┈⊷

📝 *Quick Commands:*
• ${config.PREFIX}help - Command list
• ${config.PREFIX}alive - Bot status
• ${config.PREFIX}ping - Check speed

${config.FOOTER}`;

        await sock.sendMessage(from, { text: menuText });
    }
};
