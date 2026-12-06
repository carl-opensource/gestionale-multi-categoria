/**
 * Mock auth per la demo pubblica (nessun server).
 * Le password non vengono mai salvate in chiaro: SHA-256(salt + password) via WebCrypto.
 * NON adatto alla produzione: in versione backend sostituire con NextAuth.
 */
import { storage, type UserAccount } from '@/core/storage';
import { uid } from '@/lib/utils';

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}

export class AuthError extends Error {}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function register(email: string, password: string, name: string): Promise<UserAccount> {
  const normalized = email.trim().toLowerCase();
  if (!EMAIL_RE.test(normalized)) throw new AuthError('Inserisci un indirizzo email valido.');
  if (password.length < 6) throw new AuthError('La password deve avere almeno 6 caratteri.');
  const users = storage.getUsers();
  if (users.some((u) => u.email === normalized)) throw new AuthError('Esiste già un account con questa email: accedi.');
  const salt = uid('s');
  const user: UserAccount = {
    id: uid('u'),
    email: normalized,
    name: name.trim() || normalized.split('@')[0],
    salt,
    passwordHash: await sha256(salt + password),
    tenantIds: [],
    createdAt: Date.now(),
  };
  storage.saveUsers([...users, user]);
  storage.saveSession({ userId: user.id, tenantId: null });
  return user;
}

export async function login(email: string, password: string): Promise<UserAccount> {
  const normalized = email.trim().toLowerCase();
  const user = storage.getUsers().find((u) => u.email === normalized);
  if (!user || (await sha256(user.salt + password)) !== user.passwordHash)
    throw new AuthError('Email o password non corretti.');
  storage.saveSession({ userId: user.id, tenantId: user.tenantIds[0] ?? null });
  return user;
}

export function logout() {
  storage.saveSession(null);
}

export function currentUser(): UserAccount | null {
  const s = storage.getSession();
  return s ? storage.getUsers().find((u) => u.id === s.userId) ?? null : null;
}

export function attachTenant(userId: string, tenantId: string) {
  const users = storage.getUsers().map((u) =>
    u.id === userId ? { ...u, tenantIds: Array.from(new Set([...u.tenantIds, tenantId])) } : u,
  );
  storage.saveUsers(users);
  storage.saveSession({ userId, tenantId });
}

export function detachTenant(userId: string, tenantId: string) {
  const users = storage.getUsers().map((u) => (u.id === userId ? { ...u, tenantIds: u.tenantIds.filter((t) => t !== tenantId) } : u));
  storage.saveUsers(users);
  const next = users.find((u) => u.id === userId)?.tenantIds[0] ?? null;
  storage.saveSession({ userId, tenantId: next });
  return next;
}
