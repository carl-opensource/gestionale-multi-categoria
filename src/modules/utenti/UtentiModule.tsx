'use client';
import { useState } from 'react';
import { Trash2, UserCog, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import type { ModuleProps } from '@/core/modules/registry';
import type { Role } from '@/core/tenant/model';
import { useApp, useRole } from '@/core/tenant/store';
import { can, ROLE_DESCRIPTIONS, ROLE_LABELS } from '@/core/permissions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, NativeSelect } from '@/components/ui/input';
import { PageHeader } from '@/components/ui/states';
import { uid } from '@/lib/utils';

export default function UtentiModule(_: ModuleProps) {
  const tenant = useApp((s) => s.tenant)!;
  const user = useApp((s) => s.user);
  const mutate = useApp((s) => s.mutate);
  const allowed = can(useRole(), 'manageUsers');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('operatore');

  function add(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return toast.error('Inserisci nome ed email validi.');
    if (tenant.members.some((m) => m.email.toLowerCase() === email.toLowerCase())) return toast.error('Questa email è già nel team.');
    mutate((d) => {
      d.members.push({ id: uid('m'), name: name.trim(), email: email.trim().toLowerCase(), role });
    });
    toast.success(`${name} aggiunto come ${ROLE_LABELS[role]}`);
    setName('');
    setEmail('');
  }

  return (
    <div>
      <PageHeader icon={<UserCog />} title="Utenti e ruoli" description="Chi lavora nel gestionale e cosa può fare." />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/50 text-left">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Nome</th>
                  <th className="px-4 py-2.5 font-medium">Email</th>
                  <th className="px-4 py-2.5 font-medium">Ruolo</th>
                  <th className="w-10" aria-label="Azioni" />
                </tr>
              </thead>
              <tbody>
                {tenant.members.map((m) => {
                  const isOwner = m.userId === tenant.ownerId;
                  return (
                    <tr key={m.id} className="border-b last:border-0">
                      <td className="px-4 py-2.5 font-medium">
                        {m.name}
                        {m.userId === user?.id && <span className="ml-2 text-xs text-muted-foreground">(tu)</span>}
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground">{m.email}</td>
                      <td className="px-4 py-2.5">
                        <NativeSelect
                          aria-label={`Ruolo di ${m.name}`}
                          className="h-8 w-44"
                          value={m.role}
                          disabled={!allowed || isOwner}
                          onChange={(e) =>
                            mutate((d) => {
                              const x = d.members.find((y) => y.id === m.id);
                              if (x) x.role = e.target.value as Role;
                            })
                          }
                        >
                          {(Object.keys(ROLE_LABELS) as Role[]).map((r) => (
                            <option key={r} value={r}>
                              {ROLE_LABELS[r]}
                            </option>
                          ))}
                        </NativeSelect>
                      </td>
                      <td className="px-2">
                        {allowed && !isOwner && (
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Rimuovi ${m.name}`}
                            onClick={() => {
                              mutate((d) => {
                                d.members = d.members.filter((y) => y.id !== m.id);
                              });
                              toast.success(`${m.name} rimosso dal team`);
                            }}
                          >
                            <Trash2 className="text-muted-foreground" />
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
        <div className="grid content-start gap-6">
          {allowed && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Aggiungi al team</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={add} className="grid gap-3">
                  <div className="grid gap-1.5">
                    <Label htmlFor="m-name">Nome</Label>
                    <Input id="m-name" value={name} onChange={(e) => setName(e.target.value)} />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="m-email">Email</Label>
                    <Input id="m-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="m-role">Ruolo</Label>
                    <NativeSelect id="m-role" value={role} onChange={(e) => setRole(e.target.value as Role)}>
                      {(Object.keys(ROLE_LABELS) as Role[]).map((r) => (
                        <option key={r} value={r}>
                          {ROLE_LABELS[r]}
                        </option>
                      ))}
                    </NativeSelect>
                  </div>
                  <Button type="submit">
                    <UserPlus /> Aggiungi
                  </Button>
                  <p className="text-xs text-muted-foreground">Nella demo i membri non ricevono inviti: usa «Vedi come» in alto per provare i loro permessi.</p>
                </form>
              </CardContent>
            </Card>
          )}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Cosa può fare ogni ruolo</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-3 text-sm">
                {(Object.keys(ROLE_LABELS) as Role[]).map((r) => (
                  <div key={r}>
                    <dt className="font-medium">{ROLE_LABELS[r]}</dt>
                    <dd className="text-muted-foreground">{ROLE_DESCRIPTIONS[r]}</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
