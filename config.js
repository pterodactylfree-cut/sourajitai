export default {
  // Bot Configuration
  BOT_NAME: 'Cortana MD',
  PREFIX: '.',
  OWNER_NAME: 'eduqariz',
  OWNER_NUMBER: process.env.OWNER_NUMBER || '916909950582',

  // Telegram Bot Configuration
  TELEGRAM_BOT_TOKEN: '8227349326:AAGIcSsPGu5IAFZZEA4sf2vzEOUwQ0o5Y3k',
  TELEGRAM_OWNER_ID: parseInt(process.env.TELEGRAM_OWNER_ID || '5991268225'),

  // Bot Settings
  AUTO_READ: false,
  AUTO_STATUS_READ: false,
  AUTO_TYPING: false,

  // Messages
  LIVE_MSG: '🤖 *Cortana MD* is Active!',
  FOOTER: '🚀 Powered by Cortana MD | 👨‍💻 Developer: eduqariz',

  // Images
  MENU_IMAGE_URL: 'https://files.catbox.moe/z0lkb1.jpg', // WhatsApp menu
  THUMB_IMAGE_URL: 'https://files.catbox.moe/f5iwnx.jpg', // WhatsApp thumbnail
  TELEGRAM_MENU_IMAGE_URL: 'https://files.catbox.moe/f5iwnx.jpg', // Telegram /menu
  TELEGRAM_START_IMAGE_URL: 'https://files.catbox.moe/z0lkb1.jpg', // Telegram /start

  // Audio
  MENU_AUDIO_PATH: './attached_assets/desire minimok_1759786190939.mp3',
  UNAUTHORIZED_AUDIO_PATH: './attached_assets/funny_1759783267403.mp3',

  // Session Configuration
  SESSION_ID: '',

  // Premium & Partner Storage
  PREMIUM_USERS: [],
  PARTNER_USERS: [],

  // Pairing Code Configuration
  PAIRING_CODE_EXPIRY: 5 * 60 * 1000, // 5 minutes
};
