import type { ProviderFetchResult, ModelUsage } from "@ai-meter/shared";
import { CONTEXT_WINDOWS } from "@ai-meter/shared";

function modelUsage(
  model: string,
  input: number,
  output: number
): ModelUsage {
  const max = CONTEXT_WINDOWS[model];
  return {
    inputTokens: input,
    outputTokens: output,
    totalTokens: input + output,
    contextWindowMax: max,
    estimatedContextUsed: max ? Math.min(input, max) : input,
  };
}

export async function fetchOpenAI(apiKey: string): Promise<ProviderFetchResult> {
  const models: Record<string, ModelUsage> = {};
  let costUsd = 0;

  const now = new Date();
  const startTime = Math.floor(
    new Date(now.getFullYear(), now.getMonth(), 1).getTime() / 1000
  );
  const endTime = Math.floor(now.getTime() / 1000);

  try {
    const usageUrl = new URL(
      "https://api.openai.com/v1/organization/usage/completions"
    );
    usageUrl.searchParams.set("start_time", String(startTime));
    usageUrl.searchParams.set("end_time", String(endTime));
    usageUrl.searchParams.set("bucket_width", "1d");
    usageUrl.searchParams.set("group_by", "model");

    const usageRes = await fetch(usageUrl, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });

    if (usageRes.ok) {
      const usage = (await usageRes.json()) as {
        data?: Array<{
          results?: Array<{
            input_tokens?: number;
            output_tokens?: number;
            model?: string;
          }>;
        }>;
      };
      for (const bucket of usage.data ?? []) {
        for (const r of bucket.results ?? []) {
          const m = r.model ?? "unknown";
          const input = r.input_tokens ?? 0;
          const output = r.output_tokens ?? 0;
          if (models[m]) {
            models[m].inputTokens += input;
            models[m].outputTokens += output;
            models[m].totalTokens += input + output;
          } else {
            models[m] = modelUsage(m, input, output);
          }
        }
      }
    }

    const costsUrl = new URL("https://api.openai.com/v1/organization/costs");
    costsUrl.searchParams.set("start_time", String(startTime));
    costsUrl.searchParams.set("end_time", String(endTime));
    costsUrl.searchParams.set("bucket_width", "1d");

    const costsRes = await fetch(costsUrl, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });

    if (costsRes.ok) {
      const costs = (await costsRes.json()) as {
        data?: Array<{ results?: Array<{ amount?: { value?: number } }> }>;
      };
      for (const bucket of costs.data ?? []) {
        for (const r of bucket.results ?? []) {
          costUsd += r.amount?.value ?? 0;
        }
      }
    }
  } catch (e) {
    console.warn("OpenAI fetch partial failure:", e);
  }

  if (Object.keys(models).length === 0 && costUsd === 0) {
    console.warn(
      "OpenAI: no data returned. Ensure OPENAI_ADMIN_KEY is an organization admin key."
    );
  }

  return { provider: "openai", costUsd, models };
}
