/**
 * Dati del titolare del servizio, usati da tutte le pagine legali.
 * Sono SEGNAPOSTO: vanno sostituiti con i dati reali prima di vendere il servizio.
 * Modificali solo qui: termini, privacy, cookie e accordo sul trattamento li leggono da questo file.
 */
export const OWNER = {
  /** es. "Rossi Software S.r.l." */
  ragioneSociale: '[Ragione sociale]',
  /** es. "Via Roma 1, 20100 Milano (MI)" */
  indirizzo: '[Indirizzo sede]',
  partitaIva: '[Partita IVA]',
  email: '[Email di contatto]',
  pec: '[PEC]',
  /** es. "Milano" */
  foro: '[Foro competente]',
} as const;

/** Nome commerciale del servizio. */
export const SERVICE_NAME = 'Gestionale Multi-Categoria';

/** Data di ultimo aggiornamento mostrata in tutte le pagine legali. */
export const LEGAL_UPDATED = '7 dicembre 2026';
