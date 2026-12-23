'use client';

import { useEffect, useState } from 'react';
import { Ellipsis, Pencil, Eye, EyeOff, Trash2, Plus, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { AsyncButton } from '@/components/ui/async-button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
  DropdownMenu,
  DropdownMenuGroup,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { AddCourtModal } from './add-court-modal';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export type Court = {
  description: string;
  surface: string;
  images: { fileId: string; url: string; alt: string }[];
  slots: {
    id: string;
    isActive: boolean;
    startsAt: string;
    endsAt: string;
    priceMinor: number;
    _count: { bookings: number };
  }[];
  id: string;
  name: string;
  area: string;
  address: string;
  priceMinor: number;
  isActive: boolean;
};
type Page = { items: Court[]; meta: { page: number; total: number; totalPages: number } };

export function ProviderInventoryPanel() {
  const [data, setData] = useState<Page | null>(null);
  const [page, setPage] = useState(1);
  const [loadedPage, setLoadedPage] = useState(0);
  const loading = loadedPage !== page;
  const [editor, setEditor] = useState<Court | 'new' | null>(null);
  const [visibility, setVisibility] = useState<Court | null>(null);
  const [pending, setPending] = useState(false);
  const [deleteCourt, setDeleteCourt] = useState<Court | null>(null);

  const path = '/courts/mine?page=' + page + '&pageSize=10';
  async function load() {
    try {
      setData(await apiFetch<Page>(path));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to load your courts.');
    }
  }
  useEffect(() => {
    const controller = new AbortController();
    apiFetch<Page>(path, { signal: controller.signal })
      .then(setData)
      .catch((error) => {
        if (!controller.signal.aborted)
          toast.error(error instanceof Error ? error.message : 'Unable to load your courts.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadedPage(page);
      });
    return () => controller.abort();
  }, [page, path]);

  async function toggle(court: Court) {
    try {
      await apiFetch(`/courts/${court.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !court.isActive }),
      });
      toast.success(court.isActive ? 'Court unpublished.' : 'Court published.');
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to update court.');
    }
  }
  async function remove() {
    if (!deleteCourt) return;
    try {
      await apiFetch(`/courts/${deleteCourt.id}`, { method: 'DELETE' });
      toast.success('Court deleted.');
      setDeleteCourt(null);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to delete court.');
    }
  }
  return (
    <>
      <article className="rounded-xl border border-border bg-background p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-muted-foreground">Provider inventory</p>
            <h2 className="mt-1 text-lg font-bold">My courts and turfs</h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-muted-foreground">
              Total: {data?.meta.total ?? 0}
            </span>
            <AsyncButton
              size="sm"
              variant="secondary"
              onClick={() => load()}
              aria-label="Refresh courts"
            >
              <RefreshCw size={15} />
            </AsyncButton>
            <Button size="sm" onClick={() => setEditor('new')}>
              <Plus size={15} />
              Add court
            </Button>
          </div>
        </div>
        <div className="mt-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Area</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 4 }, (_, index) => (
                  <TableRow key={index}>
                    <TableCell colSpan={5}>
                      <Skeleton className="h-9 w-full" />
                    </TableCell>
                  </TableRow>
                ))
              ) : !data?.items.length ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                    No courts published yet.
                  </TableCell>
                </TableRow>
              ) : (
                data.items.map((court) => (
                  <TableRow key={court.id}>
                    <TableCell>
                      <p className="font-semibold">{court.name}</p>
                      <p className="text-xs text-muted-foreground">{court.address}</p>
                    </TableCell>
                    <TableCell>{court.area}</TableCell>
                    <TableCell>৳{(court.priceMinor / 100).toLocaleString('en-BD')}</TableCell>
                    <TableCell>{court.isActive ? 'Published' : 'Hidden'}</TableCell>
                    <TableCell>
                      <div className="flex justify-end">
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                variant="secondary"
                                size="icon"
                                aria-label={'Actions for ' + court.name}
                              />
                            }
                          >
                            <Ellipsis />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-44">
                            <DropdownMenuGroup>
                              <DropdownMenuItem onClick={() => setEditor(court)}>
                                <Pencil />
                                Edit court
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => setVisibility(court)}>
                                {court.isActive ? <EyeOff /> : <Eye />}
                                {court.isActive ? 'Unpublish' : 'Publish'}
                              </DropdownMenuItem>
                            </DropdownMenuGroup>
                            <DropdownMenuSeparator />
                            <DropdownMenuGroup>
                              <DropdownMenuItem
                                variant="destructive"
                                onClick={() => setDeleteCourt(court)}
                              >
                                <Trash2 />
                                Delete court
                              </DropdownMenuItem>
                            </DropdownMenuGroup>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        {!loading && data && data.meta.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border px-3 py-3 text-xs text-muted-foreground">
            <span>
              Page {data.meta.page} of {data.meta.totalPages}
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
                disabled={page >= data.meta.totalPages}
                onClick={() => setPage((value) => value + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </article>
      {editor && (
        <AddCourtModal
          court={editor === 'new' ? undefined : editor}
          onClose={() => setEditor(null)}
          onPublished={() => {
            setEditor(null);
            if (editor !== 'new' || page === 1) void load();
            else setPage(1);
          }}
        />
      )}
      <ConfirmDialog
        open={!!visibility}
        title={visibility?.isActive ? 'Unpublish court?' : 'Publish court?'}
        description={
          (visibility?.name ?? '') +
          (visibility?.isActive
            ? ' will be hidden from players.'
            : ' will appear in the public court list.')
        }
        confirmLabel={visibility?.isActive ? 'Unpublish' : 'Publish'}
        variant="default"
        pending={pending}
        onClose={() => setVisibility(null)}
        onConfirm={() => {
          if (visibility) {
            setPending(true);
            void toggle(visibility).finally(() => {
              setPending(false);
              setVisibility(null);
            });
          }
        }}
      />
      <ConfirmDialog
        pending={pending}
        open={deleteCourt !== null}
        title="Delete this court?"
        description="This permanently removes the court and its available slots."
        confirmLabel="Delete court"
        onClose={() => setDeleteCourt(null)}
        onConfirm={() => {
          setPending(true);
          void remove().finally(() => setPending(false));
        }}
      />
    </>
  );
}
