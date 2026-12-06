# Gestionale Multi-Categoria — Documento di architettura (A)

## 1. Scelte di fondo

| Area | Scelta | Motivo |
|---|---|---|
| Framework | Next.js 14 App Router + TypeScript, `output: 'export'`, `basePath: /gestionale-multi-categoria` | Requisito: deploy statico su GitHub Pages |
| UI | Tailwind CSS + componenti shadcn/ui (copiati in `src/components/ui`) + lucide-react | Requisito stack |
| Stato | Zustand con middleware `persist` su localStorage | Nessun backend su Pages |
| Persistenza | **Modello localStorage** (repository astratto `StorageAdapter`) | Sostituibile con Prisma/PostgreSQL senza toccare i moduli |
| Auth | Mock auth (hash SHA-256 della password via WebCrypto, sessione locale) | Demo pubblica, nessun dato reale inviato |
| Export | jsPDF + jspdf-autotable (PDF), SheetJS `xlsx` (Excel) | Reportistica client-side |

Tutto gira nel browser: nessun dato esce dal dispositivo dell'utente.

## 2. Schema multi-tenant

```
localStorage
├─ gmc:users        → [{ id, email, passwordHash, tenantIds[] }]
├─ gmc:session      → { userId, tenantId }
└─ gmc:tenant:<id>  → TenantState (isolato per chiave)
     ├─ profile      { name, logo, brandColor, vat, address, sectorId }
     ├─ config       ResolvedConfig  (SectorConfig + override utente)
     ├─ members      [{ userId, role: admin|operatore|visualizzatore }]
     ├─ records      { [entityKey]: Record[] }   ← dati di business
     ├─ events       UsageEvent[]                ← telemetria locale (Adaptive)
     └─ adaptations  AdaptationLog[]             ← suggerimenti proposti/accettati
```

Isolamento: ogni accesso ai dati passa da `useTenant()` → `tenantRepo(tenantId)`. Nessun modulo legge chiavi di altri tenant. Un utente può avere più aziende (switch tenant).

## 3. Flusso config-driven

```
SectorConfig (src/config/sectors/*.ts, 21 file)
        │  defineSector() — validato a build-time dal tipo
        ▼
SectorRegistry ──► resolveConfig(sector, userOverrides) ──► ResolvedConfig
                                                              │
        ┌──────────────────────┬──────────────────────┬───────┴──────────┐
        ▼                      ▼                      ▼                  ▼
  ModuleRegistry         Menu builder          Dashboard engine    Automation engine
  (feature flags)        (ordine, label)       (widget KPI)        (regole + trigger)
        │
        ▼
  /app/[module] → carica il modulo registrato (next/dynamic)
```

**SectorConfig** (un file per settore) dichiara:
- `entities`: entità specifiche con campi tipizzati (`text|number|money|date|select|relation|boolean`), es. `tavolo`, `cantiere`;
- `modules`: moduli attivi di default + label di menu personalizzate;
- `dashboard`: widget KPI (`count|sum|avg|list|chart`) con query dichiarative sulle entità;
- `documents`: template (preventivo, ricevuta, DDT, scheda…) come campi + layout;
- `automations`: regole base attive;
- `roles`: permessi per ruolo;
- `seed`: dati demo realistici.

**ModuleRegistry**: ogni modulo in `src/modules/<id>/index.ts` chiama `registerModule({ id, icon, component, requires })`. I moduli trasversali (clienti, fatturazione, agenda, report, utenti, impostazioni) sono riutilizzati da tutti i settori. Le entità di settore usano un modulo generico `entity` che genera lista/form/dettaglio dallo schema → **nuovo settore = solo un nuovo file di config**.

Routing statico: `/app/[module]` con `generateStaticParams()` dall'elenco moduli; il record si apre con `?id=` (compatibile con export statico).

## 4. Onboarding (6 step)

Registrazione → griglia 21 settori (ricerca + filtro per famiglia) → anteprima config (moduli, menu, widget) → branding e dati fiscali → creazione tenant + seed → redirect a `/app/dashboard`.
Cambio settore da Impostazioni: i dati di entità condivise (clienti, fatture, appuntamenti) migrano; le entità specifiche non compatibili vengono esportate in un backup JSON scaricabile e poi rimosse, con avviso esplicito.

## 5. Differenziatori

**A) Adaptive Sector Config**
- `track(event)` registra eventi locali: `module.open`, `record.create`, `field.filled`, `action.run`, con timestamp.
- Motore regole dichiarativo (`src/core/adaptive/rules.ts`): `{ id, when: { metric, op, value, windowDays }, minEvents, suggest: ConfigPatch, message }`.
  Esempi: preventivi creati ≥ N e convertiti = 0 → attiva automazione follow-up; quota tempo modulo X > 40% → sposta X in cima + attiva avvisi scorte; campo opzionale compilato ≥ 90% → rendilo obbligatorio/visibile in lista.
- Valutato all'avvio e ogni N eventi; i suggerimenti appaiono come card. Accetta → applica `ConfigPatch` (JSON patch sugli override). Pannello "La tua configurazione si è adattata" con log e annulla.
- Pulsante "Simula 30 giorni d'uso" per la demo, per vedere subito i suggerimenti.

**B) Open SectorConfig**
- Pagina "La mia configurazione": Esporta (`.gmc.json`), Importa (validazione con Zod + diff in anteprima), Reset al default di settore.
- Il file contiene: `schemaVersion`, `sectorId`, moduli attivi, campi personalizzati, layout dashboard, automazioni, ordine menu. **Mai dati clienti.**
- Schema JSON pubblicato in `public/schema/sector-config.schema.json` e documentato nel README.

## 6. Dashboard dedicate

Le 21 dashboard derivano dalla config. Ristorazione, Parrucchieri/Estetisti e Artigiani/Edilizia hanno in più layout curati (mappa tavoli, timeline appuntamenti del giorno, avanzamento cantieri).

## 7. Deploy

Repo pubblico `carl-opensource/gestionale-multi-categoria` (gh autenticato come `carl-opensource`, scope `repo`+`workflow` presenti) → workflow `.github/workflows/deploy.yml` (Node 20, `npm ci`, `next build`, upload-pages-artifact, deploy-pages) → Pages source = GitHub Actions via `gh api` → verifica su `https://carl-opensource.github.io/gestionale-multi-categoria/`. Fallback: Vercel.

## 8. Limiti noti (demo statica)

- Dati solo nel browser: niente sync tra dispositivi, auth non sicura per produzione.
- Lo schema Prisma per la versione persistente verrà fornito come riferimento (`prisma/schema.prisma`), non attivo nel deploy Pages.
