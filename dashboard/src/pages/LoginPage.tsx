import { useState, type FormEvent } from "react";
import type { VaultData } from "@ai-meter/shared";
import { decryptVault, fetchVaultFiles } from "../crypto/vault";
import { useVault } from "../context/VaultContext";
import { useI18n } from "../i18n/context";

const BASE = import.meta.env.BASE_URL;

export default function LoginPage() {
  const { t } = useI18n();
  const { setVault } = useVault();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { salt, vault } = await fetchVaultFiles(BASE);
      const json = await decryptVault(vault, password, salt);
      const data = JSON.parse(json) as VaultData;
      setVault(data);
      sessionStorage.setItem("ai-meter-unlocked", "1");
      setPassword("");
    } catch {
      setError(t("wrongPassword"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/80 p-8 shadow-xl">
        <h1 className="text-2xl font-semibold tracking-tight mb-2">{t("appTitle")}</h1>
        <p className="text-zinc-400 text-sm mb-6">{t("passwordHint")}</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="password" className="block text-sm text-zinc-400 mb-1">
              {t("password")}
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              autoComplete="current-password"
              required
            />
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-4 py-2 text-sm font-medium transition-colors"
          >
            {loading ? "..." : t("unlock")}
          </button>
        </form>
      </div>
    </div>
  );
}
