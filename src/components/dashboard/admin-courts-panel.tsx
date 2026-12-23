'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { apiFetch } from '@/lib/api';
import { Badge } from '@/components/ui/badge';

import { AsyncButton } from '@/components/ui/async-button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

type Court = {
  id: string;
  name: string;
  area: string;
  address: string;
  isActive: boolean;
  priceMinor: number;
  provider: { name: string };
};
export function AdminCourtsPanel() {
  const [courts, setCourts] = useState<Court[]>([]);
  const [revision, refresh] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    apiFetch<Court[]>('/courts?page=1&pageSize=50', { signal: controller.signal })
      .then(setCourts)
      .catch((error) => {
        if (!controller.signal.aborted)
          toast.error(error instanceof Error ? error.message : 'Unable to load courts.');
      });
    return () => controller.abort();
  }, [revision]);
  async function toggle(court: Court) {
    try {
      await apiFetch(`/courts/${court.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !court.isActive }),
      });
      toast.success(court.isActive ? 'Court unpublished.' : 'Court published.');
      refresh((n) => n + 1);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to update court.');
    }
  }
  return (
    <Card>
      <CardHeader>
        <p className="text-xs font-semibold text-muted-foreground">Platform inventory</p>
        <CardTitle className="mt-1">Court and turf management</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Provider</TableHead>
              <TableHead>Area</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {courts.map((court) => (
              <TableRow key={court.id}>
                <TableCell>
                  <p className="font-semibold">{court.name}</p>
                  <p className="text-xs text-muted-foreground">{court.address}</p>
                </TableCell>
                <TableCell>{court.provider?.name ?? '—'}</TableCell>
                <TableCell>{court.area}</TableCell>
                <TableCell>
                  <Badge>{court.isActive ? 'PUBLISHED' : 'HIDDEN'}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  <AsyncButton
                    size="sm"
                    variant={court.isActive ? 'danger' : 'success'}
                    onClick={() => toggle(court)}
                  >
                    {court.isActive ? 'Unpublish' : 'Publish'}
                  </AsyncButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {courts.length === 0 && (
          <p className="p-6 text-sm text-muted-foreground">No courts have been published yet.</p>
        )}
      </CardContent>
    </Card>
  );
}
