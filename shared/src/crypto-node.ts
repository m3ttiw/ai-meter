import { createCipheriv, createDecipheriv, pbkdf2Sync, randomBytes } from "node:crypto";
import type { SaltFile } from "./types.js";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;
const KEY_LENGTH = 32;
const PBKDF2_ITERATIONS = 310000;

export function generateSalt(): SaltFile {
  return {
    salt: randomBytes(32).toString("base64"),
    iterations: PBKDF2_ITERATIONS,
  };
}

export function deriveKey(password: string, saltFile: SaltFile): Buffer {
  const salt = Buffer.from(saltFile.salt, "base64");
  return pbkdf2Sync(
    password,
    salt,
    saltFile.iterations,
    KEY_LENGTH,
    "sha256"
  );
}

export function encrypt(plaintext: string, password: string, saltFile: SaltFile): Buffer {
  const key = deriveKey(password, saltFile);
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();
  return Buffer.concat([iv, encrypted, authTag]);
}

export function decrypt(ciphertext: Buffer, password: string, saltFile: SaltFile): string {
  const key = deriveKey(password, saltFile);
  const iv = ciphertext.subarray(0, IV_LENGTH);
  const encrypted = ciphertext.subarray(IV_LENGTH, ciphertext.length - AUTH_TAG_LENGTH);
  const authTag = ciphertext.subarray(ciphertext.length - AUTH_TAG_LENGTH);
  const decipher = createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);
  return Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]).toString("utf8");
}
