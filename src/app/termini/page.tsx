import Link from 'next/link';
import { LegalPage, type LegalSection } from '@/components/legal/LegalPage';
import { OwnerBox } from '@/components/legal/OwnerBox';
import { legalMetadata } from '@/components/legal/meta';
import { OWNER, SERVICE_NAME } from '@/components/legal/owner';
import { ANNUAL_MONTHS_PAID, EXTRA_USER_MONTHLY, PLANS, PLAN_ORDER, TRIAL_DAYS, euro } from '@/core/billing/plans';

export const metadata = legalMetadata(
  '/termini/',
  'Termini di servizio',
  `Condizioni di utilizzo di ${SERVICE_NAME}: account, prova gratuita di ${TRIAL_DAYS} giorni, abbonamento mensile o annuale, rinnovo, disdetta e responsabilità.`,
);

const sections: LegalSection[] = [
  {
    id: 'oggetto',
    title: 'Chi siamo e oggetto del contratto',
    body: (
      <>
        <p>
          I presenti termini regolano l&apos;uso di <strong>{SERVICE_NAME}</strong> (il «Servizio»), un gestionale in
          abbonamento, utilizzabile da browser e installabile su telefono e computer, che si configura in base al settore di
          attività scelto: schede, agenda, documenti, indicatori e automazioni.
        </p>
        <p>Il Servizio è fornito da:</p>
        <OwnerBox />
        <p>
          (di seguito il «Fornitore»). Chi crea un account e utilizza il Servizio per la propria attività è il «Cliente».
          Creando un account o attivando un abbonamento il Cliente dichiara di aver letto e accettato questi termini,
          l&apos;<Link href="/privacy/">informativa privacy</Link> e l&apos;
          <Link href="/trattamento-dati/">accordo sul trattamento dei dati</Link>, che ne fa parte integrante.
        </p>
      </>
    ),
  },
  {
    id: 'destinatari',
    title: 'A chi è rivolto il Servizio',
    body: (
      <p>
        Il Servizio è pensato per imprese, professionisti, studi e associazioni che lo usano nell&apos;ambito della propria
        attività. Il Cliente dichiara di agire per scopi imprenditoriali o professionali. Se il Cliente è invece un
        consumatore ai sensi del Codice del Consumo (d.lgs. 206/2005), restano ferme le tutele inderogabili previste in suo
        favore, comprese quelle indicate al punto «Diritto di recesso».
      </p>
    ),
  },
  {
    id: 'account',
    title: 'Account, utenti e credenziali',
    body: (
      <>
        <ul>
          <li>Per usare il Servizio il Cliente crea un account indicando dati veritieri e aggiornati.</li>
          <li>
            Il Cliente può creare utenti per i propri collaboratori con ruoli diversi (amministratore, operatore,
            visualizzatore), nei limiti previsti dal piano scelto, ed è responsabile del loro operato.
          </li>
          <li>
            Le credenziali sono personali: il Cliente le custodisce con cura e avvisa subito il Fornitore se sospetta un uso
            non autorizzato.
          </li>
          <li>
            Il Cliente risponde di tutte le attività svolte con le credenziali del proprio account, salvo che dimostri un
            accesso illecito non imputabile a sua negligenza.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'prova',
    title: `Prova gratuita di ${TRIAL_DAYS} giorni`,
    body: (
      <>
        <p>
          Alla creazione dell&apos;azienda il Cliente può usare il Servizio gratuitamente per <strong>{TRIAL_DAYS} giorni</strong>,
          con tutte le funzioni del piano scelto. Per la prova non è richiesta la carta di credito.
        </p>
        <p>
          Al termine della prova l&apos;abbonamento <strong>non si attiva in automatico</strong>: per continuare il Cliente
          sceglie un piano e un metodo di pagamento. Se non attiva l&apos;abbonamento, l&apos;accesso alle funzioni viene
          limitato e il Cliente può comunque esportare i propri dati per almeno 30 giorni, trascorsi i quali i dati possono
          essere cancellati.
        </p>
      </>
    ),
  },
  {
    id: 'piani',
    title: 'Piani, prezzi e fatturazione',
    body: (
      <>
        <p>I piani disponibili e i relativi prezzi, tutti <strong>IVA esclusa</strong>, sono:</p>
        <div className="lp-legal-table">
          <table>
            <thead>
              <tr>
                <th scope="col">Piano</th>
                <th scope="col">Pagamento mensile</th>
                <th scope="col">Pagamento annuale</th>
                <th scope="col">Utenti inclusi</th>
              </tr>
            </thead>
            <tbody>
              {PLAN_ORDER.map((id) => {
                const p = PLANS[id];
                return (
                  <tr key={id}>
                    <td>{p.name}</td>
                    <td>{euro(p.monthly)} al mese</td>
                    <td>{euro(p.monthly * ANNUAL_MONTHS_PAID)} all&apos;anno</td>
                    <td>{p.users}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <ul className="mt-3">
          <li>
            Con il pagamento annuale si pagano {ANNUAL_MONTHS_PAID} mensilità su 12. Ogni utente oltre quelli inclusi costa{' '}
            {euro(EXTRA_USER_MONTHLY)} al mese, IVA esclusa.
          </li>
          <li>
            Il prezzo non dipende dal settore scelto: per ogni settore viene indicato un piano consigliato, ma il Cliente può
            scegliere liberamente qualsiasi piano e cambiarlo in seguito.
          </li>
          <li>
            Il corrispettivo si paga in anticipo per ciascun periodo (mese o anno). La fattura elettronica viene emessa ai
            dati di fatturazione indicati dal Cliente, che è responsabile della loro correttezza.
          </li>
          <li>
            In caso di passaggio a un piano superiore la differenza è calcolata in proporzione ai giorni restanti del periodo
            in corso; il passaggio a un piano inferiore ha effetto dal periodo successivo.
          </li>
          <li>
            Il Fornitore può modificare i prezzi con un preavviso di almeno 30 giorni via email. Le modifiche valgono dal
            rinnovo successivo; il Cliente che non le accetta può disdire prima del rinnovo.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'rinnovo',
    title: 'Durata, rinnovo e disdetta',
    body: (
      <>
        <p>
          L&apos;abbonamento dura un mese o un anno, secondo il ciclo scelto, e si <strong>rinnova automaticamente</strong> per
          un periodo di pari durata, salvo disdetta.
        </p>
        <ul>
          <li>
            Il Cliente può disdire in qualsiasi momento dalla sezione «Abbonamento» del gestionale o scrivendo a{' '}
            {OWNER.email}. La disdetta ha effetto alla fine del periodo già pagato, fino al quale il Servizio resta
            utilizzabile.
          </li>
          <li>
            Per gli abbonamenti annuali il Fornitore invia un promemoria via email almeno 15 giorni prima del rinnovo.
          </li>
          <li>Salvo quanto previsto al punto successivo, gli importi dei periodi già iniziati non sono rimborsabili.</li>
          <li>
            Dopo la cessazione il Cliente può esportare i propri dati per 30 giorni; poi i dati vengono cancellati come
            descritto nell&apos;<Link href="/trattamento-dati/">accordo sul trattamento dei dati</Link>.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'recesso',
    title: 'Diritto di recesso',
    body: (
      <>
        <p>
          Il Servizio è rivolto a professionisti e imprese, ai quali non si applica il diritto di recesso previsto dal Codice
          del Consumo: resta comunque la possibilità di disdire in ogni momento con effetto a fine periodo.
        </p>
        <p>
          Se il Cliente è un consumatore, può recedere entro <strong>14 giorni</strong> dalla sottoscrizione
          dell&apos;abbonamento a pagamento senza indicarne il motivo, comunicandolo a {OWNER.email} o a {OWNER.pec}. Se ha
          chiesto espressamente di iniziare a usare il Servizio durante questo periodo, gli viene rimborsato l&apos;importo
          pagato al netto della quota proporzionale al servizio già fruito. Il rimborso avviene entro 14 giorni con lo
          stesso mezzo di pagamento usato.
        </p>
      </>
    ),
  },
  {
    id: 'uso',
    title: 'Uso consentito',
    body: (
      <>
        <p>Il Cliente si impegna a non:</p>
        <ul>
          <li>usare il Servizio per attività illecite o per conservare contenuti illeciti;</li>
          <li>inserire dati personali di terzi senza averne titolo o senza un&apos;adeguata base giuridica;</li>
          <li>tentare di accedere ad account o dati altrui, aggirare le misure di sicurezza o sovraccaricare il Servizio;</li>
          <li>rivendere o cedere a terzi l&apos;accesso al Servizio senza il consenso scritto del Fornitore.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'dati',
    title: 'Dati del Cliente',
    body: (
      <>
        <p>
          I dati inseriti dal Cliente (anagrafiche, appuntamenti, documenti, ecc.) restano di sua proprietà. Per i dati
          personali dei suoi clienti il Cliente è titolare del trattamento e il Fornitore agisce come responsabile, secondo
          l&apos;<Link href="/trattamento-dati/">accordo sul trattamento dei dati</Link> (art. 28 GDPR).
        </p>
        <p>
          Il Cliente può esportare in ogni momento elenchi e report in Excel e PDF. Il Cliente resta responsabile della
          correttezza dei dati inseriti e dei documenti fiscali che emette usando il Servizio.
        </p>
        <p className="lp-legal-note">
          Nella versione dimostrativa attualmente pubblicata i dati restano nel browser del dispositivo usato e non vengono
          inviati al Fornitore: se si cancellano i dati del browser, i dati del gestionale vanno persi. Si consiglia di
          esportarli regolarmente.
        </p>
      </>
    ),
  },
  {
    id: 'disponibilita',
    title: 'Disponibilità, aggiornamenti e assistenza',
    body: (
      <>
        <p>
          Il Fornitore si impegna a mantenere il Servizio disponibile con continuità, salvo interventi di manutenzione
          (annunciati quando possibile con anticipo) e cause non dipendenti dalla sua volontà, come guasti di fornitori di
          rete o di hosting.
        </p>
        <p>
          Il Servizio viene aggiornato e migliorato nel tempo. Il Fornitore può modificare o sostituire singole funzioni
          purché non venga ridotto in modo sostanziale quanto incluso nel piano pagato; in quel caso il Cliente può recedere
          con rimborso della parte di abbonamento non goduta.
        </p>
        <p>L&apos;assistenza è fornita via email all&apos;indirizzo {OWNER.email}, nei giorni lavorativi.</p>
      </>
    ),
  },
  {
    id: 'proprieta',
    title: 'Proprietà intellettuale',
    body: (
      <p>
        Il marchio, l&apos;aspetto grafico e i contenuti del Servizio appartengono al Fornitore o ai rispettivi titolari. Il
        codice sorgente del progetto è pubblicato su GitHub con la licenza indicata nel relativo repository, che ne regola
        l&apos;uso. L&apos;abbonamento concede al Cliente un diritto di uso del Servizio non esclusivo e non cedibile, per la
        durata del contratto.
      </p>
    ),
  },
  {
    id: 'responsabilita',
    title: 'Limitazione di responsabilità',
    body: (
      <>
        <ul>
          <li>
            Il Servizio è uno strumento di organizzazione: indicatori, promemoria e suggerimenti non sostituiscono le
            valutazioni professionali, fiscali, sanitarie o legali del Cliente.
          </li>
          <li>
            Salvo dolo o colpa grave, il Fornitore non risponde di danni indiretti, mancato guadagno o perdita di dati non
            esportati dal Cliente.
          </li>
          <li>
            Salvo dolo o colpa grave, la responsabilità complessiva del Fornitore non supera l&apos;importo pagato dal Cliente
            nei 12 mesi precedenti il fatto che l&apos;ha causata.
          </li>
          <li>Restano ferme le tutele inderogabili previste dalla legge, in particolare a favore dei consumatori.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'sospensione',
    title: 'Sospensione e risoluzione',
    body: (
      <p>
        In caso di mancato pagamento o di violazione grave di questi termini, il Fornitore può sospendere l&apos;accesso dopo
        un avviso via email con almeno 7 giorni per rimediare, salvo i casi urgenti in cui la sospensione serve a proteggere
        la sicurezza del Servizio o i dati di altri clienti. Se la violazione persiste, il contratto si risolve ai sensi
        dell&apos;art. 1456 c.c.; il Cliente conserva il diritto di esportare i propri dati per 30 giorni.
      </p>
    ),
  },
  {
    id: 'modifiche',
    title: 'Modifiche ai termini',
    body: (
      <p>
        Il Fornitore può aggiornare questi termini, ad esempio per cambiamenti normativi o del Servizio. Le modifiche
        rilevanti vengono comunicate via email con almeno 30 giorni di anticipo e valgono dal rinnovo successivo. Se il
        Cliente non le accetta, può disdire prima della loro entrata in vigore.
      </p>
    ),
  },
  {
    id: 'legge',
    title: 'Legge applicabile e foro competente',
    body: (
      <>
        <p>
          Questi termini sono regolati dalla <strong>legge italiana</strong>. Per ogni controversia con Clienti professionisti o
          imprese è competente in via esclusiva il <strong>Foro di {OWNER.foro}</strong>. Se il Cliente è un consumatore, è
          competente il foro del suo luogo di residenza o domicilio.
        </p>
        <p>
          Il consumatore può inoltre ricorrere alle procedure di risoluzione alternativa delle controversie previste dal
          Codice del Consumo.
        </p>
      </>
    ),
  },
  {
    id: 'contatti',
    title: 'Contatti',
    body: (
      <p>
        Per domande su questi termini scrivi a {OWNER.email}. Per comunicazioni con valore legale usa la PEC {OWNER.pec}.
      </p>
    ),
  },
];

export default function TerminiPage() {
  return (
    <LegalPage
      path="/termini/"
      eyebrow="Note legali"
      title="Termini di servizio"
      intro={
        <p>
          Le regole per usare {SERVICE_NAME}: come funzionano prova gratuita, abbonamento, rinnovo e disdetta, e cosa ci
          impegniamo a garantire.
        </p>
      }
      sections={sections}
    />
  );
}
