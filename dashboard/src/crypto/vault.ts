export interface SaltFile {
  salt: string;
  iterations: number;
}

const IV_LENGTH = 12;

function b64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const bin = atob(b64);
  const bytes = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function deriveKey(password: string, saltFile: SaltFile): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: b64ToBytes(saltFile.salt),
      iterations: saltFile.iterations,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"]
  );
}

export async function decryptVault(
  ciphertext: ArrayBuffer,
  password: string,
  saltFile: SaltFile
): Promise<string> {
  const key = await deriveKey(password, saltFile);
  const data = new Uint8Array(ciphertext);
  const iv = data.slice(0, IV_LENGTH);
  const cipherAndTag = data.slice(IV_LENGTH);
  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    key,
    cipherAndTag
  );
  return new TextDecoder().decode(decrypted);
}

export async function fetchVaultFiles(basePath: string): Promise<{
  salt: SaltFile;
  vault: ArrayBuffer;
}> {
  const saltRes = await fetch(`${basePath}data/salt.json`);
  if (!saltRes.ok) throw new Error("Could not load salt.json");
  const salt = (await saltRes.json()) as SaltFile;

  const vaultRes = await fetch(`${basePath}data/vault.enc`);
  if (!vaultRes.ok) throw new Error("Could not load vault.enc — run npm run sync first");
  const vault = await vaultRes.arrayBuffer();
  return { salt, vault };
}
