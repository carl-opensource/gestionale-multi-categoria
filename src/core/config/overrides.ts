/**
 * Override utente sopra la SectorConfig di default + operazioni di patch.
 * Le patch sono dati (JSON): le producono il motore adattivo e l'import
 * della configurazione portabile, e sono applicabili/annullabili.
 */
import type { AutomationDef, FieldDef, WidgetDef } from '@/core/types';

export interface ConfigOverrides {
  /** ordine dei moduli nel menu (id) */
  menuOrder?: string[];
  /** feature flags: moduli disattivati / attivati oltre al default di settore */
  disabledModules?: string[];
  enabledModules?: string[];
  /** etichette di menu rinominate */
  labels?: Record<string, string>;
  /** campi personalizzati per entità */
  customFields?: Record<string, FieldDef[]>;
  /** campi forzati visibili in elenco per entità */
  listFields?: Record<string, string[]>;
  /** layout dashboard: se presente sostituisce quello di settore */
  dashboard?: WidgetDef[];
  /** stato on/off delle automazioni di settore */
  automations?: Record<string, boolean>;
  /** automazioni aggiunte (da adattamento o import) */
  extraAutomations?: AutomationDef[];
}

export type PatchOp =
  | { op: 'moveToTop'; module: string }
  | { op: 'enableModule'; module: string }
  | { op: 'disableModule'; module: string }
  | { op: 'enableAutomation'; id: string }
  | { op: 'enableAutomationsFor'; entity: string }
  | { op: 'addAutomation'; automation: AutomationDef }
  | { op: 'showInList'; entity: string; field: string }
  | { op: 'addWidget'; widget: WidgetDef };

export const EMPTY_OVERRIDES: ConfigOverrides = {};
