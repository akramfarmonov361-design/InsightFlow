import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import multer from "multer";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { storage } from "./storage";
import { aiService } from "./services/ai";
import { fileProcessor } from "./services/file-processor";
import { messagingService } from "./services/messaging";
import { emailService } from "./services/email";
import { authenticateToken, requireAdmin, generateToken, type AuthRequest } from "./middleware/auth";
import { insertUserSchema, loginSchema, insertContactLogSchema, insertBotConfigSchema, telegramConfigSchema, whatsappConfigSchema, instagramConfigSchema } from "@shared/schema";

// Configure multer for file uploads
const upload = multer({ 
  dest: 'uploads/',
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // WebSocket server for real-time chat
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  const clients = new Map<string, WebSocket>();

  wss.on('connection', async (ws, req) => {
    try {
      const url = new URL(req.url!, `http://${req.headers.host}`);
      const token = url.searchParams.get('token');
      
      if (!token) {
        console.error('WebSocket connection rejected: No token provided');
        ws.close(1008, 'Authentication required');
        return;
      }

      // Verify JWT token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret') as any;
      const user = await storage.getUser(decoded.userId);
      
      if (!user) {
        console.error('WebSocket connection rejected: Invalid token');
        ws.close(1008, 'Invalid token');
        return;
      }

      const userId = user.id;
      console.log(`WebSocket connection established for user: ${userId}`);
      clients.set(userId, ws);

      ws.on('close', () => {
        console.log(`WebSocket connection closed for user: ${userId}`);
        clients.delete(userId);
      });

      ws.on('error', (error) => {
        console.error(`WebSocket error for user ${userId}:`, error);
        clients.delete(userId);
      });

    } catch (error) {
      console.error('WebSocket authentication error:', error);
      ws.close(1008, 'Authentication failed');
    }
  });

  // Helper function to send real-time messages
  const sendRealTimeMessage = (userId: string, message: any) => {
    const client = clients.get(userId);
    if (client && client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(message));
    }
  };

  // Authentication routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists with this email" });
      }

      const existingPhone = await storage.getUserByPhone(userData.phone);
      if (existingPhone) {
        return res.status(400).json({ message: "User already exists with this phone number" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      // Send welcome email
      await emailService.sendWelcomeEmail(user.email, user.fullName);

      const token = generateToken(user.id);
      
      res.json({
        token,
        user: {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          subscriptionType: user.subscriptionType,
          trialEndsAt: user.trialEndsAt,
          isAdmin: user.isAdmin,
        },
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const token = generateToken(user.id);
      
      res.json({
        token,
        user: {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          subscriptionType: user.subscriptionType,
          trialEndsAt: user.trialEndsAt,
          isAdmin: user.isAdmin,
        },
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Knowledge base routes
  app.post("/api/knowledge-base", authenticateToken, upload.single('file'), async (req: AuthRequest, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      fileProcessor.validateFile(req.file);
      const processed = await fileProcessor.processFile(req.file);

      const kb = await storage.createKnowledgeBase({
        userId: req.user!.id,
        filename: processed.filename,
        fileType: processed.type,
        content: processed.content,
        size: processed.size,
      });

      res.json(kb);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/knowledge-base", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const kb = await storage.getKnowledgeBase(req.user!.id);
      res.json(kb);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Bot configuration routes
  app.post("/api/bots/:platform/config", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const platform = req.params.platform;
      
      // Validate request body based on platform
      let validatedData;
      switch (platform) {
        case 'telegram':
          validatedData = telegramConfigSchema.parse(req.body);
          break;
        case 'whatsapp':
          validatedData = whatsappConfigSchema.parse(req.body);
          break;
        case 'instagram':
          validatedData = instagramConfigSchema.parse(req.body);
          break;
        default:
          return res.status(400).json({ message: "Unsupported platform" });
      }

      const encryptedToken = messagingService.encrypt(validatedData.token);
      const webhookUrl = messagingService.generateWebhookUrl(platform, req.user!.id);

      // Register webhook with platform API
      let webhookRegistered = false;
      try {
        switch (platform) {
          case 'telegram':
            webhookRegistered = await messagingService.registerTelegramWebhook(encryptedToken, webhookUrl);
            break;
          case 'whatsapp':
            if (platform === 'whatsapp' && validatedData.settings && 'phoneNumberId' in validatedData.settings) {
              webhookRegistered = await messagingService.registerWhatsAppWebhook(
                encryptedToken, 
                validatedData.settings.phoneNumberId, 
                webhookUrl
              );
            }
            break;
          case 'instagram':
            if (platform === 'instagram' && validatedData.settings && 'pageId' in validatedData.settings) {
              webhookRegistered = await messagingService.registerInstagramWebhook(
                encryptedToken, 
                validatedData.settings.pageId, 
                webhookUrl
              );
            }
            break;
        }
      } catch (webhookError) {
        console.error(`Webhook registration failed for ${platform}:`, webhookError);
      }

      const existingConfig = await storage.getBotConfig(req.user!.id, platform);
      
      if (existingConfig) {
        const updated = await storage.updateBotConfig(existingConfig.id, {
          token: encryptedToken,
          webhookUrl,
          settings: validatedData.settings || {},
          isActive: webhookRegistered,
        });
        res.json(updated);
      } else {
        const config = await storage.createBotConfig({
          userId: req.user!.id,
          platform,
          token: encryptedToken,
          webhookUrl,
          settings: validatedData.settings || {},
          isActive: webhookRegistered,
        });
        res.json(config);
      }
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/bots/:platform/config", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const platform = req.params.platform;
      const config = await storage.getBotConfig(req.user!.id, platform);
      
      if (config) {
        // Don't send the encrypted token back
        const { token, ...safeConfig } = config;
        res.json(safeConfig);
      } else {
        res.json(null);
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Webhook routes
  app.post("/api/webhooks/telegram/:userId", async (req, res) => {
    try {
      const userId = req.params.userId;
      const webhookData = await messagingService.processTelegramWebhook(req.body);
      
      if (!webhookData) {
        return res.status(200).send('OK');
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const kb = await storage.getKnowledgeBase(userId);
      if (!kb) {
        return res.status(400).json({ message: "No knowledge base found" });
      }

      const botConfig = await storage.getBotConfig(userId, 'telegram');
      if (!botConfig) {
        return res.status(400).json({ message: "Telegram bot not configured" });
      }

      // Detect language
      const language = aiService.detectLanguage(webhookData.message);

      // Generate AI response
      const aiResponse = await aiService.generateResponse(
        webhookData.message,
        kb.content,
        language
      );

      // Save conversation
      let conversation = await storage.getConversation(userId, 'telegram', webhookData.senderId);
      if (!conversation) {
        conversation = await storage.createConversation({
          userId,
          platform: 'telegram',
          platformUserId: webhookData.senderId,
          platformUsername: webhookData.senderName || null,
          lastMessage: webhookData.message,
          messageCount: 0,
        });
      }

      // Save messages
      await storage.createMessage({
        conversationId: conversation.id,
        isFromUser: true,
        content: webhookData.message,
        language,
        aiModel: null,
      });

      await storage.createMessage({
        conversationId: conversation.id,
        isFromUser: false,
        content: aiResponse.content,
        language,
        aiModel: aiResponse.model,
      });

      // Send response
      await messagingService.sendTelegramMessage(
        botConfig.token!,
        webhookData.senderId,
        aiResponse.content
      );

      res.status(200).send('OK');
    } catch (error: any) {
      console.error('Telegram webhook error:', error);
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/webhooks/whatsapp", async (req, res) => {
    try {
      // WhatsApp webhook verification
      if (req.query['hub.mode'] === 'subscribe' && req.query['hub.verify_token'] === process.env.WHATSAPP_VERIFY_TOKEN) {
        res.send(req.query['hub.challenge']);
        return;
      }

      const webhookData = await messagingService.processWhatsAppWebhook(req.body);
      if (!webhookData) {
        return res.status(200).send('OK');
      }

      // Similar processing as Telegram...
      res.status(200).send('OK');
    } catch (error: any) {
      console.error('WhatsApp webhook error:', error);
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/webhooks/instagram", async (req, res) => {
    try {
      // Instagram webhook verification
      if (req.query['hub.mode'] === 'subscribe' && req.query['hub.verify_token'] === process.env.INSTAGRAM_VERIFY_TOKEN) {
        res.send(req.query['hub.challenge']);
        return;
      }

      const webhookData = await messagingService.processInstagramWebhook(req.body);
      if (!webhookData) {
        return res.status(200).send('OK');
      }

      // Similar processing as Telegram...
      res.status(200).send('OK');
    } catch (error: any) {
      console.error('Instagram webhook error:', error);
      res.status(500).json({ message: error.message });
    }
  });

  // Contact routes
  app.post("/api/contact", async (req, res) => {
    try {
      const contactData = insertContactLogSchema.parse(req.body);
      const log = await storage.createContactLog(contactData);
      
      // Send real-time notification to admin
      sendRealTimeMessage('admin', {
        type: 'new_contact',
        data: log,
      });

      res.json(log);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/contact", authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const logs = await storage.getContactLogs();
      res.json(logs);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/contact/:id", authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const id = req.params.id;
      const updates = req.body;
      
      const log = await storage.updateContactLog(id, {
        ...updates,
        adminUserId: req.user!.id,
      });

      // Send real-time update
      if (log.userId) {
        sendRealTimeMessage(log.userId, {
          type: 'contact_reply',
          data: log,
        });
      }

      res.json(log);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // User dashboard routes
  app.get("/api/dashboard/stats", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const stats = await storage.getUserStats(req.user!.id);
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/conversations", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const conversations = await storage.getConversations(req.user!.id);
      res.json(conversations);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/conversations/:id/messages", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const messages = await storage.getMessages(req.params.id);
      res.json(messages);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin routes
  app.get("/api/admin/stats", authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/users", authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const users = await storage.getUsers();
      res.json(users);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/admin/users/:id", authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const id = req.params.id;
      const updates = req.body;
      
      const user = await storage.updateUser(id, updates);
      res.json(user);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Marketing automation (background job)
  setInterval(async () => {
    try {
      const trialUsers = await storage.getTrialUsers();
      
      for (const user of trialUsers) {
        await emailService.sendTrialReminderEmail(user.email, user.fullName);
        await storage.createMarketingMessage({
          userId: user.id,
          subject: 'Sinov muddati tugagan',
          content: 'Trial reminder sent',
          status: 'sent',
        });
      }
    } catch (error) {
      console.error('Marketing automation error:', error);
    }
  }, 48 * 60 * 60 * 1000); // Every 48 hours

  return httpServer;
}
