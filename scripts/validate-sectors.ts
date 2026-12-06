/**
 * Valida la coerenza di tutte le SectorConfig (eseguito in CI prima della build).
 *   npm run validate
 * Controlla: key riservate, campi referenziati da widget/automazioni/agenda/menu,
 * relazioni, opzioni select e riferimenti nei dati di seed.
 */
import { SECTORS } from '../src/config/sectors';
import { resolveConfig } from '../src/core/config/resolve';
import { RESERVED_IDS } from '../src/core/config/core-entities';
import type { EntityDef, SectorConfig } from '../src/core/types';

// `npm run validate -- <id> <id>` valida solo i file indicati (anche se non ancora registrati)
const ONLY = process.argv.slice(2);
const LIST: SectorConfig[] = ONLY.length
  ? ONLY.map((id) => require(`../src/config/sectors/${id}`).default as SectorConfig)
  : SECTORS;
if (!ONLY.length) {
  const seen = new Set<string>();
  for (const s of SECTORS) {
    if (seen.has(s.id)) console.error(`✗ settore duplicato: ${s.id}`), process.exit(1);
    seen.add(s.id);
  }
}

const errors: string[] = [];
const err = (s: string, m: string) => errors.push(`[${s}] ${m}`);

for (const sector of LIST) {
  const cfg = resolveConfig(sector, {});
  const ents = cfg.entities;
  const hasField = (e: string, f: string) => !!ents[e]?.fields.some((x) => x.key === f);
  const checkField = (where: string, e: string, f?: string) => {
    if (!ents[e]) return err(sector.id, `${where}: entità sconosciuta «${e}»`);
    if (f && !hasField(e, f)) err(sector.id, `${where}: campo «${f}» non esiste in «${e}»`);
  };

  for (const e of sector.entities) {
    if (RESERVED_IDS.includes(e.key)) err(sector.id, `key riservata: ${e.key}`);
    if (!/^[a-z][a-z0-9-]*$/.test(e.key)) err(sector.id, `key non kebab-case: ${e.key}`);
    if (!hasField(e.key, e.titleField)) err(sector.id, `${e.key}.titleField «${e.titleField}» mancante`);
    if (e.statusField && ents[e.key].fields.find((f) => f.key === e.statusField)?.type !== 'select') err(sector.id, `${e.key}.statusField non è select`);
    if (e.dateField && !['date', 'datetime'].includes(ents[e.key].fields.find((f) => f.key === e.dateField)?.type ?? '')) err(sector.id, `${e.key}.dateField non è data`);
  }
  for (const e of Object.values(ents) as EntityDef[])
    for (const f of e.fields) {
      if (f.type === 'relation' && (!f.relation || !ents[f.relation])) err(sector.id, `${e.key}.${f.key}: relazione verso «${f.relation}» inesistente`);
      if (f.type === 'select' && !f.options?.length) err(sector.id, `${e.key}.${f.key}: select senza opzioni`);
    }
  for (const m of sector.menu) if (!['dashboard', 'agenda', 'report'].includes(m.id) && !ents[m.id]) err(sector.id, `menu: id sconosciuto «${m.id}»`);
  for (const a of sector.agendaSources) checkField('agenda', a.entity, a.dateField);
  for (const w of sector.dashboard) {
    checkField(`widget ${w.id}`, w.entity, w.field);
    if (w.groupBy) checkField(`widget ${w.id}.groupBy`, w.entity, w.groupBy);
    if (w.sortBy) checkField(`widget ${w.id}.sortBy`, w.entity, w.sortBy.replace(/^-/, ''));
    for (const f of w.filters ?? []) checkField(`widget ${w.id}.filter`, w.entity, f.field);
  }
  for (const a of sector.automations) {
    const t = a.trigger;
    checkField(`automazione ${a.id}`, t.entity);
    if ('field' in t) checkField(`automazione ${a.id}`, t.entity, t.field);
    if ('dateField' in t) checkField(`automazione ${a.id}`, t.entity, t.dateField);
    if (t.type === 'threshold.below' && t.thresholdField) checkField(`automazione ${a.id}`, t.entity, t.thresholdField);
  }
  const tplIds = new Set(sector.documents.map((d) => d.id));

  // Seed
  const seed = sector.seed();
  for (const [k, rows] of Object.entries(seed)) {
    const ent = ents[k];
    if (!ent) { err(sector.id, `seed: entità sconosciuta «${k}»`); continue; }
    const ids = new Set<string>();
    for (const r of rows) {
      if (ids.has(r.id)) err(sector.id, `seed ${k}: id duplicato ${r.id}`);
      ids.add(r.id);
      for (const [fk, v] of Object.entries(r)) {
        if (['id', 'righe', 'template', 'convertedFrom', 'createdAt', 'updatedAt'].includes(fk)) continue;
        const f = ent.fields.find((x) => x.key === fk);
        if (!f) { err(sector.id, `seed ${k}.${r.id}: campo extra «${fk}»`); continue; }
        if (v === undefined || v === null || v === '') continue;
        if (f.type === 'select' && !f.options?.includes(String(v))) err(sector.id, `seed ${k}.${r.id}.${fk}: «${v}» non tra le opzioni`);
        if (f.type === 'relation' && !(seed[f.relation!] ?? []).some((x) => x.id === v)) err(sector.id, `seed ${k}.${r.id}.${fk}: riferimento «${v}» inesistente`);
      }
      if (k === 'documenti' && r.template && !tplIds.has(String(r.template))) err(sector.id, `seed documenti.${r.id}: template «${r.template}» inesistente`);
    }
    for (const f of ent.fields) if (f.required) for (const r of rows) if (r[f.key] === undefined || r[f.key] === '') err(sector.id, `seed ${k}.${r.id}: obbligatorio «${f.key}» mancante`);
  }
}

if (errors.length) {
  console.error(`✗ ${errors.length} problemi nelle SectorConfig:\n` + errors.join('\n'));
  process.exit(1);
}
console.log(`✓ ${LIST.length} settori validi`);
