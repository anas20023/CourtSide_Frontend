import {
  Ban,
  CheckCheck,
  CircleCheck,
  CircleX,
  Clock3,
  Hourglass,
  RotateCcw,
  Wallet,
} from 'lucide-react';
import type { BookingStatus, PaymentStatus } from '@/generated/prisma/enums';
import { Badge } from '@/components/ui/badge';

const statuses = {
  PENDING: [Clock3, 'bg-amber-50 text-amber-900'],
  PAID: [Wallet, 'bg-accent text-brand'],
  APPROVED: [CircleCheck, 'bg-accent text-brand'],
  COMPLETED: [CheckCheck, 'bg-accent text-brand'],
  CANCELLED: [Ban, 'bg-secondary text-muted-foreground'],
  EXPIRED: [Hourglass, 'bg-secondary text-muted-foreground'],
  FAILED: [CircleX, 'bg-red-50 text-red-800'],
  REFUNDED: [RotateCcw, 'bg-secondary text-foreground'],
} as const;

export function StatusBadge({ status }: { status: BookingStatus | PaymentStatus }) {
  const [Icon, colors] = statuses[status];
  return (
    <Badge className={`gap-1.5 text-xs font-semibold tracking-normal normal-case ${colors}`}>
      <Icon size={14} aria-hidden />
      {status[0] + status.slice(1).toLowerCase()}
    </Badge>
  );
}
