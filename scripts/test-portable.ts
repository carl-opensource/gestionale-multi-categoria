/** Test: export → import della configurazione portabile restituisce la stessa config effettiva. */
import assert from 'node:assert/strict';
import { SECTORS } from '../src/config/sectors';
import { applyPatch, resolveConfig } from '../src/core/config/resolve';
import { exportConfig, importConfig } from '../src/core/config/portable';
import type { ConfigOverrides } from '../src/core/config/overrides';

for (const s of SECTORS) {
  const base = resolveConfig(s, {});
  const ent = s.entities[0].key;
  // personalizzazione: campo custom, modulo spostato e disattivato, automazione spenta
  let ov: ConfigOverrides = { customFields: { [ent]: [{ key: 'campoTest', label: 'Campo test', type: 'text', showInList: true }] } };
  ov = applyPatch(ov, resolveConfig(s, ov), [{ op: 'moveToTop', module: s.entities[s.entities.length - 1].key }, { op: 'disableModule', module: 'report' }]);
  if (s.automations[0]) ov.automations = { [s.automations[0].id]: !s.automations[0].enabled };
  const cfg = resolveConfig(s, ov);
  const file = JSON.parse(JSON.stringify(exportConfig(cfg, ov, 'Test')));
  const res = importConfig(file, base);
  assert.ok(res.ok, `${s.id}: ${res.errors.join(', ')}`);
  const again = resolveConfig(s, res.overrides!);
  assert.deepEqual(again.modules.map((m) => [m.id, m.enabled]), cfg.modules.map((m) => [m.id, m.enabled]), `${s.id}: moduli`);
  assert.deepEqual(again.entities[ent].fields.map((f) => f.key), cfg.entities[ent].fields.map((f) => f.key), `${s.id}: campi`);
  assert.deepEqual(again.automations.map((a) => [a.id, a.enabled]), cfg.automations.map((a) => [a.id, a.enabled]), `${s.id}: automazioni`);
  assert.equal(JSON.stringify(file).includes('"records"'), false, `${s.id}: il file non deve contenere dati`);
}
// file non valido
assert.equal(importConfig({ kind: 'altro' }, resolveConfig(SECTORS[0], {})).ok, false);
console.log(`✓ round-trip export/import OK su ${SECTORS.length} settori`);
