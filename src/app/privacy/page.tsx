import Link from 'next/link';
import { LegalPage, type LegalSection } from '@/components/legal/LegalPage';
import { OwnerBox } from '@/components/legal/OwnerBox';
import { legalMetadata } from '@/components/legal/meta';
import { OWNER, SERVICE_NAME } from '@/components/legal/owner';

export const metadata = legalMetadata(
  '/privacy/',
  'Informativa privacy',
  `Informativa sul trattamento dei dati personali ai sensi dell'art. 13 del GDPR per chi visita il sito e usa ${SERVICE_NAME}.`,
);

const PURPOSES: { what: string; base: string; keep: string }[] = [
  {
    what: 'Creare e gestire l’account, fornire il Servizio e l’assistenza richiesta',
    base: 'Esecuzione del contratto o di misure precontrattuali (art. 6.1.b GDPR)',
    keep: 'Per tutta la durata del contratto e fino a 30 giorni dopo la cessazione, per consentire l’esportazione dei dati',
  },
  {
    what: 'Fatturazione, pagamenti e adempimenti fiscali e contabili',
    base: 'Obbligo di legge (art. 6.1.c GDPR)',
    keep: '10 anni dalla registrazione, come previsto per le scritture contabili (art. 2220 c.c.)',
  },
  {
    what: 'Comunicazioni di servizio: promemoria di fine prova e di rinnovo, avvisi di sicurezza, modifiche ai termini',
    base: 'Esecuzione del contratto (art. 6.1.b GDPR)',
    keep: 'Per la durata del contratto',
  },
  {
    what: 'Sicurezza del Servizio, prevenzione di abusi e accessi non autorizzati',
    base: 'Legittimo interesse del titolare (art. 6.1.f GDPR)',
    keep: 'Registri tecnici: al massimo 12 mesi, salvo necessità di accertare un illecito',
  },
  {
    what: 'Difesa di un diritto in sede giudiziaria o stragiudiziale',
    base: 'Legittimo interesse del titolare (art. 6.1.f GDPR)',
    keep: 'Per il tempo necessario e comunque entro i termini di prescrizione',
  },
  {
    what: 'Informazioni su novità del Servizio (solo se richieste)',
    base: 'Consenso, revocabile in ogni momento (art. 6.1.a GDPR)',
    keep: 'Fino alla revoca del consenso',
  },
];

