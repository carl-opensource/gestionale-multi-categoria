import { Check, Copy, Download, FileText, Scissors, Utensils, HardHat, Sparkles, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

function Tag({ icon: Icon, children, dark }: { icon: typeof Check; children: React.ReactNode; dark?: boolean }) {
  return (
    <span
      className={cn(
        'mb-4 inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium',
        dark ? 'bg-white/10 text-white/80' : 'bg-white text-[#3f3f46] shadow-[inset_0_-2px_0_#ececec,0_1px_2px_rgb(0_0_0/.08)]',
      )}
    >
      <Icon className={cn('h-3.5 w-3.5', dark ? 'text-[#6ee7c8]' : 'text-[#0f6b5c]')} aria-hidden />
      {children}
    </span>
  );
}

const TABLES = [
  { n: 1, s: 'free' },
  { n: 2, s: 'busy' },
  { n: 3, s: 'busy' },
  { n: 4, s: 'bill' },
  { n: 5, s: 'free' },
  { n: 6, s: 'busy' },
  { n: 7, s: 'free' },
  { n: 8, s: 'bill' },
  { n: 9, s: 'busy' },
  { n: 10, s: 'free' },
] as const;

const TABLE_STYLE = {
  free: 'bg-white text-[#52525b] border border-black/10',
  busy: 'bg-[#0f6b5c] text-white shadow-[inset_0_-3px_0_rgb(0_0_0/.2)]',
  bill: 'bg-[#272727] text-white shadow-[inset_0_-3px_0_#080808]',
};

/** Bento: ogni cella è una mini-interfaccia reale del prodotto, non un'icona. */
export function Bento() {
  return (
    <div className="lp-bento" data-reveal>
      {/* Sala */}
      <article className="lp-sheen lp-cell" style={{ gridColumn: 'span 4' }}>
        <Tag icon={Utensils}>Ristorazione</Tag>
        <div className="lp-mini">
          <div className="grid w-full gap-4 sm:grid-cols-[minmax(0,1fr)_200px]">
            <div className="grid grid-cols-5 gap-2.5">
              {TABLES.map((t) => (
                <div
                  key={t.n}
                  className={cn('grid aspect-square place-items-center rounded-2xl text-[13px] font-semibold', TABLE_STYLE[t.s])}
                >
                  T{t.n}
                </div>
              ))}
            </div>
            <div className="lp-panel grid content-start gap-2 p-3 text-[12px]">
              <p className="font-medium text-[#3f3f46]">Comanda tavolo 3</p>
              {['Tagliere misto', 'Carbonara ×2', 'Tiramisù'].map((x, i) => (
                <p key={x} className="flex items-center justify-between text-[#52525b]">
                  {x}
                  <span className={cn('rounded-full px-1.5 py-0.5 text-[10.5px]', i === 0 ? 'bg-[#e7f3ef] text-[#0f6b5c]' : 'bg-[#f4f4f5] text-[#71717a]')}>
                    {i === 0 ? 'servito' : 'in cucina'}
                  </span>
                </p>
              ))}
            </div>
          </div>
        </div>
        <h3>Ogni mestiere ha il suo cruscotto</h3>
        <p className="lp-cell-copy">La sala con i tavoli per un ristorante, l&apos;agenda delle poltrone per un salone, i cantieri per un&apos;impresa edile.</p>
      </article>

      {/* Agenda */}
      <article className="lp-sheen lp-cell" style={{ gridColumn: 'span 2' }}>
        <Tag icon={Scissors}>Parrucchieri</Tag>
        <div className="lp-mini">
          <div className="grid w-full gap-2">
            {[
              ['09:00', 'Piega, Giulia R.', 'w-[60%]'],
              ['10:30', 'Colore, Marta B.', 'w-[85%]'],
              ['12:00', 'Taglio uomo, Luca', 'w-[40%]'],
            ].map(([h, l, w], i) => (
              <div key={h} className="flex items-center gap-3 text-[12px]">
                <span className="w-10 shrink-0 tabular-nums text-[#71717a]">{h}</span>
                <span className={cn('truncate rounded-lg px-2.5 py-2', w, i === 1 ? 'bg-[#0f6b5c] text-white' : 'lp-panel text-[#3f3f46]')}>{l}</span>
              </div>
            ))}
          </div>
        </div>
        <h3>Agenda che parla la tua lingua</h3>
        <p className="lp-cell-copy">Appuntamenti, sedute, consegne o richiami: l&apos;agenda legge le date giuste per il tuo settore.</p>
      </article>

      {/* Cantieri */}
      <article className="lp-sheen lp-cell" style={{ gridColumn: 'span 2' }}>
        <Tag icon={HardHat}>Edilizia</Tag>
        <div className="lp-mini">
          <div className="grid w-full gap-3">
            {[
              ['Villa Rossi', 72],
              ['Bagno via Po', 45],
              ['Tetto Bianchi', 90],
            ].map(([n, p]) => (
              <div key={n as string} className="text-[12px]">
                <div className="mb-1 flex justify-between text-[#3f3f46]">
                  <span>{n}</span>
                  <span className="tabular-nums text-[#71717a]">{p}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#e4e4e7]">
                  <div className="lp-bar-fill h-full rounded-full bg-[#0f6b5c]" style={{ width: `${p}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <h3>Avanzamento a colpo d&apos;occhio</h3>
        <p className="lp-cell-copy">Cantieri, commesse, interventi: sai dove sei senza aprire un foglio Excel.</p>
      </article>

      {/* Adattivo */}
      <article className="lp-sheen-dark lp-cell lp-leak" style={{ gridColumn: 'span 2' }}>
        <Tag icon={Sparkles} dark>
          Configurazione adattiva
        </Tag>
        <div className="lp-mini">
          <div className="lp-panel w-full p-3.5 text-[12.5px] leading-relaxed text-white/80">
            Il <span className="rounded bg-[#f2c94c] px-1 font-semibold text-[#09090b]">61%</span> dei tuoi preventivi resta senza
            risposta dopo 7 giorni.
            <div className="mt-3 flex gap-2">
              <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-[#09090b]">Attiva promemoria</span>
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] text-white/70">Ignora</span>
            </div>
          </div>
        </div>
        <h3>Si adatta a come lavori</h3>
        <p className="lp-cell-copy">Osserva l&apos;uso, propone modifiche e ti spiega sempre perché. Decidi tu.</p>
      </article>

      {/* Documenti */}
      <article className="lp-sheen lp-cell" style={{ gridColumn: 'span 2' }}>
        <Tag icon={FileText}>Documenti</Tag>
        <div className="lp-mini">
          <div className="relative w-full">
            <div className="absolute inset-x-6 -top-2 h-full rounded-xl bg-white/60 shadow-sm" aria-hidden />
            <div className="lp-panel relative p-3.5 text-[11.5px] text-[#52525b]">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="font-semibold text-[#09090b]">Preventivo n. 24</span>
                <span className="rounded-full bg-[#e7f3ef] px-2 py-0.5 text-[10.5px] text-[#0f6b5c]">PDF</span>
              </div>
              {[
                ['Sopralluogo', '€ 80'],
                ['Materiali', '€ 1.240'],
                ['Manodopera', '€ 960'],
              ].map(([a, b]) => (
                <p key={a} className="flex justify-between border-b border-dashed border-black/10 py-1">
                  <span>{a}</span>
                  <span className="tabular-nums">{b}</span>
                </p>
              ))}
              <p className="flex justify-between pt-1.5 font-semibold text-[#09090b]">
                <span>Totale IVA incl.</span>
                <span className="tabular-nums">€ 2.782</span>
              </p>
            </div>
          </div>
        </div>
        <h3>Preventivi, fatture, ricevute</h3>
        <p className="lp-cell-copy">Modelli già pronti per il tuo settore, esportabili in PDF ed Excel.</p>
      </article>

      {/* Impostazioni su un'altra sede */}
      <article className="lp-sheen-dark lp-cell" style={{ gridColumn: 'span 3' }}>
        <Tag icon={Copy} dark>
          Più sedi
        </Tag>
        <div className="lp-mini">
          <div className="grid w-full items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
            <div className="lp-panel p-3.5 text-[12.5px]">
              <p className="text-white/50">Sede di Parma</p>
              <p className="mt-0.5 font-medium text-white">Trattoria da Mario</p>
              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-[#09090b]">
                <Download className="h-3 w-3" aria-hidden /> Salva impostazioni
              </span>
            </div>
            <div className="lp-panel flex items-center gap-2 justify-self-center px-3 py-2 text-[11.5px] text-white/80">
              <FileText className="h-4 w-4 text-[#6ee7c8]" aria-hidden />
              impostazioni
            </div>
            <div className="lp-panel p-3.5 text-[12.5px]">
              <p className="text-white/50">Sede di Reggio</p>
              <p className="mt-0.5 font-medium text-white">Trattoria da Mario 2</p>
              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#0f6b5c] px-2.5 py-1 text-[11px] font-medium text-white">
                <Check className="h-3 w-3" aria-hidden /> Impostazioni caricate
              </span>
            </div>
          </div>
        </div>
        <h3>Apri una nuova sede in un minuto</h3>
        <p className="lp-cell-copy">Salvi le impostazioni in un file e le carichi sull&apos;altra sede: stessi menu, campi e automazioni. I clienti restano dove sono.</p>
      </article>

      {/* Ruoli */}
      <article className="lp-sheen lp-cell" style={{ gridColumn: 'span 3' }}>
        <Tag icon={ShieldCheck}>Utenti e ruoli</Tag>
        <div className="lp-mini">
          <div className="grid w-full gap-2">
            {[
              ['Amministratore', 'Tutto, incluse impostazioni e utenti', true],
              ['Operatore', 'Crea e modifica i dati di ogni giorno', true],
              ['Visualizzatore', 'Consulta senza modificare', false],
            ].map(([r, d, on]) => (
              <div key={r as string} className="lp-panel flex items-center gap-3 px-3.5 py-2.5 text-[12.5px]">
                <span className={cn('grid h-7 w-7 shrink-0 place-items-center rounded-full', on ? 'bg-[#0f6b5c] text-white' : 'bg-[#f4f4f5] text-[#a1a1aa]')}>
                  <Check className="h-3.5 w-3.5" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block font-medium text-[#09090b]">{r}</span>
                  <span className="block truncate text-[#71717a]">{d}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
        <h3>Ognuno vede quello che gli serve</h3>
        <p className="lp-cell-copy">Tre ruoli pronti per titolare, collaboratori e consulenti.</p>
      </article>
    </div>
  );
}
