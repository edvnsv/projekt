import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as db from "./db";
import { 
  generatePostContent, 
  generateContentVariations, 
  generatePostImage,
  generateContentIdeas as generateIdeas,
  analyzeSuccessfulPosts
} from "./aiHelpers";
import { storagePut } from "./storage";
import { nanoid } from "nanoid";

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // Brand Settings
  brandSettings: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      return await db.getBrandSettings(ctx.user.id);
    }),

    upsert: protectedProcedure
      .input(z.object({
        niche: z.string().min(1),
        tone: z.string().min(1),
        audience: z.string().min(1),
        postingFrequency: z.number().int().min(1).max(30),
        themes: z.array(z.string()),
        includeVisuals: z.boolean(),
        includeHashtags: z.boolean(),
        includeEmojis: z.boolean(),
        autoApprove: z.boolean(),
      }))
      .mutation(async ({ ctx, input }) => {
        return await db.upsertBrandSettings({
          userId: ctx.user.id,
          ...input,
        });
      }),
  }),

  // Meta Accounts
  metaAccounts: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getMetaAccounts(ctx.user.id);
    }),

    create: protectedProcedure
      .input(z.object({
        platform: z.enum(["facebook", "instagram"]),
        accountId: z.string(),
        accountName: z.string(),
        accessToken: z.string(),
        tokenExpiresAt: z.date().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return await db.createMetaAccount({
          userId: ctx.user.id,
          ...input,
        });
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        isActive: z.boolean().optional(),
        accessToken: z.string().optional(),
        tokenExpiresAt: z.date().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...updates } = input;
        await db.updateMetaAccount(id, updates);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteMetaAccount(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  // Posts
  posts: router({
    list: protectedProcedure
      .input(z.object({
        status: z.enum(["pending", "approved", "rejected", "scheduled", "published", "failed"]).optional(),
      }))
      .query(async ({ ctx, input }) => {
        return await db.getPosts(ctx.user.id, input.status);
      }),

    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        return await db.getPostById(input.id, ctx.user.id);
      }),

    create: protectedProcedure
      .input(z.object({
        metaAccountId: z.number(),
        content: z.string(),
        imageUrl: z.string().optional(),
        imageKey: z.string().optional(),
        hashtags: z.string().optional(),
        scheduledFor: z.date(),
        status: z.enum(["pending", "approved", "scheduled"]).optional(),
        generationMode: z.enum(["manual", "automated"]),
        theme: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return await db.createPost({
          userId: ctx.user.id,
          status: input.status || "pending",
          ...input,
        });
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        content: z.string().optional(),
        imageUrl: z.string().optional(),
        hashtags: z.string().optional(),
        scheduledFor: z.date().optional(),
        status: z.enum(["pending", "approved", "rejected", "scheduled", "published", "failed"]).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...updates } = input;
        await db.updatePost(id, ctx.user.id, updates);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deletePost(input.id, ctx.user.id);
        return { success: true };
      }),

    approve: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.updatePost(input.id, ctx.user.id, { status: "approved" });
        return { success: true };
      }),

    reject: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.updatePost(input.id, ctx.user.id, { status: "rejected" });
        return { success: true };
      }),
  }),

  // AI Content Generation
  aiContent: router({
    generate: protectedProcedure
      .input(z.object({
        theme: z.string().optional(),
        contentIdea: z.string().optional(),
        variations: z.number().int().min(1).max(5).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const brandSettings = await db.getBrandSettings(ctx.user.id);
        if (!brandSettings) {
          throw new Error("Brand settings not configured");
        }

        // Get previous successful posts for learning
        const analyticsSummary = await db.getUserAnalyticsSummary(ctx.user.id, 30);
        const successfulPosts = analyticsSummary
          ?.filter(p => p.engagementRate && p.engagementRate > 300) // 3% engagement rate
          .slice(0, 5)
          .map(p => `Theme: ${p.postId}\nContent: (Post content would be fetched here)`);

        if (input.variations && input.variations > 1) {
          return await generateContentVariations({
            brandSettings,
            theme: input.theme,
            contentIdea: input.contentIdea,
            previousSuccessfulPosts: successfulPosts,
          }, input.variations);
        }

        return [await generatePostContent({
          brandSettings,
          theme: input.theme,
          contentIdea: input.contentIdea,
          previousSuccessfulPosts: successfulPosts,
        })];
      }),

    generateImage: protectedProcedure
      .input(z.object({
        imagePrompt: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const brandSettings = await db.getBrandSettings(ctx.user.id);
        if (!brandSettings) {
          throw new Error("Brand settings not configured");
        }

        const result = await generatePostImage(input.imagePrompt, brandSettings.niche);
        
        // Download and upload to our S3
        const response = await fetch(result.url);
        const buffer = await response.arrayBuffer();
        const fileKey = `posts/${ctx.user.id}/${nanoid()}.png`;
        
        const uploaded = await storagePut(fileKey, Buffer.from(buffer), "image/png");
        
        return {
          url: uploaded.url,
          key: fileKey,
        };
      }),
  }),

  // Content Ideas
  contentIdeas: router({
    list: protectedProcedure
      .input(z.object({
        niche: z.string().optional(),
      }))
      .query(async ({ ctx, input }) => {
        return await db.getContentIdeas(input.niche);
      }),

    generate: protectedProcedure
      .input(z.object({
        count: z.number().int().min(1).max(20).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const brandSettings = await db.getBrandSettings(ctx.user.id);
        if (!brandSettings) {
          throw new Error("Brand settings not configured");
        }

        const ideas = await generateIdeas(brandSettings.niche, input.count || 10);
        
        // Save to database
        for (const idea of ideas) {
          await db.createContentIdea({
            niche: brandSettings.niche,
            title: idea.title,
            description: idea.description,
            category: idea.category,
            relevanceScore: idea.relevanceScore,
          });
        }

        return ideas;
      }),
  }),

  // Analytics
  analytics: router({
    summary: protectedProcedure
      .input(z.object({
        days: z.number().int().min(1).max(365).optional(),
      }))
      .query(async ({ ctx, input }) => {
        const data = await db.getUserAnalyticsSummary(ctx.user.id, input.days || 30);
        
        if (!data || data.length === 0) {
          return {
            totalPosts: 0,
            totalLikes: 0,
            totalComments: 0,
            totalShares: 0,
            totalReach: 0,
            avgEngagementRate: 0,
            posts: [],
          };
        }

        const totalLikes = data.reduce((sum, p) => sum + (p.likes || 0), 0);
        const totalComments = data.reduce((sum, p) => sum + (p.comments || 0), 0);
        const totalShares = data.reduce((sum, p) => sum + (p.shares || 0), 0);
        const totalReach = data.reduce((sum, p) => sum + (p.reach || 0), 0);
        const avgEngagementRate = data.reduce((sum, p) => sum + (p.engagementRate || 0), 0) / data.length;

        return {
          totalPosts: data.length,
          totalLikes,
          totalComments,
          totalShares,
          totalReach,
          avgEngagementRate: Math.round(avgEngagementRate),
          posts: data,
        };
      }),

    postDetails: protectedProcedure
      .input(z.object({ postId: z.number() }))
      .query(async ({ ctx, input }) => {
        return await db.getPostAnalytics(input.postId);
      }),
  }),

  // Learning Insights
  learning: router({
    insights: protectedProcedure.query(async ({ ctx }) => {
      return await db.getLearningInsights(ctx.user.id);
    }),

    analyze: protectedProcedure.mutation(async ({ ctx }) => {
      const analyticsSummary = await db.getUserAnalyticsSummary(ctx.user.id, 30);
      
      if (!analyticsSummary || analyticsSummary.length < 5) {
        return {
          message: "Not enough data to analyze. Keep posting to build insights.",
          insights: [],
        };
      }

      // Prepare data for analysis
      const postsForAnalysis = analyticsSummary
        .filter(p => p.likes !== null && p.reach !== null)
        .map(p => ({
          content: `Post ${p.postId}`, // In real implementation, fetch actual content
          theme: undefined,
          likes: p.likes || 0,
          comments: p.comments || 0,
          shares: p.shares || 0,
          reach: p.reach || 0,
          engagementRate: p.engagementRate || 0,
        }));

      const analysis = await analyzeSuccessfulPosts(postsForAnalysis);

      // Save insights to database
      if (analysis.patterns.length > 0) {
        await db.createLearningInsight({
          userId: ctx.user.id,
          insightType: "content_patterns",
          insightData: { patterns: analysis.patterns },
          confidence: 70,
          basedOnPosts: postsForAnalysis.length,
        });
      }

      if (analysis.bestThemes.length > 0) {
        await db.createLearningInsight({
          userId: ctx.user.id,
          insightType: "best_themes",
          insightData: { themes: analysis.bestThemes },
          confidence: 75,
          basedOnPosts: postsForAnalysis.length,
        });
      }

      if (analysis.recommendations.length > 0) {
        await db.createLearningInsight({
          userId: ctx.user.id,
          insightType: "recommendations",
          insightData: { recommendations: analysis.recommendations },
          confidence: 65,
          basedOnPosts: postsForAnalysis.length,
        });
      }

      return {
        message: "Analysis complete",
        insights: analysis,
      };
    }),
  }),
});

export type AppRouter = typeof appRouter;
