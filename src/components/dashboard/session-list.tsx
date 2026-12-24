'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { authClient } from '@/lib/auth-client';
import { AsyncButton } from '@/components/ui/async-button';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

type Session = Pick<
  typeof authClient.$Infer.Session.session,
  'id' | 'token' | 'userAgent' | 'ipAddress' | 'expiresAt'
>;

export function SessionList({ userId }: { userId?: string }) {
  const [sessions, setSessions] = useState<Session[]>();
  const [error, setError] = useState('');
  const [revision, reload] = useState(0);
  useEffect(() => {
    let active = true;
    async function load() {
      const result =
        userId !== undefined
          ? await authClient.admin.listUserSessions({ userId })
          : await authClient.listSessions();
      if (!active) return;
      if (result.error) throw new Error(result.error.message);
      setSessions(Array.isArray(result.data) ? result.data : result.data.sessions);
      setError('');
    }
    load().catch(() => {
      if (active) setError('Unable to retrieve sessions.');
    });
    return () => {
      active = false;
    };
  }, [userId, revision]);

  async function revoke(token: string) {
    try {
      const { error } =
        userId !== undefined
          ? await authClient.admin.revokeUserSession({ sessionToken: token })
          : await authClient.revokeSession({ token });
      if (error) throw new Error(error.message);
      setSessions((list) => list?.filter((item) => item.token !== token));
      toast.success('Session revoked.');
    } catch {
      toast.error('Unable to revoke this session.');
    }
  }
  if (error)
    return (
      <p role="alert">
        {error}{' '}
        <Button variant="secondary" size="sm" onClick={() => reload((n) => n + 1)}>
          Retry
        </Button>
      </p>
    );
  if (!sessions) return <Skeleton className="h-20 w-full" />;
  if (!sessions.length) return <p className="text-sm text-muted-foreground">No active sessions.</p>;
  return sessions.map((item) => (
    <div
      key={item.id}
      className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-court-wash p-4"
    >
      <div className="min-w-0 wrap-anywhere">
        <p className="text-sm font-bold">{item.userAgent || 'Browser session'}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {item.ipAddress || 'IP unavailable'} · Expires {new Date(item.expiresAt).toLocaleString()}
        </p>
      </div>
      <AsyncButton variant="danger" size="sm" onClick={() => revoke(item.token)}>
        Revoke
      </AsyncButton>
    </div>
  ));
}
