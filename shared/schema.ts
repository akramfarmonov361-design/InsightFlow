import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fullName: text("full_name").notNull(),
  phone: text("phone").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  isAdmin: boolean("is_admin").default(false),
  subscriptionType: text("subscription_type").default("trial"), // trial, monthly, quarterly, annual
  trialEndsAt: timestamp("trial_ends_at").default(sql`now() + interval '3 days'`),
  isActive: boolean("is_active").default(true),
  language: text("language").default("uz"), // uz, ru, en
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

export const knowledgeBases = pgTable("knowledge_bases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  filename: text("filename").notNull(),
  fileType: text("file_type").notNull(), // pdf, docx, csv, txt
  content: text("content").notNull(),
  size: integer("size").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const botConfigs = pgTable("bot_configs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  platform: text("platform").notNull(), // telegram, whatsapp, instagram
  token: text("token"), // encrypted
  webhookUrl: text("webhook_url"),
  isActive: boolean("is_active").default(false),
  settings: jsonb("settings").default({}),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const conversations = pgTable("conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  platform: text("platform").notNull(),
  platformUserId: text("platform_user_id").notNull(),
  platformUsername: text("platform_username"),
  lastMessage: text("last_message"),
  messageCount: integer("message_count").default(0),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: varchar("conversation_id").references(() => conversations.id).notNull(),
  isFromUser: boolean("is_from_user").notNull(),
  content: text("content").notNull(),
  language: text("language"),
  aiModel: text("ai_model"), // gemini, openai
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const contactLogs = pgTable("contact_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  channel: text("channel").notNull(), // webchat, telegram, phone
  senderName: text("sender_name"),
  senderEmail: text("sender_email"),
  senderPhone: text("sender_phone"),
  message: text("message").notNull(),
  reply: text("reply"),
  status: text("status").default("new"), // new, read, answered
  adminUserId: varchar("admin_user_id").references(() => users.id),
  createdAt: timestamp("created_at").default(sql`now()`),
  answeredAt: timestamp("answered_at"),
});

export const aiConfigs = pgTable("ai_configs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  provider: text("provider").notNull(), // gemini, openai
  apiKey: text("api_key"), // encrypted
  model: text("model"), // gemini-2.5-flash, gpt-5
  isActive: boolean("is_active").default(false),
  settings: jsonb("settings").default({}),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const marketingMessages = pgTable("marketing_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  subject: text("subject").notNull(),
  content: text("content").notNull(),
  sentAt: timestamp("sent_at").default(sql`now()`),
  status: text("status").default("sent"), // sent, failed
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  knowledgeBases: many(knowledgeBases),
  botConfigs: many(botConfigs),
  conversations: many(conversations),
  contactLogs: many(contactLogs),
  aiConfigs: many(aiConfigs),
  marketingMessages: many(marketingMessages),
}));

export const knowledgeBasesRelations = relations(knowledgeBases, ({ one }) => ({
  user: one(users, { fields: [knowledgeBases.userId], references: [users.id] }),
}));

export const conversationsRelations = relations(conversations, ({ one, many }) => ({
  user: one(users, { fields: [conversations.userId], references: [users.id] }),
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, { fields: [messages.conversationId], references: [conversations.id] }),
}));

export const contactLogsRelations = relations(contactLogs, ({ one }) => ({
  user: one(users, { fields: [contactLogs.userId], references: [users.id] }),
  admin: one(users, { fields: [contactLogs.adminUserId], references: [users.id] }),
}));

// Schemas for validation
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  trialEndsAt: true,
}).extend({
  phone: z.string().regex(/^\+998\d{9}$/, "Phone must be in +998XXXXXXXXX format"),
  email: z.string().email(),
  password: z.string().min(6),
});

export const insertKnowledgeBaseSchema = createInsertSchema(knowledgeBases).omit({
  id: true,
  createdAt: true,
});

export const insertContactLogSchema = createInsertSchema(contactLogs).omit({
  id: true,
  createdAt: true,
  answeredAt: true,
});

export const insertBotConfigSchema = createInsertSchema(botConfigs).omit({
  id: true,
  createdAt: true,
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// Platform configuration schemas
export const telegramConfigSchema = z.object({
  token: z.string().min(10, "Bot token kiritilishi shart"),
  settings: z.record(z.any()).optional().default({}),
});

export const whatsappConfigSchema = z.object({
  token: z.string().min(10, "Access token kiritilishi shart"),
  settings: z.object({
    phoneNumberId: z.string().min(5, "Phone Number ID kiritilishi shart"),
    businessAccountId: z.string().min(5, "Business Account ID kiritilishi shart"),
  }),
});

export const instagramConfigSchema = z.object({
  token: z.string().min(10, "Access token kiritilishi shart"),  
  settings: z.object({
    pageId: z.string().min(5, "Page ID kiritilishi shart"),
  }),
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type KnowledgeBase = typeof knowledgeBases.$inferSelect;
export type InsertKnowledgeBase = z.infer<typeof insertKnowledgeBaseSchema>;
export type Conversation = typeof conversations.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type ContactLog = typeof contactLogs.$inferSelect;
export type InsertContactLog = z.infer<typeof insertContactLogSchema>;
export type BotConfig = typeof botConfigs.$inferSelect;
export type InsertBotConfig = z.infer<typeof insertBotConfigSchema>;
export type AIConfig = typeof aiConfigs.$inferSelect;
export type MarketingMessage = typeof marketingMessages.$inferSelect;
export type LoginRequest = z.infer<typeof loginSchema>;

// Platform configuration types
export type TelegramConfigData = z.infer<typeof telegramConfigSchema>;
export type WhatsAppConfigData = z.infer<typeof whatsappConfigSchema>;
export type InstagramConfigData = z.infer<typeof instagramConfigSchema>;
