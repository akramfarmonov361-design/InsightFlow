import { eq, desc, and, or, sql } from "drizzle-orm";
import { db } from "./db";
import { 
  users, conversations, messages, contactLogs, knowledgeBases, 
  botConfigs, aiConfigs, marketingMessages,
  type User, type InsertUser, type Conversation, type Message, 
  type ContactLog, type InsertContactLog, type KnowledgeBase, 
  type InsertKnowledgeBase, type BotConfig, type InsertBotConfig,
  type AIConfig, type MarketingMessage
} from "@shared/schema";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;
  getUsers(): Promise<User[]>;
  
  // Knowledge Bases
  getKnowledgeBase(userId: string): Promise<KnowledgeBase | undefined>;
  createKnowledgeBase(kb: InsertKnowledgeBase): Promise<KnowledgeBase>;
  updateKnowledgeBase(id: string, updates: Partial<KnowledgeBase>): Promise<KnowledgeBase>;
  deleteKnowledgeBase(id: string): Promise<void>;
  
  // Conversations
  getConversations(userId: string): Promise<Conversation[]>;
  getConversation(userId: string, platform: string, platformUserId: string): Promise<Conversation | undefined>;
  createConversation(conv: Omit<Conversation, 'id' | 'createdAt' | 'updatedAt'>): Promise<Conversation>;
  updateConversation(id: string, updates: Partial<Conversation>): Promise<Conversation>;
  
  // Messages
  getMessages(conversationId: string): Promise<Message[]>;
  createMessage(msg: Omit<Message, 'id' | 'createdAt'>): Promise<Message>;
  
  // Contact Logs
  getContactLogs(): Promise<ContactLog[]>;
  getContactLogsByUser(userId: string): Promise<ContactLog[]>;
  createContactLog(log: InsertContactLog): Promise<ContactLog>;
  updateContactLog(id: string, updates: Partial<ContactLog>): Promise<ContactLog>;
  
  // Bot Configs
  getBotConfig(userId: string, platform: string): Promise<BotConfig | undefined>;
  createBotConfig(config: InsertBotConfig): Promise<BotConfig>;
  updateBotConfig(id: string, updates: Partial<BotConfig>): Promise<BotConfig>;
  
  // AI Configs
  getAIConfig(userId: string): Promise<AIConfig | undefined>;
  createAIConfig(config: Omit<AIConfig, 'id' | 'createdAt'>): Promise<AIConfig>;
  updateAIConfig(id: string, updates: Partial<AIConfig>): Promise<AIConfig>;
  
  // Marketing
  createMarketingMessage(msg: Omit<MarketingMessage, 'id' | 'sentAt'>): Promise<MarketingMessage>;
  getTrialUsers(): Promise<User[]>;
  
  // Analytics
  getUserStats(userId: string): Promise<{
    totalMessages: number;
    activeConversations: number;
    platforms: number;
  }>;
  
  getAdminStats(): Promise<{
    totalUsers: number;
    activeUsers: number;
    trialUsers: number;
    totalConversations: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async getUserByPhone(phone: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.phone, phone));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: sql`now()` })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async getKnowledgeBase(userId: string): Promise<KnowledgeBase | undefined> {
    const [kb] = await db
      .select()
      .from(knowledgeBases)
      .where(and(eq(knowledgeBases.userId, userId), eq(knowledgeBases.isActive, true)));
    return kb || undefined;
  }

  async createKnowledgeBase(kb: InsertKnowledgeBase): Promise<KnowledgeBase> {
    // Deactivate existing knowledge bases for this user
    await db
      .update(knowledgeBases)
      .set({ isActive: false })
      .where(eq(knowledgeBases.userId, kb.userId));
    
    const [newKb] = await db.insert(knowledgeBases).values(kb).returning();
    return newKb;
  }

  async updateKnowledgeBase(id: string, updates: Partial<KnowledgeBase>): Promise<KnowledgeBase> {
    const [kb] = await db
      .update(knowledgeBases)
      .set(updates)
      .where(eq(knowledgeBases.id, id))
      .returning();
    return kb;
  }

  async deleteKnowledgeBase(id: string): Promise<void> {
    await db.update(knowledgeBases).set({ isActive: false }).where(eq(knowledgeBases.id, id));
  }

  async getConversations(userId: string): Promise<Conversation[]> {
    return await db
      .select()
      .from(conversations)
      .where(eq(conversations.userId, userId))
      .orderBy(desc(conversations.updatedAt));
  }

  async getConversation(userId: string, platform: string, platformUserId: string): Promise<Conversation | undefined> {
    const [conv] = await db
      .select()
      .from(conversations)
      .where(
        and(
          eq(conversations.userId, userId),
          eq(conversations.platform, platform),
          eq(conversations.platformUserId, platformUserId)
        )
      );
    return conv || undefined;
  }

  async createConversation(conv: Omit<Conversation, 'id' | 'createdAt' | 'updatedAt'>): Promise<Conversation> {
    const [newConv] = await db.insert(conversations).values(conv).returning();
    return newConv;
  }

  async updateConversation(id: string, updates: Partial<Conversation>): Promise<Conversation> {
    const [conv] = await db
      .update(conversations)
      .set({ ...updates, updatedAt: sql`now()` })
      .where(eq(conversations.id, id))
      .returning();
    return conv;
  }

  async getMessages(conversationId: string): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(messages.createdAt);
  }

  async createMessage(msg: Omit<Message, 'id' | 'createdAt'>): Promise<Message> {
    const [newMsg] = await db.insert(messages).values(msg).returning();
    
    // Update conversation
    await db
      .update(conversations)
      .set({
        lastMessage: msg.content,
        messageCount: sql`${conversations.messageCount} + 1`,
        updatedAt: sql`now()`
      })
      .where(eq(conversations.id, msg.conversationId));
    
    return newMsg;
  }

  async getContactLogs(): Promise<ContactLog[]> {
    return await db
      .select()
      .from(contactLogs)
      .orderBy(desc(contactLogs.createdAt));
  }

  async getContactLogsByUser(userId: string): Promise<ContactLog[]> {
    return await db
      .select()
      .from(contactLogs)
      .where(eq(contactLogs.userId, userId))
      .orderBy(desc(contactLogs.createdAt));
  }

  async createContactLog(log: InsertContactLog): Promise<ContactLog> {
    const [newLog] = await db.insert(contactLogs).values(log).returning();
    return newLog;
  }

  async updateContactLog(id: string, updates: Partial<ContactLog>): Promise<ContactLog> {
    const updateData = { ...updates };
    if (updates.reply && updates.status === 'answered') {
      updateData.answeredAt = sql`now()`;
    }
    
    const [log] = await db
      .update(contactLogs)
      .set(updateData)
      .where(eq(contactLogs.id, id))
      .returning();
    return log;
  }

  async getBotConfig(userId: string, platform: string): Promise<BotConfig | undefined> {
    const [config] = await db
      .select()
      .from(botConfigs)
      .where(and(eq(botConfigs.userId, userId), eq(botConfigs.platform, platform)));
    return config || undefined;
  }

  async createBotConfig(config: InsertBotConfig): Promise<BotConfig> {
    const [newConfig] = await db.insert(botConfigs).values(config).returning();
    return newConfig;
  }

  async updateBotConfig(id: string, updates: Partial<BotConfig>): Promise<BotConfig> {
    const [config] = await db
      .update(botConfigs)
      .set(updates)
      .where(eq(botConfigs.id, id))
      .returning();
    return config;
  }

  async getAIConfig(userId: string): Promise<AIConfig | undefined> {
    const [config] = await db
      .select()
      .from(aiConfigs)
      .where(and(eq(aiConfigs.userId, userId), eq(aiConfigs.isActive, true)));
    return config || undefined;
  }

  async createAIConfig(config: Omit<AIConfig, 'id' | 'createdAt'>): Promise<AIConfig> {
    // Deactivate existing configs
    await db
      .update(aiConfigs)
      .set({ isActive: false })
      .where(eq(aiConfigs.userId, config.userId));
    
    const [newConfig] = await db.insert(aiConfigs).values(config).returning();
    return newConfig;
  }

  async updateAIConfig(id: string, updates: Partial<AIConfig>): Promise<AIConfig> {
    const [config] = await db
      .update(aiConfigs)
      .set(updates)
      .where(eq(aiConfigs.id, id))
      .returning();
    return config;
  }

  async createMarketingMessage(msg: Omit<MarketingMessage, 'id' | 'sentAt'>): Promise<MarketingMessage> {
    const [newMsg] = await db.insert(marketingMessages).values(msg).returning();
    return newMsg;
  }

  async getTrialUsers(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(
        and(
          eq(users.subscriptionType, 'trial'),
          sql`${users.trialEndsAt} < now()`,
          eq(users.isActive, true)
        )
      );
  }

  async getUserStats(userId: string): Promise<{
    totalMessages: number;
    activeConversations: number;
    platforms: number;
  }> {
    const [messageCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(messages)
      .innerJoin(conversations, eq(messages.conversationId, conversations.id))
      .where(eq(conversations.userId, userId));

    const [convCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(conversations)
      .where(eq(conversations.userId, userId));

    const [platformCount] = await db
      .select({ count: sql<number>`count(distinct ${botConfigs.platform})` })
      .from(botConfigs)
      .where(and(eq(botConfigs.userId, userId), eq(botConfigs.isActive, true)));

    return {
      totalMessages: messageCount?.count || 0,
      activeConversations: convCount?.count || 0,
      platforms: platformCount?.count || 0,
    };
  }

  async getAdminStats(): Promise<{
    totalUsers: number;
    activeUsers: number;
    trialUsers: number;
    totalConversations: number;
  }> {
    const [totalUsers] = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(eq(users.isAdmin, false));

    const [activeUsers] = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(and(eq(users.isActive, true), eq(users.isAdmin, false)));

    const [trialUsers] = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(and(eq(users.subscriptionType, 'trial'), eq(users.isAdmin, false)));

    const [totalConversations] = await db
      .select({ count: sql<number>`count(*)` })
      .from(conversations);

    return {
      totalUsers: totalUsers?.count || 0,
      activeUsers: activeUsers?.count || 0,
      trialUsers: trialUsers?.count || 0,
      totalConversations: totalConversations?.count || 0,
    };
  }
}

export const storage = new DatabaseStorage();
