import { useI18n, type Lang } from "../i18n/context";

export default function SettingsPage() {
  const { lang, setLang, t } = useI18n();

  return (
    <div className="space-y-6 max-w-lg">
      <h2 className="text-xl font-semibold">{t("settings")}</h2>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
        <label className="block text-sm text-zinc-400 mb-2">{t("language")}</label>
        <div className="flex gap-2">
          {(["it", "en"] as Lang[]).map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                lang === l
                  ? "bg-emerald-600 text-white"
                  : "bg-zinc-800 text-zinc-400 hover:text-zinc-100"
              }`}
            >
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 text-sm text-zinc-400">
        <p className="mb-2">
          Password is never stored in the repository. Data is encrypted with AES-256-GCM
          (PBKDF2 key derivation).
        </p>
        <p>
          Run <code className="text-emerald-400">npm run sync</code> locally to update
          encrypted vault data from provider APIs.
        </p>
      </div>
    </div>
  );
}
