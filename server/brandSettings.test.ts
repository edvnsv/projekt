import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId: number = 1): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `test-user-${userId}`,
    email: `user${userId}@example.com`,
    name: `Test User ${userId}`,
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return { ctx };
}

describe("brandSettings", () => {
  it("should create and retrieve brand settings", async () => {
    const { ctx } = createAuthContext(999); // Use unique ID to avoid conflicts
    const caller = appRouter.createCaller(ctx);

    // Create brand settings
    const settings = await caller.brandSettings.upsert({
      niche: "fitness",
      tone: "motivational",
      audience: "Young professionals interested in health and wellness",
      postingFrequency: 5,
      themes: ["workout tips", "nutrition", "motivation"],
      includeVisuals: true,
      includeHashtags: true,
      includeEmojis: true,
      autoApprove: false,
    });

    expect(settings).toBeDefined();
    expect(settings?.niche).toBe("fitness");
    expect(settings?.tone).toBe("motivational");
    expect(settings?.themes).toEqual(["workout tips", "nutrition", "motivation"]);

    // Retrieve brand settings
    const retrieved = await caller.brandSettings.get();
    expect(retrieved).toBeDefined();
    expect(retrieved?.niche).toBe("fitness");
    expect(retrieved?.userId).toBe(999);
  });

  it("should update existing brand settings", async () => {
    const { ctx } = createAuthContext(998);
    const caller = appRouter.createCaller(ctx);

    // Create initial settings
    await caller.brandSettings.upsert({
      niche: "beauty",
      tone: "friendly",
      audience: "Beauty enthusiasts",
      postingFrequency: 3,
      themes: ["makeup", "skincare"],
      includeVisuals: true,
      includeHashtags: true,
      includeEmojis: true,
      autoApprove: false,
    });

    // Update settings
    const updated = await caller.brandSettings.upsert({
      niche: "beauty",
      tone: "luxury",
      audience: "Premium beauty customers",
      postingFrequency: 4,
      themes: ["luxury skincare", "premium makeup"],
      includeVisuals: true,
      includeHashtags: false,
      includeEmojis: false,
      autoApprove: true,
    });

    expect(updated?.tone).toBe("luxury");
    expect(updated?.autoApprove).toBe(true);
    expect(updated?.themes).toEqual(["luxury skincare", "premium makeup"]);
  });
});
