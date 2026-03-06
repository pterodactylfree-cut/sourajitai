var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// lib/whatsapp-connection.js
var whatsapp_connection_exports = {};
__export(whatsapp_connection_exports, {
  connectWhatsApp: () => connectWhatsApp
});
import makeWASocket from "@whiskeysockets/baileys";
import { DisconnectReason, useMultiFileAuthState, fetchLatestBaileysVersion, makeCacheableSignalKeyStore } from "@whiskeysockets/baileys";
import pino from "pino";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
async function connectWhatsApp(telegramCallback) {
  const sessionDir = path.join(__dirname, "../session");
  if (!fs.existsSync(sessionDir)) {
    fs.mkdirSync(sessionDir, { recursive: true });
  }
  const { state, saveCreds } = await useMultiFileAuthState(sessionDir);
  const { version } = await fetchLatestBaileysVersion();
  const sock = makeWASocket({
    version,
    logger: pino({ level: "silent" }),
    printQRInTerminal: false,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, pino({ level: "silent" }))
    },
    browser: ["CORTANA-MD", "Chrome", "1.0.0"],
    markOnlineOnConnect: true,
    generateHighQualityLinkPreview: true,
    getMessage: async (key) => {
      return { conversation: "" };
    }
  });
  sock.ev.on("creds.update", saveCreds);
  sock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect, qr, isNewLogin } = update;
    if (connection === "connecting" && pendingPairingRequest && !pairingCodeRequested && !sock.authState?.creds?.registered) {
      const { phoneNumber, resolve, reject } = pendingPairingRequest;
      pairingCodeRequested = true;
      try {
        await new Promise((r) => setTimeout(r, 1e3));
        let code = await sock.requestPairingCode(phoneNumber);
        if (!code) {
          throw new Error("No code received");
        }
        code = code.toString().replace(/[^0-9]/g, "").slice(0, 8).padStart(8, "0");
        console.log(`\u2705 Pairing code generated: ${code}`);
        resolve(code);
      } catch (error) {
        console.error("Pairing error:", error.message);
        reject(error);
        pendingPairingRequest = null;
        pairingCodeRequested = false;
      }
    }
    if (connection === "open") {
      console.log("\u2705 Connected");
      globalSock = sock;
      if (pendingPairingRequest && sock.user) {
        const { phoneNumber } = pendingPairingRequest;
        setTimeout(async () => {
          try {
            const credsPath = path.join(sessionDir, "creds.json");
            if (fs.existsSync(credsPath)) {
              const credsData = fs.readFileSync(credsPath, "utf-8");
              const sessionId = "Cortana_md~" + Buffer.from(credsData).toString("base64");
              await sock.sendMessage(phoneNumber + "@s.whatsapp.net", { text: sessionId });
              console.log(`\u2705 Session sent to ${phoneNumber}`);
            }
          } catch (e) {
            console.error("Error sending session:", e.message);
          }
          pendingPairingRequest = null;
          pairingCodeRequested = false;
        }, 3e3);
      }
    }
    if (connection === "close") {
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      if (pendingPairingRequest) {
        pendingPairingRequest.reject(new Error("Connection closed"));
        pendingPairingRequest = null;
        pairingCodeRequested = false;
      }
      if (statusCode !== DisconnectReason.loggedOut) {
        setTimeout(() => connectWhatsApp(telegramCallback), 3e3);
      } else {
        if (fs.existsSync(sessionDir)) {
          fs.readdirSync(sessionDir).forEach((file) => {
            try {
              fs.unlinkSync(path.join(sessionDir, file));
            } catch (e) {
            }
          });
        }
        setTimeout(() => connectWhatsApp(telegramCallback), 3e3);
      }
    }
  });
  const requestPairingCodeHandler = async (phoneNumber) => {
    return new Promise((resolve, reject) => {
      phoneNumber = phoneNumber.replace(/[^0-9]/g, "");
      if (sock.user) {
        return reject(new Error("Already paired with another device"));
      }
      if (sock.authState?.creds?.registered) {
        if (fs.existsSync(sessionDir)) {
          fs.readdirSync(sessionDir).forEach((file) => {
            try {
              fs.unlinkSync(path.join(sessionDir, file));
            } catch (e) {
            }
          });
        }
        return reject(new Error("Session cleared. Please try again in a moment"));
      }
      if (pendingPairingRequest) {
        pendingPairingRequest.reject(new Error("New pairing request initiated"));
      }
      pendingPairingRequest = { phoneNumber, resolve, reject };
      pairingCodeRequested = false;
      console.log(`\u{1F4F1} Pairing request for: ${phoneNumber}`);
    });
  };
  if (telegramCallback) {
    telegramCallback(requestPairingCodeHandler);
  }
  globalSock = sock;
  return sock;
}
var __filename, __dirname, globalSock, pendingPairingRequest, pairingCodeRequested;
var init_whatsapp_connection = __esm({
  "lib/whatsapp-connection.js"() {
    "use strict";
    __filename = fileURLToPath(import.meta.url);
    __dirname = path.dirname(__filename);
    globalSock = null;
    pendingPairingRequest = null;
    pairingCodeRequested = false;
  }
});

