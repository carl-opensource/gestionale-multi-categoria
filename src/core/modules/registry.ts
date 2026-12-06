/**
 * ModuleRegistry — i moduli si auto-registrano (src/modules/<id>/register.ts)
 * e vengono caricati dinamicamente (code-splitting via next/dynamic) solo
 * quando il settore/le feature flag del tenant li attivano.
 *
 * Risoluzione di un id di route:
 *   1. modulo registrato con quell'id (dashboard, documenti, agenda, …)
 *   2. altrimenti, se l'id è un'entità della config → modulo generico "entity"
 *   3. altrimenti → non trovato
 */
import type { ComponentType } from 'react';
import type { ResolvedConfig } from '@/core/config/resolve';

export interface ModuleProps {
  moduleId: string;
  cfg: ResolvedConfig;
}

export interface ModuleDefinition {
  id: string;
  /** descrizione per la pagina configurazione */
  description: string;
  component: ComponentType<ModuleProps>;
}

const registry = new Map<string, ModuleDefinition>();

export function registerModule(def: ModuleDefinition) {
  if (registry.has(def.id) && process.env.NODE_ENV !== 'production') console.warn(`[modules] modulo ${def.id} registrato due volte`);
  registry.set(def.id, def);
}

export const ENTITY_MODULE_ID = 'entity';

export function resolveModule(id: string, cfg: ResolvedConfig): ModuleDefinition | undefined {
  return registry.get(id) ?? (cfg.entities[id] ? registry.get(ENTITY_MODULE_ID) : undefined);
}

export function registeredModuleIds(): string[] {
  return Array.from(registry.keys()).filter((id) => id !== ENTITY_MODULE_ID);
}

export function getModuleDefinition(id: string) {
  return registry.get(id);
}
