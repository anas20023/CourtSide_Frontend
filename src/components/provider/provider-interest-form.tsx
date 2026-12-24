'use client';

import { MarkdownDescription } from '@/components/markdown-description';
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import MDEditor from '@uiw/react-md-editor';
import '@uiw/react-md-editor/markdown-editor.css';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { apiFetch } from '@/lib/api';
import toast from 'react-hot-toast';

export function ProviderInterestForm() {
  const [submitting, setSubmitting] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [description, setDescription] = useState('');

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    if (description.trim().length === 0) {
      toast.error('Add a short description of your courts or turfs.');
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch('/users/provider-applications', {
        method: 'POST',
        body: JSON.stringify({
          location: form.get('location'),
          phoneNumber: form.get('phoneNumber'),
          email: form.get('email'),
          descriptionMarkdown: description,
        }),
      });
      toast.success('Application submitted for review.');
      setIsOpen(false);
      element.reset();
      setDescription('');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to submit application.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Button className="h-12 px-6" type="button" onClick={() => setIsOpen(true)}>
        Open provider interest form
      </Button>
      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          if (!submitting) setIsOpen(open);
        }}
        disablePointerDismissal={submitting}
      >
        <DialogContent className="sm:max-w-5xl" showCloseButton={!submitting}>
          <DialogHeader>
            <DialogTitle>Tell us about your venue.</DialogTitle>
            <DialogDescription>
              Write in Markdown and review the formatted version before you submit.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 lg:grid-cols-[1fr_.9fr]">
            <form className="grid gap-5 min-w-0" onSubmit={handleSubmit}>
              <div className="grid gap-5 sm:grid-cols-2">
                <Label>
                  Location of courts or turfs
                  <Input
                    name="location"
                    className="mt-2 h-12"
                    placeholder="Area or city"
                    required
                  />
                </Label>
                <Label>
                  Phone number
                  <Input
                    name="phoneNumber"
                    className="mt-2 h-12"
                    type="tel"
                    placeholder="Your contact number"
                    required
                  />
                </Label>
              </div>
              <Label>
                Email address
                <Input
                  name="email"
                  className="mt-2 h-12"
                  type="email"
                  placeholder="you@example.com"
                  required
                />
              </Label>
              <div className="grid gap-2 text-sm font-medium leading-none text-foreground">
                <span>Description in Markdown</span>
                <div
                  data-color-mode="light"
                  className="overflow-hidden rounded-lg border border-input bg-background"
                >
                  <MDEditor
                    value={description}
                    onChange={(value) => setDescription(value ?? '')}
                    preview="edit"
                    components={{ preview: (source) => <MarkdownDescription source={source} /> }}
                    hideToolbar={false}
                    visibleDragbar={false}
                    textareaProps={{
                      name: 'descriptionMarkdown',
                      placeholder:
                        'Tell us about your courts or turfs, operating hours, and what you want to offer.',
                    }}
                    height={240}
                  />
                </div>
              </div>
              <Button className="h-12 w-fit px-6" type="submit" loading={submitting}>
                Submit interest
              </Button>
            </form>
            <aside
              className="min-h-60 rounded-xl border border-border bg-court-wash p-5"
              aria-label="Markdown preview"
            >
              <p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-brand">
                Live preview
              </p>
              <div className="mt-4 min-h-48 rounded-lg bg-background p-4">
                {description.trim() ? (
                  <MarkdownDescription source={description} />
                ) : (
                  <p className="text-sm leading-6 text-muted-foreground">
                    Your formatted description will appear here as you write.
                  </p>
                )}
              </div>
            </aside>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
