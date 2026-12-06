'use client';
/** Renderer dei widget dichiarati nella config (kpi, list, bar, pie, progress). */
import Link from 'next/link';
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { BusinessRecord, WidgetDef } from '@/core/types';
import type { ResolvedConfig } from '@/core/config/resolve';
import { aggregate, applyFilters, groupCount, recordTitle, sortRows } from '@/core/query';
import { FieldValue } from '@/components/entity/format';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getIcon } from '@/lib/icons';
import { cn, formatMoney, formatNumber } from '@/lib/utils';

const CHART_COLORS = ['hsl(var(--primary))', '#5B6472', '#F2C94C', '#0E7490', '#BE185D', '#94A3B8', '#15803D', '#7C3AED'];

export function Widget({ w, cfg, records }: { w: WidgetDef; cfg: ResolvedConfig; records: Record<string, BusinessRecord[]> }) {
  const ent = cfg.entities[w.entity];
  const rows = applyFilters(records[w.entity] ?? [], w.filters);
  const span = { 1: '', 2: 'sm:col-span-2', 3: 'sm:col-span-2 lg:col-span-3', 4: 'sm:col-span-2 lg:col-span-4' }[w.span ?? (w.type === 'kpi' ? 1 : 2)];

  if (!ent)
    return (
      <Card className={cn('p-5 text-sm text-muted-foreground', span)}>
        Widget «{w.title}»: entità «{w.entity}» non disponibile.
      </Card>
    );

  if (w.type === 'kpi') {
    const v = aggregate(rows, w.metric, w.field);
    const Icon = getIcon(w.icon ?? ent.icon);
    const text = w.format === 'money' ? formatMoney(v) : w.format === 'percent' ? `${formatNumber(v)}%` : formatNumber(v);
    return (
      <Card className={cn('p-5', span)}>
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm text-muted-foreground">{w.title}</p>
          <Icon className="h-4 w-4 text-muted-foreground" aria-hidden />
        </div>
        <p className="mt-2 font-display text-3xl font-semibold tabular-nums tracking-tight">{text}</p>
        <Link href={`/app/${w.entity}`} className="mt-1 inline-block text-xs text-primary hover:underline">
          Apri {ent.labelPlural.toLowerCase()}
        </Link>
      </Card>
    );
  }

  const body = (() => {
    if (rows.length === 0) return <p className="py-8 text-center text-sm text-muted-foreground">Nessun dato da mostrare.</p>;
    if (w.type === 'list') {
      const list = sortRows(rows, w.sortBy).slice(0, w.limit ?? 5);
      // il campo di ordinamento (es. data del richiamo) è quello che dà senso all'elenco: va mostrato per primo
      const sortKey = w.sortBy?.replace(/^-/, '');
      const sortField = ent.fields.find((f) => f.key === sortKey && f.key !== ent.titleField);
      const extra = [...(sortField ? [sortField] : []), ...ent.fields.filter((f) => f.showInList && f.key !== ent.titleField && f.key !== sortKey)].slice(0, 2);
      return (
        <ul className="divide-y">
          {list.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 py-2 text-sm">
              <span className="truncate font-medium">{recordTitle(ent, r)}</span>
              <span className="flex shrink-0 items-center gap-3 text-muted-foreground">
                {extra.map((f) => (
                  <span key={f.key} className="tabular-nums">
                    <FieldValue field={f} value={r[f.key]} cfg={cfg} records={records} asBadge={f.key === ent.statusField} />
                  </span>
                ))}
              </span>
            </li>
          ))}
        </ul>
      );
    }
    if (w.type === 'progress') {
      const list = sortRows(rows, w.sortBy).slice(0, w.limit ?? 6);
      return (
        <ul className="grid gap-3">
          {list.map((r) => {
            const pct = Math.max(0, Math.min(100, Number(r[w.field ?? '']) || 0));
            return (
              <li key={r.id} className="text-sm">
                <div className="mb-1 flex justify-between">
                  <span className="truncate">{recordTitle(ent, r)}</span>
                  <span className="tabular-nums text-muted-foreground">{pct}%</span>
                </div>
                <div className="h-2 rounded-full bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                  <div className="h-2 rounded-full bg-primary" style={{ width: `${pct}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      );
    }
    const data = groupCount(rows, w.groupBy ?? ent.statusField ?? ent.titleField);
    if (w.type === 'pie')
      return (
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <div className="h-44 w-44 shrink-0">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={data} dataKey="value" nameKey="name" innerRadius={42} outerRadius={80} paddingAngle={2} stroke="none" isAnimationActive={false}>
                  {data.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="grid gap-1 text-sm">
            {data.map((d, i) => (
              <li key={d.name} className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} aria-hidden />
                {d.name} <span className="tabular-nums text-muted-foreground">{d.value}</span>
              </li>
            ))}
          </ul>
        </div>
      );
    return (
      <div className="h-52">
        <ResponsiveContainer>
          <BarChart data={data} margin={{ left: -20, right: 8 }}>
            <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} tickLine={false} axisLine={false} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
            <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} />
            <Bar dataKey="value" name="Totale" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  })();

  return (
    <Card className={span}>
      <CardHeader className="flex-row items-center justify-between pb-3">
        <CardTitle className="text-base">{w.title}</CardTitle>
        <Link href={`/app/${w.entity}`} className="text-xs text-primary hover:underline">
          Vedi tutti
        </Link>
      </CardHeader>
      <CardContent>{body}</CardContent>
    </Card>
  );
}