const sections: LegalSection[] = [
  {
    id: 'titolare',
    title: 'Titolare del trattamento',
    body: (
      <>
        <p>
          Questa informativa, resa ai sensi dell&apos;art. 13 del Regolamento (UE) 2016/679 («GDPR»), spiega come vengono
          trattati i dati personali di chi visita questo sito e di chi usa {SERVICE_NAME} (il «Servizio»). Il titolare del
          trattamento è:
        </p>
        <OwnerBox />
        <p>Per qualsiasi richiesta sulla privacy puoi scrivere a {OWNER.email}.</p>
      </>
    ),
  },
  {
    id: 'demo',
    title: 'Come funziona oggi: i dati restano nel tuo browser',
    body: (
      <>
        <p className="lp-legal-note">
          La versione attualmente pubblicata è dimostrativa. Account, aziende, clienti, appuntamenti e documenti vengono
          salvati <strong>solo nella memoria del browser</strong> del dispositivo che stai usando e non vengono inviati al
          titolare né ad altri. La password non viene salvata in chiaro ma trasformata in un codice non reversibile. Il titolare,
          quindi, non riceve e non può consultare questi dati.
        </p>
        <p>
          Il sito è ospitato su GitHub Pages: come ogni servizio di hosting, al momento della visita il fornitore riceve
          dati tecnici di navigazione (indirizzo IP, tipo di browser, pagina richiesta, data e ora) necessari a mostrare le
          pagine e a proteggerle da abusi. Il resto di questa informativa descrive anche i trattamenti che si avranno con
          il Servizio a pagamento.
        </p>
      </>
    ),
  },
  {
    id: 'dati',
    title: 'Quali dati trattiamo',
    body: (
      <ul>
        <li>
          <strong>Dati dell&apos;account:</strong> nome, email, password (conservata in forma cifrata), ruolo degli utenti
          creati dal Cliente.
        </li>
        <li>
          <strong>Dati dell&apos;azienda e di fatturazione:</strong> ragione sociale, indirizzo, partita IVA o codice fiscale,
          codice destinatario o PEC, piano scelto e storico dei pagamenti. I dati della carta sono gestiti direttamente dal
          fornitore dei pagamenti e non vengono conservati dal titolare.
        </li>
        <li>
          <strong>Dati tecnici e di utilizzo:</strong> indirizzo IP, dispositivo e browser, data e ora degli accessi,
          registri di sicurezza.
        </li>
        <li>
          <strong>Comunicazioni:</strong> i messaggi che invii all&apos;assistenza e i relativi recapiti.
        </li>
      </ul>
    ),
  },
  {
    id: 'finalita',
    title: 'Finalità, basi giuridiche e tempi di conservazione',
    body: (
      <div className="lp-legal-table">
        <table>
          <thead>
            <tr>
              <th scope="col">Perché trattiamo i dati</th>
              <th scope="col">Base giuridica</th>
              <th scope="col">Per quanto tempo</th>
            </tr>
          </thead>
          <tbody>
            {PURPOSES.map((p) => (
              <tr key={p.what}>
                <td>{p.what}</td>
                <td>{p.base}</td>
                <td>{p.keep}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ),
  },
  {
    id: 'dati-clienti',
    title: 'I dati che inserisci sui tuoi clienti',
    body: (
      <p>
        I dati che il Cliente inserisce nel gestionale sui propri clienti, pazienti, fornitori o collaboratori sono trattati
        dal titolare <strong>per conto del Cliente</strong>, che ne resta titolare. In questo caso il titolare di questa
        informativa agisce come responsabile del trattamento secondo l&apos;
        <Link href="/trattamento-dati/">accordo sul trattamento dei dati</Link> (art. 28 GDPR). Spetta al Cliente informare i
        propri interessati e individuare la base giuridica dei trattamenti che svolge.
      </p>
    ),
  },
  {
    id: 'conferimento',
    title: 'Obbligo di fornire i dati',
    body: (
      <p>
        I dati dell&apos;account e di fatturazione sono necessari per creare l&apos;account e fornire il Servizio: senza di
        essi non è possibile attivarlo. Il consenso a ricevere informazioni sulle novità è facoltativo e non incide
        sull&apos;uso del Servizio.
      </p>
    ),
  },
  {
    id: 'destinatari',
    title: 'A chi possono essere comunicati i dati',
    body: (
      <>
        <p>I dati non vengono diffusi né venduti. Possono essere trattati, solo per le finalità indicate, da:</p>
        <ul>
          <li>personale del titolare autorizzato e istruito al trattamento;</li>
          <li>
            fornitori che agiscono come responsabili del trattamento: servizi di hosting e infrastruttura, invio di email,
            gestione dei pagamenti, conservazione delle fatture elettroniche, assistenza tecnica;
          </li>
          <li>consulenti fiscali e legali, vincolati al segreto professionale;</li>
          <li>autorità pubbliche, quando la legge lo richiede.</li>
        </ul>
        <p>L&apos;elenco aggiornato dei fornitori è disponibile su richiesta a {OWNER.email}.</p>
      </>
    ),
  },
  {
    id: 'trasferimenti',
    title: 'Trasferimenti fuori dall’Unione europea',
    body: (
      <p>
        Il titolare preferisce fornitori che conservano i dati nell&apos;Unione europea. Alcuni fornitori, ad esempio quello
        che ospita questo sito (GitHub, Inc., con sede negli Stati Uniti), possono trattare dati fuori dallo Spazio economico
        europeo. In questi casi il trasferimento avviene solo verso Paesi con una decisione di adeguatezza della Commissione
        europea (come il Data Privacy Framework UE–USA, per i fornitori aderenti) oppure sulla base delle clausole
        contrattuali standard approvate dalla Commissione (art. 46 GDPR). Puoi chiedere copia delle garanzie adottate
        scrivendo a {OWNER.email}.
      </p>
    ),
  },
  {
    id: 'diritti',
    title: 'I tuoi diritti',
    body: (
      <>
        <p>In qualsiasi momento puoi chiedere al titolare, scrivendo a {OWNER.email} o {OWNER.pec}:</p>
        <ul>
          <li>l&apos;accesso ai tuoi dati e una copia degli stessi (art. 15);</li>
          <li>la rettifica dei dati inesatti o l&apos;integrazione di quelli incompleti (art. 16);</li>
          <li>la cancellazione dei dati, nei casi previsti (art. 17);</li>
          <li>la limitazione del trattamento (art. 18);</li>
          <li>la portabilità dei dati che hai fornito, in un formato di uso comune (art. 20);</li>
          <li>di opporti ai trattamenti basati sul legittimo interesse (art. 21);</li>
          <li>di revocare il consenso, senza effetti sui trattamenti già svolti (art. 7.3).</li>
        </ul>
        <p>
          Rispondiamo senza ingiustificato ritardo e comunque entro un mese dalla richiesta, prorogabile di due mesi nei casi
          più complessi. Non svolgiamo processi decisionali automatizzati né profilazione che producano effetti giuridici
          nei tuoi confronti.
        </p>
      </>
    ),
  },
  {
    id: 'reclamo',
    title: 'Reclamo al Garante',
    body: (
      <p>
        Se ritieni che il trattamento dei tuoi dati violi il GDPR, puoi proporre reclamo al Garante per la protezione dei
        dati personali (Piazza Venezia 11, 00187 Roma –{' '}
        <a href="https://www.garanteprivacy.it" target="_blank" rel="noreferrer">
          www.garanteprivacy.it
        </a>
        ) o all&apos;autorità di controllo del Paese UE in cui risiedi o lavori, oppure rivolgerti all&apos;autorità
        giudiziaria.
      </p>
    ),
  },
  {
    id: 'cookie',
    title: 'Cookie',
    body: (
      <p>
        Il sito usa solo strumenti tecnici necessari al funzionamento e nessun cookie di profilazione. I dettagli sono
        nella pagina <Link href="/cookie/">Cookie e memorizzazione locale</Link>.
      </p>
    ),
  },
  {
    id: 'modifiche',
    title: 'Modifiche a questa informativa',
    body: (
      <p>
        L&apos;informativa può essere aggiornata, ad esempio quando il Servizio passerà dalla versione dimostrativa a quella
        a pagamento con salvataggio dei dati sui server. La data dell&apos;ultimo aggiornamento è indicata in alto; le
        modifiche rilevanti vengono comunicate agli utenti registrati via email.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      path="/privacy/"
      eyebrow="Note legali · GDPR"
      title="Informativa privacy"
      intro={
        <p>
          Quali dati trattiamo, perché, per quanto tempo e quali sono i tuoi diritti. In breve: oggi i dati del gestionale
          restano nel tuo browser e non li riceviamo.
        </p>
      }
      sections={sections}
    />
  );
}