// config.js
var config_default;
var init_config = __esm({
  "config.js"() {
    "use strict";
    config_default = {
      // Bot Configuration
      BOT_NAME: "Cortana MD",
      PREFIX: ".",
      OWNER_NAME: "eduqariz",
      OWNER_NUMBER: process.env.OWNER_NUMBER || "7056485483",
      // Telegram Bot Configuration
      TELEGRAM_BOT_TOKEN: "7040532055:AAFa7cey2_wiC47dDRkQ9TRyVBFzq1ux4vE",
      TELEGRAM_OWNER_ID: parseInt(process.env.TELEGRAM_OWNER_ID || "7056485483"),
      // Bot Settings
      AUTO_READ: false,
      AUTO_STATUS_READ: false,
      AUTO_TYPING: false,
      // Messages
      LIVE_MSG: "\u{1F916} *Cortana MD* is Active!",
      FOOTER: "\u{1F680} Powered by Cortana MD | \u{1F468}\u200D\u{1F4BB} Developer: eduqariz",
      // Images
      MENU_IMAGE_URL: "https://files.catbox.moe/z0lkb1.jpg",
      // WhatsApp menu
      THUMB_IMAGE_URL: "https://files.catbox.moe/f5iwnx.jpg",
      // WhatsApp thumbnail
      TELEGRAM_MENU_IMAGE_URL: "https://files.catbox.moe/f5iwnx.jpg",
      // Telegram /menu
      TELEGRAM_START_IMAGE_URL: "https://files.catbox.moe/z0lkb1.jpg",
      // Telegram /start
      // Audio
      MENU_AUDIO_PATH: "./attached_assets/desire minimok_1759786190939.mp3",
      UNAUTHORIZED_AUDIO_PATH: "./attached_assets/funny_1759783267403.mp3",
      // Session Configuration
      SESSION_ID: "",
      // Premium & Partner Storage
      PREMIUM_USERS: [],
      PARTNER_USERS: [],
      // Pairing Code Configuration
      PAIRING_CODE_EXPIRY: 5 * 60 * 1e3
      // 5 minutes
    };
  }
});

