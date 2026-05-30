import type { ProviderFetchResult, ModelUsage } from "@ai-meter/shared";
import { CONTEXT_WINDOWS } from "@ai-meter/shared";

export async function fetchAnthropic(
  adminKey: string
): Promise<ProviderFetchResult> {
  const models: Record<string, ModelUsage> = {};
  let costUsd = 0;

  const now = new Date();
  const startingAt = new Date(now.getFullYear(), now.getMonth(), 1)
    .toISOString()
    .slice(0, 10);
  const endingAt = now.toISOString().slice(0, 10);

  try {
    const url = new URL(
      "https://api.anthropic.com/v1/organizations/usage_report/messages"
    );
    url.searchParams.set("starting_at", startingAt);
    url.searchParams.set("ending_at", endingAt);
    url.searchParams.set("bucket_width", "1d");
    url.searchParams.set("group_by[]", "model");

    const res = await fetch(url, {
      headers: {
        "x-api-key": adminKey,
        "anthropic-version": "2023-06-01",
      },
    });

    if (res.ok) {
      const data = (await res.json()) as {
        data?: Array<{
          results?: Array<{
            model?: string;
            uncached_input_tokens?: number;
            cache_read_input_tokens?: number;
            output_tokens?: number;
          }>;
        }>;
      };
      for (const bucket of data.data ?? []) {
        for (const r of bucket.results ?? []) {
          const m = r.model ?? "unknown";
          const input =
            (r.uncached_input_tokens ?? 0) + (r.cache_read_input_tokens ?? 0);
          const output = r.output_tokens ?? 0;
          if (models[m]) {
            models[m].inputTokens += input;
            models[m].outputTokens += output;
            models[m].totalTokens += input + output;
          } else {
            models[m] = {
              inputTokens: input,
              outputTokens: output,
              totalTokens: input + output,
              contextWindowMax: CONTEXT_WINDOWS[m],
              estimatedContextUsed: CONTEXT_WINDOWS[m]
                ? Math.min(input, CONTEXT_WINDOWS[m])
                : input,
            };
          }
        }
      }
    } else {
      console.warn(`Anthropic API ${res.status}: ${await res.text()}`);
    }

    const costUrl = new URL(
      "https://api.anthropic.com/v1/organizations/cost_report"
    );
    costUrl.searchParams.set("starting_at", startingAt);
    costUrl.searchParams.set("ending_at", endingAt);

    const costRes = await fetch(costUrl, {
      headers: {
        "x-api-key": adminKey,
        "anthropic-version": "2023-06-01",
      },
    });

    if (costRes.ok) {
      const costData = (await costRes.json()) as {
        data?: Array<{ amount?: string }>;
      };
      for (const row of costData.data ?? []) {
        costUsd += parseFloat(row.amount ?? "0") / 100;
      }
    }
  } catch (e) {
    console.warn("Anthropic fetch partial failure:", e);
  }

  return { provider: "anthropic", costUsd, models };
}
