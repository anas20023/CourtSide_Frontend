'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { apiFetch } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type Court = { id: string; name: string; area: string; address: string; isActive: boolean; priceMinor: number; provider: { name: string } };
export function AdminCourtsPanel() {
  const [courts, setCourts] = useState<Court[]>([]);
  const load = async () => { try { setCourts(await apiFetch<Court[]>('/courts?page=1&pageSize=50')); } catch (error) { toast.error(error instanceof Error ? error.message : 'Unable to load courts.'); } };
  useEffect(() => { void load(); }, []);
  async function toggle(court: Court) { try { await apiFetch(`/courts/${court.id}`, { method: 'PATCH', body: JSON.stringify({ isActive: !court.isActive }) }); toast.success(court.isActive ? 'Court unpublished.' : 'Court published.'); await load(); } catch (error) { toast.error(error instanceof Error ? error.message : 'Unable to update court.'); } }
  return <Card><CardHeader><p className="text-xs font-semibold text-muted-foreground">Platform inventory</p><CardTitle className="mt-1">Court and turf management</CardTitle></CardHeader><CardContent className="p-0"><Table><TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Provider</TableHead><TableHead>Area</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader><TableBody>{courts.map((court) => <TableRow key={court.id}><TableCell><p className="font-semibold">{court.name}</p><p className="text-xs text-muted-foreground">{court.address}</p></TableCell><TableCell>{court.provider?.name ?? '—'}</TableCell><TableCell>{court.area}</TableCell><TableCell><Badge>{court.isActive ? 'PUBLISHED' : 'HIDDEN'}</Badge></TableCell><TableCell className="text-right"><Button size="sm" variant={court.isActive ? 'danger' : 'success'} onClick={() => void toggle(court)}>{court.isActive ? 'Unpublish' : 'Publish'}</Button></TableCell></TableRow>)}</TableBody></Table>{courts.length === 0 && <p className="p-6 text-sm text-muted-foreground">No courts have been published yet.</p>}</CardContent></Card>;
}
