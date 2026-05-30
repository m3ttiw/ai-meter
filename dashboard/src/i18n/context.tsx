import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

export type Lang = "it" | "en";

const translations = {
  it: {
    appTitle: "AI Meter",
    login: "Accedi",
    password: "Password vault",
    passwordHint: "La password non viene salvata — serve solo per decifrare i dati.",
    unlock: "Sblocca",
    wrongPassword: "Password errata o vault corrotto",
    logout: "Esci",
    overview: "Panoramica",
    models: "Modelli",
    providers: "Provider",
    history: "Storico",
    settings: "Impostazioni",
    monthlySpend: "Spesa mensile",
    vsLastMonth: "vs mese precedente",
    activeSubscriptions: "Abbonamenti attivi",
    monthlyTokens: "Token mensili per modello",
    inputTokens: "Token input",
    outputTokens: "Token output",
    totalTokens: "Token totali",
    costUsd: "Costo USD",
    costEur: "Costo EUR",
    lastSync: "Ultimo sync",
    noData: "Nessun dato — esegui npm run sync",
    filterMonth: "Filtra mese",
    allProviders: "Tutti i provider",
    contextWindow: "Context window",
    estimatedUsage: "Utilizzo stimato",
    language: "Lingua",
    plan: "Piano",
    billing: "Fatturazione",
    renews: "Rinnovo",
    monthly: "Mensile",
    annual: "Annuale",
    active: "Attivo",
    inactive: "Inattivo",
    providerBreakdown: "Breakdown per provider",
    tokenTrend: "Trend token",
    costTrend: "Trend costi",
    subscriptions: "Abbonamenti",
    appSubscription: "App",
    apiPrepaid: "API prepagata",
    type: "Tipo",
    noApiUsage: "Nessun utilizzo API",
    noApiUsageHint: "I token per modello richiedono API key. Gli abbonamenti app (Claude Pro, Cursor) sono visibili in Abbonamenti e Panoramica.",
    noSubscriptionsHint: "Aggiungi abbonamenti in config/subscriptions.yaml (Claude, Cursor, ecc.)",
    subscriptionsHint: "Configurati manualmente in config/subscriptions.yaml — nessuna API key richiesta.",
    subscriptionOnlyHistory: "Costi da abbonamenti inclusi nel grafico sopra. Lo storico giornaliero API appare dopo il primo sync con API key.",
  },
  en: {
    appTitle: "AI Meter",
    login: "Sign in",
    password: "Vault password",
    passwordHint: "Password is never stored — only used to decrypt data.",
    unlock: "Unlock",
    wrongPassword: "Wrong password or corrupted vault",
    logout: "Log out",
    overview: "Overview",
    models: "Models",
    providers: "Providers",
    history: "History",
    settings: "Settings",
    monthlySpend: "Monthly spend",
    vsLastMonth: "vs last month",
    activeSubscriptions: "Active subscriptions",
    monthlyTokens: "Monthly tokens by model",
    inputTokens: "Input tokens",
    outputTokens: "Output tokens",
    totalTokens: "Total tokens",
    costUsd: "Cost USD",
    costEur: "Cost EUR",
    lastSync: "Last sync",
    noData: "No data — run npm run sync",
    filterMonth: "Filter month",
    allProviders: "All providers",
    contextWindow: "Context window",
    estimatedUsage: "Estimated usage",
    language: "Language",
    plan: "Plan",
    billing: "Billing",
    renews: "Renews",
    monthly: "Monthly",
    annual: "Annual",
    active: "Active",
    inactive: "Inactive",
    providerBreakdown: "Provider breakdown",
    tokenTrend: "Token trend",
    costTrend: "Cost trend",
    subscriptions: "Subscriptions",
    appSubscription: "App",
    apiPrepaid: "API prepaid",
    type: "Type",
    noApiUsage: "No API usage",
    noApiUsageHint: "Token usage requires API keys. App subscriptions (Claude Pro, Cursor) appear under Subscriptions and Overview.",
    noSubscriptionsHint: "Add subscriptions in config/subscriptions.yaml (Claude, Cursor, etc.)",
    subscriptionsHint: "Configured manually in config/subscriptions.yaml — no API key required.",
    subscriptionOnlyHistory: "Subscription costs are included in the chart above. Daily API history appears after syncing with API keys.",
  },
} as const;

type TranslationKey = keyof typeof translations.en;

interface I18nContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: TranslationKey) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    return (localStorage.getItem("ai-meter-lang") as Lang) ?? "it";
  });

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem("ai-meter-lang", l);
  }, []);

  const t = useCallback(
    (key: TranslationKey) => translations[lang][key],
    [lang]
  );

  return (
    <I18nContext.Provider value={{ lang, setLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
