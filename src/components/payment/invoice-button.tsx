'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import toast from 'react-hot-toast';

export function InvoiceButton({ id }: { id: string }) {
  const [busy, setBusy] = useState(false);
  async function download() {
    setBusy(true);
    try {
      const file = await apiFetch<Blob>(
        '/payments/invoice/' + encodeURIComponent(id),
        { cache: 'no-store', signal: AbortSignal.timeout(30000) },
        'pdf',
      );
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'CourtSide-' + id + '.pdf';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to download invoice.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <Button variant="secondary" size="sm" loading={busy} onClick={download}>
      <Download size={15} aria-hidden />
      Invoice PDF
    </Button>
  );
}
