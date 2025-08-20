import type { Express } from "express";
import { createServer, type Server } from "http";
import { replitDb } from "./services/replit-db";
import { openAIService } from "./services/openai";
import { 
  insertApiKeySchema, 
  hookGenerationRequestSchema,
  platformAdaptationSchema 
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // API Key Management Routes
  app.post("/api/keys/validate", async (req, res) => {
    try {
      const { key } = insertApiKeySchema.parse(req.body);
      
      const isValid = await openAIService.validateApiKey(key);
      if (!isValid) {
        return res.status(400).json({ 
          message: "OpenAI rejected this key. Please check and try again",
          valid: false 
        });
      }

      await replitDb.saveApiKey(key);
      openAIService.setApiKey(key);
      
      res.json({ 
        message: "API key validated and saved successfully",
        valid: true 
      });
    } catch (error) {
      console.error('Key validation error:', error);
      if (error instanceof Error && error.message.includes('network')) {
        return res.status(500).json({ 
          message: "Connection issue. Please check internet and retry" 
        });
      }
      res.status(400).json({ 
        message: error instanceof Error ? error.message : "Key validation failed" 
      });
    }
  });

  app.get("/api/keys/status", async (req, res) => {
    try {
      const apiKey = await replitDb.getApiKey();
      if (!apiKey) {
        return res.json({ valid: false, message: "No API key configured" });
      }

      // Test if key is still valid
      const isValid = await openAIService.validateApiKey(apiKey.key);
      if (isValid) {
        openAIService.setApiKey(apiKey.key);
      }
      
      res.json({ 
        valid: isValid,
        createdAt: apiKey.createdAt,
        lastValidated: isValid ? new Date().toISOString() : apiKey.lastValidated
      });
    } catch (error) {
      res.status(500).json({ 
        valid: false,
        message: "Error checking API key status" 
      });
    }
  });

  app.delete("/api/keys", async (req, res) => {
    try {
      const success = await replitDb.deleteApiKey();
      res.json({ success });
    } catch (error) {
      res.status(500).json({ 
        success: false,
        message: "Error deleting API key" 
      });
    }
  });

  // Hook Generation Routes
  app.post("/api/hooks/generate", async (req, res) => {
    try {
      const request = hookGenerationRequestSchema.parse(req.body);
      
      // Check if API key is available
      const apiKey = await replitDb.getApiKey();
      if (!apiKey) {
        return res.status(401).json({ 
          message: "No API key configured. Please set up your OpenAI API key first." 
        });
      }

      // Generate hooks
      const hooks = await openAIService.generateHooks(
        request.prospectData,
        request.refinementSettings
      );

      // Update usage statistics
      const currentStats = await replitDb.getUsageStats();
      const today = new Date().toDateString();
      const isToday = currentStats.lastGeneration && 
        new Date(currentStats.lastGeneration).toDateString() === today;
      
      await replitDb.updateUsageStats({
        totalGenerations: currentStats.totalGenerations + 1,
        hooksGeneratedToday: isToday ? currentStats.hooksGeneratedToday + 1 : 1,
        lastGeneration: new Date().toISOString(),
      });

      res.json({
        hooks,
        generationId: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Hook generation error:', error);
      
      if (error instanceof Error) {
        if (error.message.includes('rate limit') || error.message.includes('quota')) {
          return res.status(429).json({ 
            message: "API limit reached. Please wait a moment and try again" 
          });
        }
        if (error.message.includes('API key')) {
          return res.status(401).json({ 
            message: "API key issue. Please check your OpenAI API key in settings." 
          });
        }
      }
      
      res.status(500).json({ 
        message: "Hook generation failed. Please try different input or check your settings." 
      });
    }
  });

  app.post("/api/hooks/adapt", async (req, res) => {
    try {
      const { hookId, hook, platform, prospectData } = req.body;
      
      if (!hook || !platform || !prospectData) {
        return res.status(400).json({ 
          message: "Missing required fields: hook, platform, prospectData" 
        });
      }

      const apiKey = await replitDb.getApiKey();
      if (!apiKey) {
        return res.status(401).json({ 
          message: "No API key configured" 
        });
      }

      const adaptation = await openAIService.adaptForPlatform(
        hook,
        platform,
        prospectData
      );

      res.json({
        hookId,
        platform,
        ...adaptation,
      });
    } catch (error) {
      console.error('Platform adaptation error:', error);
      res.status(500).json({ 
        message: "Failed to adapt hook for platform" 
      });
    }
  });

  // Usage Statistics Route
  app.get("/api/usage", async (req, res) => {
    try {
      const stats = await replitDb.getUsageStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ 
        message: "Error retrieving usage statistics" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
