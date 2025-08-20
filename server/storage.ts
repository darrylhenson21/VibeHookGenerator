import { type ApiKey, type InsertApiKey, type UsageStats } from "@shared/schema";

export interface IStorage {
  // API Key management
  saveApiKey(key: string): Promise<ApiKey>;
  getApiKey(): Promise<ApiKey | null>;
  deleteApiKey(): Promise<boolean>;
  
  // Usage statistics
  getUsageStats(): Promise<UsageStats>;
  updateUsageStats(stats: Partial<UsageStats>): Promise<UsageStats>;
}

export class MemStorage implements IStorage {
  private apiKey: ApiKey | null = null;
  private usageStats: UsageStats = {
    totalGenerations: 0,
    hooksGeneratedToday: 0,
    lastGeneration: undefined,
  };

  async saveApiKey(key: string): Promise<ApiKey> {
    const now = new Date().toISOString();
    this.apiKey = {
      key,
      createdAt: now,
      lastValidated: now,
    };
    return this.apiKey;
  }

  async getApiKey(): Promise<ApiKey | null> {
    return this.apiKey;
  }

  async deleteApiKey(): Promise<boolean> {
    this.apiKey = null;
    return true;
  }

  async getUsageStats(): Promise<UsageStats> {
    return this.usageStats;
  }

  async updateUsageStats(stats: Partial<UsageStats>): Promise<UsageStats> {
    this.usageStats = { ...this.usageStats, ...stats };
    return this.usageStats;
  }
}

export const storage = new MemStorage();
