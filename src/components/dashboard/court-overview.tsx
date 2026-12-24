'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';

type CourtArea = { area: string; count: number };

type Stats = {
  player: { availableCourts: number };
  provider: { courts: number; activeCourts: number; applicationStatus: string };
};

export function useCourtOverview<Role extends keyof Stats>(role: Role) {
  type Overview = { stats: Stats[Role]; courtsByArea: CourtArea[] };
  const [data, setData] = useState<Overview | null>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    apiFetch<Overview>('/overview/' + role, { signal })
      .then((result) => {
        if (!signal.aborted) setData(result);
      })
      .catch(() => {
        if (!signal.aborted) setData(null);
      });
    return () => controller.abort();
  }, [role, attempt]);

  function retry() {
    setData(undefined);
    setAttempt((n) => n + 1);
  }

  return {
    stats: data?.stats,
    chart: { areas: data?.courtsByArea, error: data === null, retry },
  };
}

type Props = {
  error: boolean;
  retry: () => void;
  areas?: CourtArea[];
  title: string;
  color: string;
};

export function CourtAreaChart({ areas, title, color, error, retry }: Props) {
  if (error)
    return (
      <div
        role="alert"
        className="flex items-center justify-between gap-3 rounded-xl border p-5 text-sm"
      >
        Could not load court data.
        <Button variant="secondary" size="sm" onClick={retry}>
          Retry
        </Button>
      </div>
    );
  if (!areas) return <Skeleton className="h-72" />;

  return (
    <article className="min-w-0 rounded-xl border bg-card p-5">
      <h2 className="text-lg font-bold">{title}</h2>
      {areas.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">No courts to show yet.</p>
      ) : (
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={areas}>
              <CartesianGrid vertical={false} stroke="#e2e6df" />
              <XAxis dataKey="area" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
              <Tooltip />
              <Bar name="Courts" dataKey="count" fill={color} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </article>
  );
}
