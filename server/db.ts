import { eq, and, desc, gte, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users, 
  brandSettings, 
  metaAccounts, 
  posts, 
  contentIdeas, 
  postAnalytics, 
  learningInsights,
  InsertBrandSettings,
  InsertMetaAccount,
  InsertPost,
  InsertContentIdea,
  InsertPostAnalytics,
  InsertLearningInsight
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Brand Settings
export async function getBrandSettings(userId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(brandSettings).where(eq(brandSettings.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function upsertBrandSettings(settings: InsertBrandSettings) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await getBrandSettings(settings.userId);
  
  if (existing) {
    await db.update(brandSettings)
      .set({ ...settings, updatedAt: new Date() })
      .where(eq(brandSettings.userId, settings.userId));
    return getBrandSettings(settings.userId);
  } else {
    await db.insert(brandSettings).values(settings);
    return getBrandSettings(settings.userId);
  }
}

// Meta Accounts
export async function getMetaAccounts(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(metaAccounts).where(eq(metaAccounts.userId, userId));
}

export async function createMetaAccount(account: InsertMetaAccount) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(metaAccounts).values(account);
  return result;
}

export async function updateMetaAccount(id: number, updates: Partial<InsertMetaAccount>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(metaAccounts)
    .set({ ...updates, updatedAt: new Date() })
    .where(eq(metaAccounts.id, id));
}

export async function deleteMetaAccount(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(metaAccounts)
    .where(and(eq(metaAccounts.id, id), eq(metaAccounts.userId, userId)));
}

// Posts
export async function getPosts(userId: number, status?: string) {
  const db = await getDb();
  if (!db) return [];
  
  if (status) {
    return db.select().from(posts)
      .where(and(eq(posts.userId, userId), eq(posts.status, status as any)))
      .orderBy(desc(posts.scheduledFor));
  }
  
  return db.select().from(posts)
    .where(eq(posts.userId, userId))
    .orderBy(desc(posts.scheduledFor));
}

export async function getPostById(id: number, userId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(posts)
    .where(and(eq(posts.id, id), eq(posts.userId, userId)))
    .limit(1);
  
  return result.length > 0 ? result[0] : null;
}

export async function createPost(post: InsertPost) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(posts).values(post);
  return result;
}

export async function updatePost(id: number, userId: number, updates: Partial<InsertPost>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(posts)
    .set({ ...updates, updatedAt: new Date() })
    .where(and(eq(posts.id, id), eq(posts.userId, userId)));
}

export async function deletePost(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(posts)
    .where(and(eq(posts.id, id), eq(posts.userId, userId)));
}

// Content Ideas
export async function getContentIdeas(niche?: string) {
  const db = await getDb();
  if (!db) return [];
  
  if (niche) {
    return db.select().from(contentIdeas)
      .where(and(eq(contentIdeas.niche, niche), eq(contentIdeas.isActive, true)))
      .orderBy(desc(contentIdeas.relevanceScore));
  }
  
  return db.select().from(contentIdeas)
    .where(eq(contentIdeas.isActive, true))
    .orderBy(desc(contentIdeas.relevanceScore));
}

export async function createContentIdea(idea: InsertContentIdea) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(contentIdeas).values(idea);
}

// Post Analytics
export async function getPostAnalytics(postId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(postAnalytics)
    .where(eq(postAnalytics.postId, postId))
    .orderBy(desc(postAnalytics.fetchedAt))
    .limit(1);
  
  return result.length > 0 ? result[0] : null;
}

export async function createPostAnalytics(analytics: InsertPostAnalytics) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(postAnalytics).values(analytics);
}

export async function getUserAnalyticsSummary(userId: number, days: number = 30) {
  const db = await getDb();
  if (!db) return null;
  
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  
  // Get all published posts with their analytics
  const userPosts = await db.select({
    postId: posts.id,
    publishedAt: posts.publishedAt,
    likes: postAnalytics.likes,
    comments: postAnalytics.comments,
    shares: postAnalytics.shares,
    reach: postAnalytics.reach,
    impressions: postAnalytics.impressions,
    engagementRate: postAnalytics.engagementRate,
  })
  .from(posts)
  .leftJoin(postAnalytics, eq(posts.id, postAnalytics.postId))
  .where(and(
    eq(posts.userId, userId),
    eq(posts.status, 'published'),
    gte(posts.publishedAt, cutoffDate)
  ));
  
  return userPosts;
}

// Learning Insights
export async function getLearningInsights(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(learningInsights)
    .where(eq(learningInsights.userId, userId))
    .orderBy(desc(learningInsights.confidence));
}

export async function createLearningInsight(insight: InsertLearningInsight) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(learningInsights).values(insight);
}

export async function updateLearningInsight(id: number, userId: number, updates: Partial<InsertLearningInsight>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(learningInsights)
    .set({ ...updates, updatedAt: new Date() })
    .where(and(eq(learningInsights.id, id), eq(learningInsights.userId, userId)));
}
