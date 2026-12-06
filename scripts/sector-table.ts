/** Stampa la tabella Markdown dei settori (usata nel README). */
import { SECTORS } from '../src/config/sectors';
console.log('| Settore | File | Entità specifiche | Widget | Documenti | Automazioni |');
console.log('|---|---|---|---|---|---|');
for (const s of SECTORS)
  console.log(`| ${s.emoji} ${s.name} | \`${s.id}.ts\` | ${s.entities.map((e) => e.labelPlural).join(', ')} | ${s.dashboard.length} | ${s.documents.map((d) => d.name).join(', ')} | ${s.automations.length} |`);
