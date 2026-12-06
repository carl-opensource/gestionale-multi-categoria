/**
 * Export PDF (jsPDF + autotable) ed Excel (SheetJS), caricati on-demand.
 */
import type { BusinessRecord, DocLine } from '@/core/types';
import type { ResolvedConfig } from '@/core/config/resolve';
import type { CompanyProfile } from '@/core/tenant/model';
import { docTotals, recordTitle } from '@/core/query';
import { formatFieldText } from '@/components/entity/format';
import { formatDate, formatMoney, slugify } from '@/lib/utils';

const clean = (s: string) => s.replace(/[\u202F\u00A0]/g, ' ');
const money = (n: number) => clean(formatMoney(n));

function hexToRgb(hex: string): [number, number, number] {
  const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex) ?? ['', '0f', '6b', '5c'];
  return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
}

async function pdfLib() {
  const [{ jsPDF }, autoTable] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
  return { jsPDF, autoTable: autoTable.default };
}

function header(doc: import('jspdf').jsPDF, profile: CompanyProfile, title: string) {
  const [r, g, b] = hexToRgb(profile.brandColor);
  doc.setFillColor(r, g, b);
  doc.rect(0, 0, 210, 4, 'F');
  let x = 14;
  if (profile.logo?.startsWith('data:image/png') || profile.logo?.startsWith('data:image/jpeg')) {
    try {
      doc.addImage(profile.logo, profile.logo.includes('png') ? 'PNG' : 'JPEG', 14, 10, 18, 18);
      x = 36;
    } catch {
      /* logo non supportato: si prosegue senza */
    }
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(r, g, b);
  doc.text(profile.name, x, 16);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(90);
  const lines = [
    [profile.address, profile.city].filter(Boolean).join(', '),
    [profile.vat && `P.IVA ${profile.vat}`, profile.fiscalCode && `C.F. ${profile.fiscalCode}`].filter(Boolean).join('   '),
    [profile.email, profile.phone].filter(Boolean).join('   '),
  ].filter(Boolean);
  lines.forEach((l, i) => doc.text(l, x, 21 + i * 4));
  doc.setTextColor(20);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 196, 16, { align: 'right' });
  doc.setFont('helvetica', 'normal');
}

/** PDF di un documento (preventivo, fattura, ricevuta, …). */
export async function documentPdf(d: BusinessRecord, cfg: ResolvedConfig, profile: CompanyProfile, records: Record<string, BusinessRecord[]>) {
  const { jsPDF, autoTable } = await pdfLib();
  const doc = new jsPDF();
  const tpl = cfg.documents.find((t) => t.id === d.template);
  const kind = String(d.tipo ?? 'documento');
  header(doc, profile, `${kind.charAt(0).toUpperCase() + kind.slice(1)} n. ${d.numero ?? ''}`);
  doc.setFontSize(10);
  doc.text(`Data: ${formatDate(d.data)}`, 196, 22, { align: 'right' });
  if (tpl) doc.text(tpl.name, 196, 27, { align: 'right' });

  const cliente = (records.clienti ?? []).find((c) => c.id === d.cliente);
  if (cliente) {
    doc.setFontSize(9);
    doc.setTextColor(110);
    doc.text(cfg.entities.clienti.label, 120, 42);
    doc.setTextColor(20);
    doc.setFontSize(11);
    doc.text(recordTitle(cfg.entities.clienti, cliente), 120, 48);
    doc.setFontSize(9);
    [cliente.indirizzo, cliente.citta, cliente.piva && `P.IVA/CF ${cliente.piva}`, cliente.email]
      .filter(Boolean)
      .forEach((l, i) => doc.text(String(l), 120, 53 + i * 4.5));
  }

  const lines = (Array.isArray(d.righe) ? d.righe : []) as DocLine[];
  autoTable(doc, {
    startY: 75,
    head: [['Descrizione', 'Q.tà', 'Prezzo', 'Totale']],
    body: lines.map((l) => [l.descrizione, String(l.quantita), money(l.prezzo), money(l.quantita * l.prezzo)]),
    theme: 'striped',
    headStyles: { fillColor: hexToRgb(profile.brandColor) },
    columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'right' } },
    styles: { fontSize: 9 },
  });
  const t = docTotals(d);
  // @ts-expect-error lastAutoTable è aggiunto dal plugin
  let y = (doc.lastAutoTable?.finalY ?? 100) + 8;
  doc.setFontSize(10);
  ([['Imponibile', t.imponibile], [`IVA ${t.ivaRate}%`, t.iva]] as const).forEach(([label, v]) => {
    doc.text(label, 150, y);
    doc.text(money(v), 196, y, { align: 'right' });
    y += 6;
  });
  doc.setFont('helvetica', 'bold');
  doc.text('Totale', 150, y + 1);
  doc.text(money(t.totale), 196, y + 1, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  if (d.note) {
    doc.setFontSize(9);
    doc.setTextColor(90);
    doc.text(doc.splitTextToSize(String(d.note), 120), 14, y + 14);
  }
  doc.setFontSize(8);
  doc.setTextColor(140);
  doc.text('Documento generato con Gestionale Multi-Categoria (demo, non valido ai fini fiscali).', 14, 287);
  doc.save(`${d.numero ?? 'documento'}.pdf`);
}

