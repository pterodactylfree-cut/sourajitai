# WhatsApp Bot Setup Guide (Knightbot-MD)

## ✅ What's Been Set Up

I've successfully added **102 WhatsApp plugin commands** from the Knightbot-MD repository to your project! Here's what's included:

### 📋 Available Commands & Plugins:

#### 🤖 **AI & Chatbot**
- `.gpt <query>` - GPT AI responses
- `.gemini <query>` - Gemini AI responses  
- `.chatbot on/off` - Toggle chatbot mode

#### 🎎 **Anime Content**
- `.anime <name>` - Search anime
- `.character <name>` - Get character info

#### 🛡️ **Anti Features** (Group Protection)
- `.antilink on/off` - Prevent link sharing
- `.antibadword on/off` - Filter bad words
- `.anticall on/off` - Block calls
- `.antidelete on/off` - Detect deleted messages
- `.antitag on/off` - Prevent mass tagging

#### 🔄 **Auto Features**
- `.autoread on/off` - Auto-read messages
- `.autostatus on/off` - Auto-view statuses  
- `.autotyping on/off` - Show typing indicator

#### 📥 **Downloaders**
- `.facebook <url>` - Download FB videos
- `.instagram <url>` - Download IG content
- `.tiktok <url>` - Download TikTok videos
- `.youtube <url>` - Download YouTube videos
- `.spotify <url>` - Download Spotify tracks

#### 🎮 **Games & Fun**
- `.ttt` - Tic Tac Toe
- `.dare` - Get a dare
- `.truth` - Truth or dare
- `.8ball <question>` - Magic 8 ball
- `.hangman` - Play hangman
- `.trivia` - Trivia quiz

#### 👥 **Group Management**
- `.tagall` - Tag all members
- `.hidetag <message>` - Hidden tag
- `.ban @user` - Ban user
- `.kick @user` - Kick user
- `.promote @user` - Make admin
- `.demote @user` - Remove admin
- `.mute / .unmute` - Mute/unmute group
- `.groupinfo` - Group details
- `.resetlink` - Reset group invite link

#### 🖼️ **Media Tools**
- `.sticker` - Create sticker from image/video
- `.attp <text>` - Animated text sticker
- `.emojimix <emoji1+emoji2>` - Mix emojis
- `.blur <reply to image>` - Blur images
- `.take <packname>|<author>` - Change sticker metadata
- `.removebg` - Remove image background

#### 🔧 **Utility Tools**
- `.weather <city>` - Get weather info
- `.translate <text>` - Translate text
- `.fact` - Random fact
- `.quote` - Inspirational quote
- `.joke` - Random joke
- `.lyrics <song>` - Get song lyrics
- `.ss <url>` - Screenshot website

#### 👑 **Owner Commands**
- `.clearsession` - Clear bot session
- `.cleartmp` - Clean temp files
- `.delete` (reply to message) - Delete bot message
- `.setpp` - Set bot profile picture

#### ⚙️ **System Commands**
- `.menu` - Show bot menu
- `.help` - List all commands
- `.alive` - Check bot status
- `.ping` - Check bot speed

---

## 🚀 How to Connect the Bot to WhatsApp

### Step 1: Configure Your Phone Number

Edit `whatsapp-bot/settings.js`:

```javascript
ownerNumber: 'YOUR_PHONE_NUMBER_HERE', // Example: '1234567890' (without +)
```

### Step 2: Get Pairing Code

The bot uses **pairing code** authentication (no QR code needed). 

To connect:

1. **Run the bot** in your terminal:
   ```bash
   cd whatsapp-bot
   node index.js
   ```

2. **Enter your WhatsApp number** when prompted (without + or spaces)
   - Example: `1234567890` for +1-234-567-890

3. **Get the 8-digit pairing code** displayed in the terminal

4. **Open WhatsApp** on your phone:
   - Go to **Settings** → **Linked Devices**  
   - Tap **Link a Device**
   - Enter the pairing code

5. **Bot will connect!** The session will be saved automatically.

### Step 3: Bot is Ready!

Once connected, the bot will:
- ✅ Respond to commands in groups and DMs
- ✅ Auto-load all 102 plugins
- ✅ Stay connected (session saved in `whatsapp-bot/session/`)

---

## 📁 Project Structure

```
whatsapp-bot/
├── commands/          # 102 plugin commands
├── lib/              # Helper functions  
├── data/             # Bot data storage
├── session/          # WhatsApp session (generated after pairing)
├── config.js         # API configurations
├── settings.js       # Bot settings
├── index.js          # Main bot file
├── main.js           # Message handler
└── SETUP.md          # This file
```

---

## 🔧 Configuration Files

### `settings.js` - Main Bot Settings
```javascript
{
  botName: "Knight Bot",        // Bot display name
  ownerNumber: 'YOUR_NUMBER',   // Your WhatsApp number
  commandMode: "public",        // public or private mode
  version: "2.2.0"
}
```

### `config.js` - API Keys
Contains API endpoints and keys for various features (downloaders, AI, etc.)

---

## 🐛 Troubleshooting

### Issue: "chalk is not a function"
✅ **Fixed!** A compatibility wrapper has been added.

### Issue: "Cannot read session"
❌ **You need to pair the bot first** using the steps above.

### Issue: "Phone number invalid"
- Use full international format: `1234567890` (no + or spaces)
- Include country code: `1` for US, `44` for UK, `91` for India, etc.

### Issue: Bot doesn't respond
- Check if bot is connected: send `.alive`
- Verify your number is set as owner in `settings.js`
- Check prefix is `.` (dot)

---

## 🎯 Next Steps

1. **Configure** your phone number in `settings.js`
2. **Run the bot**: `cd whatsapp-bot && node index.js`  
3. **Get pairing code** and connect to WhatsApp
4. **Start using** all 102 commands!

---

## 📝 Notes

- The bot runs independently from your main web application
- All commands use the `.` prefix by default
- Session is saved after first connection (no need to pair again)
- All 102 plugins are automatically loaded

---

## 🆘 Need Help?

1. Check that your phone number is correct in `settings.js`
2. Ensure WhatsApp is installed on your phone
3. Make sure you have a stable internet connection
4. Verify the bot process is running

**Enjoy your WhatsApp bot with 102 powerful plugins! 🎉**
