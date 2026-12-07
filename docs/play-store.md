# Pubblicare il gestionale su Google Play (Trusted Web Activity)

Il gestionale è già un'app web installabile (manifest, icone, service worker). Per metterlo su Google Play
lo si "impacchetta" in una **Trusted Web Activity (TWA)** con **Bubblewrap**: l'app Android apre il sito a
schermo intero, senza barra del browser, usando Chrome del telefono. Il codice resta uno solo: ogni
aggiornamento del sito arriva subito anche all'app, senza ripubblicare sul Play Store.

> Questa guida descrive i passi. Nessuno di questi è automatizzato nel repository.

---

## 0. Cosa c'è già nel progetto

| File | A cosa serve |
| --- | --- |
| `public/manifest.webmanifest` | Nome, icone, colori, `start_url` (`./app/dashboard/`), `scope` (`./`), scorciatoie. Gli URL sono **relativi**, quindi funzionano con qualsiasi basePath. |
| `public/icons/icon-192.png`, `icon-512.png`, `maskable-512.png`, `apple-touch-icon.png` | Icone. La maskable ha il marchio dentro la zona sicura (80% centrale) su sfondo pieno. |
| `public/sw.js` | Service worker: funzionamento offline delle pagine già visitate (requisito per l'installabilità e per i controlli di qualità della TWA). |
| `src/app/layout.tsx` | `<link rel="manifest">` con basePath, meta Apple, `theme-color`, registrazione del service worker. |

Verifica dopo ogni deploy: Chrome DevTools → **Application → Manifest** non deve mostrare errori, e
**Lighthouse → PWA/Installable** deve risultare "installabile".

---

## 1. Requisiti

1. **Account Google Play Console** (già disponibile). Per gli account *personali* creati dopo il 13/11/2023
   vale l'obbligo di **test chiuso** (vedi punto 7) prima di poter andare in produzione.
2. **Node.js 18+** e **JDK 17**. Bubblewrap, al primo avvio, propone di scaricare da solo JDK e Android SDK:
   rispondere sì è la via più semplice.
3. **Il file `assetlinks.json` deve essere servito alla RADICE dell'origine**:
   `https://<dominio>/.well-known/assetlinks.json`.
   È questo file che dimostra a Chrome che sito e app sono dello stesso proprietario; senza di esso l'app
   mostra la barra degli indirizzi in alto (sembra un browser, e Google può rifiutare l'app).

### Il problema di GitHub Pages "di progetto"

Oggi il sito è su `https://carl-opensource.github.io/gestionale-multi-categoria/`. L'origine è
`https://carl-opensource.github.io` e il file andrebbe in
`https://carl-opensource.github.io/.well-known/assetlinks.json`, cioè **fuori** dal sito di progetto:
il repository `gestionale-multi-categoria` non può pubblicarlo lì (tutto ciò che mette in `public/`
finisce sotto `/gestionale-multi-categoria/…`). Due soluzioni:

**Opzione A — dominio personalizzato (consigliata).**
1. Comprare un dominio (es. `app.tuodominio.it`) e in *Settings → Pages → Custom domain* del repository
   impostarlo; creare il record DNS `CNAME` verso `carl-opensource.github.io`. Attivare *Enforce HTTPS*.
2. Con un dominio proprio il sito vive alla radice: nel workflow `.github/workflows/deploy.yml` impostare
   `NEXT_PUBLIC_BASE_PATH: ""` (stringa vuota) al posto di `/gestionale-multi-categoria`.
3. Aggiungere `public/CNAME` con dentro il dominio (una riga) e `public/.well-known/assetlinks.json`
   (vedi modello al punto 9). Next copia `public/` così com'è nell'export.
4. Nota: `actions/upload-pages-artifact@v3` include i file nascosti; dalla **v4** le cartelle che iniziano con
   il punto vengono **escluse** di default. Se si aggiorna l'action, controllare che `.well-known` arrivi
   davvero online (aprire l'URL nel browser).

**Opzione B — repository "user site" `carl-opensource.github.io`.**
1. Creare (se non esiste) il repository `carl-opensource/carl-opensource.github.io` con GitHub Pages attivo.
2. Metterci `.well-known/assetlinks.json` e un file vuoto `.nojekyll` alla radice (senza `.nojekyll`
   Jekyll ignora le cartelle che iniziano con il punto).
3. Il sito di progetto resta dov'è; l'origine è la stessa (`carl-opensource.github.io`), quindi la verifica
   funziona. Svantaggio: **qualsiasi** altro sito di progetto sotto lo stesso account condivide l'origine
   (e quindi i dati salvati nel browser), e l'URL dell'app è lungo.

Controllo: `curl -i https://<dominio>/.well-known/assetlinks.json` deve rispondere `200` con
`Content-Type: application/json` (GitHub Pages lo fa in automatico per `.json`).

---

## 2. Generare il progetto Android con Bubblewrap

In una cartella **fuori** dal repository (es. `~/gestionale-twa`):

```bash
npm i -g @bubblewrap/cli        # oppure usare npx ogni volta
npx @bubblewrap/cli init --manifest https://<dominio>/manifest.webmanifest
# con l'opzione B:
# npx @bubblewrap/cli init --manifest https://carl-opensource.github.io/gestionale-multi-categoria/manifest.webmanifest
```

Bubblewrap legge il manifest e fa alcune domande. Risposte consigliate:

| Domanda | Valore |
| --- | --- |
| Domain | `<dominio>` (solo l'host, senza https) |
| URL path / start URL | `/app/dashboard/` (opzione A) oppure `/gestionale-multi-categoria/app/dashboard/` (opzione B) |
| Application name | `Gestionale Multi-Categoria` |
| Short name | `Gestionale` |
| Application ID (package) | `com.carlarcade.multigestionale` (lo stesso inserito in Play Console) — **non si potrà più cambiare** |
| Display mode | `standalone` |
| Orientation | `default` |
| Status bar color | `#1C2431` |
| Splash screen color | `#F6F7F4` |
| Icon URL | `https://<dominio>/icons/icon-512.png` |
| Maskable icon URL | `https://<dominio>/icons/maskable-512.png` |
| Monochrome icon | lasciare vuoto |
| Include support for Play Billing | **No** (gli abbonamenti si gestiscono fuori dall'app; vedi nota al punto 8) |
| Request geolocation permission | No |
| Shortcuts | Sì (vengono dal manifest: Agenda, Clienti, Nuovo documento) |
| Key store location / alias | vedi punto 3 |

Le risposte finiscono in `twa-manifest.json`: conservarlo (e versionarlo in un repository privato).

---

## 3. Chiave di firma (upload key)

Durante `init` Bubblewrap propone di creare un keystore, es. `android.keystore` con alias `android`.
In alternativa, a mano:

```bash
keytool -genkeypair -v -keystore android.keystore -alias android \
  -keyalg RSA -keysize 2048 -validity 10000
```

- **Salvare keystore e password in un posto sicuro** (password manager + copia offline). Senza questa chiave
  non si possono pubblicare aggiornamenti dell'app (con Play App Signing si può chiedere a Google un reset
  della chiave di caricamento, ma richiede giorni).
- Non mettere mai il keystore nel repository pubblico.

---

## 4. Compilare

```bash
npx @bubblewrap/cli build
```

Produce:
- `app-release-bundle.aab` → da caricare su Play Console;
- `app-release-signed.apk` → per provarlo subito su un telefono: `adb install app-release-signed.apk`
  (oppure `npx @bubblewrap/cli install`).

Bubblewrap stampa anche l'impronta **SHA-256** della chiave di caricamento e genera un `assetlinks.json`
di esempio. Si può rileggere con:

```bash
npx @bubblewrap/cli fingerprint list
# oppure
keytool -list -v -keystore android.keystore -alias android | grep SHA256
```

Ad ogni nuova versione: aumentare `appVersionCode` (e `appVersionName`) in `twa-manifest.json`, poi
`npx @bubblewrap/cli update` e `npx @bubblewrap/cli build`. Serve solo se cambiano icone, nome, colori o
impostazioni Android: le modifiche al sito arrivano da sole.

---

## 5. Creare l'app su Play Console e caricare il bundle

1. Play Console → **Crea app**: nome "Gestionale Multi-Categoria", lingua predefinita Italiano, tipo *App*,
   *Gratuita* (il download è gratuito; l'abbonamento è al servizio).
2. **Play App Signing** resta attivo (predefinito): Google firma l'app finale con la *sua* chiave; la nostra
   serve solo per caricare.
3. **Test → Test chiuso → Crea release** → caricare `app-release-bundle.aab`.

---

## 6. Impronta di Play App Signing in `assetlinks.json` (passaggio che si dimentica sempre)

Dato che l'app installata dagli utenti è firmata da Google, l'impronta da dichiarare è **quella di Google**,
non (solo) la nostra:

1. Play Console → app → **Test e rilascio → Configurazione → Integrità dell'app → Firma dell'app**.
2. Copiare il **certificato SHA-256 della chiave di firma dell'app** (App signing key certificate).
3. Metterlo in `assetlinks.json` **insieme** a quello della nostra chiave di caricamento (così funziona sia
   l'APK installato a mano per prova, sia quello scaricato dal Play Store). Vedi modello al punto 9.
4. Pubblicare il sito e verificare con lo strumento ufficiale:
   `https://digitalassetlinks.googleapis.com/v1/statements:list?source.web.site=https://<dominio>&relation=delegate_permission/common.handle_all_urls`
5. Se dopo l'installazione da Play si vede ancora la barra degli indirizzi in alto: l'impronta è sbagliata o il
   file non è raggiungibile. Su Android, Chrome mette in cache la verifica: disinstallare e reinstallare l'app.

---

## 7. Test chiuso obbligatorio (account personali nuovi)

Per gli account sviluppatore **personali** creati dopo il 13 novembre 2023, Google richiede prima della
produzione un **test chiuso con almeno 12 tester** che restano iscritti per **almeno 14 giorni consecutivi**.
(Le soglie sono state cambiate nel tempo: verificare il valore attuale nella pagina *Panoramica pubblicazione*
di Play Console.)

1. **Test chiuso → Tester**: creare una lista email (account Google dei tester).
2. Condividere il link di adesione al test; ogni tester deve accettare e installare l'app dal Play Store.
3. Dopo 14 giorni: **Richiedi accesso alla produzione** e rispondere al questionario (come è stato fatto il
   test, che feedback è arrivato, cosa è cambiato).

Gli account *organizzazione* (con D-U-N-S) non hanno questo obbligo.

---

## 8. Scheda dello store e moduli obbligatori

- **Scheda**: descrizione breve (max 80 caratteri) e completa, icona 512×512 (`public/icons/icon-512.png`),
  immagine in evidenza 1024×500, almeno 2 screenshot telefono (consigliati anche tablet 7" e 10").
- **Classificazione dei contenuti**: questionario → categoria *Produttività/Business*, nessun contenuto
  sensibile.
- **Pubblico di destinazione**: maggiorenni (18+); l'app non è rivolta a bambini.
- **Norme sulla privacy**: URL pubblico della privacy policy (pagina `/privacy/` del sito).
- **Accesso all'app**: se per entrare serve un account, fornire a Google credenziali di prova *dedicate*
  oppure spiegare come creare un account demo.
- **Annunci**: "No, l'app non contiene annunci".
- **Pagamenti**: le app che vendono **servizi digitali** dentro l'app devono usare Google Play Billing.
  Se l'abbonamento al gestionale si può acquistare dall'interno dell'app Android, Google può richiedere Play
  Billing (Bubblewrap lo supporta tramite Digital Goods API). Strada più semplice per la prima pubblicazione:
  nell'app Android non mostrare acquisti né link al pagamento (l'abbonamento si attiva dal sito). Valutare
  con attenzione prima di pubblicare.

### Modulo "Sicurezza dei dati" (Data safety) — note

Rispondere in base a come funziona **la versione pubblicata** in quel momento:

- **Oggi (tutto sul dispositivo)**: i dati di clienti, appuntamenti e documenti restano salvati nel browser
  del telefono e **non vengono inviati** a server dello sviluppatore. In questo caso si può dichiarare che
  l'app non raccoglie né condivide dati (i dati che non lasciano il dispositivo non contano come "raccolti").
  Attenzione: se il sito usa strumenti di analisi, font o servizi esterni che ricevono dati, vanno dichiarati.
- **Con gli account online** (dati condivisi tra titolare e dipendenti): andranno dichiarati almeno
  *Informazioni personali* (nome, email, numero di telefono dei clienti), *Informazioni finanziarie* se ci sono
  fatture/importi, *Calendario/appuntamenti*; scopo "Funzionalità dell'app"; dati **crittografati in transito**;
  indicare se l'utente può chiedere la cancellazione (serve anche un URL per la richiesta di cancellazione
  dell'account, obbligatorio se l'app permette di creare account).
- Aggiornare il modulo **prima** di pubblicare la versione che cambia il trattamento dei dati.

---

## 9. Modello `assetlinks.json`

Da pubblicare in `https://<dominio>/.well-known/assetlinks.json` (opzione A: `public/.well-known/assetlinks.json`).
Sostituire `package_name` e le impronte (formato `AA:BB:…`, 32 coppie esadecimali, maiuscole).

```json
[
  {
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
      "namespace": "android_app",
      "package_name": "com.carlarcade.multigestionale",
      "sha256_cert_fingerprints": [
        "AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99:AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99",
        "11:22:33:44:55:66:77:88:99:AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99:AA:BB:CC:DD:EE:FF:00"
      ]
    }
  }
]
```

- La prima impronta: **chiave di firma dell'app di Play App Signing** (punto 6).
- La seconda: **chiave di caricamento** (la nostra, punto 4), utile per i test con APK installato a mano.

---

## 10. Checklist finale

- [ ] Il sito risponde in HTTPS sul dominio definitivo e `manifest.webmanifest` non ha errori in DevTools.
- [ ] `/.well-known/assetlinks.json` risponde 200 alla radice dell'origine, con entrambe le impronte.
- [ ] `twa-manifest.json` e keystore salvati in modo sicuro, fuori dal repository pubblico.
- [ ] APK di prova installato: niente barra degli indirizzi, icona e splash corretti, scorciatoie (pressione
      lunga sull'icona) funzionanti.
- [ ] Bundle `.aab` caricato in test chiuso, 12 tester per 14 giorni (se account personale).
- [ ] Scheda store, classificazione contenuti, privacy policy, sicurezza dei dati compilati.
- [ ] Richiesta di accesso alla produzione inviata.

### Nota sui dati

L'app Android gira dentro Chrome del telefono: per la stessa origine (stesso dominio), sito aperto in Chrome,
app aggiunta alla schermata Home e app del Play Store vedono **gli stessi dati** salvati sul dispositivo.
I dati sono legati al dominio: cambiare dominio (es. passare dall'opzione B all'opzione A) fa ripartire da
zero i dati salvati sui telefoni. Scegliere il dominio definitivo **prima** che qualcuno usi l'app sul serio,
oppure dopo l'arrivo degli account online.
