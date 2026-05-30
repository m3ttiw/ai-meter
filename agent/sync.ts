import { config } from "dotenv";
import {
  readFileSync,
  writeFileSync,
  existsSync,
  mkdirSync,
  cpSync,
} from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";
import {
  decrypt,
  encrypt,
  generateSalt,
} from "@ai-meter/shared/crypto-node";
import {
  emptyVault,
  upsertDailySnapshot,
  usdToEur,
  todayDate,
  type VaultData,
  type DailySnapshot,
  type SaltFile,
} from "@ai-meter/shared";
import { fetchAllProviders, fetchExchangeRate, loadSubscriptions } from "./providers/index.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const DATA_DIR = join(ROOT, "data");
const SALT_PATH = join(DATA_DIR, "salt.json");
const VAULT_PATH = join(DATA_DIR, "vault.enc");
const CONFIG_PATH = join(ROOT, "config", "subscriptions.yaml");

config({ path: join(ROOT, ".env") });

function ensureDataDir(): void {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
}

function loadSalt(): SaltFile {
  if (existsSync(SALT_PATH)) {
    const existing = JSON.parse(readFileSync(SALT_PATH, "utf8")) as SaltFile;
    if (
      existing.salt &&
      !existing.salt.includes("placeholder") &&
      existing.iterations >= 100000
    ) {
      return existing;
    }
  }
  const salt = generateSalt();
  writeFileSync(SALT_PATH, JSON.stringify(salt, null, 2));
  console.log("Generated new salt at data/salt.json");
  return salt;
}

function loadVault(password: string, salt: SaltFile): VaultData {
  if (!existsSync(VAULT_PATH)) {
    return emptyVault({ eurUsd: 1.08, fetchedAt: new Date().toISOString() });
  }
  try {
    const ciphertext = readFileSync(VAULT_PATH);
    const json = decrypt(ciphertext, password, salt);
    return JSON.parse(json) as VaultData;
  } catch {
    console.warn("Could not decrypt existing vault — starting fresh");
    return emptyVault({ eurUsd: 1.08, fetchedAt: new Date().toISOString() });
  }
}

function saveVault(vault: VaultData, password: string, salt: SaltFile): void {
  const json = JSON.stringify(vault);
  const ciphertext = encrypt(json, password, salt);
  writeFileSync(VAULT_PATH, ciphertext);
}

function buildDailySnapshot(
  results: Awaited<ReturnType<typeof fetchAllProviders>>["results"],
  eurUsd: number
): DailySnapshot {
  const snapshot: DailySnapshot = { date: todayDate(), providers: {} };
  for (const r of results) {
    snapshot.providers[r.provider] = {
      costUsd: r.costUsd,
      costEur: usdToEur(r.costUsd, eurUsd),
      models: r.models,
    };
  }
  return snapshot;
}

async function gitPush(noPush: boolean): Promise<void> {
  if (noPush) {
    console.log("Skipping git push (--no-push)");
    return;
  }
  try {
    execSync("git add data/vault.enc data/salt.json", { cwd: ROOT, stdio: "inherit" });
    const status = execSync("git status --porcelain data/", {
      cwd: ROOT,
      encoding: "utf8",
    });
    if (status.trim()) {
      execSync('git commit -m "chore: sync encrypted vault"', {
        cwd: ROOT,
        stdio: "inherit",
      });
      execSync("git push", { cwd: ROOT, stdio: "inherit" });
      console.log("Pushed encrypted vault to remote");
    } else {
      console.log("No vault changes to commit");
    }
  } catch (e) {
    console.warn("Git push skipped or failed:", e);
  }
}

async function main(): Promise<void> {
  const password = process.env.VAULT_PASSWORD;
  if (!password) {
    console.error("VAULT_PASSWORD is required in .env");
    process.exit(1);
  }

  const noPush = process.argv.includes("--no-push");
  ensureDataDir();

  console.log("Fetching exchange rate...");
  const exchangeRate = await fetchExchangeRate();

  console.log("Fetching provider data...");
  const { results, errors } = await fetchAllProviders(process.env);
  for (const err of errors) console.warn(err);

  const subscriptions = loadSubscriptions(CONFIG_PATH);
  const salt = loadSalt();
  let vault = loadVault(password, salt);

  vault.exchangeRate = exchangeRate;
  vault.subscriptions = subscriptions;
  vault.lastSync = new Date().toISOString();

  const snapshot = buildDailySnapshot(results, exchangeRate.eurUsd);
  vault = upsertDailySnapshot(vault, snapshot);

  saveVault(vault, password, salt);
  console.log(`Vault updated: ${vault.dailySnapshots.length} daily snapshots`);

  const publicData = join(ROOT, "dashboard", "public", "data");
  mkdirSync(publicData, { recursive: true });
  cpSync(SALT_PATH, join(publicData, "salt.json"));
  cpSync(VAULT_PATH, join(publicData, "vault.enc"));
  console.log("Copied encrypted data to dashboard/public/data");

  await gitPush(noPush);
  console.log("Sync complete");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
