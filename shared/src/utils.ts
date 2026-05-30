import type { DailySnapshot, VaultData, ModelUsage } from "./types.js";

export function todayDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function usdToEur(usd: number, eurUsd: number): number {
  return eurUsd > 0 ? usd / eurUsd : usd;
}

export function eurToUsd(eur: number, eurUsd: number): number {
  return eur * eurUsd;
}

export function mergeModelUsage(
  existing: ModelUsage,
  incoming: ModelUsage
): ModelUsage {
  return {
    inputTokens: existing.inputTokens + incoming.inputTokens,
    outputTokens: existing.outputTokens + incoming.outputTokens,
    totalTokens: existing.totalTokens + incoming.totalTokens,
    contextWindowMax: incoming.contextWindowMax ?? existing.contextWindowMax,
    estimatedContextUsed:
      incoming.estimatedContextUsed ?? existing.estimatedContextUsed,
  };
}

export function upsertDailySnapshot(
  vault: VaultData,
  snapshot: DailySnapshot
): VaultData {
  const idx = vault.dailySnapshots.findIndex((s) => s.date === snapshot.date);
  if (idx >= 0) {
    const merged = { ...vault.dailySnapshots[idx] };
    for (const [provider, data] of Object.entries(snapshot.providers)) {
      if (merged.providers[provider]) {
        const existing = merged.providers[provider];
        existing.costUsd = data.costUsd;
        existing.costEur = data.costEur;
        for (const [model, usage] of Object.entries(data.models)) {
          existing.models[model] = existing.models[model]
            ? mergeModelUsage(existing.models[model], usage)
            : usage;
        }
      } else {
        merged.providers[provider] = data;
      }
    }
    vault.dailySnapshots[idx] = merged;
  } else {
    vault.dailySnapshots.push(snapshot);
  }
  vault.dailySnapshots.sort((a, b) => a.date.localeCompare(b.date));
  return vault;
}

export function monthlyTokensByModel(
  vault: VaultData,
  yearMonth: string
): Record<string, number> {
  const result: Record<string, number> = {};
  for (const snap of vault.dailySnapshots) {
    if (!snap.date.startsWith(yearMonth)) continue;
    for (const provider of Object.values(snap.providers)) {
      for (const [model, usage] of Object.entries(provider.models)) {
        result[model] = (result[model] ?? 0) + usage.totalTokens;
      }
    }
  }
  return result;
}

export function monthlyCost(
  vault: VaultData,
  yearMonth: string
): { eur: number; usd: number } {
  let usd = 0;
  let eur = 0;
  for (const snap of vault.dailySnapshots) {
    if (!snap.date.startsWith(yearMonth)) continue;
    for (const provider of Object.values(snap.providers)) {
      usd += provider.costUsd;
      eur += provider.costEur;
    }
  }
  for (const sub of vault.subscriptions) {
    if (!sub.active) continue;
    const monthlyUsd =
      sub.billingCycle === "annual" ? sub.costUsd / 12 : sub.costUsd;
    const monthlyEur =
      sub.billingCycle === "annual" ? sub.costEur / 12 : sub.costEur;
    usd += monthlyUsd;
    eur += monthlyEur;
  }
  return { eur, usd };
}
