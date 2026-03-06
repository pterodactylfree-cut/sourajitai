import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import config from '../config.js';
import settings from '../settings.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const commandsDir = path.join(__dirname, '../commands');
const commandsMap = new Map();

export function loadCommands(sock) {
    // Ensure commands directory exists
    if (!fs.existsSync(commandsDir)) {
        fs.mkdirSync(commandsDir, { recursive: true });
        console.log('📁 Created commands directory');
    }

    // Load all command files
    const commandFiles = fs.readdirSync(commandsDir).filter(file => file.endsWith('.js'));

    for (const file of commandFiles) {
        try {
            const commandPath = path.join(commandsDir, file);
            import(`file://${commandPath}?update=${Date.now()}`).then(commandModule => {
                const command = commandModule.default;
                if (command.pattern) {
                    commandsMap.set(command.pattern, command);
                    console.log(`  ✓ Loaded: ${file}`);
                }
            }).catch(error => {
                console.error(`  ✗ Error loading ${file}:`, error.message);
            });
        } catch (error) {
            console.error(`  ✗ Error loading ${file}:`, error.message);
        }
    }

    // Set up message handler
    sock.ev.on('messages.upsert', async ({ messages }) => {
        const msg = messages[0];
        if (!msg.message || msg.key.fromMe) return;

        const messageText = msg.message.conversation || 
                          msg.message.extendedTextMessage?.text || '';
        
        const from = msg.key.remoteJid;
        const sender = msg.key.participant || from;
        const isGroup = from.endsWith('@g.us');
        const isOwner = sender.includes(settings.OWNER_ID);

        // Check if message starts with prefix
        if (!messageText.startsWith(config.PREFIX)) return;

        const args = messageText.slice(config.PREFIX.length).trim().split(/ +/);
        const commandName = args.shift().toLowerCase();

        // Find and execute command
        for (const [pattern, command] of commandsMap) {
            if (commandName.match(pattern) || commandName === pattern) {
                try {
                    await command.execute(sock, msg, args, {
                        from,
                        sender,
                        isGroup,
                        isOwner,
                        config,
                        settings
                    });
                } catch (error) {
                    console.error(`Error executing ${commandName}:`, error);
                    await sock.sendMessage(from, { 
                        text: `❌ Error executing command: ${error.message}` 
                    });
                }
                break;
            }
        }
    });

    return commandsMap;
}
