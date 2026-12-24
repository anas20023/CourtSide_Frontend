'use client';

import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { UserActions, type ManagedUser } from './user-actions';

const limit = 10;
type Results = { users: ManagedUser[]; total: number };

export function AdminUserManagement() {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Results>();
  const [error, setError] = useState('');
  const [revision, refresh] = useState(0);

  function reload(nextPage = page) {
    setPage(nextPage);
    setResult(undefined);
    setError('');
    refresh((n) => n + 1);
  }

  useEffect(() => {
    let active = true;
    authClient.admin
      .listUsers({
        query: {
          limit,
          offset: (page - 1) * limit,
          sortBy: 'createdAt',
          sortDirection: 'desc',
          searchValue: query || undefined,
          searchField: query.includes('@') ? 'email' : 'name',
          searchOperator: 'contains',
        },
      })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) throw new Error(error.message || 'Unable to load users.');
        if (!data.users.length && page > 1) setPage(Math.max(1, Math.ceil(data.total / limit)));
        else setResult(data);
      })
      .catch((error) => {
        if (active) setError(error.message || 'Unable to load users.');
      });
    return () => {
      active = false;
    };
  }, [query, page, revision]);

  return (
    <article className="rounded-xl border bg-background p-4">
      <form
        className="mb-5 flex flex-wrap items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          setQuery(String(new FormData(event.currentTarget).get('search') ?? '').trim());
          reload(1);
        }}
      >
        <Input
          type="search"
          name="search"
          className="min-w-40 flex-1"
          aria-label="Search users by name or email"
          placeholder="Search by name or email…"
        />
        <Button type="submit" size="sm">
          Search
        </Button>
        <Button
          type="button"
          size="icon"
          variant="secondary"
          aria-label="Refresh users"
          onClick={() => reload()}
        >
          <RefreshCw size={16} />
        </Button>
        {result && <span className="text-xs">{result.total} users</span>}
      </form>
      {error && <p role="alert">{error}</p>}
      {!result && !error && <Skeleton className="h-48" />}
      {result && (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                {['User', 'Role', 'Status', 'Created', 'Actions'].map((label) => (
                  <TableHead key={label}>{label}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {!result.users.length && (
                <TableRow>
                  <TableCell colSpan={5} className="py-12 text-center">
                    No users match this search.
                  </TableCell>
                </TableRow>
              )}
              {result.users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                        {user.name.trim().slice(0, 2).toUpperCase() || 'US'}
                      </span>
                      <div>
                        <p className="font-semibold">{user.name}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge>{user.role ?? 'player'}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={
                        user.banned ? 'bg-red-100 text-red-700' : 'bg-emerald-50 text-emerald-700'
                      }
                    >
                      {user.banned ? 'Suspended' : 'Active'}
                    </Badge>
                  </TableCell>
                  <TableCell>{new Date(user.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <UserActions user={user} onChange={() => reload()} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Pagination page={page} totalPages={Math.ceil(result.total / limit)} onChange={reload} />
        </>
      )}
    </article>
  );
}
