import makeWASocket from '@whiskeysockets/baileys';
import { DisconnectReason, useMultiFileAuthState, fetchLatestBaileysVersion, makeCacheableSignalKeyStore } from '@whiskeysockets/baileys';
import pino from 'pino';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let globalSock = null;
let pendingPairingRequest = null;
let pairingCodeRequested = false;

export async function connectWhatsApp(telegramCallback) {
    const sessionDir = path.join(__dirname, '../session');
    
    if (!fs.existsSync(sessionDir)) {
        fs.mkdirSync(sessionDir, { recursive: true });
    }

    const { state, saveCreds } = await useMultiFileAuthState(sessionDir);
    const { version } = await fetchLatestBaileysVersion();

    const sock = makeWASocket({
        version,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        auth: {
            creds: state.creds,
            keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'silent' }))
        },
        browser: ['CORTANA-MD', 'Chrome', '1.0.0'],
        markOnlineOnConnect: true,
        generateHighQualityLinkPreview: true,
        getMessage: async (key) => {
            return { conversation: '' };
        }
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr, isNewLogin } = update;

        // Request pairing code when connecting (only once)
        if (connection === 'connecting' && pendingPairingRequest && !pairingCodeRequested && !sock.authState?.creds?.registered) {
            const { phoneNumber, resolve, reject } = pendingPairingRequest;
            pairingCodeRequested = true;
            
            try {
                // Wait a bit for the connection to stabilize
                await new Promise(r => setTimeout(r, 1000));
                
                let code = await sock.requestPairingCode(phoneNumber);
                
                if (!code) {
                    throw new Error('No code received');
                }
                
                // Ensure code is 8 digits
                code = code.toString().replace(/[^0-9]/g, '').slice(0, 8).padStart(8, '0');
                
                console.log(`✅ Pairing code generated: ${code}`);
                resolve(code);
                
            } catch (error) {
                console.error('Pairing error:', error.message);
                reject(error);
                pendingPairingRequest = null;
                pairingCodeRequested = false;
            }
        }

        if (connection === 'open') {
            console.log('✅ Connected');
            globalSock = sock;
            
            // Send session after successful pairing with a delay to ensure connection is stable
            if (pendingPairingRequest && sock.user) {
                const { phoneNumber } = pendingPairingRequest;
                
                setTimeout(async () => {
                    try {
                        const credsPath = path.join(sessionDir, 'creds.json');
                        if (fs.existsSync(credsPath)) {
                            const credsData = fs.readFileSync(credsPath, 'utf-8');
                            const sessionId = 'Cortana_md~' + Buffer.from(credsData).toString('base64');
                            await sock.sendMessage(phoneNumber + '@s.whatsapp.net', { text: sessionId });
                            console.log(`✅ Session sent to ${phoneNumber}`);
                        }
                    } catch (e) {
                        console.error('Error sending session:', e.message);
                    }
                    
                    pendingPairingRequest = null;
                    pairingCodeRequested = false;
                }, 3000); // Wait 3 seconds for connection to stabilize
            }
        }

        if (connection === 'close') {
            const statusCode = lastDisconnect?.error?.output?.statusCode;
            
            if (pendingPairingRequest) {
                pendingPairingRequest.reject(new Error('Connection closed'));
                pendingPairingRequest = null;
                pairingCodeRequested = false;
            }
            
            if (statusCode !== DisconnectReason.loggedOut) {
                setTimeout(() => connectWhatsApp(telegramCallback), 3000);
            } else {
                if (fs.existsSync(sessionDir)) {
                    fs.readdirSync(sessionDir).forEach(file => {
                        try { fs.unlinkSync(path.join(sessionDir, file)); } catch (e) {}
                    });
                }
                setTimeout(() => connectWhatsApp(telegramCallback), 3000);
            }
        }
    });

    const requestPairingCodeHandler = async (phoneNumber) => {
        return new Promise((resolve, reject) => {
            phoneNumber = phoneNumber.replace(/[^0-9]/g, '');
            
            if (sock.user) {
                return reject(new Error('Already paired with another device'));
            }
            
            // Clear any old session before pairing
            if (sock.authState?.creds?.registered) {
                if (fs.existsSync(sessionDir)) {
                    fs.readdirSync(sessionDir).forEach(file => {
                        try { fs.unlinkSync(path.join(sessionDir, file)); } catch (e) {}
                    });
                }
                return reject(new Error('Session cleared. Please try again in a moment'));
            }
            
            // Clear previous pending request if any
            if (pendingPairingRequest) {
                pendingPairingRequest.reject(new Error('New pairing request initiated'));
            }
            
            pendingPairingRequest = { phoneNumber, resolve, reject };
            pairingCodeRequested = false;
            
            console.log(`📱 Pairing request for: ${phoneNumber}`);
        });
    };

    if (telegramCallback) {
        telegramCallback(requestPairingCodeHandler);
    }

    globalSock = sock;
    return sock;
}
