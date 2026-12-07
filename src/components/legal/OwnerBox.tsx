import { OWNER } from './owner';

/** Riquadro con i dati identificativi del titolare / fornitore del servizio. */
export function OwnerBox() {
  return (
    <div className="lp-legal-box">
      <p>
        <strong>{OWNER.ragioneSociale}</strong>
        <br />
        Sede: {OWNER.indirizzo}
        <br />
        Partita IVA: {OWNER.partitaIva}
        <br />
        Email: {OWNER.email}
        <br />
        PEC: {OWNER.pec}
      </p>
    </div>
  );
}
