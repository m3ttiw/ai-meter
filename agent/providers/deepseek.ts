import type { ProviderFetchResult, ModelUsage } from "@ai-meter/shared";
import { CONTEXT_WINDOWS } from "@ai-meter/shared";

export async function fetchDeepSeek(
  apiKey: string
): Promise<ProviderFetchResult> {
  const models: Record<string, ModelUsage> = {};
  let costUsd = 0;

  try {
    const balanceRes = await fetch("https://api.deepseek.com/user/balance", {
      headers: { Authorization: `Bearer ${apiKey}` },
    });

    if (balanceRes.ok) {
      const balance = (await balanceRes.json()) as {
        balance_infos?: Array<{
          currency?: string;
          total_balance?: string;
        }>;
      };
      for (const info of balance.balance_infos ?? []) {
        if (info.currency === "USD") {
          const total = parseFloat(info.total_balance ?? "0");
          costUsd = Math.max(0, total);
        }
      }
    }

    const usageRes = await fetch("https://api.deepseek.com/usage", {
      headers: { Authorization: `Bearer ${apiKey}` },
    }).catch(() => null);

    if (usageRes?.ok) {
      const usage = (await usageRes.json()) as {
        models?: Record<string, { input_tokens?: number; output_tokens?: number }>;
      };
      for (const [model, u] of Object.entries(usage.models ?? {})) {
        const input = u.input_tokens ?? 0;
        const output = u.output_tokens ?? 0;
        models[model] = {
          inputTokens: input,
          outputTokens: output,
          totalTokens: input + output,
          contextWindowMax: CONTEXT_WINDOWS[model],
          estimatedContextUsed: input,
        };
      }
    } else {
      models["deepseek-chat"] = {
        inputTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
        contextWindowMax: CONTEXT_WINDOWS["deepseek-chat"],
        estimatedContextUsed: 0,
      };
    }
  } catch (e) {
    console.warn("DeepSeek fetch partial failure:", e);
  }

  return { provider: "deepseek", costUsd, models };
}
