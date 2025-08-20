import OpenAI from "openai";
import { type ProspectData, type GeneratedHook } from "@shared/schema";
import { randomUUID } from "crypto";

export class OpenAIService {
  private client: OpenAI | null = null;

  constructor(apiKey?: string) {
    if (apiKey) {
      this.client = new OpenAI({ apiKey });
    }
  }

  setApiKey(apiKey: string) {
    this.client = new OpenAI({ apiKey });
  }

  async validateApiKey(apiKey: string): Promise<boolean> {
    try {
      const testClient = new OpenAI({ apiKey });
      await testClient.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [{ role: "user", content: "Test" }],
        max_tokens: 1,
      });
      return true;
    } catch (error) {
      return false;
    }
  }

  async generateHooks(
    prospectData: ProspectData,
    refinementSettings?: { urgency: number; curiosity: number; benefits: number }
  ): Promise<GeneratedHook[]> {
    if (!this.client) {
      throw new Error("OpenAI client not initialized");
    }

    const urgencyLevel = refinementSettings?.urgency ?? 50;
    const curiosityLevel = refinementSettings?.curiosity ?? 70;
    const benefitLevel = refinementSettings?.benefits ?? 60;

    const prompt = `You are an expert copywriter specializing in psychological marketing hooks for WarriorPlus info marketers.

Target Audience: ${prospectData.targetAudience}
Offer/Service: ${prospectData.offerAngle}
Pain Points: ${prospectData.painPoints || 'Not specified'}
Benefits: ${prospectData.benefits || 'Not specified'}
${prospectData.magneticHooks ? `Existing Hooks for Reference: ${prospectData.magneticHooks.join(', ')}` : ''}

Refinement Settings:
- Urgency Level: ${urgencyLevel}/100 (${urgencyLevel < 30 ? 'Low urgency, focus on long-term value' : urgencyLevel > 70 ? 'High urgency, create immediate need' : 'Moderate urgency, balanced approach'})
- Curiosity Factor: ${curiosityLevel}/100 (${curiosityLevel < 30 ? 'Direct and clear messaging' : curiosityLevel > 70 ? 'Mystery and intrigue elements' : 'Balanced curiosity approach'})
- Benefit Focus: ${benefitLevel}/100 (${benefitLevel < 30 ? 'Problem-focused messaging' : benefitLevel > 70 ? 'Solution and benefit focused' : 'Balanced problem-solution approach'})

Generate exactly 10 compelling marketing hooks that will resonate with this specific audience. Each hook should be under 100 characters and designed for high conversion.

For each hook, provide:
1. The hook itself (under 100 characters)
2. Brief psychology explanation (1-2 sentences explaining why it works)
3. Primary trigger type (one of: curiosity, urgency, social_proof, benefit, authority, scarcity)

Respond with JSON in this exact format:
{
  "hooks": [
    {
      "hook": "string",
      "psychology": "string",
      "triggerType": "string"
    }
  ]
}`;

    try {
      const response = await this.client.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
        max_tokens: 2000,
        response_format: { type: "json_object" },
      });

      const content = response.choices[0].message.content;
      if (!content) {
        throw new Error("No response from OpenAI");
      }

      const parsed = JSON.parse(content);
      
      return parsed.hooks.map((hook: any) => ({
        id: randomUUID(),
        hook: hook.hook,
        psychology: hook.psychology,
        triggerType: hook.triggerType as GeneratedHook['triggerType'],
        characterCount: hook.hook.length,
      }));
    } catch (error) {
      console.error('OpenAI API Error:', error);
      throw new Error(`Failed to generate hooks: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async adaptForPlatform(
    hook: string,
    platform: "LinkedIn" | "Facebook" | "Email" | "TikTok" | "Instagram",
    prospectData: ProspectData
  ): Promise<{ adaptedHook: string; platformNotes: string; characterLimit: number }> {
    if (!this.client) {
      throw new Error("OpenAI client not initialized");
    }

    const platformConfig = {
      LinkedIn: { 
        limit: 3000, 
        style: "professional tone with industry hashtags and credentials",
        notes: "LinkedIn favors professional tone with industry hashtags. Consider adding relevant credentials or case study metrics for better engagement."
      },
      Facebook: { 
        limit: 500, 
        style: "casual, engaging, emoji-friendly with call-to-action",
        notes: "Facebook performs well with casual, engaging content. Use emojis and clear call-to-action buttons for better reach."
      },
      Email: { 
        limit: 50, 
        style: "compelling subject line optimized for high open rates",
        notes: "Email subject lines should be under 50 characters for mobile optimization. Focus on curiosity and urgency for higher open rates."
      },
      TikTok: { 
        limit: 100, 
        style: "trendy, hashtag-friendly with current slang",
        notes: "TikTok content should be trendy and use current hashtags. Keep it short, punchy, and aligned with platform trends."
      },
      Instagram: { 
        limit: 125, 
        style: "visual-friendly with relevant emojis and hashtags",
        notes: "Instagram captions should complement visual content. Use relevant emojis and hashtags for better discoverability."
      }
    };

    const config = platformConfig[platform];
    
    const prompt = `Adapt this marketing hook for ${platform}:

Original Hook: "${hook}"

Target Audience: ${prospectData.targetAudience}
Offer: ${prospectData.offerAngle}

Platform Requirements:
- Character limit: ${config.limit}
- Style: ${config.style}

Create an adapted version that:
1. Maintains the core psychological appeal
2. Fits the platform's character limit and style
3. Uses platform-appropriate language and formatting
4. Includes relevant hashtags or mentions where appropriate

Respond with JSON:
{
  "adaptedHook": "the adapted hook text",
  "characterCount": actual_character_count
}`;

    try {
      const response = await this.client.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
        max_tokens: 500,
        response_format: { type: "json_object" },
      });

      const content = response.choices[0].message.content;
      if (!content) {
        throw new Error("No response from OpenAI");
      }

      const parsed = JSON.parse(content);
      
      return {
        adaptedHook: parsed.adaptedHook,
        platformNotes: config.notes,
        characterLimit: config.limit,
      };
    } catch (error) {
      console.error('Platform adaptation error:', error);
      throw new Error(`Failed to adapt hook for ${platform}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

export const openAIService = new OpenAIService();
