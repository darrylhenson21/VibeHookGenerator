export interface ProspectData {
  targetAudience: string;
  offerAngle: string;
  painPoints?: string;
  benefits?: string;
  magneticHooks?: string[];
}

export interface GeneratedHook {
  id: string;
  hook: string;
  psychology: string;
  triggerType: 'curiosity' | 'urgency' | 'social_proof' | 'benefit' | 'authority' | 'scarcity';
  characterCount: number;
}

export interface RefinementSettings {
  urgency: number;
  curiosity: number;
  benefits: number;
}

export interface UsageStats {
  totalGenerations: number;
  hooksGeneratedToday: number;
  lastGeneration?: string;
}

export interface PlatformAdaptation {
  platform: 'LinkedIn' | 'Facebook' | 'Email' | 'TikTok' | 'Instagram';
  adaptedHook: string;
  characterLimit: number;
  platformNotes: string;
}

export interface ApiKeyStatus {
  valid: boolean;
  createdAt?: string;
  lastValidated?: string;
  message?: string;
}
