import type { ProviderFetchResult } from "@ai-meter/shared";
import { fetchOpenAI } from "./openai.js";
import { fetchAnthropic } from "./anthropic.js";
import { fetchGoogle } from "./google.js";
import { fetchDeepSeek } from "./deepseek.js";
import { fetchExchangeRate } from "./exchange.js";
import { loadSubscriptions } from "./subscriptions.js";

export { fetchExchangeRate, loadSubscriptions };

export async function fetchAllProviders(env: NodeJS.ProcessEnv): Promise<{
  results: ProviderFetchResult[];
  errors: string[];
}> {
  const results: ProviderFetchResult[] = [];
  const errors: string[] = [];

  const tasks: Array<Promise<void>> = [];

  if (env.OPENAI_ADMIN_KEY) {
    tasks.push(
      fetchOpenAI(env.OPENAI_ADMIN_KEY)
        .then((r) => results.push(r))
        .catch((e) => errors.push(`OpenAI: ${e}`))
    );
  }

  if (env.ANTHROPIC_ADMIN_KEY) {
    tasks.push(
      fetchAnthropic(env.ANTHROPIC_ADMIN_KEY)
        .then((r) => results.push(r))
        .catch((e) => errors.push(`Anthropic: ${e}`))
    );
  }

  if (env.GOOGLE_API_KEY) {
    tasks.push(
      fetchGoogle(env.GOOGLE_API_KEY)
        .then((r) => results.push(r))
        .catch((e) => errors.push(`Google: ${e}`))
    );
  }

  if (env.DEEPSEEK_API_KEY) {
    tasks.push(
      fetchDeepSeek(env.DEEPSEEK_API_KEY)
        .then((r) => results.push(r))
        .catch((e) => errors.push(`DeepSeek: ${e}`))
    );
  }

  await Promise.all(tasks);
  return { results, errors };
}
