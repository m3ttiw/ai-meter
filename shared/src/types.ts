export interface ModelUsage {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  contextWindowMax?: number;
  estimatedContextUsed?: number;
}

export interface ProviderSnapshot {
  costUsd: number;
  costEur: number;
  models: Record<string, ModelUsage>;
}

export interface DailySnapshot {
  date: string;
  providers: Record<string, ProviderSnapshot>;
}

export interface Subscription {
  provider: string;
  plan: string;
  billingCycle: "monthly" | "annual";
  costEur: number;
  costUsd: number;
  active: boolean;
  renewsAt?: string;
  /** app = consumer subscription (Claude Pro, Cursor); api = prepaid API balance */
  kind?: "app" | "api";
}

export interface ExchangeRate {
  eurUsd: number;
  fetchedAt: string;
}

export interface SaltFile {
  salt: string;
  iterations: number;
}

export interface VaultData {
  version: 1;
  lastSync: string;
  exchangeRate: ExchangeRate;
  subscriptions: Subscription[];
  dailySnapshots: DailySnapshot[];
}

export interface ProviderFetchResult {
  provider: string;
  costUsd: number;
  models: Record<string, ModelUsage>;
}

export const CONTEXT_WINDOWS: Record<string, number> = {
  "gpt-4o": 128000,
  "gpt-4o-mini": 128000,
  "gpt-4-turbo": 128000,
  "gpt-4": 8192,
  "gpt-3.5-turbo": 16385,
  "o1": 200000,
  "o1-mini": 128000,
  "o3-mini": 200000,
  "claude-3-5-sonnet": 200000,
  "claude-3-5-haiku": 200000,
  "claude-3-opus": 200000,
  "claude-sonnet-4": 200000,
  "gemini-2.0-flash": 1048576,
  "gemini-1.5-pro": 2097152,
  "gemini-1.5-flash": 1048576,
  "deepseek-chat": 64000,
  "deepseek-reasoner": 64000,
};

export function emptyVault(exchangeRate: ExchangeRate): VaultData {
  return {
    version: 1,
    lastSync: new Date().toISOString(),
    exchangeRate,
    subscriptions: [],
    dailySnapshots: [],
  };
}
