const STORAGE_KEY = 'mfs98_ceo_auth_v1';
const ITERATIONS = 120000;

interface StoredCeoAuth {
  loginId: string;
  saltHex: string;
  hashHex: string;
  updatedAt: string;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

async function derivePbkdf2Hash(password: string, salt: Uint8Array): Promise<string> {
  const encoder = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derived = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations: ITERATIONS,
      hash: 'SHA-256',
    },
    baseKey,
    256
  );
  return bytesToHex(new Uint8Array(derived));
}

function loadStored(): StoredCeoAuth | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredCeoAuth;
    if (!parsed.loginId || !parsed.saltHex || !parsed.hashHex) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function isCeoConfigured(): boolean {
  return loadStored() !== null;
}

export function getConfiguredCeoLoginId(): string | null {
  return loadStored()?.loginId ?? null;
}

export async function configureCeoCredentials(loginId: string, password: string): Promise<void> {
  const normalizedId = loginId.trim().toLowerCase();
  if (!normalizedId || password.length < 8) {
    throw new Error('Login ID is required and password must be at least 8 characters.');
  }
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hashHex = await derivePbkdf2Hash(password, salt);
  const payload: StoredCeoAuth = {
    loginId: normalizedId,
    saltHex: bytesToHex(salt),
    hashHex,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export async function verifyCeoCredentials(loginId: string, password: string): Promise<boolean> {
  const stored = loadStored();
  if (!stored) return false;
  if (stored.loginId !== loginId.trim().toLowerCase()) return false;
  const candidate = await derivePbkdf2Hash(password, hexToBytes(stored.saltHex));
  // Constant-time string comparison
  if (candidate.length !== stored.hashHex.length) return false;
  let diff = 0;
  for (let i = 0; i < candidate.length; i++) {
    diff |= candidate.charCodeAt(i) ^ stored.hashHex.charCodeAt(i);
  }
  return diff === 0;
}

export async function changeCeoPassword(currentPassword: string, newPassword: string): Promise<void> {
  const stored = loadStored();
  if (!stored) throw new Error('CEO credentials are not configured yet.');
  const ok = await verifyCeoCredentials(stored.loginId, currentPassword);
  if (!ok) throw new Error('Current password is incorrect.');
  if (newPassword.length < 8) throw new Error('New password must be at least 8 characters.');
  await configureCeoCredentials(stored.loginId, newPassword);
}
