/**
 * Account amministratore della demo pubblica.
 * Al primo accesso crea, in questo browser, un'azienda per ciascuno dei settori
 * con i dati demo, così da poter vedere l'anteprima di ogni configurazione.
 * Credenziali pubbliche, valide solo per la demo (nessun server).
 */
import { SECTORS } from '@/config/sectors';
import { createTenant } from '@/core/tenant/create';
import { storage, type UserAccount } from '@/core/storage';
import { login, register } from '@/core/auth/auth';

export const DEMO_ADMIN = {
  email: 'admin@gestionale.demo',
  password: 'admin1234',
  name: 'Amministratore demo',
} as const;

/** Nomi verosimili per le aziende di esempio, uno per settore. */
const DEMO_COMPANY: Record<string, string> = {
  ristorazione: 'Trattoria da Mario',
  'hotel-bb': 'B&B Le Mura',
  'panifici-pasticcerie': 'Forno Bianchi',
  parrucchieri: 'Salone Giulia',
  palestre: 'Palestra Energia',
  'studi-medici': 'Studio Medico Colombo',
  veterinari: 'Clinica Veterinaria San Rocco',
  farmacie: 'Farmacia Centrale',
  'negozi-retail': 'Bottega Verde Casa',
  'agenzie-creative': 'Studio Pixel',
  'studi-legali': 'Studio Legale Ferri',
  'scuole-formazione': 'Accademia Lingue Viva',
  immobiliari: 'Immobiliare Corte',
  'artigiani-edilizia': 'Edil Rossi',
  'installatori-manutentori': 'Termoidraulica Galli',
  autofficine: 'Officina Moretti',
  'imprese-pulizie': 'Pulito Più',
  'trasporti-logistica': 'Trasporti Riva',
  agricoltura: 'Azienda Agricola Il Poggio',
  fotografi: 'Luce Fotografia',
  'eventi-wedding': 'Sì Lo Voglio Eventi',
  'bar-caffetterie': 'Caffè Centrale',
  agriturismi: 'Agriturismo Il Castagno',
  'stabilimenti-balneari': 'Bagno Aurora',
  catering: 'Catering Gusto & Co',
  'agenzie-viaggi': 'Viaggi Orizzonte',
  dentisti: 'Studio Dentistico Sorriso',
  fisioterapisti: 'FisioLab Riabilitazione',
  psicologi: 'Studio Dott.ssa Marini',
  'spa-benessere': 'Terme Serene SPA',
  ottici: 'Ottica Visconti',
  fioristi: 'Fiori di Campo',
  ecommerce: 'Bottega Online',
  enoteche: 'Enoteca Il Calice',
  commercialisti: 'Studio Bassi Commercialisti',
  architetti: 'Studio Architettura Linea',
  'consulenza-it': 'Nexo Digital',
  autoscuole: 'Autoscuola Primo Volante',
  'asili-nido': 'Nido Girotondo',
  giardinieri: 'Verde Sì Giardini',
  falegnamerie: 'Falegnameria Conti',
  sartorie: 'Sartoria Elena',
  noleggio: 'Noleggio Facile',
  traslochi: 'Traslochi Veloci',
  'cantine-vinicole': 'Cantina Colle Rosso',
  tatuatori: 'Inkwell Tattoo Studio',
};

export function isDemoAdminEmail(email: string) {
  return email.trim().toLowerCase() === DEMO_ADMIN.email;
}

/** Crea le aziende mancanti (una per settore) e le collega all'account. */
function ensureSectorTenants(user: UserAccount): UserAccount {
  const existing = new Set(
    user.tenantIds.map((id) => storage.getTenant(id)?.sectorId).filter((s): s is string => !!s),
  );
  const ids = [...user.tenantIds];
  for (const s of SECTORS) {
    if (existing.has(s.id)) continue;
    const t = createTenant({
      owner: user,
      sectorId: s.id,
      withDemo: true,
      profile: { name: DEMO_COMPANY[s.id] ?? s.name, brandColor: s.accent, email: DEMO_ADMIN.email },
    });
    storage.saveTenant(t);
    ids.push(t.id);
  }
  // ordine dei settori come nella landing
  const order = new Map(SECTORS.map((s, i) => [s.id, i]));
  ids.sort((a, b) => (order.get(storage.getTenant(a)?.sectorId ?? '') ?? 99) - (order.get(storage.getTenant(b)?.sectorId ?? '') ?? 99));
  const updated = { ...user, tenantIds: ids };
  storage.saveUsers(storage.getUsers().map((u) => (u.id === user.id ? updated : u)));
  return updated;
}

/** Accede come amministratore demo, creando account e aziende se servono. */
export async function loginDemoAdmin(): Promise<UserAccount> {
  let user = storage.getUsers().find((u) => u.email === DEMO_ADMIN.email);
  if (!user) user = await register(DEMO_ADMIN.email, DEMO_ADMIN.password, DEMO_ADMIN.name);
  ensureSectorTenants(user);
  return login(DEMO_ADMIN.email, DEMO_ADMIN.password);
}
