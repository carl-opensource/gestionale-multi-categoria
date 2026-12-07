# Gestionale Multi-Categoria

Gestionale SaaS multi-tenant che si **configura da solo in base al settore** scelto al primo accesso (46 settori), e poi **si adatta a come lo usi davvero**. La configurazione è **tua e portabile**: la esporti, la modifichi, la reimporti o la condividi.

- 🌐 **Sito online:** https://carl-opensource.github.io/gestionale-multi-categoria/
- 📦 **Repository:** https://github.com/carl-opensource/gestionale-multi-categoria
- 📐 **Architettura:** [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

> Demo statica: tutti i dati restano nel browser (localStorage). Nessun dato viene inviato a server. L'autenticazione è simulata e non è adatta alla produzione.

### Account amministratore demo

Per vedere l'anteprima di tutti i settori senza fare 46 onboarding:

| Email | Password |
|---|---|
| `admin@gestionale.demo` | `admin1234` |

Dalla pagina **Accedi** (o dal pulsante «Apri la demo completa» nella home) l'account viene creato nel browser al primo accesso, con **46 aziende di esempio, una per settore**, già popolate con dati demo. La pagina **Tutte le aziende** (`/app/aziende`) le elenca e apre quella scelta; il selettore in alto permette di passare da una all'altra. Codice: `src/core/demo/admin.ts`.

## Indice

1. [Cosa fa](#cosa-fa)
2. [I due differenziatori](#i-due-differenziatori)
3. [Settori supportati](#settori-supportati)
4. [Stack e architettura](#stack-e-architettura)
5. [Struttura del progetto](#struttura-del-progetto)
6. [Setup locale](#setup-locale)
7. [Aggiungere un settore](#aggiungere-un-settore)
8. [Schema della configurazione portabile](#schema-della-configurazione-portabile-open-sectorconfig)
9. [Modello dati e migrazioni](#modello-dati-e-migrazioni)
10. [Deploy e aggiornamenti](#deploy-e-aggiornamenti)
11. [Skill e strumenti usati, limiti](#skill-e-strumenti-usati-limiti)

## Cosa fa

**Onboarding in 5 passaggi + redirect:** registrazione (o account demo) → scelta del settore tra 46 card filtrabili → anteprima della configurazione generata (menu, dashboard, documenti, automazioni) → personalizzazione (logo, colore brand, dati fiscali, dati demo sì/no) → creazione del tenant con seed → dashboard già configurata.

**Funzioni trasversali (tutti i settori):**

| Funzione | Dove |
|---|---|
| Dashboard con KPI e grafici dichiarati per settore | `src/modules/dashboard` |
| Dashboard dedicate per Ristorazione (mappa sala), Parrucchieri (agenda operatori del giorno), Edilizia (avanzamento e budget cantieri) | `src/modules/dashboard/panels` |
| Anagrafica clienti condivisa (rinominabile: Pazienti, Ospiti, Iscritti, Proprietari…) | `src/core/config/core-entities.ts` |
| Preventivi, fatture, ricevute, DDT, parcelle con righe, IVA, numerazione automatica, conversione preventivo → fattura, PDF intestato | `src/modules/documenti` |
| Agenda settimanale che unisce tutte le sorgenti di date del settore | `src/modules/agenda` |
| Report con riepilogo economico, export PDF ed Excel per archivio o completo | `src/modules/report` |
| Utenti e ruoli (admin, operatore, visualizzatore) + «Vedi come» per provare i permessi | `src/modules/utenti`, `src/core/permissions` |
| Notifiche e automazioni (scadenze, scorte, record fermi, eventi) | `src/core/automations` |
| Impostazioni azienda, branding, cambio settore con migrazione sicura e backup | `src/modules/impostazioni` |
| Gestione generica di qualunque entità (elenco, ricerca, filtri stato, ordinamento, form) | `src/modules/entity` |
| Importazione da Excel/CSV o incolla da foglio, con riconoscimento colonne e doppioni | `src/core/import`, `src/components/entity/ImportDialog.tsx` |
| Prenotazioni online: pagina pubblica `/prenota/#d=…` (dati nel link), richieste via WhatsApp importate in agenda | `src/core/booking`, `src/modules/prenotazioni`, `src/app/prenota` |
| Promemoria appuntamenti via WhatsApp/SMS dall'agenda | `src/components/booking/RemindersPanel.tsx` |
| App installabile (manifest, service worker, offline) e invito ai dipendenti con QR | `public/manifest.webmanifest`, `public/sw.js`, `src/modules/app` |
| Piani Base/Pro/Studio, piano consigliato per settore, prova gratuita di 7 giorni | `src/core/billing`, `src/modules/abbonamento` |
| Pagine per settore (`/per/<settore>/`), sitemap, pagine legali | `src/app/per`, `src/app/sitemap.ts`, `src/app/termini` … |

Pubblicazione su Google Play (Trusted Web Activity): vedi [docs/play-store.md](docs/play-store.md).

## I due differenziatori

### A) Configurazione che evolve (Adaptive Sector Config)

1. Ogni azione viene registrata **localmente** come evento: `module.open`, `record.create`, `record.update`, `field.filled`, `action.run` (`src/core/tenant/store.ts`).
2. Un **motore di regole dichiarativo** (`src/core/adaptive`) valuta regole che sono **solo dati** (`rules.ts`): finestra in giorni, numero minimo di eventi, condizioni su metriche, patch da proporre. Il motore (`engine.ts`) non contiene logica specifica di nessuna regola.
3. Le regole incluse:
   - **Follow-up preventivi** — ≥ 8 preventivi, nessuno convertito in fattura → propone un'automazione di promemoria a 7 giorni.
   - **Modulo prevalente** — un modulo ha ≥ 40 % delle aperture e non è in cima → lo sposta in cima e attiva i suoi avvisi (es. scorte in Magazzino).
   - **Campo sempre compilato** — un campo opzionale compilato nel ≥ 90 % delle creazioni → lo mostra come colonna.
   - **Nuovo indicatore** — ≥ 10 record creati in un'entità senza widget → aggiunge un KPI in dashboard.
   - **Semplifica il menu** — un modulo mai aperto in 30 giorni → propone di nasconderlo.
4. Ogni suggerimento produce **patch JSON** (`PatchOp`) applicate agli override solo se l'utente accetta. La pagina **«La tua configurazione si è adattata»** mostra suggerimenti, registro delle decisioni e **Annulla** (ripristina lo snapshot precedente).
5. Per la demo c'è **«Simula 30 giorni d'uso»**, che genera eventi realistici e fa comparire subito i suggerimenti.

Per aggiungere una regola basta un oggetto in `ADAPTIVE_RULES`; per una nuova metrica, una funzione in `METRICS` (`metrics.ts`).

### B) Configurazione portabile (Open SectorConfig)

Pagina **«La mia configurazione»**: feature flag dei moduli, ordine e nomi del menu, campi personalizzati, automazioni on/off, **Salva impostazioni / Carica impostazioni / Ripristina**. L'interfaccia non mostra codice né JSON: per l'utente è «copia le impostazioni su un'altra sede»; il formato tecnico è documentato solo qui sotto. L'import è validato con Zod, mostra un **diff** e gli avvisi (riferimenti sconosciuti vengono scartati, settore diverso segnalato) prima di applicare. Il file **non contiene mai dati di clienti o record**.

## Settori supportati

| Settore | File | Entità specifiche | Widget | Documenti | Automazioni |
|---|---|---|---|---|---|
| 🍽️ Ristorazione | `ristorazione.ts` | Tavoli, Comande, Menu, Prenotazioni, Magazzino | 8 | Preventivo evento / banchetto, Ricevuta, Fattura, Ordine fornitore | 3 |
| 💇 Parrucchieri / Estetisti | `parrucchieri.ts` | Servizi, Schede cliente, Cassa, Prodotti | 8 | Ricevuta servizi, Fattura, Preventivo acconciatura sposa | 3 |
| 🔧 Artigiani / Edilizia | `artigiani-edilizia.ts` | Cantieri, Commesse, DDT, Squadra | 8 | Preventivo lavori, Fattura, Documento di trasporto, Fattura SAL (stato avanzamento) | 3 |
| 🏥 Studi medici / Professionali | `studi-medici.ts` | Visite, Pratiche, Scadenze, Documenti clinici | 8 | Parcella prestazione sanitaria, Fattura, Preventivo piano di cura, Scheda paziente | 3 |
| 🛒 Negozi / Retail | `negozi-retail.ts` | Prodotti, Varianti, Inventario, Scontrini, Fidelity | 8 | Ricevuta di vendita, Fattura, Ordine fornitore, Documento di trasporto | 3 |
| 🏋️ Palestre / Fitness | `palestre.ts` | Abbonamenti, Corsi, Check-in, Schede allenamento | 8 | Ricevuta abbonamento, Fattura, Contratto di iscrizione, Preventivo personal training | 3 |
| 🐾 Veterinari | `veterinari.ts` | Animali, Vaccinazioni, Cartelle cliniche | 8 | Fattura prestazioni veterinarie, Preventivo intervento, Ricevuta, Scheda clinica | 3 |
| 🚗 Autofficine / Car Wash | `autofficine.ts` | Veicoli, Interventi, Ricambi | 8 | Preventivo riparazione, Fattura, Ricevuta lavaggio / servizi, Ordine ricambi | 3 |
| 🏨 Hotel / B&B | `hotel-bb.ts` | Camere, Soggiorni, Extra | 8 | Preventivo soggiorno, Ricevuta di soggiorno, Fattura | 4 |
| 🎓 Scuole / Formazione | `scuole-formazione.ts` | Classi, Iscrizioni, Lezioni, Pagamenti | 8 | Preventivo corso, Ricevuta retta, Fattura, Contratto di iscrizione | 3 |
| ⚖️ Studi legali | `studi-legali.ts` | Fascicoli, Udienze, Scadenze, Parcelle | 8 | Parcella professionale, Preventivo di incarico, Mandato / contratto di incarico, Fattura | 3 |
| 🏗️ Immobiliari | `immobiliari.ts` | Immobili, Visite, Contratti, Provvigioni | 8 | Proposta d'acquisto, Contratto di locazione, Incarico di mediazione, Fattura provvigione | 4 |
| 📸 Fotografi / Videomaker | `fotografi.ts` | Shooting, Consegne, Gallery, Attrezzatura | 8 | Preventivo servizio fotografico, Contratto e liberatoria immagini, Fattura, Ricevuta acconto | 4 |
| 🎨 Agenzie creative / Marketing | `agenzie-creative.ts` | Progetti, Task, Timesheet, Campagne | 8 | Preventivo progetto, Fattura, Contratto di servizi (retainer), Ordine fornitore | 3 |
| 🚚 Trasporti / Logistica | `trasporti-logistica.ts` | Spedizioni, Mezzi, Autisti, Viaggi | 8 | Documento di trasporto (DDT), Preventivo trasporto, Fattura, Ordine fornitore / officina | 4 |
| 🌱 Agricoltura | `agricoltura.ts` | Appezzamenti, Raccolti, Trattamenti, Vendite | 8 | Preventivo fornitura prodotti, DDT consegna merce, Fattura vendita, Ricevuta vendita diretta | 3 |
| 🍞 Panifici / Pasticcerie | `panifici-pasticcerie.ts` | Ricette, Produzione, Ordini, Ingredienti, Banco | 8 | Preventivo torte e buffet, Ricevuta di vendita, Fattura forniture, Ordine fornitore materie prime | 3 |
| 💊 Farmacie / Parafarmacie | `farmacie.ts` | Prodotti, Ricette, Ordini grossista, Consegne a domicilio | 8 | Ricevuta / scontrino parlante, Fattura, Ordine al grossista, Preventivo preparato galenico | 3 |
| 🧹 Imprese di pulizie | `imprese-pulizie.ts` | Siti clienti, Interventi, Turni, Materiali | 8 | Preventivo servizio di pulizia, Fattura, Contratto di appalto servizi, Scheda intervento | 3 |
| 🔌 Installatori / Manutentori | `installatori-manutentori.ts` | Impianti, Interventi, Contratti di assistenza, Assistenza | 8 | Preventivo installazione impianto, Rapporto di intervento, Contratto di manutenzione, Fattura | 4 |
| 🎉 Eventi / Wedding planner | `eventi-wedding.ts` | Eventi, Fornitori, Budget, Scalette | 8 | Preventivo organizzazione evento, Contratto di servizio, Fattura, Ordine a fornitore | 3 |
| ☕ Bar e caffetterie | `bar-caffetterie.ts` | Listino bar, Chiusure di cassa, Scorte, Ordini fornitori | 8 | Ricevuta consumazioni, Preventivo rinfresco / aperitivo, Fattura | 3 |
| 🌾 Agriturismi | `agriturismi.ts` | Alloggi, Soggiorni, Esperienze in fattoria, Prodotti aziendali | 8 | Preventivo soggiorno, Ricevuta soggiorno, Fattura | 3 |
| 🏖️ Stabilimenti balneari | `stabilimenti-balneari.ts` | Postazioni, Abbonamenti stagionali, Prenotazioni giornaliere, Noleggi attrezzature | 8 | Ricevuta giornaliera, Contratto abbonamento stagionale, Fattura | 3 |
| 🍽️ Catering e banqueting | `catering.ts` | Eventi catering, Proposte di menu, Personale di servizio, Attrezzature | 8 | Preventivo evento, Contratto di servizio catering, Fattura | 3 |
| ✈️ Agenzie di viaggio | `agenzie-viaggi.ts` | Pacchetti viaggio, Pratiche di viaggio, Partenze di gruppo, Fornitori turistici | 8 | Preventivo di viaggio, Contratto di viaggio, Fattura diritti di agenzia | 3 |
| 🦷 Studi dentistici | `dentisti.ts` | Listino trattamenti, Piani di cura, Cartelle cliniche, Materiali | 8 | Preventivo piano di cura, Fattura sanitaria, Scheda igiene domiciliare | 3 |
| 🦵 Fisioterapia e riabilitazione | `fisioterapisti.ts` | Prestazioni, Cicli di terapia, Valutazioni, Pacchetti sedute | 8 | Fattura sanitaria, Preventivo ciclo di terapia, Ricevuta pacchetto sedute | 3 |
| 🧠 Psicologi e psicoterapeuti | `psicologi.ts` | Percorsi, Diario sedute, Test e questionari, Consensi e privacy | 8 | Fattura prestazione sanitaria, Preventivo percorso, Consenso informato e privacy | 3 |
| 🧖 SPA e centri benessere | `spa-benessere.ts` | Menu trattamenti, Cabine e aree, Abbonamenti, Buoni regalo | 8 | Ricevuta trattamenti, Fattura, Preventivo gruppi e aziende | 3 |
| 👓 Ottici | `ottici.ts` | Montature e lenti, Esami della vista, Ordini occhiali, Riparazioni | 8 | Preventivo occhiali da vista, Ricevuta vendita, Fattura | 3 |
| 💐 Fioristi | `fioristi.ts` | Ordini e consegne, Composizioni, Fiori e piante, Ricorrenze | 8 | Ricevuta vendita fiori, Fattura, Preventivo allestimento evento | 3 |
| 🛒 Negozi online | `ecommerce.ts` | Ordini, Catalogo, Resi, Codici sconto | 8 | Fattura, Ricevuta ordine, Documento di trasporto | 3 |
| 🍷 Enoteche e vinerie | `enoteche.ts` | Cantina, Degustazioni, Mescita, Ordini ai produttori | 8 | Ricevuta mescita, Fattura vendita bottiglie, Preventivo degustazione privata | 3 |
| 🧾 Commercialisti e CAF | `commercialisti.ts` | Scadenze fiscali, Pratiche CAF, Incarichi, Documenti ricevuti | 8 | Parcella / fattura professionale, Lettera di incarico, Ricevuta pratica CAF, Preventivo servizi | 3 |
| 📐 Architetti e ingegneri | `architetti.ts` | Progetti, Pratiche edilizie, Sopralluoghi, Ore lavorate | 8 | Preventivo di incarico, Disciplinare d'incarico, Parcella / acconto | 3 |
| 💻 Software house e consulenza IT | `consulenza-it.ts` | Progetti, Ticket di supporto, Ore lavorate, Canoni e abbonamenti | 8 | Preventivo sviluppo software, Fattura, Contratto di assistenza | 3 |
| 🚗 Autoscuole | `autoscuole.ts` | Pratiche patente, Guide, Esami, Veicoli scuola | 8 | Contratto di iscrizione, Ricevuta guide, Fattura | 3 |
| 👶 Asili nido e ludoteche | `asili-nido.ts` | Bambini, Rette, Diario giornaliero, Feste ed eventi | 8 | Ricevuta retta mensile, Contratto di iscrizione, Preventivo festa di compleanno | 3 |
| 🌿 Giardinieri e manutenzione del verde | `giardinieri.ts` | Giardini, Lavori, Contratti di manutenzione, Materiali e piante | 8 | Preventivo lavori, Contratto di manutenzione annuale, Fattura | 3 |
| 🪚 Falegnamerie | `falegnamerie.ts` | Commesse, Rilievi misure, Lavorazioni, Legname e materiali | 8 | Preventivo su misura, DDT di consegna, Fattura | 3 |
| 🧵 Sartorie e riparazioni | `sartorie.ts` | Lavori su capi, Prove abito, Misure clienti, Tessuti e merceria | 8 | Ricevuta riparazione, Preventivo capo su misura, Fattura | 3 |
| 🚐 Noleggio auto e attrezzature | `noleggio.ts` | Parco mezzi, Contratti di noleggio, Manutenzioni, Danni segnalati | 8 | Contratto di noleggio, Preventivo noleggio, Fattura | 3 |
| 📦 Traslochi e depositi | `traslochi.ts` | Traslochi, Sopralluoghi, Box in deposito, Imballaggi | 8 | Preventivo trasloco, Contratto di deposito, Fattura | 3 |
| 🍷 Cantine vinicole | `cantine-vinicole.ts` | Vini in cantina, Vasche e botti, Ordini clienti, Visite e degustazioni | 8 | Fattura vendita vino, Documento di trasporto, Preventivo degustazione per gruppi | 3 |
| 🖋️ Studi di tatuaggi e piercing | `tatuatori.ts` | Progetti tatuaggio, Consensi informati, Materiali e inchiostri, Gioielli piercing | 8 | Ricevuta seduta, Preventivo tatuaggio, Scheda consenso e cura | 3 |

Ogni settore definisce entità, campi, moduli e menu, widget, modelli di documento, automazioni e dati demo realistici (date sempre relative a oggi).

## Stack e architettura

- **Next.js 14 (App Router) + TypeScript**, export statico (`output: 'export'`) per GitHub Pages
- **Tailwind CSS + componenti shadcn/ui** (Radix: Dialog, Switch, Tabs, Slot) + lucide-react
- **Zustand** per lo stato, **Zod** per la validazione della configurazione importata
- **Recharts** per i grafici, **jsPDF + autotable** e **SheetJS** per gli export (caricati on-demand)
- Persistenza dietro `StorageAdapter` (`src/core/storage.ts`): localStorage nella demo, sostituibile con un backend

Pattern principali (dettagli in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)):

- **Multi-tenant**: ogni azienda è un `TenantState` isolato sotto la chiave `gmc:tenant:<id>`; un utente può avere più aziende.
- **Config-driven**: `resolveConfig(SectorConfig, ConfigOverrides)` è l'unico punto che calcola la configurazione effettiva; menu, form, tabelle, dashboard e automazioni derivano da lì.
- **Feature flag**: ogni modulo (anche quelli non previsti dal settore) si attiva o disattiva da override.
- **ModuleRegistry**: i moduli si registrano in `src/modules/register.tsx` con `next/dynamic` e vengono caricati solo quando servono; un id di route che non è un modulo registrato ma è un'entità della config usa il modulo generico `entity`.

## Struttura del progetto

```
src/
  app/                      route Next.js (landing, login, onboarding, /app/[module])
  config/
    sectors/                46 SectorConfig, una per file + index.ts (registry settori)
    seed-helpers.ts         date relative per i dati demo
  core/
    types.ts                tipi dichiarativi (SectorConfig, EntityDef, WidgetDef, AutomationDef…)
    storage.ts              StorageAdapter (localStorage)
    query.ts                filtri, aggregazioni, totali documento
    auth/                   mock auth (SHA-256 + salt via WebCrypto)
    tenant/                 modello tenant, creazione + seed, cambio settore, store Zustand
    config/                 entità core, resolveConfig + patch, config portabile (Zod)
    adaptive/               metriche, regole (dati), motore, simulatore
    automations/            motore automazioni
    permissions/            ruoli e permessi
    modules/                ModuleRegistry
    onboarding/             wizard multi-step e selettore settori
  modules/                  moduli: dashboard, entity, documenti, agenda, report,
                            utenti, impostazioni, configurazione, adattamenti
  components/               UI (shadcn/ui), shell, form generati dallo schema
  lib/                      utilità, icone, export PDF/Excel
scripts/                    validazione settori, JSON Schema, tabella README, dati smoke test
prisma/schema.prisma        schema relazionale di riferimento (versione con backend)
public/schema/              JSON Schema della configurazione portabile (generato)
.github/workflows/deploy.yml
```

## Setup locale

Requisiti: Node.js 20+ e npm.

```bash
npm install
npm run dev          # http://localhost:3000
npm run validate     # controlla la coerenza di tutte le SectorConfig
npm run typecheck
npm run build        # validate + schema + export statico in out/
```

In sviluppo il `basePath` è vuoto; in produzione è `/gestionale-multi-categoria` (sovrascrivibile con `NEXT_PUBLIC_BASE_PATH`).

## Aggiungere un settore

1. Crea `src/config/sectors/<id>.ts` con `export default defineSector({ … })` (usa `ristorazione.ts` come riferimento).
2. Aggiungilo all'array in `src/config/sectors/index.ts`.
3. Esegui `npm run validate`: controlla key riservate, campi referenziati da widget, automazioni e agenda, relazioni, opzioni e riferimenti nei dati demo.

Onboarding, menu, route statiche, form, tabelle, dashboard e automazioni funzionano senza altro codice. Un pannello dashboard dedicato è opzionale (`src/modules/dashboard/panels/index.ts`).

## Schema della configurazione portabile (Open SectorConfig)

File `*.gmc.json`, JSON Schema pubblicato in [`/schema/sector-config.schema.json`](https://carl-opensource.github.io/gestionale-multi-categoria/schema/sector-config.schema.json).

| Chiave | Tipo | Significato |
|---|---|---|
| `kind` | `"gmc-sector-config"` | tipo di file |
| `schemaVersion` | `1` | versione del formato |
| `sectorId` | string | settore di origine (es. `ristorazione`) |
| `name`, `exportedAt` | string | metadati facoltativi |
| `modules` | `{ id, enabled, label? }[]` | **ordine del menu**, feature flag ed etichette |
| `customFields` | `{ [entity]: FieldDef[] }` | campi aggiunti: `key`, `label`, `type` (text, textarea, number, money, date, datetime, time, select, boolean, relation, email, phone), `options`, `required`, `showInList`, `unit` |
| `listFields` | `{ [entity]: string[] }` | campi forzati come colonne |
| `dashboard` | `WidgetDef[]` | widget: `type` (kpi, list, bar, pie, progress), `entity`, `metric`, `field`, `filters`, `groupBy`, `sortBy`, `limit`, `span`, `format` |
| `automations` | `AutomationDef[]` | trigger (`record.created`, `field.equals`, `date.within`, `threshold.below`, `record.stale`) + azione `notify` con `{{title}}` e `{{field:chiave}}` |

Esempio minimo:

```json
{
  "kind": "gmc-sector-config",
  "schemaVersion": 1,
  "sectorId": "ristorazione",
  "modules": [
    { "id": "dashboard", "enabled": true },
    { "id": "magazzino", "enabled": true, "label": "Dispensa" },
    { "id": "tavoli", "enabled": true }
  ],
  "customFields": { "tavoli": [{ "key": "vistaMare", "label": "Vista mare", "type": "boolean", "showInList": true }] },
  "listFields": {},
  "dashboard": [{ "id": "scorte", "title": "Articoli", "type": "kpi", "entity": "magazzino", "metric": "count" }],
  "automations": []
}
```

Importandolo su un'altra installazione dello stesso settore si ottiene la stessa configurazione. Su un settore diverso viene applicata solo la parte compatibile, con avviso.

## Modello dati e migrazioni

**Demo (localStorage)** — chiavi `gmc:users`, `gmc:session`, `gmc:tenant:<id>`. Il tipo `TenantState` (`src/core/tenant/model.ts`) ha un campo `version`: per cambiare il formato si aggiunge una funzione di migrazione per versione, applicata alla lettura.

**Cambio settore** — `changeSector()` (`src/core/tenant/create.ts`): le entità trasversali (clienti, appuntamenti, documenti) vengono migrate; quelle specifiche del vecchio settore vengono salvate in un **backup JSON scaricato automaticamente** e poi rimosse; gli override tornano al default. L'interfaccia mostra prima quanti record verranno migrati e quanti rimossi.

**Versione con backend (Prisma + PostgreSQL)** — `prisma/schema.prisma` è lo schema di riferimento (Tenant, User, Membership, Record generico JSON per entità, UsageEvent, Adaptation, Notification, DocCounter). Per attivarlo:

```bash
npm i -D prisma && npm i @prisma/client
export DATABASE_URL="postgresql://user:pass@host:5432/gestionale"
npx prisma migrate dev --name init
```

poi si implementa un `StorageAdapter` che usa API route al posto di localStorage, si rimuove `output: 'export'` e si sostituisce la mock auth con NextAuth. Il deploy va fatto su un hosting con server (es. Vercel).

## Deploy e aggiornamenti

Il workflow `.github/workflows/deploy.yml` a ogni push su `main`: Node 20 → `npm ci` → typecheck → `npm run build` (valida i settori, genera lo schema, esporta in `out/`) → upload artifact → `deploy-pages`. In Settings → Pages la sorgente è **GitHub Actions**.

Per aggiornare il sito:

```bash
git add -A
git commit -m "descrizione modifica"
git push origin main     # il deploy parte da solo (~2 minuti)
gh run watch             # facoltativo: segui il workflow
```

Si può rilanciare a mano da Actions → «Deploy su GitHub Pages» → *Run workflow*.

**Alternativa Vercel:** importa il repository su Vercel; con `output: 'export'` serve imposta `NEXT_PUBLIC_BASE_PATH=` (vuoto) nelle variabili d'ambiente.

## Skill e strumenti usati, limiti

| Richiesta | Esito |
|---|---|
| frontend-design | usata per la direzione visiva (palette carta/inchiostro, giallo evidenziatore riservato ai suggerimenti adattivi, Bricolage Grotesque + Instrument Sans) |
| ui-styling / shadcn | componenti shadcn/ui scritti nel progetto (`src/components/ui`) |
| pdf / xlsx | export realizzati nel codice con jsPDF e SheetJS (la generazione avviene nel browser dell'utente) |
| webapp-testing | sostituita dal server MCP Playwright: onboarding, dashboard dei 3 settori, adattamenti e configurazione verificati a mano; smoke test automatico su tutte le 276 pagine dei 21 settori originali (e 250 pagine dei 25 settori aggiunti dopo) senza errori |
| GitHub CLI / create-github-repo, Web Deploy GitHub Pages | non presenti come skill: usati direttamente `git`, `gh` e il workflow YAML |

**Limiti noti della demo**

- I dati vivono solo nel browser: niente sincronizzazione tra dispositivi; svuotare i dati del sito li cancella.
- L'autenticazione è simulata (hash locale), non sicura per uso reale.
- I membri del team sono anagrafiche: non ricevono inviti.
- I PDF non sono documenti fiscali validi (nessuna fattura elettronica SDI).
