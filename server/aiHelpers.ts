import { invokeLLM } from "./_core/llm";
import { generateImage } from "./_core/imageGeneration";
import { BrandSettings } from "../drizzle/schema";

export interface ContentGenerationParams {
  brandSettings: BrandSettings;
  theme?: string;
  contentIdea?: string;
  previousSuccessfulPosts?: string[];
}

export interface GeneratedContent {
  text: string;
  hashtags?: string;
  imagePrompt?: string;
}

/**
 * Generate post content based on brand settings and optional theme
 */
export async function generatePostContent(params: ContentGenerationParams): Promise<GeneratedContent> {
  const { brandSettings, theme, contentIdea, previousSuccessfulPosts } = params;
  
  const systemPrompt = `You are an expert social media content creator specializing in ${brandSettings.niche}.
Create engaging post content that matches the following brand profile:
- Tone: ${brandSettings.tone}
- Audience: ${brandSettings.audience}
- Niche: ${brandSettings.niche}
${theme ? `- Theme: ${theme}` : ''}
${contentIdea ? `- Content Idea: ${contentIdea}` : ''}

${previousSuccessfulPosts && previousSuccessfulPosts.length > 0 ? `
Here are some examples of successful posts from this brand:
${previousSuccessfulPosts.join('\n---\n')}

Learn from these examples and create similar engaging content.
` : ''}

Requirements:
- Create compelling, authentic content that resonates with the target audience
- Keep it concise and engaging (optimal length for social media)
- ${brandSettings.includeEmojis ? 'Include relevant emojis naturally' : 'Do not use emojis'}
- Match the specified tone consistently
- Focus on value, entertainment, or inspiration
${brandSettings.includeVisuals ? '- Include a detailed image description for visual generation' : ''}

Return your response in the following JSON format:
{
  "text": "the post content",
  ${brandSettings.includeHashtags ? '"hashtags": "space-separated hashtags without # symbol",' : ''}
  ${brandSettings.includeVisuals ? '"imagePrompt": "detailed description for image generation"' : ''}
}`;

  const userPrompt = contentIdea || `Create an engaging post about ${theme || 'a relevant topic'} for ${brandSettings.niche}.`;

  const response = await invokeLLM({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "post_content",
        strict: true,
        schema: {
          type: "object",
          properties: {
            text: { type: "string", description: "The post content" },
            ...(brandSettings.includeHashtags ? {
              hashtags: { type: "string", description: "Space-separated hashtags" }
            } : {}),
            ...(brandSettings.includeVisuals ? {
              imagePrompt: { type: "string", description: "Detailed image description" }
            } : {}),
          },
          required: ["text"],
          additionalProperties: false,
        },
      },
    },
  });

  const content = response.choices[0]?.message?.content;
  if (!content || typeof content !== 'string') {
    throw new Error("Failed to generate content");
  }

  return JSON.parse(content);
}

/**
 * Generate multiple content variations
 */
export async function generateContentVariations(
  params: ContentGenerationParams,
  count: number = 3
): Promise<GeneratedContent[]> {
  const variations: GeneratedContent[] = [];
  
  for (let i = 0; i < count; i++) {
    const content = await generatePostContent(params);
    variations.push(content);
  }
  
  return variations;
}

/**
 * Generate image for post based on prompt
 */
export async function generatePostImage(imagePrompt: string, niche: string): Promise<{ url: string }> {
  const enhancedPrompt = `Professional social media post image for ${niche}: ${imagePrompt}. High quality, eye-catching, optimized for Instagram and Facebook feeds.`;
  
  const result = await generateImage({
    prompt: enhancedPrompt,
  });
  
  if (!result.url) {
    throw new Error("Failed to generate image");
  }
  
  return { url: result.url };
}

/**
 * Generate trending content ideas for a specific niche
 */
export async function generateContentIdeas(niche: string, count: number = 10): Promise<Array<{
  title: string;
  description: string;
  category: string;
  relevanceScore: number;
}>> {
  const systemPrompt = `You are a social media trends expert specializing in ${niche}.
Generate ${count} trending content ideas that would perform well on Facebook and Instagram.

Consider:
- Current trends and seasonal relevance
- Evergreen topics that always perform well
- Engagement-driving content types
- Platform-specific best practices

Return your response in the following JSON format:
{
  "ideas": [
    {
      "title": "short catchy title",
      "description": "detailed description of the content idea",
      "category": "trending|seasonal|evergreen",
      "relevanceScore": 0-100
    }
  ]
}`;

  const response = await invokeLLM({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Generate ${count} content ideas for ${niche}` },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "content_ideas",
        strict: true,
        schema: {
          type: "object",
          properties: {
            ideas: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  category: { type: "string" },
                  relevanceScore: { type: "integer" },
                },
                required: ["title", "description", "category", "relevanceScore"],
                additionalProperties: false,
              },
            },
          },
          required: ["ideas"],
          additionalProperties: false,
        },
      },
    },
  });

  const content = response.choices[0]?.message?.content;
  if (!content || typeof content !== 'string') {
    throw new Error("Failed to generate content ideas");
  }

  const parsed = JSON.parse(content);
  return parsed.ideas;
}

/**
 * Analyze successful posts and extract patterns
 */
export async function analyzeSuccessfulPosts(posts: Array<{
  content: string;
  theme?: string;
  likes: number;
  comments: number;
  shares: number;
  reach: number;
  engagementRate: number;
}>): Promise<{
  patterns: string[];
  recommendations: string[];
  bestThemes: string[];
  bestPostingTimes?: string[];
}> {
  if (posts.length === 0) {
    return {
      patterns: [],
      recommendations: ["Not enough data yet. Keep posting to build insights."],
      bestThemes: [],
    };
  }

  const systemPrompt = `You are a social media analytics expert. Analyze the following successful posts and identify patterns, themes, and recommendations for future content.

Focus on:
- Common themes and topics that performed well
- Content structure and style patterns
- Engagement drivers
- Actionable recommendations

Return your response in the following JSON format:
{
  "patterns": ["pattern 1", "pattern 2", ...],
  "recommendations": ["recommendation 1", "recommendation 2", ...],
  "bestThemes": ["theme 1", "theme 2", ...]
}`;

  const postsData = posts.map((p, i) => 
    `Post ${i + 1}:
Content: ${p.content}
Theme: ${p.theme || 'N/A'}
Engagement: ${p.likes} likes, ${p.comments} comments, ${p.shares} shares
Reach: ${p.reach}
Engagement Rate: ${p.engagementRate}%`
  ).join('\n\n') as string;

  const response = await invokeLLM({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: postsData },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "post_analysis",
        strict: true,
        schema: {
          type: "object",
          properties: {
            patterns: {
              type: "array",
              items: { type: "string" },
            },
            recommendations: {
              type: "array",
              items: { type: "string" },
            },
            bestThemes: {
              type: "array",
              items: { type: "string" },
            },
          },
          required: ["patterns", "recommendations", "bestThemes"],
          additionalProperties: false,
        },
      },
    },
  });

  const content = response.choices[0]?.message?.content;
  if (!content || typeof content !== 'string') {
    throw new Error("Failed to analyze posts");
  }

  return JSON.parse(content);
}
