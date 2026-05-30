import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { VaultProvider, useVault } from "./context/VaultContext";
import { I18nProvider } from "./i18n/context";
import Layout from "./components/Layout";
import LoginPage from "./pages/LoginPage";
import OverviewPage from "./pages/OverviewPage";
import ModelsPage from "./pages/ModelsPage";
import ProvidersPage from "./pages/ProvidersPage";
import HistoryPage from "./pages/HistoryPage";
import SubscriptionsPage from "./pages/SubscriptionsPage";
import SettingsPage from "./pages/SettingsPage";

function ProtectedRoutes() {
  const { unlocked } = useVault();
  if (!unlocked) return <LoginPage />;
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<OverviewPage />} />
        <Route path="subscriptions" element={<SubscriptionsPage />} />
        <Route path="models" element={<ModelsPage />} />
        <Route path="providers" element={<ProvidersPage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <VaultProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "") || undefined}>
          <ProtectedRoutes />
        </BrowserRouter>
      </VaultProvider>
    </I18nProvider>
  );
}
