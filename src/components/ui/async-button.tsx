'use client';
import { useState, type ComponentProps } from 'react';
import { Button } from './button';
export function AsyncButton({
  onClick,
  ...props
}: Omit<ComponentProps<typeof Button>, 'onClick' | 'loading'> & {
  onClick: () => Promise<unknown>;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      {...props}
      loading={busy}
      onClick={async () => {
        if (busy) return;
        setBusy(true);
        try {
          await onClick();
        } finally {
          setBusy(false);
        }
      }}
    />
  );
}
