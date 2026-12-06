/** Genera un utente con un tenant demo per ciascun settore (smoke test nel browser). */
import { writeFileSync } from 'node:fs';
import { SECTORS } from '../src/config/sectors';
import { createTenant } from '../src/core/tenant/create';
import { resolveConfig } from '../src/core/config/resolve';
import type { UserAccount } from '../src/core/storage';

const user: UserAccount = { id: 'u-smoke', email: 'smoke@example.com', name: 'Smoke', passwordHash: 'x', salt: 'x', tenantIds: [], createdAt: Date.now() };
const tenants = SECTORS.map((s) => {
  const t = createTenant({ owner: user, sectorId: s.id, withDemo: true, profile: { name: `Smoke ${s.name}`, brandColor: s.accent } });
  user.tenantIds.push(t.id);
  const cfg = resolveConfig(s, {});
  return { tenant: t, modules: [...cfg.menu.map((m) => m.id), ...cfg.system.map((m) => m.id)] };
});
writeFileSync(process.argv[2], JSON.stringify({ user, tenants }));
console.log(`${tenants.length} tenant, ${tenants.reduce((n, t) => n + t.modules.length, 0)} pagine`);
