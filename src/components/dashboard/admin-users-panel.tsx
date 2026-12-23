'use client';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { authClient } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
type ManagedUser = {
  id: string;
  name: string;
  email: string;
  role?: string;
  banned?: boolean;
  createdAt?: string | Date;
};
export function AdminUsersPanel() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  async function load() {
    const result = await (authClient.admin.listUsers as any)({
      query: { limit: 10, offset: 0, sortBy: 'createdAt', sortDirection: 'desc' },
    });
    if (result.error) toast.error('Unable to load users.');
    else setUsers(result.data?.users ?? []);
  }
  useEffect(() => {
    void load();
  }, []);
  async function toggleBan(user: ManagedUser) {
    const result = user.banned
      ? await (authClient.admin.unbanUser as any)({ userId: user.id })
      : await (authClient.admin.banUser as any)({
          userId: user.id,
          banReason: 'Restricted by administrator',
        });
    if (result.error) {
      toast.error('Unable to update user access.');
      return;
    }
    toast.success(user.banned ? 'User unbanned.' : 'User banned.');
    await load();
  }
  async function setRole(userId: string, role: string) {
    const result = await (authClient.admin.setRole as any)({ userId, role });
    if (result.error) toast.error('Unable to update role.');
    else {
      toast.success('Role updated.');
      await load();
    }
  }
  return (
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
            {users.map((user) => (
              <tr className="border-b border-border last:border-0" key={user.id}>
                <td className="px-3 py-3">
                  <p className="font-bold">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </td>
                <td className="px-3 py-3">
                  <select
                    className="rounded-md border border-border bg-background px-2 py-1 text-xs"
                    value={user.role ?? 'player'}
                    onChange={(event) => void setRole(user.id, event.target.value)}
                    aria-label={`Role for ${user.name}`}
                  >
                    <option value="player">Player</option>
                    <option value="provider">Provider</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td className="px-3 py-3 text-xs font-bold">{user.banned ? 'Banned' : 'Active'}</td>
                <td className="px-3 py-3 text-right">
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
  );
}
