import { apiRequest } from "./queryClient";
import type { 
  ProspectData, 
  GeneratedHook, 
  RefinementSettings, 
  UsageStats, 
  PlatformAdaptation,
  ApiKeyStatus 
} from "../types";

export const api = {
  // API Key management
  async validateApiKey(key: string): Promise<{ valid: boolean; message: string }> {
    const response = await apiRequest("POST", "/api/keys/validate", { key });
    return await response.json();
  },

  async getApiKeyStatus(): Promise<ApiKeyStatus> {
    const response = await apiRequest("GET", "/api/keys/status");
    return await response.json();
  },

  async deleteApiKey(): Promise<{ success: boolean }> {
    const response = await apiRequest("DELETE", "/api/keys");
    return await response.json();
  },

  // Hook generation
  async generateHooks(
    prospectData: ProspectData,
    refinementSettings?: RefinementSettings
  ): Promise<{ hooks: GeneratedHook[]; generationId: string; timestamp: string }> {
    const response = await apiRequest("POST", "/api/hooks/generate", {
      prospectData,
      refinementSettings,
    });
    return await response.json();
  },

  async adaptHookForPlatform(
    hookId: string,
    hook: string,
    platform: string,
    prospectData: ProspectData
  ): Promise<PlatformAdaptation> {
    const response = await apiRequest("POST", "/api/hooks/adapt", {
      hookId,
      hook,
      platform,
      prospectData,
    });
    return await response.json();
  },

  // Usage statistics
  async getUsageStats(): Promise<UsageStats> {
    const response = await apiRequest("GET", "/api/usage");
    return await response.json();
  },
};
