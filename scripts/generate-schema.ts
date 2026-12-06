/** Genera public/schema/sector-config.schema.json dallo schema Zod della config portabile. */
import { writeFileSync, mkdirSync } from 'node:fs';
import { zodToJsonSchema } from 'zod-to-json-schema';
import { portableConfigSchema } from '../src/core/config/portable';

const schema = zodToJsonSchema(portableConfigSchema, { name: 'GmcSectorConfig', $refStrategy: 'none' });
mkdirSync('public/schema', { recursive: true });
writeFileSync(
  'public/schema/sector-config.schema.json',
  JSON.stringify({ title: 'Gestionale Multi-Categoria — Open SectorConfig', ...schema }, null, 2) + '\n',
);
console.log('✓ public/schema/sector-config.schema.json');