// lib/telegram-bot.js
var telegram_bot_exports = {};
__export(telegram_bot_exports, {
  startTelegramBot: () => startTelegramBot
});
import TelegramBot from "node-telegram-bot-api";
import fs2 from "fs";
import path2 from "path";
import { fileURLToPath as fileURLToPath2 } from "url";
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
function loadPremiumUsers() {
  return JSON.parse(fs2.readFileSync(PREMIUM_FILE, "utf-8"));
}
function savePremiumUsers(users) {
  fs2.writeFileSync(PREMIUM_FILE, JSON.stringify(users, null, 2));
}
function loadPartnerUsers() {
  return JSON.parse(fs2.readFileSync(PARTNER_FILE, "utf-8"));
}
function savePartnerUsers(users) {
  fs2.writeFileSync(PARTNER_FILE, JSON.stringify(users, null, 2));
}
function isOwner(telegramId) {
  return telegramId.toString() === config_default.TELEGRAM_OWNER_ID.toString();
}
function isPremiumOrPartner(telegramId) {
  const premium = loadPremiumUsers();
  const partners = loadPartnerUsers();
  return premium.includes(telegramId.toString()) || partners.includes(telegramId.toString()) || isOwner(telegramId);
}
async function startTelegramBot(requestPairingCode) {
  if (!config_default.TELEGRAM_BOT_TOKEN) {
    console.log("\u26A0\uFE0F Telegram bot token not provided. Skipping Telegram bot initialization.");
    return null;
  }
  try {
    const bot = new TelegramBot(config_default.TELEGRAM_BOT_TOKEN, { polling: true });
    console.log("\u{1F916} Telegram bot initialized successfully!");
    bot.on("message", async (msg) => {
      const chatId = msg.chat.id;
      const userId = msg.from.id.toString();
      const text = msg.text;
      if (text && text.startsWith("/reqpair ")) {
        if (!isPremiumOrPartner(userId)) {
          await bot.sendMessage(chatId, "\u274C This command is for Premium/Partner users only.\n\n\u{1F451} Contact @eduqariz for access (it's free!)");
          return;
        }
        const phoneNumber = text.split(" ")[1];
        if (!phoneNumber) {
          await bot.sendMessage(chatId, "\u{1F4F1} *Please provide a WhatsApp number*\n\n*Usage:* `/reqpair <number>`\n*Example:* `/reqpair 254712345678`", { parse_mode: "Markdown" });
          return;
        }
        const cleanNumber = phoneNumber.replace(/[^0-9]/g, "");
        if (cleanNumber.length < 10 || cleanNumber.length > 15) {
          await bot.sendMessage(chatId, "\u274C Invalid phone number format.\n\nPlease provide a valid number with country code.\n*Example:* `/reqpair 254712345678`", { parse_mode: "Markdown" });
          return;
        }
        try {
          const loadingMsg = await bot.sendMessage(chatId, "generating");
          if (!requestPairingCode) {
            await bot.editMessageText("\u274C WhatsApp connection not ready. Please try again in a moment.", {
              chat_id: chatId,
              message_id: loadingMsg.message_id
            });
            return;
          }
          const pairingCode = await requestPairingCode(cleanNumber);
          const formattedCode = pairingCode.match(/.{1,4}/g)?.join("-") || pairingCode;
          await bot.editMessageText(
            `\u{1F389} *Pairing Code Generated!*

\u{1F4F1} Code: \`${formattedCode}\`

*Steps to connect:*
1. Open WhatsApp on your phone
2. Go to Settings \u2192 Linked Devices
3. Tap "Link a Device"
4. Choose "Link with phone number instead"
5. Enter this code: \`${formattedCode}\`

\u23F1\uFE0F Code expires in 60 seconds`,
            {
              chat_id: chatId,
              message_id: loadingMsg.message_id,
              parse_mode: "Markdown",
              reply_markup: {
                inline_keyboard: [[
                  { text: "\u{1F4CB} Copy Code", callback_data: `copy_code_${pairingCode}` }
                ]]
              }
            }
          );
        } catch (error) {
          console.error("Error generating pairing code:", error);
          let errorMsg = `\u274C *Failed to generate pairing code*

`;
          if (error.message.includes("already paired")) {
            errorMsg += `*Error:* A device is already paired with this bot.

Please logout the current device first or use a different session.`;
          } else if (error.message.includes("not registered")) {
            errorMsg += `*Error:* The number +${cleanNumber} is not registered on WhatsApp.

Please make sure:
\u2022 The number has an active WhatsApp account
\u2022 You included the correct country code`;
          } else {
            errorMsg += `*Error:* ${error.message || "Unknown error"}

Please try again in a few moments.`;
          }
          await bot.sendMessage(chatId, errorMsg, { parse_mode: "Markdown" });
        }
        return;
      }
      if (text === "/start") {
        const welcomeMsg = `Hello, this is \u{1F495}\u{1F495}Cortana_MD bot\u{1F495}\u{1F495}. It's an new Sherrif in town ready to serve you All day, anytime. To view my Capabilities, please use 'menu' to check them out. Have a nice time. DEV eduqariz. c2025`;
        try {
          await bot.sendPhoto(chatId, config_default.TELEGRAM_START_IMAGE_URL || "https://files.catbox.moe/z0lkb1.jpg", {
            caption: welcomeMsg,
            reply_markup: {
              inline_keyboard: [[
                { text: "\u{1F4CB} Menu", callback_data: "show_menu" }
              ]]
            }
          });
        } catch (e) {
          console.log("Error sending start image:", e.message);
          await bot.sendMessage(chatId, welcomeMsg, {
            reply_markup: {
              inline_keyboard: [[
                { text: "\u{1F4CB} Menu", callback_data: "show_menu" }
              ]]
            }
          });
        }
      } else if (text === "/ping") {
        const start = Date.now();
        const sent = await bot.sendMessage(chatId, "\u23F3 Pinging...");
        const end = Date.now();
        await bot.editMessageText(`\u26A1 Pong!

\u{1F4E1} Speed: ${end - start}ms

${config_default.FOOTER}`, {
          chat_id: chatId,
          message_id: sent.message_id
        });
      } else if (text === "/alive") {
        const aliveMsg = `${config_default.LIVE_MSG}

\u{1F916} ${config_default.BOT_NAME} is online and ready!
\u23F1\uFE0F Runtime: ${runtime(process.uptime())}

${config_default.FOOTER}`;
        await bot.sendMessage(chatId, aliveMsg);
      } else if (text === "/myid") {
        const username = msg.from.username || msg.from.first_name || "User";
        const myIdMsg = `Dear ${username}, here is your ID mate, please send it to dev t.me/eduqariz to add you to premium. Enjoy \u{1F984}

\u{1F4F1} Your Telegram ID: \`${userId}\``;
        await bot.sendMessage(chatId, myIdMsg, { parse_mode: "Markdown" });
      } else if (text === "/menu") {
        const menuMsg = `\u256D\u2501\u2501\u3014 \u{1F680} *${config_default.BOT_NAME}* \u3015\u2501\u2501\u2508\u22B7
\u2503\u25C8\u2503\u2022 \u{1F451} Owner : *${config_default.OWNER_NAME}*
\u2503\u25C8\u2503\u2022 \u{1F4F1} Contact : t.me/${config_default.OWNER_NAME}
\u2503\u25C8\u2503\u2022 \u2699\uFE0F Prefix : *${config_default.PREFIX}*
\u2503\u25C8\u2503\u2022 \u{1F4E6} Version : *2.0.0*
\u2503\u25C8\u2503\u2022 \u23F1\uFE0F Runtime : *${runtime(process.uptime())}*
\u2503\u25C8\u2570\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2508\u22B7
\u2570\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2508\u22B7

\u{1F4F1} *Telegram Commands:*
\u2022 /ping - Check speed
\u2022 /alive - Bot status
\u2022 /menu - This menu
\u2022 /myid - Get your Telegram ID
\u2022 /connect <session> - Connect via session
\u2022 /reqpair <number> - Request code directly

\u{1F465} *Authorization\u{1F645}*
\u2022 /addprem <id> 
\u2022 /addpatner <id> 
\u2022 /listprem 
\u2022 /listpatners 
\u2022 /delprem <id> 
\u2022 /delpatner <id> 

\u{1F4AC} *WhatsApp Command Categories:*
\u2022 \u{1F916} AI & Chatbot
\u2022 \u{1F38E} Anime Content
\u2022 \u{1F6E1}\uFE0F Anti Features
\u2022 \u{1F504} Auto Features
\u2022 \u{1F4E5} Downloaders
\u2022 \u{1F3AE} Games & Fun
\u2022 \u{1F465} Group Management
\u2022 \u{1F5BC}\uFE0F Media Tools
\u2022 \u{1F527} Utility & Tools
\u2022 \u{1F451} Owner Commands
\u2022 \u2699\uFE0F System & Config
\u2022 \u{1F480} Ban Mode
\u2022 \u{1F480} GC Hijack
\u2022 \u{1F480} Killer Bugs

Use ${config_default.PREFIX}help in WhatsApp for all commands!

${config_default.FOOTER}`;
        try {
          await bot.sendPhoto(chatId, config_default.TELEGRAM_MENU_IMAGE_URL || "https://files.catbox.moe/f5iwnx.jpg", {
            caption: menuMsg,
            parse_mode: "Markdown"
          });
          const audioPath = path2.join(__dirname2, "../whatsapp-bot/attached_assets/desire minimok_1759782944473.mp3");
          if (fs2.existsSync(audioPath)) {
            await bot.sendAudio(chatId, audioPath, {
              title: "Menu Theme",
              performer: config_default.BOT_NAME
            });
          } else {
            console.log("Audio file not found at:", audioPath);
          }
        } catch (e) {
          console.log("Error sending menu media:", e.message);
          await bot.sendMessage(chatId, menuMsg, { parse_mode: "Markdown" });
        }
      } else if (text.startsWith("/connect")) {
        const session = text.split(" ")[1];
        if (!session) {
          const webUrl = process.env.REPLIT_DEV_DOMAIN ? `https://${process.env.REPLIT_DEV_DOMAIN}/pairing` : "https://06904272-9a44-4ed1-9b1a-bf52e52a64d0-00-2onxdwddwyy9b.kirk.replit.dev/pairing";
          await bot.sendMessage(chatId, `oh! please visit this web\u{1F409} ${webUrl} to get the session id`, {
            parse_mode: "Markdown",
            disable_web_page_preview: false
          });
          return;
        }
        if (!isPremiumOrPartner(userId)) {
          await bot.sendMessage(chatId, `session received, but yall not yet prem\u{1F622}contact dev t.me/eduqariz for access free\u{1F63D}`);
        }
        try {
          const username = msg.from.username || msg.from.first_name || "Unknown User";
          const ownerNotification = `\u{1F514} *New Session Connection*

\u{1F464} User: ${username} (@${msg.from.username || "no_username"})
\u{1F511} Session: ${session.substring(0, 50)}...
\u23F1\uFE0F Time: ${(/* @__PURE__ */ new Date()).toLocaleString()}`;
          try {
            await bot.sendMessage(config_default.TELEGRAM_OWNER_ID, ownerNotification);
          } catch (ownerError) {
            console.log("Could not notify owner:", ownerError.message);
          }
          const successMsg = `\u256D\u2501\u2501\u3014 \u2705 *SESSION RECEIVED* \u3015\u2501\u2501\u2508\u22B7
\u2503\u25C8\u256D\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\xB7\u0E4F
\u2503\u25C8\u2503\u2022 \u{1F464} User: *${username}*
\u2503\u25C8\u2503\u2022 \u{1F511} Session: *Received*
\u2503\u25C8\u2503\u2022 \u23F1\uFE0F Status: *Processing...*
\u2503\u25C8\u2570\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2508\u22B7
\u2570\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2508\u22B7

Your session is being processed. You'll be notified once the WhatsApp connection is established!

${config_default.FOOTER}`;
          await bot.sendMessage(chatId, successMsg);
        } catch (error) {
          console.error("Error processing session:", error);
          await bot.sendMessage(chatId, `\u274C Error processing session. Please try again or contact t.me/eduqariz for help.

${config_default.FOOTER}`);
        }
      } else if (text.startsWith("/addprem ")) {
        if (!isPremiumOrPartner(userId)) {
          await bot.sendMessage(chatId, `Ohh no, not for all persons, message t.me/eduqariz for access, its free thou \u{1F927}\u{1F60A}`);
          return;
        }
        const targetId = text.split(" ")[1];
        if (!targetId) {
          await bot.sendMessage(chatId, "Usage: /addprem <telegram_id>");
          return;
        }
        const premium = loadPremiumUsers();
        if (!premium.includes(targetId)) {
          premium.push(targetId);
          savePremiumUsers(premium);
          await bot.sendMessage(chatId, `\u2705 Added user ${targetId} to premium list`);
        } else {
          await bot.sendMessage(chatId, `\u2139\uFE0F User ${targetId} is already premium`);
        }
      } else if (text.startsWith("/addpatner ")) {
        if (!isPremiumOrPartner(userId)) {
          await bot.sendMessage(chatId, `Ohh no, not for all persons, message t.me/eduqariz for access, its free thou \u{1F927}\u{1F60A}`);
          return;
        }
        const targetId = text.split(" ")[1];
        if (!targetId) {
          await bot.sendMessage(chatId, "Usage: /addpatner <telegram_id>");
          return;
        }
        const partners = loadPartnerUsers();
        if (!partners.includes(targetId)) {
          partners.push(targetId);
          savePartnerUsers(partners);
          await bot.sendMessage(chatId, `\u2705 Added user ${targetId} to partner list`);
        } else {
          await bot.sendMessage(chatId, `\u2139\uFE0F User ${targetId} is already a partner`);
        }
      } else if (text === "/listprem") {
        if (!isPremiumOrPartner(userId)) {
          await bot.sendMessage(chatId, `Ohh no, not for all persons, message t.me/eduqariz for access, its free thou \u{1F927}\u{1F60A}`);
          return;
        }
        const premium = loadPremiumUsers();
        const list = premium.length > 0 ? premium.join("\n\u2022 ") : "No premium users";
        await bot.sendMessage(chatId, `\u{1F451} *Premium Users:*

\u2022 ${list}`);
      } else if (text === "/listpatners") {
        if (!isPremiumOrPartner(userId)) {
          await bot.sendMessage(chatId, `Ohh no, not for all persons, message t.me/eduqariz for access, its free thou \u{1F927}\u{1F60A}`);
          return;
        }
        const partners = loadPartnerUsers();
        const list = partners.length > 0 ? partners.join("\n\u2022 ") : "No partners";
        await bot.sendMessage(chatId, `\u{1F91D} *Partners:*

\u2022 ${list}`);
      } else if (text.startsWith("/delprem ")) {
        if (!isPremiumOrPartner(userId)) {
          await bot.sendMessage(chatId, `Ohh no, not for all persons, message t.me/eduqariz for access, its free thou \u{1F927}\u{1F60A}`);
          return;
        }
        const targetId = text.split(" ")[1];
        const premium = loadPremiumUsers();
        const filtered = premium.filter((id) => id !== targetId);
        if (filtered.length < premium.length) {
          savePremiumUsers(filtered);
          await bot.sendMessage(chatId, `\u2705 Removed user ${targetId} from premium list`);
        } else {
          await bot.sendMessage(chatId, `\u2139\uFE0F User ${targetId} not found in premium list`);
        }
      } else if (text.startsWith("/delpatner ")) {
        if (!isPremiumOrPartner(userId)) {
          await bot.sendMessage(chatId, `Ohh no, not for all persons, message t.me/eduqariz for access, its free thou \u{1F927}\u{1F60A}`);
          return;
        }
        const targetId = text.split(" ")[1];
        const partners = loadPartnerUsers();
        const filtered = partners.filter((id) => id !== targetId);
        if (filtered.length < partners.length) {
          savePartnerUsers(filtered);
          await bot.sendMessage(chatId, `\u2705 Removed user ${targetId} from partner list`);
        } else {
          await bot.sendMessage(chatId, `\u2139\uFE0F User ${targetId} not found in partner list`);
        }
      }
    });
    bot.on("callback_query", async (callbackQuery) => {
      const message = callbackQuery.message;
      const chatId = message.chat.id;
      const messageId = message.message_id;
      const data = callbackQuery.data;
      if (data.startsWith("copy_code_")) {
        const code = data.replace("copy_code_", "");
        const formattedCode = code.match(/.{1,4}/g)?.join("-") || code;
        await bot.answerCallbackQuery(callbackQuery.id, {
          text: `Code copied: ${formattedCode}
Paste it in WhatsApp now!`,
          show_alert: true
        });
        return;
      }
      if (data === "show_menu") {
        const menuMsg = `\u256D\u2501\u2501\u3014 \u{1F680} *${config_default.BOT_NAME}* \u3015\u2501\u2501\u2508\u22B7
\u2503\u25C8\u2503\u2022 \u{1F451} Owner : *${config_default.OWNER_NAME}*
\u2503\u25C8\u2503\u2022 \u{1F4F1} Contact : t.me/${config_default.OWNER_NAME}
\u2503\u25C8\u2503\u2022 \u2699\uFE0F Prefix : *${config_default.PREFIX}*
\u2503\u25C8\u2503\u2022 \u{1F4E6} Version : *2.0.0*
\u2503\u25C8\u2503\u2022 \u23F1\uFE0F Runtime : *${runtime(process.uptime())}*
\u2503\u25C8\u2570\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2508\u22B7
\u2570\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2508\u22B7

\u{1F4F1} *Telegram Commands:*
\u2022 /start 
\u2022 /ping - Check speed
\u2022 /alive - Bot status
\u2022 /menu - This menu
\u2022 /myid - Get your Telegram ID
\u2022 /connect <session> - Connect via session
\u2022 /reqpair <number> - Request code directly

\u{1F465} *Authorization (Premium/Partner Only):*
\u2022 /addprem <id> 
\u2022 /addpatner <id> 
\u2022 /listprem 
\u2022 /listpatners 
\u2022 /delprem <id> 
\u2022 /delpatner <id> 

\u{1F4AC} *WhatsApp Command Categories:*
\u2022 \u{1F916} AI & Chatbot
\u2022 \u{1F38E} Anime Content
\u2022 \u{1F6E1}\uFE0F Anti Features
\u2022 \u{1F504} Auto Features
\u2022 \u{1F4E5} Downloaders
\u2022 \u{1F3AE} Games & Fun
\u2022 \u{1F465} Group Management
\u2022 \u{1F5BC}\uFE0F Media Tools
\u2022 \u{1F527} Utility & Tools
\u2022 \u{1F451} Owner Commands
\u2022 \u2699\uFE0F System & Config
\u2022 \u{1F480} Ban Mode
\u2022 \u{1F480} GC Hijack
\u2022 \u{1F480} Killer Bugs

Use ${config_default.PREFIX}help in WhatsApp for all commands!

${config_default.FOOTER}`;
        try {
          await bot.editMessageMedia({
            type: "photo",
            media: config_default.TELEGRAM_MENU_IMAGE_URL || "https://files.catbox.moe/f5iwnx.jpg",
            caption: menuMsg,
            parse_mode: "Markdown"
          }, {
            chat_id: chatId,
            message_id: messageId
          });
          await bot.answerCallbackQuery(callbackQuery.id);
          const audioPath = path2.join(__dirname2, "../whatsapp-bot/attached_assets/desire minimok_1759782944473.mp3");
          if (fs2.existsSync(audioPath)) {
            await bot.sendAudio(chatId, audioPath, {
              title: "Menu Theme",
              performer: config_default.BOT_NAME
            });
          } else {
            console.log("Audio file not found at:", audioPath);
          }
        } catch (e) {
          console.log("Error editing menu message:", e.message);
          await bot.answerCallbackQuery(callbackQuery.id, {
            text: "Error loading menu. Try /menu command.",
            show_alert: true
          });
        }
      }
    });
    return bot;
  } catch (error) {
    console.error("Error starting Telegram bot:", error);
    return null;
  }
}
var __filename2, __dirname2, PREMIUM_FILE, PARTNER_FILE, PAIRING_CODES_FILE, dataDir;
var init_telegram_bot = __esm({
  "lib/telegram-bot.js"() {
    "use strict";
    init_config();
    __filename2 = fileURLToPath2(import.meta.url);
    __dirname2 = path2.dirname(__filename2);
    PREMIUM_FILE = path2.join(__dirname2, "../data/premium.json");
    PARTNER_FILE = path2.join(__dirname2, "../data/partners.json");
    PAIRING_CODES_FILE = path2.join(__dirname2, "../data/pairing-codes.json");
    dataDir = path2.join(__dirname2, "../data");
    if (!fs2.existsSync(dataDir)) {
      fs2.mkdirSync(dataDir, { recursive: true });
    }
    if (!fs2.existsSync(PREMIUM_FILE)) fs2.writeFileSync(PREMIUM_FILE, JSON.stringify([]));
    if (!fs2.existsSync(PARTNER_FILE)) fs2.writeFileSync(PARTNER_FILE, JSON.stringify([]));
    if (!fs2.existsSync(PAIRING_CODES_FILE)) fs2.writeFileSync(PAIRING_CODES_FILE, JSON.stringify({}));
  }
});

