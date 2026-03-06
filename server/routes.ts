import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

let pairingCodeRequester: ((phoneNumber: string) => Promise<string>) | null = null;

export async function registerRoutes(app: Express): Promise<Server> {
  // Serve pairing code webpage
  app.get('/pairing', (req, res) => {
    res.sendFile('public/pairing.html', { root: process.cwd() });
  });

  // API endpoint for generating pairing code
  app.post('/api/generate-pairing-code', async (req, res) => {
    try {
      const { phoneNumber } = req.body;
      
      if (!phoneNumber) {
        return res.status(400).json({ error: 'Phone number is required' });
      }

      if (!pairingCodeRequester) {
        return res.status(503).json({ error: 'WhatsApp connection not ready - please wait a moment and try again' });
      }

      const code = await pairingCodeRequester(phoneNumber);
      res.json({ success: true, code, phoneNumber });
    } catch (error: any) {
      console.error('Error generating pairing code:', error);
      res.status(500).json({ error: error.message || 'Failed to generate pairing code' });
    }
  });

  const httpServer = createServer(app);

  // Start WhatsApp connection
  try {
    console.log('📱 Initializing WhatsApp connection...');
    const whatsappModule = await import('../lib/whatsapp-connection.js');
    
    await whatsappModule.connectWhatsApp((handler: (phoneNumber: string) => Promise<string>) => {
      pairingCodeRequester = handler;
      console.log('✅ WhatsApp pairing code handler ready');
    });
  } catch (error) {
    console.error('❌ Error starting WhatsApp connection:', error);
  }

  // Start Telegram bot
  try {
    const telegramBotModule = await import('../lib/telegram-bot.js');
    const requestPairingCode = async (phoneNumber: string) => {
      if (pairingCodeRequester) {
        return await pairingCodeRequester(phoneNumber);
      }
      throw new Error('WhatsApp connection not ready - please wait a moment and try again');
    };
    
    console.log('🤖 Starting Telegram bot...');
    await telegramBotModule.startTelegramBot(requestPairingCode);
  } catch (error) {
    console.error('❌ Error starting Telegram bot:', error);
  }

  return httpServer;
}
