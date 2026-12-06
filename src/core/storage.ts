/**
 * StorageAdapter — unico punto di accesso alla persistenza.
 * La demo usa localStorage; per passare a un backend (Prisma/PostgreSQL)
 * basta fornire un'altra implementazione con la stessa interfaccia.
 *
 * Layout chiavi (isolamento multi-tenant per chiave):
 *   gmc:users         → UserAccount[]
 *   gmc:session       → Session
 *   gmc:tenant:<id>   → TenantState
 */
import type { TenantState } from '@/core/tenant/model';

export interface UserAccount {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  salt: string;
  tenantIds: string[];
  createdAt: number;
}

export interface Session {
  userId: string;
  tenantId: string | null;
}

export interface StorageAdapter {
  getUsers(): UserAccount[];
  saveUsers(users: UserAccount[]): void;
  getSession(): Session | null;
  saveSession(s: Session | null): void;
  getTenant(id: string): TenantState | null;
  saveTenant(t: TenantState): void;
  deleteTenant(id: string): void;
}

const PREFIX = 'gmc:';
const isBrowser = () => typeof window !== 'undefined' && !!window.localStorage;

function read<T>(key: string): T | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch (err) {
    console.error(`[storage] lettura fallita per ${key}`, err);
    return null;
  }
}

function write(key: string, value: unknown) {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch (err) {
    // QuotaExceededError: segnaliamo ma non blocchiamo l'app
    console.error(`[storage] scrittura fallita per ${key}`, err);
    throw new Error('Spazio di archiviazione del browser esaurito. Esporta i dati e libera spazio.');
  }
}

export const localStorageAdapter: StorageAdapter = {
  getUsers: () => read<UserAccount[]>('users') ?? [],
  saveUsers: (users) => write('users', users),
  getSession: () => read<Session>('session'),
  saveSession: (s) => (s ? write('session', s) : isBrowser() && window.localStorage.removeItem(PREFIX + 'session')),
  getTenant: (id) => read<TenantState>(`tenant:${id}`),
  saveTenant: (t) => write(`tenant:${t.id}`, t),
  deleteTenant: (id) => isBrowser() && window.localStorage.removeItem(`${PREFIX}tenant:${id}`),
};

export const storage: StorageAdapter = localStorageAdapter;
