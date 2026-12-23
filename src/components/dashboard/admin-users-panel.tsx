'use client';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { authClient } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select } from '@/components/ui/select';
type ManagedUser = {
  id: string;
  name: string;
  email: string;
  role?: string;
  banned?: boolean;
  createdAt?: string | Date;
};
type UserSession = { id: string; token: string; userAgent?: string | null; ipAddress?: string | null; expiresAt: Date | string };
export function AdminUsersPanel() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<ManagedUser | null>(null);
  const [sessions, setSessions] = useState<UserSession[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [banReason, setBanReason] = useState('');
  const [confirm, setConfirm] = useState<'ban' | 'unban' | null>(null);
  const [pending, setPending] = useState(false);
  async function load() {
    setLoading(true);
    const result = await (authClient.admin.listUsers as any)({
      query: { limit: 10, offset: 0, sortBy: 'createdAt', sortDirection: 'desc' },
    });
    if (result.error) toast.error(result.error.message || 'Unable to load users.');
    else setUsers(result.data?.users ?? []);
    setLoading(false);
  }
  useEffect(() => {
    void load();
  }, []);
  async function openSessions(user: ManagedUser) {
    setSelected(user); setSessionsLoading(true);
    const result = await (authClient.admin.listUserSessions as any)({ userId: user.id });
    if (result.error) toast.error(result.error.message || 'Unable to load sessions.');
    else setSessions(result.data?.sessions ?? []);
    setSessionsLoading(false);
  }
  async function revokeSession(token: string) {
    const result = await (authClient.admin.revokeUserSession as any)({ sessionToken: token });
    if (result.error) toast.error(result.error.message || 'Unable to revoke session.');
    else { toast.success('Session revoked.'); if (selected) await openSessions(selected); }
  }
  async function toggleBan(user: ManagedUser) {
    setSelected(user); setConfirm(user.banned ? 'unban' : 'ban');
  }
  async function confirmBan() {
    if (!selected || !confirm) return;
    if (confirm === 'ban' && !banReason.trim()) { toast.error('Add a ban reason before continuing.'); return; }
    setPending(true);
    const result = confirm === 'unban'
      ? await (authClient.admin.unbanUser as any)({ userId: selected.id })
      : await (authClient.admin.banUser as any)({ userId: selected.id, banReason: banReason.trim() });
    setPending(false);
    if (result.error) {
      toast.error(result.error.message || 'Unable to update user access.');
      return;
    }
    toast.success(confirm === 'unban' ? 'User unbanned.' : 'User banned.');
    setConfirm(null); setBanReason(''); setSelected(null);
    await load();
  }
  async function setRole(userId: string, role: string) {
    const result = await (authClient.admin.setRole as any)({ userId, role });
    if (result.error) toast.error(result.error.message || 'Unable to update role.');
    else {
      toast.success('Role updated.');
      await load();
    }
  }
  return (
    <>
    <article className="mt-4 rounded-xl border border-border bg-background p-5 sm:p-6">
      <p className="text-xs font-semibold text-muted-foreground">Better Auth administration</p>
      <h2 className="mt-1 text-xl font-bold">User access</h2>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-160 text-left text-sm">
          <thead className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-3 py-3">User</th>
              <th className="px-3 py-3">Role</th>
              <th className="px-3 py-3">Access</th>
              <th className="px-3 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? Array.from({ length: 4 }, (_, index) => <tr key={index}><td className="px-3 py-3" colSpan={4}><Skeleton className="h-8 w-full" /></td></tr>) : users.map((user) => (
              <tr className="border-b border-border last:border-0" key={user.id}>
                <td className="px-3 py-3">
                  <p className="font-bold">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </td>
                <td className="px-3 py-3">
                  <Select
                    className="rounded-md border border-border bg-background px-2 py-1 text-xs"
                    value={user.role ?? 'player'}
                    onChange={(event) => void setRole(user.id, event.target.value)}
                    aria-label={`Role for ${user.name}`}
                  >
                    <option value="player">Player</option>
                    <option value="provider">Provider</option>
                    <option value="admin">Admin</option>
                  </Select>
                </td>
                <td className="px-3 py-3 text-xs font-bold">{user.banned ? 'Banned' : 'Active'}</td>
                <td className="px-3 py-3 text-right">
                  <Button size="sm" variant="secondary" type="button" onClick={() => void openSessions(user)}>Sessions</Button>
                  <Button
                    size="sm"
                    variant={user.banned ? 'success' : 'danger'}
                    type="button"
                    onClick={() => void toggleBan(user)}
                  >
                    {user.banned ? 'Unban' : 'Ban'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
    {selected && !confirm && <article className="mt-4 rounded-xl border border-border bg-background p-5 sm:p-6"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-semibold text-muted-foreground">Session details</p><h2 className="mt-1 text-xl font-bold">{selected.name}</h2><p className="text-sm text-muted-foreground">{selected.email}</p></div><Button variant="ghost" size="sm" onClick={() => setSelected(null)}>Close</Button></div><div className="mt-4 grid gap-3">{sessionsLoading ? Array.from({ length: 2 }, (_, index) => <Skeleton key={index} className="h-20 w-full" />) : sessions.length === 0 ? <p className="rounded-lg bg-court-wash p-4 text-sm text-muted-foreground">No active sessions.</p> : sessions.map((session) => <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-court-wash p-4" key={session.id}><div><p className="text-sm font-bold">{session.userAgent || 'Browser session'}</p><p className="mt-1 text-xs text-muted-foreground">{session.ipAddress || 'IP unavailable'} · Expires {new Date(session.expiresAt).toLocaleString()}</p></div><Button size="sm" variant="danger" onClick={() => void revokeSession(session.token)}>Revoke</Button></div>)}</div></article>}
    <ConfirmDialog open={confirm !== null} title={confirm === 'ban' ? 'Ban this user?' : 'Unban this user?'} description={confirm === 'ban' ? 'This user will lose access to CourtSide. Add a reason before confirming.' : 'This user will be able to access CourtSide again.'} confirmLabel={confirm === 'ban' ? 'Ban user' : 'Unban user'} pending={pending} onClose={() => { setConfirm(null); setBanReason(''); }} onConfirm={() => void confirmBan()}>{confirm === 'ban' && <Label>Ban reason<Input className="mt-2" value={banReason} onChange={(event) => setBanReason(event.target.value)} placeholder="Explain why this account is restricted" /></Label>}</ConfirmDialog>
    </>
  );
}
