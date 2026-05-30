import { useState } from "react";
import { useVault } from "../context/VaultContext";
import { useI18n } from "../i18n/context";
import {
  formatCurrency,
  formatTokens,
  getAvailableMonths,
  getHistoryTrend,
  hasVaultContent,
} from "../lib/metrics";
import { providerLabel } from "../lib/providers";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";

export default function HistoryPage() {
  const { vault } = useVault();
  const { t } = useI18n();
  const months = vault ? getAvailableMonths(vault) : [];
  const [filter, setFilter] = useState("");

  if (!vault || !hasVaultContent(vault)) {
    return <p className="text-zinc-400">{t("noData")}</p>;
  }

  const trend = getHistoryTrend(vault);
  const filtered = filter
    ? vault.dailySnapshots.filter((s) => s.date.startsWith(filter))
    : vault.dailySnapshots;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">{t("history")}</h2>
        {months.length > 0 && (
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm"
          >
            <option value="">{t("allProviders")}</option>
            {months.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        )}
      </div>

      {trend.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
            <h3 className="text-sm font-medium text-zinc-300 mb-4">{t("costTrend")}</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
                  <XAxis dataKey="month" tick={{ fill: "#a1a1aa", fontSize: 11 }} />
                  <YAxis tick={{ fill: "#a1a1aa", fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      background: "#18181b",
                      border: "1px solid #3f3f46",
                      borderRadius: 8,
                    }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="eur" name={t("costEur")} stroke="#10b981" dot={false} />
                  <Line type="monotone" dataKey="usd" name={t("costUsd")} stroke="#3b82f6" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
            <h3 className="text-sm font-medium text-zinc-300 mb-4">{t("tokenTrend")}</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
                  <XAxis dataKey="month" tick={{ fill: "#a1a1aa", fontSize: 11 }} />
                  <YAxis tick={{ fill: "#a1a1aa", fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      background: "#18181b",
                      border: "1px solid #3f3f46",
                      borderRadius: 8,
                    }}
                    formatter={(v: number) => formatTokens(v)}
                  />
                  <Line type="monotone" dataKey="tokens" name={t("totalTokens")} stroke="#f59e0b" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {filtered.length > 0 ? (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 overflow-x-auto max-h-96 overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-zinc-900">
              <tr className="text-zinc-500 text-left border-b border-zinc-800">
                <th className="pb-2 pr-4">Date</th>
                <th className="pb-2 pr-4">Provider</th>
                <th className="pb-2 pr-4">{t("costEur")}</th>
                <th className="pb-2 pr-4">{t("costUsd")}</th>
                <th className="pb-2">{t("totalTokens")}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.flatMap((snap) =>
                Object.entries(snap.providers).map(([provider, data]) => {
                  const tokens = Object.values(data.models).reduce(
                    (a, m) => a + m.totalTokens,
                    0
                  );
                  return (
                    <tr
                      key={`${snap.date}-${provider}`}
                      className="border-b border-zinc-800/50"
                    >
                      <td className="py-2">{snap.date}</td>
                      <td className="py-2">{providerLabel(provider)}</td>
                      <td className="py-2">{formatCurrency(data.costEur, "EUR")}</td>
                      <td className="py-2">{formatCurrency(data.costUsd, "USD")}</td>
                      <td className="py-2">{formatTokens(tokens)}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      ) : (
        vault.subscriptions.some((s) => s.active) && (
          <p className="text-sm text-zinc-400">{t("subscriptionOnlyHistory")}</p>
        )
      )}
    </div>
  );
}
