import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { db } from './db.ts';

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const ephemeralSigningKey = crypto.randomBytes(32).toString('hex');

function getSigningKey(): string {
  const envKey = process.env.ADMIN_TOKEN_SECRET?.trim();
  return envKey && envKey.length >= 16 ? envKey : ephemeralSigningKey;
}

function getEnvAdminPassword(): string | null {
  const pw = process.env.ADMIN_PASSWORD?.trim();
  return pw && pw.length > 0 ? pw : null;
}

function getStoredAdminHash(): string | null {
  const row = db
    .prepare("SELECT value FROM admin_config WHERE key = 'admin_password_hash'")
    .get() as { value: string } | undefined;
  return row?.value ?? null;
}

export function getAdminAuthStatus(): { configured: boolean; envConfigured: boolean } {
  const envPw = getEnvAdminPassword();
  if (envPw) {
    return { configured: true, envConfigured: true };
  }
  const storedHash = getStoredAdminHash();
  return { configured: Boolean(storedHash), envConfigured: false };
}

function hashPasswordScrypt(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) return reject(err);
      resolve(`${salt}:${derivedKey.toString('hex')}`);
    });
  });
}

function verifyPasswordScrypt(password: string, stored: string): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const [salt, keyHex] = stored.split(':');
    if (!salt || !keyHex) return resolve(false);
    const keyBuf = Buffer.from(keyHex, 'hex');
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) return reject(err);
      if (derivedKey.length !== keyBuf.length) return resolve(false);
      resolve(crypto.timingSafeEqual(derivedKey, keyBuf));
    });
  });
}

function timingSafeCompareStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export async function claimInitialAdminPassword(password: string): Promise<boolean> {
  if (getEnvAdminPassword() || getStoredAdminHash()) {
    return false;
  }
  const hash = await hashPasswordScrypt(password);
  const result = db
    .prepare("INSERT OR IGNORE INTO admin_config (key, value) VALUES ('admin_password_hash', ?)")
    .run(hash);
  return result.changes > 0;
}

export async function verifyAdminPassword(password: string): Promise<boolean> {
  const envPw = getEnvAdminPassword();
  if (envPw) {
    return timingSafeCompareStrings(password, envPw);
  }
  const storedHash = getStoredAdminHash();
  if (!storedHash) {
    return false;
  }
  return verifyPasswordScrypt(password, storedHash);
}

export function issueAdminToken(): string {
  const payload = JSON.stringify({
    role: 'admin',
    exp: Date.now() + TOKEN_TTL_MS,
    nonce: crypto.randomBytes(8).toString('hex'),
  });
  const encodedPayload = Buffer.from(payload, 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSigningKey())
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

export function verifyAdminToken(token: string): boolean {
  if (!token || !token.includes('.')) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return false;

  const expectedSig = crypto
    .createHmac('sha256', getSigningKey())
    .update(encodedPayload)
    .digest('base64url');

  const sigBuf = Buffer.from(signature, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }

  try {
    const decoded = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Admin sign-in required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  next();
}
