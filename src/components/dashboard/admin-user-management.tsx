/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useState } from 'react';
import {
  Ellipsis,
  KeyRound,
  Monitor,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  UserRound,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { authClient } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import { AsyncButton } from '@/components/ui/async-button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

type ManagedUser = {
  id: string;
  name: string;
  email: string;
  role?: string;
  banned?: boolean;
  createdAt?: string | Date;
};
type UserSession = {
  id: string;
  token: string;
  userAgent?: string | null;
  ipAddress?: string | null;
  expiresAt: Date | string;
};

export function AdminUserManagement() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [sessionsUser, setSessionsUser] = useState<ManagedUser | null>(null);
  const [sessions, setSessions] = useState<UserSession[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [roleUser, setRoleUser] = useState<ManagedUser | null>(null);
  const [role, setRole] = useState('player');
  const [passwordUser, setPasswordUser] = useState<ManagedUser | null>(null);
  const [password, setPassword] = useState('');
  const [banUser, setBanUser] = useState<ManagedUser | null>(null);
  const [banReason, setBanReason] = useState('');
  const [deleteUser, setDeleteUser] = useState<ManagedUser | null>(null);
  const [pending, setPending] = useState(false);

  async function load() {
    setLoading(true);
    const result = await (authClient.admin.listUsers as any)({
      query: {
        limit: 10,
        offset: (page - 1) * 10,
        sortBy: 'createdAt',
        sortDirection: 'desc',
        ...(query ? { searchValue: query, searchField: 'name', searchOperator: 'contains' } : {}),
      },
    });
    if (result.error) toast.error(result.error.message || 'Unable to load users.');
    else {
      setUsers(result.data?.users ?? []);
      setTotal(result.data?.total ?? 0);
    }
    setLoading(false);
  }
  useEffect(() => {
    void load();
  }, [query, page]);
  async function action<T>(
    request: Promise<{ error?: { message?: string } | null }>,
    success: string,
  ) {
    setPending(true);
    const result = await request;
    setPending(false);
    if (result.error) {
      toast.error(result.error.message || 'Action failed.');
      return false;
    }
    toast.success(success);
    await load();
    return true;
  }
  async function openSessions(user: ManagedUser) {
    setSessionsUser(user);
    setSessionsLoading(true);
    const result = await (authClient.admin.listUserSessions as any)({ userId: user.id });
    if (result.error) toast.error(result.error.message || 'Unable to load sessions.');
    else setSessions(result.data?.sessions ?? []);
    setSessionsLoading(false);
  }
  async function revokeSession(token: string) {
    if (
      await action(
        (authClient.admin.revokeUserSession as any)({ sessionToken: token }),
        'Session revoked.',
      )
    ) {
      if (sessionsUser) await openSessions(sessionsUser);
    }
  }
  const initials = (user: ManagedUser) => user.name.trim().slice(0, 2).toUpperCase() || 'US';
  return (
    <>
      <article className="rounded-xl border border-border bg-background p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              size={17}
              aria-hidden="true"
            />
            <Input
              className="h-11 pl-10"
              placeholder="Search by name or email…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') setQuery(search.trim());
              }}
              aria-label="Search users by name or email"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-muted-foreground">Total: {total}</span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setPage(1);
                setQuery(search.trim());
              }}
            >
              Search
            </Button>
            <AsyncButton
              variant="secondary"
              size="icon"
              aria-label="Refresh users"
              onClick={() => load()}
            >
              <RefreshCw size={16} />
            </AsyncButton>
          </div>
        </div>
        <div className="mt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 4 }, (_, index) => (
                  <TableRow key={index}>
                    <TableCell colSpan={5}>
                      <Skeleton className="h-10 w-full" />
                    </TableCell>
                  </TableRow>
                ))
              ) : users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-12 text-center text-muted-foreground">
                    No users match this search.
                  </TableCell>
                </TableRow>
              ) : (
                users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                          {initials(user)}
                        </span>
                        <div>
                          <p className="font-semibold">{user.name}</p>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-bold uppercase text-brand">
                        {user.role ?? 'player'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span
                        className={
                          user.banned
                            ? 'rounded-full bg-red-100 px-2.5 py-1 text-[11px] font-bold text-red-700'
                            : 'rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700'
                        }
                      >
                        {user.banned ? 'Suspended' : 'Active'}
                      </span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
                    </TableCell>
                    <TableCell>
                      <div className="relative flex justify-end">
                        <Button
                          variant="secondary"
                          size="icon"
                          aria-label={`Actions for ${user.name}`}
                          onClick={() => setOpenMenu(openMenu === user.id ? null : user.id)}
                        >
                          <Ellipsis size={17} />
                        </Button>
                        {openMenu === user.id && (
                          <div className="absolute right-0 top-12 z-30 w-56 overflow-hidden rounded-xl border border-border bg-background py-1 shadow-xl">
                            <button
                              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-secondary"
                              onClick={() => {
                                setRoleUser(user);
                                setRole(user.role ?? 'player');
                                setOpenMenu(null);
                              }}
                            >
                              <Shield size={16} />
                              Change Role
                            </button>
                            <button
                              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-secondary"
                              onClick={() => {
                                setPasswordUser(user);
                                setPassword('');
                                setOpenMenu(null);
                              }}
                            >
                              <KeyRound size={16} />
                              Change Password
                            </button>
                            <button
                              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-secondary"
                              onClick={() => {
                                void openSessions(user);
                                setOpenMenu(null);
                              }}
                            >
                              <Monitor size={16} />
                              Sessions & Revoke
                            </button>
                            <div className="my-1 border-t border-border" />
                            <button
                              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50"
                              onClick={() => {
                                setBanUser(user);
                                setBanReason('');
                                setOpenMenu(null);
                              }}
                            >
                              <UserRound size={16} />
                              {user.banned ? 'Unsuspend User' : 'Suspend & Revoke'}
                            </button>
                            <button
                              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50"
                              onClick={() => {
                                setDeleteUser(user);
                                setOpenMenu(null);
                              }}
                            >
                              <Trash2 size={16} />
                              Delete User
                            </button>
                          </div>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        {!loading && total > 10 && (
          <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
            <span>
              Page {page} of {Math.ceil(total / 10)}
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                disabled={page <= 1}
                onClick={() => setPage((value) => value - 1)}
              >
                Previous
              </Button>
              <Button
                size="sm"
                variant="secondary"
                disabled={page >= Math.ceil(total / 10)}
                onClick={() => setPage((value) => value + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </article>
      {sessionsUser && (
        <article className="mt-4 rounded-xl border border-border bg-background p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-muted-foreground">Session details</p>
              <h2 className="mt-1 text-lg font-bold">{sessionsUser.name}</h2>
              <p className="text-sm text-muted-foreground">{sessionsUser.email}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setSessionsUser(null)}>
              Close
            </Button>
          </div>
          <div className="mt-4 grid gap-3">
            {sessionsLoading ? (
              <>
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </>
            ) : sessions.length === 0 ? (
              <p className="rounded-lg bg-court-wash p-4 text-sm text-muted-foreground">
                No active sessions.
              </p>
            ) : (
              sessions.map((session) => (
                <div
                  className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-court-wash p-4"
                  key={session.id}
                >
                  <div>
                    <p className="text-sm font-bold">{session.userAgent || 'Browser session'}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {session.ipAddress || 'IP unavailable'} · Expires{' '}
                      {new Date(session.expiresAt).toLocaleString()}
                    </p>
                  </div>
                  <AsyncButton
                    size="sm"
                    variant="danger"
                    onClick={() => revokeSession(session.token)}
                  >
                    Revoke
                  </AsyncButton>
                </div>
              ))
            )}
          </div>
        </article>
      )}
      <ConfirmDialog
        open={roleUser !== null}
        title="Change user role"
        description="Choose the role this account should have."
        confirmLabel="Save role"
        pending={pending}
        onClose={() => setRoleUser(null)}
        onConfirm={() => {
          if (roleUser)
            void action(
              (authClient.admin.setRole as any)({ userId: roleUser.id, role }).then(
                (result: any) => {
                  setRoleUser(null);
                  return result;
                },
              ),
              'Role updated.',
            );
        }}
      >
        <Label>
          Role
          <Select className="mt-2" value={role} onChange={(event) => setRole(event.target.value)}>
            <option value="player">Player</option>
            <option value="provider">Provider</option>
            <option value="admin">Admin</option>
          </Select>
        </Label>
      </ConfirmDialog>
      <ConfirmDialog
        open={passwordUser !== null}
        title="Change password"
        description="Set a new temporary password for this user."
        confirmLabel="Change password"
        pending={pending}
        onClose={() => setPasswordUser(null)}
        onConfirm={() => {
          if (passwordUser)
            void action(
              (authClient.admin.setUserPassword as any)({
                userId: passwordUser.id,
                newPassword: password,
              }).then((result: any) => {
                setPasswordUser(null);
                return result;
              }),
              'Password changed.',
            );
        }}
      >
        <Label>
          New password
          <Input
            className="mt-2"
            type="password"
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </Label>
      </ConfirmDialog>
      <ConfirmDialog
        open={banUser !== null}
        title={banUser?.banned ? 'Unsuspend user?' : 'Suspend user?'}
        description={
          banUser?.banned
            ? 'This user will regain access to CourtSide.'
            : 'This user will be suspended and all sessions revoked.'
        }
        confirmLabel={banUser?.banned ? 'Unsuspend' : 'Suspend & revoke'}
        pending={pending}
        onClose={() => setBanUser(null)}
        onConfirm={() => {
          if (!banUser) return;
          if (!banUser.banned && !banReason.trim()) {
            toast.error('Add a reason for suspension.');
            return;
          }
          void action(
            (banUser.banned
              ? (authClient.admin.unbanUser as any)({ userId: banUser.id })
              : (authClient.admin.banUser as any)({
                  userId: banUser.id,
                  banReason: banReason.trim(),
                })
            ).then(async (result: any) => {
              if (!banUser.banned && !result.error)
                await (authClient.admin.revokeUserSessions as any)({ userId: banUser.id });
              setBanUser(null);
              return result;
            }),
            banUser.banned ? 'User unsuspended.' : 'User suspended.',
          );
        }}
      >
        <>
          {banUser && !banUser.banned && (
            <Label>
              Reason
              <Input
                className="mt-2"
                value={banReason}
                onChange={(event) => setBanReason(event.target.value)}
                placeholder="Reason for suspension"
                required
              />
            </Label>
          )}
        </>
      </ConfirmDialog>
      <ConfirmDialog
        open={deleteUser !== null}
        title="Delete user?"
        description="This permanently removes the user account and cannot be undone."
        confirmLabel="Delete user"
        pending={pending}
        onClose={() => setDeleteUser(null)}
        onConfirm={() => {
          if (deleteUser)
            void action(
              (authClient.admin.removeUser as any)({ userId: deleteUser.id }).then(
                (result: any) => {
                  setDeleteUser(null);
                  return result;
                },
              ),
              'User deleted.',
            );
        }}
      />
    </>
  );
}
