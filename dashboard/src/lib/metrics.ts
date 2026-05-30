import type { VaultData, Subscription } from "@ai-meter/shared";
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

export function hasVaultContent(vault: VaultData): boolean {
  return (
    vault.subscriptions.length > 0 || vault.dailySnapshots.length > 0
  );
}

export function subscriptionMonthlyCost(sub: Subscription): { eur: number; usd: number } {
  const factor = sub.billingCycle === "annual" ? 1 / 12 : 1;
  return { eur: sub.costEur * factor, usd: sub.costUsd * factor };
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
  if (months.size === 0 && vault.subscriptions.some((s) => s.active)) {
    months.add(currentYearMonth());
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
    const { usd, eur } = subscriptionMonthlyCost(sub);
    costs[p].usd += usd;
    costs[p].eur += eur;
  }
  return costs;
}

export function getHistoryTrend(vault: VaultData) {
  let months = getAvailableMonths(vault).reverse();
  if (months.length === 0 && vault.subscriptions.some((s) => s.active)) {
    months = [currentYearMonth()];
  }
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

export function totalSubscriptionSpend(vault: VaultData): { eur: number; usd: number } {
  return vault.subscriptions
    .filter((s) => s.active)
    .reduce(
      (acc, s) => {
        const c = subscriptionMonthlyCost(s);
        return { eur: acc.eur + c.eur, usd: acc.usd + c.usd };
      },
      { eur: 0, usd: 0 }
    );
}
