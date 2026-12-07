import Link from 'next/link';
import { LegalPage, type LegalSection } from '@/components/legal/LegalPage';
import { OwnerBox } from '@/components/legal/OwnerBox';
import { legalMetadata } from '@/components/legal/meta';
import { OWNER, SERVICE_NAME } from '@/components/legal/owner';

export const metadata = legalMetadata(
  '/cookie/',
  'Cookie e memorizzazione locale',
  `Quali informazioni ${SERVICE_NAME} salva sul tuo dispositivo: solo strumenti tecnici necessari, nessun cookie di profilazione o di tracciamento.`,
);

const STORAGE: { name: string; type: string; purpose: string; duration: string }[] = [
  {
    name: 'gmc:session',
    type: 'Memoria locale del browser',
    purpose: 'Ricorda chi ha effettuato l’accesso e quale azienda è aperta, per non chiedere la password a ogni pagina',
    duration: 'Fino all’uscita dall’account o alla cancellazione dei dati del browser',
  },
  {
    name: 'gmc:users',
    type: 'Memoria locale del browser',
    purpose: 'Conserva gli account creati su questo dispositivo (la password è salvata in forma non reversibile)',
    duration: 'Fino alla cancellazione dell’account o dei dati del browser',
  },
  {
    name: 'gmc:tenant:…',
    type: 'Memoria locale del browser',
    purpose: 'Contiene i dati e le impostazioni di ciascuna azienda: schede, agenda, documenti, menu e automazioni',
    duration: 'Fino all’eliminazione dell’azienda o alla cancellazione dei dati del browser',
  },
  {
    name: 'gmc:preselect',
    type: 'Memoria di sessione del browser',
    purpose: 'Ricorda il settore scelto sul sito per proporlo già selezionato nella creazione dell’azienda',
    duration: 'Fino alla chiusura della scheda del browser',
  },
];

const sections: LegalSection[] = [
  {
    id: 'in-breve',
    title: 'In breve',
    body: (
      <>
        <p>
          {SERVICE_NAME} <strong>non usa cookie di profilazione, di marketing o di statistica</strong> e non contiene
          strumenti di tracciamento di terze parti (pubblicità, pulsanti social, mappe o video incorporati).
        </p>
        <p>
          Usa solo strumenti tecnici che salvano informazioni sul tuo dispositivo e che servono a far funzionare il
          gestionale. Per questi strumenti la legge non richiede il consenso (art. 122 del Codice privacy e Linee guida del
          Garante sui cookie del 10 giugno 2021): per questo il sito non mostra un banner.
        </p>
      </>
    ),
  },
  {
    id: 'titolare',
    title: 'Chi è il titolare',
    body: <OwnerBox />,
  },
  {
    id: 'cosa-salviamo',
    title: 'Cosa viene salvato sul tuo dispositivo',
    body: (
      <>
        <p>
          Oltre ai cookie, i browser offrono una memoria locale (tecnicamente «localStorage») e una memoria di sessione
          («sessionStorage»). Il gestionale le usa così:
        </p>
        <div className="lp-legal-table">
          <table>
            <thead>
              <tr>
                <th scope="col">Nome</th>
                <th scope="col">Tipo</th>
                <th scope="col">A cosa serve</th>
                <th scope="col">Durata</th>
              </tr>
            </thead>
            <tbody>
              {STORAGE.map((s) => (
                <tr key={s.name}>
                  <td>
                    <code>{s.name}</code>
                  </td>
                  <td>{s.type}</td>
                  <td>{s.purpose}</td>
                  <td>{s.duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Queste informazioni restano sul tuo dispositivo: non vengono inviate al titolare né lette da altri siti. Sono
          strumenti tecnici di prima parte, strettamente necessari a fornire il servizio che hai richiesto.
        </p>
      </>
    ),
  },
  {
    id: 'terze-parti',
    title: 'Servizi di terze parti',
    body: (
      <>
        <p>
          Il sito è ospitato su GitHub Pages (GitHub, Inc.), che riceve i dati tecnici di navigazione necessari a mostrare le
          pagine, come descritto nell&apos;<Link href="/privacy/">informativa privacy</Link>. I caratteri tipografici sono
          inclusi nel sito stesso: la loro visualizzazione non comporta richieste a servizi esterni.
        </p>
        <p>
          I collegamenti verso siti esterni (ad esempio GitHub) portano a pagine con proprie regole sui cookie, che ti
          invitiamo a consultare.
        </p>
      </>
    ),
  },
  {
    id: 'gestire',
    title: 'Come cancellare o bloccare questi dati',
    body: (
      <>
        <p>
          Puoi cancellare in ogni momento le informazioni salvate dalle impostazioni del browser, alla voce che riguarda i
          dati dei siti o la cronologia. Attenzione: nella versione dimostrativa questo{' '}
          <strong>elimina anche aziende e dati del gestionale</strong> salvati su quel dispositivo. Prima di farlo, esporta
          elenchi e report in Excel o PDF.
        </p>
        <p>
          Se blocchi la memoria locale del browser, il gestionale non può funzionare: non sarà possibile accedere né
          salvare dati.
        </p>
      </>
    ),
  },
  {
    id: 'modifiche',
    title: 'Modifiche',
    body: (
      <p>
        Se in futuro introdurremo strumenti di statistica o di altro tipo che richiedono il consenso, aggiorneremo questa
        pagina e ti chiederemo il consenso prima di attivarli, con la possibilità di rifiutare con un clic. Per domande
        scrivi a {OWNER.email}.
      </p>
    ),
  },
];

export default function CookiePage() {
  return (
    <LegalPage
      path="/cookie/"
      eyebrow="Note legali"
      title="Cookie e memorizzazione locale"
      intro={<p>Nessun cookie di profilazione. Solo quello che serve a far funzionare il gestionale sul tuo dispositivo.</p>}
      sections={sections}
    />
  );
}
