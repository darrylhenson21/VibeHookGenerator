import { type ApiKey, type UsageStats } from "@shared/schema";

interface ReplitDatabase {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  delete(key: string): Promise<void>;
}

class ReplitDbService {
  private db: ReplitDatabase | null = null;

  constructor() {
    // Initialize Replit DB if available
    if (typeof process !== 'undefined' && process.env.REPLIT_DB_URL) {
      this.initializeDb();
    }
  }

  private async initializeDb() {
    try {
      // This would be the actual Replit DB implementation
      // For now, we'll use environment variables as fallback
    } catch (error) {
      console.warn('Failed to initialize Replit DB, using environment variables');
    }
  }

  async saveApiKey(key: string): Promise<ApiKey> {
    const now = new Date().toISOString();
    const apiKey: ApiKey = {
      key,
      createdAt: now,
      lastValidated: now,
    };

    if (this.db) {
      await this.db.set('OPENAI_API_KEY', JSON.stringify(apiKey));
    } else {
      // Fallback to environment variable storage
      process.env.OPENAI_API_KEY = key;
    }

    return apiKey;
  }

  async getApiKey(): Promise<ApiKey | null> {
    try {
      if (this.db) {
        const stored = await this.db.get('OPENAI_API_KEY');
        if (stored) {
          return JSON.parse(stored);
        }
      }
      
      // Fallback to environment variable
      const envKey = process.env.OPENAI_API_KEY;
      if (envKey) {
        return {
          key: envKey,
          createdAt: new Date().toISOString(),
          lastValidated: new Date().toISOString(),
        };
      }
    } catch (error) {
      console.error('Error retrieving API key:', error);
    }
    
    return null;
  }

  async deleteApiKey(): Promise<boolean> {
    try {
      if (this.db) {
        await this.db.delete('OPENAI_API_KEY');
      }
      delete process.env.OPENAI_API_KEY;
      return true;
    } catch (error) {
      console.error('Error deleting API key:', error);
      return false;
    }
  }

  async getUsageStats(): Promise<UsageStats> {
    try {
      if (this.db) {
        const stored = await this.db.get('USAGE_STATS');
        if (stored) {
          return JSON.parse(stored);
        }
      }
    } catch (error) {
      console.error('Error retrieving usage stats:', error);
    }

    return {
      totalGenerations: 0,
      hooksGeneratedToday: 0,
      lastGeneration: undefined,
    };
  }

  async updateUsageStats(stats: Partial<UsageStats>): Promise<UsageStats> {
    try {
      const current = await this.getUsageStats();
      const updated = { ...current, ...stats };
      
      if (this.db) {
        await this.db.set('USAGE_STATS', JSON.stringify(updated));
      }
      
      return updated;
    } catch (error) {
      console.error('Error updating usage stats:', error);
      return await this.getUsageStats();
    }
  }
}

export const replitDb = new ReplitDbService();
