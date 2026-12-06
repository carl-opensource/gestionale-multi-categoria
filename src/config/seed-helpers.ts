/** Helper per seed con date relative a oggi (i dati demo restano sempre "attuali"). */
const pad = (n: number) => String(n).padStart(2, '0');

/** Data ISO (YYYY-MM-DD) spostata di `offset` giorni da oggi. */
export function day(offset = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Datetime locale (YYYY-MM-DDTHH:MM) spostato di `offset` giorni, all'orario indicato. */
export function at(offset: number, time = '09:00'): string {
  return `${day(offset)}T${time}`;
}
