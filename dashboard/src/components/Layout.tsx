import { NavLink, Outlet } from "react-router-dom";
import { useVault } from "../context/VaultContext";
import { useI18n } from "../i18n/context";

const nav = [
  { to: "/", key: "overview" as const },
  { to: "/subscriptions", key: "subscriptions" as const },
  { to: "/models", key: "models" as const },
  { to: "/providers", key: "providers" as const },
  { to: "/history", key: "history" as const },
  { to: "/settings", key: "settings" as const },
];

export default function Layout() {
  const { vault, lock } = useVault();
  const { t } = useI18n();

  return (
    <div className="min-h-screen flex">
      <aside className="w-56 border-r border-zinc-800 bg-zinc-900/50 p-4 flex flex-col">
        <h1 className="text-lg font-semibold mb-6 px-2">{t("appTitle")}</h1>
        <nav className="flex-1 space-y-1">
          {nav.map(({ to, key }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2 text-sm transition-colors ${
                  isActive
                    ? "bg-emerald-600/20 text-emerald-400"
                    : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
                }`
              }
            >
              {t(key)}
            </NavLink>
          ))}
        </nav>
        <button
          onClick={lock}
          className="mt-4 text-left text-sm text-zinc-500 hover:text-zinc-300 px-3 py-2"
        >
          {t("logout")}
        </button>
      </aside>
      <main className="flex-1 p-6 overflow-auto">
        {vault && (
          <p className="text-xs text-zinc-500 mb-4">
            {t("lastSync")}: {new Date(vault.lastSync).toLocaleString()}
          </p>
        )}
        <Outlet />
      </main>
    </div>
  );
}
