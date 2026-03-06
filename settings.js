export default {
  // Owner Configuration
  OWNER_ID: process.env.OWNER_ID || '6909950582',
  OWNER_NUMBER: (process.env.OWNER_NUMBER || '6909950582') + '@s.whatsapp.net',
  
  // Bot Information
  BOT_NAME: 'Cortana MD',
  VERSION: '2.0.0',
  
  // Features Toggle
  ANTI_LINK: false,
  ANTI_BAD_WORD: false,
  ANTI_CALL: false,
  ANTI_DELETE: false,
  ANTI_TAG: false,
  
  AUTO_READ: false,
  AUTO_STATUS: false,
  AUTO_TYPING: false,
  
  // Command Categories (from Knightbot-MD)
  COMMAND_CATEGORIES: {
    AI_CHATBOT: '🤖 AI & Chatbot',
    ANIME: '🎎 Anime Content', 
    ANTI_FEATURES: '🛡️ Anti Features',
    AUTO_FEATURES: '🔄 Auto Features',
    DOWNLOADERS: '📥 Downloaders',
    GAMES_FUN: '🎮 Games & Fun',
    GROUP_MANAGEMENT: '👥 Group Management',
    MEDIA_TOOLS: '🖼️ Media Tools',
    UTILITY: '🔧 Utility & Tools',
    OWNER: '👑 Owner Commands',
    SYSTEM: '⚙️ System & Config'
  }
};
