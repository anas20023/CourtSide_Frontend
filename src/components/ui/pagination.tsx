import { Button } from './button';

type Props = { label?: string; page: number; totalPages: number; onChange: (page: number) => void };

export function Pagination({ page, totalPages, onChange, label = 'Pagination' }: Props) {
  if (totalPages <= 1) return null;
  return (
    <nav
      aria-label={label}
      className="flex items-center justify-between gap-2 border-t p-4 text-xs"
    >
      <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Previous
      </Button>
      <span>
        Page {page} of {totalPages}
      </span>
      <Button
        size="sm"
        variant="secondary"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Next
      </Button>
    </nav>
  );
}
