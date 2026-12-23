'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './dialog';
export function Modal({
  open,
  title,
  description,
  children,
  wide = false,
  busy = false,
  onClose,
}: Readonly<{
  open: boolean;
  wide?: boolean;
  busy?: boolean;
  title: string;
  description?: string;
  children: React.ReactNode;
  onClose: () => void;
}>) {
  if (!open) return null;
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !busy) onClose();
      }}
      disablePointerDismissal={wide || busy}
    >
      <DialogContent
        className={wide ? 'sm:max-w-2xl gap-4 p-4 sm:p-6' : 'gap-4 p-4 sm:p-6'}
        showCloseButton={!busy}
      >
        <DialogHeader className="pr-10">
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
