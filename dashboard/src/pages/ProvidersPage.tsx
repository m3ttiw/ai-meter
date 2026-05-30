import { useVault } from "../context/VaultContext";
import { useI18n } from "../i18n/context";
import {
  formatCurrency,
  getProviderCostsForMonth,
  currentYearMonth,
  hasVaultContent,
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
  Legend,
} from "recharts";

export default function ProvidersPage() {
  const { vault } = useVault();
  const { t } = useI18n();

  if (!vault || !hasVaultContent(vault)) {
    return <p className="text-zinc-400">{t("noData")}</p>;
  }

  const month = currentYearMonth();
  const costs = getProviderCostsForMonth(vault, month);
  const chartData = Object.entries(costs).map(([provider, c]) => ({
    provider: providerLabel(provider),
    eur: Math.round(c.eur * 100) / 100,
    usd: Math.round(c.usd * 100) / 100,
  }));

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">{t("providers")}</h2>

      {chartData.length === 0 ? (
        <p className="text-zinc-400">{t("noData")}</p>
      ) : (
        <>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
            <h3 className="text-sm font-medium text-zinc-300 mb-4">{t("providerBreakdown")}</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
                  <XAxis dataKey="provider" tick={{ fill: "#a1a1aa", fontSize: 12 }} />
                  <YAxis tick={{ fill: "#a1a1aa", fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      background: "#18181b",
                      border: "1px solid #3f3f46",
                      borderRadius: 8,
                    }}
                  />
                  <Legend />
                  <Bar dataKey="eur" name={t("costEur")} fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="usd" name={t("costUsd")} fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-zinc-500 text-left border-b border-zinc-800">
                  <th className="pb-2">Provider</th>
                  <th className="pb-2">{t("costEur")}</th>
                  <th className="pb-2">{t("costUsd")}</th>
                </tr>
              </thead>
              <tbody>
                {chartData.map((row) => (
                  <tr key={row.provider} className="border-b border-zinc-800/50">
                    <td className="py-2">{row.provider}</td>
                    <td className="py-2">{formatCurrency(row.eur, "EUR")}</td>
                    <td className="py-2">{formatCurrency(row.usd, "USD")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
