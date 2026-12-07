import Link from 'next/link';
import { LegalPage, type LegalSection } from '@/components/legal/LegalPage';
import { OwnerBox } from '@/components/legal/OwnerBox';
import { legalMetadata } from '@/components/legal/meta';
import { OWNER, SERVICE_NAME } from '@/components/legal/owner';

export const metadata = legalMetadata(
  '/trattamento-dati/',
  'Accordo sul trattamento dei dati (art. 28 GDPR)',
  `Accordo sul trattamento dei dati personali tra i clienti business di ${SERVICE_NAME} e il fornitore, ai sensi dell'art. 28 del GDPR, con le misure di sicurezza e le regole per i dati sanitari.`,
);

const SECURITY: { area: string; measures: string }[] = [
  {
    area: 'Riservatezza in transito',
    measures: 'Tutte le comunicazioni tra browser e servizio avvengono su connessione cifrata (HTTPS/TLS 1.2 o superiore).',
  },
  {
    area: 'Riservatezza a riposo',
    measures: 'Database e copie di sicurezza cifrati; chiavi gestite separatamente dai dati.',
  },
  {
    area: 'Separazione dei clienti',
    measures: 'I dati di ogni azienda sono separati logicamente da quelli delle altre e accessibili solo ai suoi utenti.',
  },
  {
    area: 'Controllo degli accessi',
    measures:
      'Utenti nominativi con ruoli (amministratore, operatore, visualizzatore); password mai conservate in chiaro; accessi del personale del Fornitore limitati, nominativi e tracciati.',
  },
  {
    area: 'Integrità e tracciabilità',
    measures: 'Registro delle modifiche alla configurazione; registri tecnici degli accessi conservati per un periodo limitato.',
  },
  {
    area: 'Disponibilità e ripristino',
    measures: 'Copie di sicurezza giornaliere conservate in sede diversa e prove periodiche di ripristino.',
  },
  {
    area: 'Minimizzazione',
    measures: 'Campi personalizzabili e disattivabili, per raccogliere solo i dati necessari; esportazione in Excel e PDF.',
  },
  {
    area: 'Organizzazione',
    measures:
      'Personale autorizzato, istruito e vincolato alla riservatezza; aggiornamenti di sicurezza tempestivi; verifica periodica delle misure.',
  },
];

