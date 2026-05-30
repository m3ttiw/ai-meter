import { useVault } from "../context/VaultContext";
import { useI18n } from "../i18n/context";
import { StatCard } from "../components/StatCard";
import {
  formatCurrency,
  getMonthlyComparison,
  getMonthlyTokens,
  hasVaultContent,
  totalSubscriptionSpend,
} from "../lib/metrics";
import { providerLabel } from "../lib/providers";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { formatTokens } from "../lib/metrics";

export default function OverviewPage() {
  const { vault } = useVault();
  const { t } = useI18n();

  if (!vault || !hasVaultContent(vault)) {
    return <p className="text-zinc-400">{t("noData")}</p>;
  }

  const { current, deltaEur, deltaUsd } = getMonthlyComparison(vault);
  const tokens = getMonthlyTokens(vault);
  const totalTokens = Object.values(tokens).reduce((a, b) => a + b, 0);
  const subSpend = totalSubscriptionSpend(vault);
  const activeSubs = vault.subscriptions.filter((s) => s.active);
  const chartData = Object.entries(tokens)
    .map(([model, total]) => ({ model, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 10);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">{t("overview")}</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label={t("costEur")}
          value={formatCurrency(current.eur, "EUR")}
          sub={t("monthlySpend")}
          delta={deltaEur}
        />
        <StatCard
          label={t("costUsd")}
          value={formatCurrency(current.usd, "USD")}
          sub={t("monthlySpend")}
          delta={deltaUsd}
        />
        <StatCard
          label={t("activeSubscriptions")}
          value={String(activeSubs.length)}
          sub={formatCurrency(subSpend.eur, "EUR")}
        />
        <StatCard
          label={t("totalTokens")}
          value={totalTokens > 0 ? formatTokens(totalTokens) : "—"}
          sub={totalTokens > 0 ? t("monthlyTokens") : t("noApiUsage")}
        />
      </div>

      {chartData.length > 0 && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
          <h3 className="text-sm font-medium text-zinc-300 mb-4">{t("monthlyTokens")}</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 80 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
                <XAxis type="number" tick={{ fill: "#a1a1aa", fontSize: 12 }} />
                <YAxis
                  type="category"
                  dataKey="model"
                  tick={{ fill: "#a1a1aa", fontSize: 11 }}
                  width={120}
                />
                <Tooltip
                  contentStyle={{
                    background: "#18181b",
                    border: "1px solid #3f3f46",
                    borderRadius: 8,
                  }}
                  formatter={(v: number) => formatTokens(v)}
                />
                <Bar dataKey="total" fill="#10b981" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeSubs.length > 0 && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
          <h3 className="text-sm font-medium text-zinc-300 mb-3">{t("activeSubscriptions")}</h3>
          <ul className="space-y-2">
            {activeSubs.map((s) => (
              <li
                key={`${s.provider}-${s.plan}`}
                className="flex justify-between text-sm border-b border-zinc-800 pb-2"
              >
                <span>
                  {providerLabel(s.provider)} — {s.plan}
                  {s.kind === "app" && (
                    <span className="ml-2 text-xs text-zinc-500">{t("appSubscription")}</span>
                  )}
                </span>
                <span className="text-zinc-400">
                  {formatCurrency(s.costEur, "EUR")} /{" "}
                  {t(s.billingCycle === "annual" ? "annual" : "monthly")}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