/** Tabella di un'entità → righe testuali leggibili. */
export function entityTable(entity: string, cfg: ResolvedConfig, records: Record<string, BusinessRecord[]>) {
  const ent = cfg.entities[entity];
  const fields = ent.fields;
  const rows = (records[entity] ?? []).map((r) => fields.map((f) => clean(formatFieldText(f, r[f.key], cfg, records))));
  return { title: cfg.modules.find((m) => m.id === entity)?.label ?? ent.labelPlural, head: fields.map((f) => f.label), rows };
}

export async function tablesPdf(title: string, profile: CompanyProfile, tables: { title: string; head: string[]; rows: string[][] }[], summary?: [string, string][]) {
  const { jsPDF, autoTable } = await pdfLib();
  const doc = new jsPDF({ orientation: 'landscape' });
  header(doc, profile, title);
  let y = 36;
  doc.setFontSize(9);
  doc.text(`Generato il ${new Date().toLocaleString('it-IT')}`, 14, y);
  y += 6;
  if (summary?.length) {
    autoTable(doc, { startY: y, head: [['Indicatore', 'Valore']], body: summary, theme: 'grid', styles: { fontSize: 9 }, headStyles: { fillColor: hexToRgb(profile.brandColor) }, tableWidth: 120 });
    // @ts-expect-error plugin
    y = doc.lastAutoTable.finalY + 10;
  }
  for (const t of tables) {
    if (y > 170) {
      doc.addPage();
      y = 16;
    }
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(t.title, 14, y);
    doc.setFont('helvetica', 'normal');
    autoTable(doc, { startY: y + 3, head: [t.head], body: t.rows.length ? t.rows : [['Nessun dato']], styles: { fontSize: 8 }, headStyles: { fillColor: hexToRgb(profile.brandColor) } });
    // @ts-expect-error plugin
    y = doc.lastAutoTable.finalY + 10;
  }
  doc.save(`${slugify(title)}-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export async function tablesXlsx(filename: string, tables: { title: string; head: string[]; rows: string[][] }[]) {
  const XLSX = await import('xlsx');
  const wb = XLSX.utils.book_new();
  const used = new Set<string>();
  for (const t of tables) {
    let name = t.title.replace(/[\\/?*[\]:]/g, ' ').slice(0, 31) || 'Foglio';
    while (used.has(name)) name = name.slice(0, 28) + '_' + used.size;
    used.add(name);
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([t.head, ...t.rows]), name);
  }
  XLSX.writeFile(wb, filename);
}
