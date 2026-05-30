import { readFileSync, existsSync } from "node:fs";
import { parse } from "yaml";
import type { Subscription } from "@ai-meter/shared";

export function loadSubscriptions(configPath: string): Subscription[] {
  if (!existsSync(configPath)) {
    console.warn(`Subscriptions config not found: ${configPath}`);
    return [];
  }
  const raw = readFileSync(configPath, "utf8");
  const parsed = parse(raw) as { subscriptions?: Subscription[] };
  return (parsed.subscriptions ?? []).map((s) => ({
    ...s,
    kind: s.kind ?? "app",
  }));
}
