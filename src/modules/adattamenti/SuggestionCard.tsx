'use client';
import { Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import type { Adaptation } from '@/core/tenant/model';
import { useApp, useRole } from '@/core/tenant/store';
import { can } from '@/core/permissions';
import { Button } from '@/components/ui/button';

/** Suggerimento del motore adattivo, nello stile "evidenziatore". */
export function SuggestionCard({ a }: { a: Adaptation }) {
  const accept = useApp((s) => s.acceptAdaptation);
  const dismiss = useApp((s) => s.dismissAdaptation);
  const allowed = can(useRole(), 'manageConfig');
  return (
    <div className="note-highlight flex flex-col gap-3 rounded-md p-4 sm:flex-row sm:items-center">
      <Sparkles className="hidden h-5 w-5 shrink-0 text-amber-700 sm:block" aria-hidden />
      <div className="flex-1">
        <p className="font-medium">{a.title}</p>
        <p className="mt-0.5 text-sm text-muted-foreground">{a.message}</p>
      </div>
      {allowed ? (
        <div className="flex shrink-0 gap-2">
          <Button
            size="sm"
            onClick={() => {
              accept(a.id);
              toast.success('Configurazione aggiornata', { description: a.title });
            }}
          >
            Applica
          </Button>
          <Button size="sm" variant="ghost" onClick={() => dismiss(a.id)}>
            Non ora
          </Button>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">Solo un amministratore può applicarlo.</p>
      )}
    </div>
  );
}
