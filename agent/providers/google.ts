import type { ProviderFetchResult, ModelUsage } from "@ai-meter/shared";
import { CONTEXT_WINDOWS } from "@ai-meter/shared";

export async function fetchGoogle(
  apiKey: string
): Promise<ProviderFetchResult> {
  const models: Record<string, ModelUsage> = {};
  let costUsd = 0;

  try {
    const res = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models?key=" +
        encodeURIComponent(apiKey)
    );

    if (res.ok) {
      const data = (await res.json()) as {
        models?: Array<{ name?: string; displayName?: string }>;
      };
      for (const m of data.models ?? []) {
        const name = (m.name ?? "unknown").replace("models/", "");
        if (name.includes("gemini")) {
          models[name] = {
            inputTokens: 0,
            outputTokens: 0,
            totalTokens: 0,
            contextWindowMax: CONTEXT_WINDOWS[name] ?? 1048576,
            estimatedContextUsed: 0,
          };
        }
      }
    }

    const usageEnv = process.env.GOOGLE_MONTHLY_COST_USD;
    if (usageEnv) {
      costUsd = parseFloat(usageEnv);
    } else {
      console.warn(
        "Google: set GOOGLE_MONTHLY_COST_USD in .env for API cost tracking, or configure Cloud Billing API."
      );
    }

    const tokensEnv = process.env.GOOGLE_TOKEN_USAGE_JSON;
    if (tokensEnv) {
      const parsed = JSON.parse(tokensEnv) as Record<
        string,
        { input: number; output: number }
      >;
      for (const [model, usage] of Object.entries(parsed)) {
        models[model] = {
          inputTokens: usage.input,
          outputTokens: usage.output,
          totalTokens: usage.input + usage.output,
          contextWindowMax: CONTEXT_WINDOWS[model],
          estimatedContextUsed: usage.input,
        };
      }
    }
  } catch (e) {
    console.warn("Google fetch partial failure:", e);
  }

  return { provider: "google", costUsd, models };
}
