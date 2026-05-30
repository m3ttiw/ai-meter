export const PROVIDER_LABELS: Record<string, string> = {
  anthropic: "Claude",
  cursor: "Cursor",
  openai: "OpenAI",
  google: "Google",
  deepseek: "DeepSeek",
};

export function providerLabel(provider: string): string {
  return PROVIDER_LABELS[provider] ?? provider;
}