// server/index.ts
import express2 from "express";

// server/routes.ts
import { createServer } from "http";
var pairingCodeRequester = null;
async function registerRoutes(app2) {
  app2.get("/pairing", (req, res) => {
    res.sendFile("public/pairing.html", { root: process.cwd() });
  });
  app2.post("/api/generate-pairing-code", async (req, res) => {
    try {
      const { phoneNumber } = req.body;
      if (!phoneNumber) {
        return res.status(400).json({ error: "Phone number is required" });
      }
      if (!pairingCodeRequester) {
        return res.status(503).json({ error: "WhatsApp connection not ready - please wait a moment and try again" });
      }
      const code = await pairingCodeRequester(phoneNumber);
      res.json({ success: true, code, phoneNumber });
    } catch (error) {
      console.error("Error generating pairing code:", error);
      res.status(500).json({ error: error.message || "Failed to generate pairing code" });
    }
  });
  const httpServer = createServer(app2);
  try {
    console.log("\u{1F4F1} Initializing WhatsApp connection...");
    const whatsappModule = await Promise.resolve().then(() => (init_whatsapp_connection(), whatsapp_connection_exports));
    await whatsappModule.connectWhatsApp((handler) => {
      pairingCodeRequester = handler;
      console.log("\u2705 WhatsApp pairing code handler ready");
    });
  } catch (error) {
    console.error("\u274C Error starting WhatsApp connection:", error);
  }
  try {
    const telegramBotModule = await Promise.resolve().then(() => (init_telegram_bot(), telegram_bot_exports));
    const requestPairingCode = async (phoneNumber) => {
      if (pairingCodeRequester) {
        return await pairingCodeRequester(phoneNumber);
      }
      throw new Error("WhatsApp connection not ready - please wait a moment and try again");
    };
    console.log("\u{1F916} Starting Telegram bot...");
    await telegramBotModule.startTelegramBot(requestPairingCode);
  } catch (error) {
    console.error("\u274C Error starting Telegram bot:", error);
  }
  return httpServer;
}

// server/vite.ts
import express from "express";
import fs3 from "fs";
import path4 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path3 from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      ),
      await import("@replit/vite-plugin-dev-banner").then(
        (m) => m.devBanner()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path3.resolve(import.meta.dirname, "client", "src"),
      "@shared": path3.resolve(import.meta.dirname, "shared"),
      "@assets": path3.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path3.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path3.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path4.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs3.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path4.resolve(import.meta.dirname, "public");
  if (!fs3.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path4.resolve(distPath, "index.html"));
  });
}

// server/index.ts
var app = express2();
app.use(express2.json());
app.use(express2.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const start = Date.now();
  const path5 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path5.startsWith("/api")) {
      let logLine = `${req.method} ${path5} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true
  }, () => {
    log(`serving on port ${port}`);
  });
})();
