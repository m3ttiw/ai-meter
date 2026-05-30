import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { VaultData } from "@ai-meter/shared";

interface VaultContextValue {
  vault: VaultData | null;
  setVault: (v: VaultData | null) => void;
  unlocked: boolean;
  lock: () => void;
}

const VaultContext = createContext<VaultContextValue | null>(null);

export function VaultProvider({ children }: { children: ReactNode }) {
  const [vault, setVaultState] = useState<VaultData | null>(null);

  const setVault = useCallback((v: VaultData | null) => {
    setVaultState(v);
  }, []);

  const lock = useCallback(() => {
    setVaultState(null);
    sessionStorage.removeItem("ai-meter-unlocked");
  }, []);

  return (
    <VaultContext.Provider
      value={{ vault, setVault, unlocked: vault !== null, lock }}
    >
      {children}
    </VaultContext.Provider>
  );
}

export function useVault() {
  const ctx = useContext(VaultContext);
  if (!ctx) throw new Error("useVault must be used within VaultProvider");
  return ctx;
}
