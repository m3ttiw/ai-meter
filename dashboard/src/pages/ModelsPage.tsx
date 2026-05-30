import { useVault } from "../context/VaultContext";
import { useI18n } from "../i18n/context";
import {
  formatTokens,
  getLatestModelDetails,
  getMonthlyTokens,
  currentYearMonth,
  hasVaultContent,
} from "../lib/metrics";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

export default function ModelsPage() {
  const { vault } = useVault();
  const { t } = useI18n();

  if (!vault || !hasVaultContent(vault)) {
    return <p className="text-zinc-400">{t("noData")}</p>;
  }

  const monthly = getMonthlyTokens(vault, currentYearMonth());
  const latest = getLatestModelDetails(vault);
  const pieData = Object.entries(monthly).map(([name, value]) => ({ name, value }));
  const hasTokenData = pieData.length > 0;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">{t("models")}</h2>

      {!hasTokenData && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 text-sm text-zinc-400">
          {t("noApiUsageHint")}
        </div>
      )}

      {hasTokenData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
            <h3 className="text-sm font-medium text-zinc-300 mb-4">{t("monthlyTokens")}</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label={({ name, percent }) =>
                      `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                    }
                  >
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => formatTokens(v)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 overflow-auto">
            <h3 className="text-sm font-medium text-zinc-300 mb-4">{t("monthlyTokens")}</h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-zinc-500 text-left border-b border-zinc-800">
                  <th className="pb-2">Model</th>
                  <th className="pb-2">{t("totalTokens")}</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(monthly)
                  .sort(([, a], [, b]) => b - a)
                  .map(([model, total]) => (
                    <tr key={model} className="border-b border-zinc-800/50">
                      <td className="py-2 font-mono text-xs">{model}</td>
                      <td className="py-2">{formatTokens(total)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {latest.length > 0 && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 overflow-x-auto">
          <h3 className="text-sm font-medium text-zinc-300 mb-4">{t("contextWindow")}</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-zinc-500 text-left border-b border-zinc-800">
                <th className="pb-2 pr-4">Provider</th>
                <th className="pb-2 pr-4">Model</th>
                <th className="pb-2 pr-4">{t("inputTokens")}</th>
                <th className="pb-2 pr-4">{t("outputTokens")}</th>
                <th className="pb-2 pr-4">{t("estimatedUsage")}</th>
                <th className="pb-2">{t("contextWindow")}</th>
              </tr>
            </thead>
            <tbody>
              {latest.map((row) => (
                <tr key={`${row.provider}-${row.model}`} className="border-b border-zinc-800/50">
                  <td className="py-2">{row.provider}</td>
                  <td className="py-2 font-mono text-xs">{row.model}</td>
                  <td className="py-2">{formatTokens(row.inputTokens)}</td>
                  <td className="py-2">{formatTokens(row.outputTokens)}</td>
                  <td className="py-2">
                    {row.estimatedContextUsed != null
                      ? formatTokens(row.estimatedContextUsed)
                      : "—"}
                  </td>
                  <td className="py-2">
                    {row.contextWindowMax != null
                      ? formatTokens(row.contextWindowMax)
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
