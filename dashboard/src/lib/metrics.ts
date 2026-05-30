import type { VaultData } from "@ai-meter/shared";
import { monthlyCost, monthlyTokensByModel } from "@ai-meter/shared";

export function currentYearMonth(): string {
  return new Date().toISOString().slice(0, 7);
}

export function previousYearMonth(): string {
  const d = new Date();
  d.setMonth(d.getMonth() - 1);
  return d.toISOString().slice(0, 7);
}

export function formatCurrency(n: number, currency: "EUR" | "USD"): string {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(n);
}

export function formatTokens(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

export function getMonthlyComparison(vault: VaultData) {
  const current = monthlyCost(vault, currentYearMonth());
  const previous = monthlyCost(vault, previousYearMonth());
  const deltaEur = previous.eur > 0 ? ((current.eur - previous.eur) / previous.eur) * 100 : 0;
  const deltaUsd = previous.usd > 0 ? ((current.usd - previous.usd) / previous.usd) * 100 : 0;
  return { current, previous, deltaEur, deltaUsd };
}

export function getMonthlyTokens(vault: VaultData, yearMonth?: string) {
  return monthlyTokensByModel(vault, yearMonth ?? currentYearMonth());
}

export function getAvailableMonths(vault: VaultData): string[] {
  const months = new Set<string>();
  for (const snap of vault.dailySnapshots) {
    months.add(snap.date.slice(0, 7));
  }
  return [...months].sort().reverse();
}

export function getProviderCostsForMonth(vault: VaultData, yearMonth: string) {
  const costs: Record<string, { usd: number; eur: number }> = {};
  for (const snap of vault.dailySnapshots) {
    if (!snap.date.startsWith(yearMonth)) continue;
    for (const [provider, data] of Object.entries(snap.providers)) {
      if (!costs[provider]) costs[provider] = { usd: 0, eur: 0 };
      costs[provider].usd += data.costUsd;
      costs[provider].eur += data.costEur;
    }
  }
  for (const sub of vault.subscriptions) {
    if (!sub.active) continue;
    const p = sub.provider;
    if (!costs[p]) costs[p] = { usd: 0, eur: 0 };
    const mUsd = sub.billingCycle === "annual" ? sub.costUsd / 12 : sub.costUsd;
    const mEur = sub.billingCycle === "annual" ? sub.costEur / 12 : sub.costEur;
    costs[p].usd += mUsd;
    costs[p].eur += mEur;
  }
  return costs;
}

export function getHistoryTrend(vault: VaultData) {
  const months = getAvailableMonths(vault).reverse();
  return months.map((m) => {
    const cost = monthlyCost(vault, m);
    const tokens = Object.values(monthlyTokensByModel(vault, m)).reduce(
      (a, b) => a + b,
      0
    );
    return { month: m, eur: cost.eur, usd: cost.usd, tokens };
  });
}

export function getLatestModelDetails(vault: VaultData) {
  const latest = vault.dailySnapshots.at(-1);
  if (!latest) return [];
  const rows: Array<{
    provider: string;
    model: string;
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
    contextWindowMax?: number;
    estimatedContextUsed?: number;
  }> = [];
  for (const [provider, data] of Object.entries(latest.providers)) {
    for (const [model, usage] of Object.entries(data.models)) {
      rows.push({ provider, model, ...usage });
    }
  }
  return rows.sort((a, b) => b.totalTokens - a.totalTokens);
}
