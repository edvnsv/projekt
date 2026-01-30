import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, json, bigint } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Brand settings for each user - defines content generation parameters
 */
export const brandSettings = mysqlTable("brand_settings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  niche: varchar("niche", { length: 100 }).notNull(), // e.g., beauty, fitness, e-commerce, restaurant
  tone: varchar("tone", { length: 50 }).notNull(), // e.g., friendly, luxury, professional, humorous
  audience: text("audience").notNull(), // target audience description
  postingFrequency: int("posting_frequency").notNull().default(3), // posts per week
  themes: json("themes").$type<string[]>().notNull(), // e.g., ["tips", "products", "behind-the-scenes"]
  includeVisuals: boolean("include_visuals").notNull().default(true),
  includeHashtags: boolean("include_hashtags").notNull().default(true),
  includeEmojis: boolean("include_emojis").notNull().default(true),
  autoApprove: boolean("auto_approve").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type BrandSettings = typeof brandSettings.$inferSelect;
export type InsertBrandSettings = typeof brandSettings.$inferInsert;

/**
 * Connected Meta accounts (Facebook Pages and Instagram profiles)
 */
export const metaAccounts = mysqlTable("meta_accounts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  platform: mysqlEnum("platform", ["facebook", "instagram"]).notNull(),
  accountId: varchar("account_id", { length: 255 }).notNull(), // Meta account/page ID
  accountName: varchar("account_name", { length: 255 }).notNull(),
  accessToken: text("access_token").notNull(), // encrypted access token
  tokenExpiresAt: timestamp("token_expires_at"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type MetaAccount = typeof metaAccounts.$inferSelect;
export type InsertMetaAccount = typeof metaAccounts.$inferInsert;

/**
 * Generated posts - both scheduled and published
 */
export const posts = mysqlTable("posts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  metaAccountId: int("meta_account_id").notNull(),
  content: text("content").notNull(), // post text
  imageUrl: text("image_url"), // generated image URL
  imageKey: text("image_key"), // S3 key for image
  hashtags: text("hashtags"), // comma-separated hashtags
  status: mysqlEnum("status", ["pending", "approved", "rejected", "scheduled", "published", "failed"]).notNull().default("pending"),
  scheduledFor: timestamp("scheduled_for").notNull(),
  publishedAt: timestamp("published_at"),
  metaPostId: varchar("meta_post_id", { length: 255 }), // ID from Meta after publishing
  generationMode: mysqlEnum("generation_mode", ["manual", "automated"]).notNull().default("automated"),
  theme: varchar("theme", { length: 100 }), // which theme was used
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type Post = typeof posts.$inferSelect;
export type InsertPost = typeof posts.$inferInsert;

/**
 * Content ideas - trending topics and suggestions by industry
 */
export const contentIdeas = mysqlTable("content_ideas", {
  id: int("id").autoincrement().primaryKey(),
  niche: varchar("niche", { length: 100 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  category: varchar("category", { length: 100 }).notNull(), // e.g., trending, seasonal, evergreen
  relevanceScore: int("relevance_score").notNull().default(50), // 0-100
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type ContentIdea = typeof contentIdeas.$inferSelect;
export type InsertContentIdea = typeof contentIdeas.$inferInsert;

/**
 * Post analytics - performance metrics from Meta
 */
export const postAnalytics = mysqlTable("post_analytics", {
  id: int("id").autoincrement().primaryKey(),
  postId: int("post_id").notNull(),
  likes: int("likes").notNull().default(0),
  comments: int("comments").notNull().default(0),
  shares: int("shares").notNull().default(0),
  reach: int("reach").notNull().default(0),
  impressions: int("impressions").notNull().default(0),
  engagementRate: int("engagement_rate").notNull().default(0), // stored as percentage * 100
  fetchedAt: timestamp("fetched_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type PostAnalytics = typeof postAnalytics.$inferSelect;
export type InsertPostAnalytics = typeof postAnalytics.$inferInsert;

/**
 * Learning insights - patterns learned from successful posts
 */
export const learningInsights = mysqlTable("learning_insights", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  insightType: varchar("insight_type", { length: 100 }).notNull(), // e.g., best_time, best_theme, best_tone
  insightData: json("insight_data").notNull(), // flexible JSON structure for different insight types
  confidence: int("confidence").notNull().default(50), // 0-100
  basedOnPosts: int("based_on_posts").notNull().default(0), // number of posts analyzed
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type LearningInsight = typeof learningInsights.$inferSelect;
export type InsertLearningInsight = typeof learningInsights.$inferInsert;
