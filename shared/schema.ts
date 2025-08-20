import { z } from "zod";

// API Key storage schema
export const apiKeySchema = z.object({
  key: z.string().regex(/^sk-[a-zA-Z0-9]{48}$/, "API key must start with 'sk-' and be 51 characters total"),
  createdAt: z.string(),
  lastValidated: z.string(),
});

export const insertApiKeySchema = apiKeySchema.pick({ key: true });
export type InsertApiKey = z.infer<typeof insertApiKeySchema>;
export type ApiKey = z.infer<typeof apiKeySchema>;

// Hook generation schemas
export const prospectDataSchema = z.object({
  targetAudience: z.string().min(1, "Target audience is required"),
  offerAngle: z.string().min(1, "Offer angle is required"),
  painPoints: z.string().optional(),
  benefits: z.string().optional(),
  magneticHooks: z.array(z.string()).optional(),
});

export const hookGenerationRequestSchema = z.object({
  prospectData: prospectDataSchema,
  refinementSettings: z.object({
    urgency: z.number().min(0).max(100).default(50),
    curiosity: z.number().min(0).max(100).default(70),
    benefits: z.number().min(0).max(100).default(60),
  }).optional(),
});

export const generatedHookSchema = z.object({
  id: z.string(),
  hook: z.string(),
  psychology: z.string(),
  triggerType: z.enum(["curiosity", "urgency", "social_proof", "benefit", "authority", "scarcity"]),
  characterCount: z.number(),
});

export const hookGenerationResponseSchema = z.object({
  hooks: z.array(generatedHookSchema),
  generationId: z.string(),
  timestamp: z.string(),
});

export const platformAdaptationSchema = z.object({
  platform: z.enum(["LinkedIn", "Facebook", "Email", "TikTok", "Instagram"]),
  adaptedHook: z.string(),
  characterLimit: z.number(),
  platformNotes: z.string(),
});

// Usage tracking
export const usageStatsSchema = z.object({
  totalGenerations: z.number().default(0),
  hooksGeneratedToday: z.number().default(0),
  lastGeneration: z.string().optional(),
});

export type ProspectData = z.infer<typeof prospectDataSchema>;
export type HookGenerationRequest = z.infer<typeof hookGenerationRequestSchema>;
export type GeneratedHook = z.infer<typeof generatedHookSchema>;
export type HookGenerationResponse = z.infer<typeof hookGenerationResponseSchema>;
export type PlatformAdaptation = z.infer<typeof platformAdaptationSchema>;
export type UsageStats = z.infer<typeof usageStatsSchema>;