const sections: LegalSection[] = [
  {
    id: 'parti',
    title: 'Parti e oggetto',
    body: (
      <>
        <p>
          Il presente accordo («Accordo») integra i <Link href="/termini/">termini di servizio</Link> di {SERVICE_NAME} e
          disciplina, ai sensi dell&apos;art. 28 del Regolamento (UE) 2016/679 («GDPR»), il trattamento dei dati personali
          che il Fornitore svolge per conto del Cliente.
        </p>
        <ul>
          <li>
            <strong>Titolare del trattamento:</strong> il Cliente, cioè l&apos;impresa, il professionista o lo studio che usa il
            Servizio per la propria attività.
          </li>
          <li>
            <strong>Responsabile del trattamento:</strong> il Fornitore, i cui dati sono riportati qui sotto.
          </li>
        </ul>
        <OwnerBox />
        <p>
          L&apos;Accordo si intende accettato con l&apos;accettazione dei termini di servizio. Su richiesta a {OWNER.email} il
          Fornitore mette a disposizione una copia da sottoscrivere.
        </p>
      </>
    ),
  },
  {
    id: 'trattamento',
    title: 'Natura, finalità e durata del trattamento',
    body: (
      <>
        <p>
          Il Fornitore tratta i dati personali inseriti dal Cliente al solo scopo di fornire il Servizio: conservarli,
          mostrarli, organizzarli in schede, agenda, documenti, indicatori e promemoria, farne copie di sicurezza, prestare
          assistenza quando richiesta dal Cliente.
        </p>
        <p>
          Il trattamento dura quanto il contratto, più il periodo di 30 giorni concesso per l&apos;esportazione dei dati
          dopo la cessazione.
        </p>
      </>
    ),
  },
  {
    id: 'categorie',
    title: 'Interessati e tipi di dati',
    body: (
      <>
        <p>I dati trattati dipendono da come il Cliente configura e usa il Servizio. Di norma riguardano:</p>
        <ul>
          <li>
            <strong>interessati:</strong> clienti, pazienti, ospiti, allievi (e i loro genitori o tutori), fornitori,
            dipendenti e collaboratori del Cliente;
          </li>
          <li>
            <strong>dati comuni:</strong> dati anagrafici e di contatto, codice fiscale o partita IVA, appuntamenti,
            preventivi, ordini, fatture e pagamenti, note di lavoro;
          </li>
          <li>
            <strong>dati particolari</strong>, solo nei settori indicati al punto successivo e se il Cliente li inserisce.
          </li>
        </ul>
        <p>
          Il Servizio non richiede dati giudiziari (art. 10 GDPR): il Cliente si impegna a non inserirli, salvo che il
          trattamento sia consentito dalla legge per la sua attività (ad esempio uno studio legale) e nei limiti di questa.
        </p>
      </>
    ),
  },
  {
    id: 'dati-sanitari',
    title: 'Categorie particolari di dati: dati relativi alla salute',
    body: (
      <>
        <p>
          Nei settori <strong>studi dentistici, psicologi e psicoterapeuti, fisioterapia, studi medici</strong> il Servizio
          può contenere dati relativi alla salute (art. 9 GDPR): piani di cura, trattamenti, sedute, anamnesi e note
          cliniche. Nei <strong>veterinari</strong> le informazioni sanitarie riguardano gli animali e non sono di per sé dati
          particolari, ma sono collegate ai dati personali dei proprietari e vengono protette con lo stesso livello di cura.
        </p>
        <h3>Impegni del Cliente</h3>
        <ul>
          <li>
            individuare la base giuridica del trattamento, di norma la finalità di cura svolta da un professionista soggetto
            a segreto professionale (art. 9.2.h e 9.3 GDPR), e informare i pazienti;
          </li>
          <li>
            inserire solo i dati necessari, usando i campi previsti ed evitando di riportare nelle note informazioni non
            indispensabili;
          </li>
          <li>
            assegnare ai collaboratori il ruolo adatto, così che vedano solo ciò che serve al loro lavoro, e revocare subito
            gli accessi non più necessari;
          </li>
          <li>
            valutare se serve una valutazione d&apos;impatto (art. 35 GDPR) e rispettare le regole del proprio ordine
            professionale e le norme sulla conservazione della documentazione clinica.
          </li>
        </ul>
        <h3>Impegni del Fornitore</h3>
        <ul>
          <li>trattare questi dati solo per fornire il Servizio, senza mai usarli per altre finalità;</li>
          <li>
            non consultarli, salvo quando strettamente necessario per l&apos;assistenza richiesta dal Cliente o per risolvere
            un malfunzionamento, e tracciare questi accessi;
          </li>
          <li>applicare a questi dati le misure di sicurezza descritte più avanti, cifratura compresa;</li>
          <li>aiutare il Cliente nella valutazione d&apos;impatto, fornendo le informazioni sul Servizio di cui dispone.</li>
        </ul>
        <p>
          Il Servizio è uno strumento gestionale: non è un dispositivo medico e non sostituisce la cartella clinica
          prevista dalle norme di settore.
        </p>
      </>
    ),
  },
  {
    id: 'obblighi',
    title: 'Obblighi del Responsabile',
    body: (
      <>
        <p>Il Fornitore si impegna a:</p>
        <ol>
          <li>
            trattare i dati solo su istruzioni documentate del Cliente, che consistono in questo Accordo, nei termini di
            servizio e nelle impostazioni scelte dal Cliente nel gestionale; se un&apos;istruzione gli sembra contraria alla
            normativa, lo segnala subito;
          </li>
          <li>autorizzare al trattamento solo persone vincolate alla riservatezza e adeguatamente istruite;</li>
          <li>adottare le misure di sicurezza previste dall&apos;art. 32 GDPR e descritte in questo Accordo;</li>
          <li>
            assistere il Cliente nel rispondere alle richieste degli interessati (accesso, rettifica, cancellazione,
            portabilità, ecc.), anche grazie alle funzioni di modifica, eliminazione ed esportazione del Servizio;
          </li>
          <li>
            assistere il Cliente negli obblighi degli artt. 32–36 GDPR (sicurezza, notifica delle violazioni, valutazione
            d&apos;impatto, consultazione preventiva);
          </li>
          <li>
            mettere a disposizione le informazioni necessarie a dimostrare il rispetto di questo Accordo e consentire
            verifiche, come descritto al punto «Verifiche»;
          </li>
          <li>non comunicare né diffondere i dati, salvo obbligo di legge, di cui informa il Cliente se consentito.</li>
        </ol>
      </>
    ),
  },
  {
    id: 'sub-responsabili',
    title: 'Sub-responsabili',
    body: (
      <>
        <p>
          Il Cliente autorizza in via generale il Fornitore ad avvalersi di altri responsabili (sub-responsabili) per
          servizi di hosting e infrastruttura, invio di email, pagamenti e assistenza tecnica. Il Fornitore impone loro, per
          contratto, obblighi di protezione dei dati non inferiori a quelli di questo Accordo e resta responsabile del loro
          operato.
        </p>
        <p>
          L&apos;elenco aggiornato dei sub-responsabili è disponibile su richiesta a {OWNER.email}. Il Fornitore comunica
          via email l&apos;aggiunta o la sostituzione di un sub-responsabile con almeno 30 giorni di preavviso; entro questo
          termine il Cliente può opporsi per motivi legati alla protezione dei dati e, se non si trova una soluzione,
          recedere dal contratto con rimborso della parte di abbonamento non goduta.
        </p>
      </>
    ),
  },
  {
    id: 'trasferimenti',
    title: 'Trasferimenti fuori dall’Unione europea',
    body: (
      <p>
        I dati del gestionale sono conservati nello Spazio economico europeo. Eventuali trasferimenti verso Paesi terzi
        avvengono solo nel rispetto del Capo V del GDPR: decisione di adeguatezza (ad esempio il Data Privacy Framework
        UE–USA, per i fornitori aderenti) oppure clausole contrattuali standard della Commissione europea, con le misure
        supplementari eventualmente necessarie.
      </p>
    ),
  },
  {
    id: 'sicurezza',
    title: 'Misure di sicurezza',
    body: (
      <>
        <p>
          Tenendo conto dello stato dell&apos;arte, dei costi e dei rischi, anche per i dati relativi alla salute, il
          Fornitore applica almeno le seguenti misure tecniche e organizzative:
        </p>
        <div className="lp-legal-table">
          <table>
            <thead>
              <tr>
                <th scope="col">Ambito</th>
                <th scope="col">Misure</th>
              </tr>
            </thead>
            <tbody>
              {SECURITY.map((s) => (
                <tr key={s.area}>
                  <td>{s.area}</td>
                  <td>{s.measures}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="lp-legal-note mt-3">
          Nella versione dimostrativa attualmente pubblicata i dati non lasciano il browser del dispositivo usato: non sono
          trasmessi né conservati dal Fornitore. In questa fase la loro protezione dipende anche dalla sicurezza del
          dispositivo (blocco schermo, aggiornamenti, account del sistema operativo), che è responsabilità del Cliente. Le
          misure su server descritte sopra si applicano al Servizio a pagamento.
        </p>
      </>
    ),
  },
  {
    id: 'violazioni',
    title: 'Violazioni dei dati personali',
    body: (
      <p>
        Il Fornitore informa il Cliente senza ingiustificato ritardo, e comunque entro 48 ore da quando ne viene a
        conoscenza, di qualsiasi violazione che riguardi i dati trattati per suo conto. La comunicazione descrive, per
        quanto noto, la natura della violazione, le categorie e il numero approssimativo di interessati e di dati
        coinvolti, le probabili conseguenze e le misure adottate o proposte, così da consentire al Cliente di notificare
        la violazione al Garante entro 72 ore e, se necessario, di informare gli interessati (artt. 33 e 34 GDPR).
      </p>
    ),
  },
  {
    id: 'verifiche',
    title: 'Verifiche',
    body: (
      <p>
        Il Cliente può verificare il rispetto di questo Accordo chiedendo per iscritto informazioni e documentazione sulle
        misure adottate. Se queste non sono sufficienti, può svolgere, anche tramite un revisore vincolato alla
        riservatezza, una verifica con un preavviso di almeno 30 giorni, in orario lavorativo e senza compromettere la
        sicurezza degli altri clienti. Ciascuna parte sostiene i propri costi.
      </p>
    ),
  },
  {
    id: 'fine',
    title: 'Restituzione e cancellazione dei dati',
    body: (
      <p>
        Alla cessazione del contratto il Cliente può esportare i propri dati per 30 giorni. Trascorso questo periodo il
        Fornitore cancella i dati, comprese le copie, entro i successivi 60 giorni (il tempo di rotazione delle copie di
        sicurezza), salvo che la legge ne imponga la conservazione. Su richiesta il Fornitore conferma per iscritto
        l&apos;avvenuta cancellazione.
      </p>
    ),
  },
  {
    id: 'finali',
    title: 'Responsabilità e disposizioni finali',
    body: (
      <>
        <p>
          Ciascuna parte risponde degli obblighi che il GDPR le attribuisce (art. 82). In caso di contrasto tra questo
          Accordo e i termini di servizio, per quanto riguarda la protezione dei dati prevale questo Accordo.
        </p>
        <p>
          L&apos;Accordo è regolato dalla legge italiana e per le controversie è competente il Foro di {OWNER.foro}. Per
          comunicazioni: {OWNER.email}, PEC {OWNER.pec}.
        </p>
      </>
    ),
  },
];

export default function TrattamentoDatiPage() {
  return (
    <LegalPage
      path="/trattamento-dati/"
      eyebrow="Per le aziende · art. 28 GDPR"
      title="Accordo sul trattamento dei dati"
      intro={
        <p>
          Quando inserisci nel gestionale i dati dei tuoi clienti o pazienti, tu ne sei il titolare e noi li trattiamo per
          tuo conto. Qui trovi le regole che seguiamo, le misure di sicurezza e le attenzioni per i dati sanitari.
        </p>
      }
      sections={sections}
    />
  );
}
