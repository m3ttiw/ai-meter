import { useVault } from "../context/VaultContext";
import { useI18n } from "../i18n/context";
import {
  formatCurrency,
  subscriptionMonthlyCost,
  hasVaultContent,
} from "../lib/metrics";
import { providerLabel } from "../lib/providers";

export default function SubscriptionsPage() {
  const { vault } = useVault();
  const { t } = useI18n();

  if (!vault || !hasVaultContent(vault)) {
    return <p className="text-zinc-400">{t("noData")}</p>;
  }

  const subs = vault.subscriptions;

  if (subs.length === 0) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">{t("subscriptions")}</h2>
        <p className="text-zinc-400">{t("noSubscriptionsHint")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">{t("subscriptions")}</h2>
        <p className="text-sm text-zinc-400 mt-1">{t("subscriptionsHint")}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {subs.map((s) => {
          const monthly = subscriptionMonthlyCost(s);
          return (
            <div
              key={`${s.provider}-${s.plan}`}
              className={`rounded-xl border p-5 ${
                s.active
                  ? "border-emerald-800/50 bg-emerald-950/20"
                  : "border-zinc-800 bg-zinc-900/60 opacity-60"
              }`}
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-semibold text-lg">{providerLabel(s.provider)}</h3>
                  <p className="text-sm text-zinc-400">{s.plan}</p>
                </div>
                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    s.active
                      ? "bg-emerald-600/20 text-emerald-400"
                      : "bg-zinc-700 text-zinc-400"
                  }`}
                >
                  {s.active ? t("active") : t("inactive")}
                </span>
              </div>

              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-zinc-500">{t("billing")}</dt>
                  <dd>{t(s.billingCycle === "annual" ? "annual" : "monthly")}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-zinc-500">{t("costEur")}</dt>
                  <dd>
                    {formatCurrency(s.costEur, "EUR")}
                    {s.billingCycle === "annual" && (
                      <span className="text-zinc-500 ml-1">
                        ({formatCurrency(monthly.eur, "EUR")}/{t("monthly")})
                      </span>
                    )}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-zinc-500">{t("costUsd")}</dt>
                  <dd>
                    {formatCurrency(s.costUsd, "USD")}
                    {s.billingCycle === "annual" && (
                      <span className="text-zinc-500 ml-1">
                        ({formatCurrency(monthly.usd, "USD")}/{t("monthly")})
                      </span>
                    )}
                  </dd>
                </div>
                {s.renewsAt && (
                  <div className="flex justify-between">
                    <dt className="text-zinc-500">{t("renews")}</dt>
                    <dd>{s.renewsAt}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-zinc-500">{t("type")}</dt>
                  <dd>{s.kind === "app" ? t("appSubscription") : t("apiPrepaid")}</dd>
                </div>
              </dl>
            </div>
          );
        })}
      </div>
    </div>
  );
}
