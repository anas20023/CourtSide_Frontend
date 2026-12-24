'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ImagePlus, X } from 'lucide-react';
import MDEditor, { commands } from '@uiw/react-md-editor';
import '@uiw/react-md-editor/markdown-editor.css';
import toast from 'react-hot-toast';
import { changedSlots } from '@/lib/court-schedule';
import { CourtSlotFields } from './court-slot-fields';
import { apiFetch } from '@/lib/api';
import { uploadToImageKit } from '@/lib/imagekit';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Modal } from '@/components/ui/modal';

import type { Court } from './provider-inventory-panel';

type SavedPhoto = Court['images'][number];

const formats = ['image/jpeg', 'image/png', 'image/webp'];
const toolbar = [
  commands.bold,
  commands.italic,
  commands.unorderedListCommand,
  commands.orderedListCommand,
];

function Photo({ file, remove }: { file: File | SavedPhoto; remove: () => void }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    if (!(file instanceof File)) return;
    const reader = new FileReader();
    reader.onload = () => setSrc(String(reader.result));
    reader.readAsDataURL(file);
    return () => reader.abort();
  }, [file]);
  const preview = file instanceof File ? src : file.url;
  const name = file instanceof File ? file.name : file.alt || 'Venue photo';
  return (
    <div className="relative aspect-4/3 overflow-hidden rounded-md border bg-secondary">
      {preview && <Image src={preview} alt={name} unoptimized fill className="object-cover" />}
      <Button
        type="button"
        variant="secondary"
        size="icon"
        className="absolute top-1 right-1 size-8 bg-background"
        aria-label={'Remove ' + name}
        onClick={remove}
      >
        <X size={16} />
      </Button>
    </div>
  );
}

export function AddCourtModal({
  court,
  onClose,
  onPublished,
}: {
  court?: Court;
  onClose: () => void;
  onPublished: () => void;
}) {
  const [description, setDescription] = useState(court?.description ?? '');
  const [photos, setPhotos] = useState<(File | SavedPhoto)[]>(court?.images ?? []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [drafts, setDrafts] = useState<number[]>(court ? [] : [0]);
  const rows = [
    ...(court?.slots ?? []).map((slot) => ({ key: slot.id, slot })),
    ...drafts.map((id) => ({ key: 'draft-' + id, slot: undefined })),
  ];
  const picker = useRef<HTMLInputElement>(null);
  const uploaded = useRef(new WeakMap<File, Awaited<ReturnType<typeof uploadToImageKit>>>());

  function choose(files: File[]) {
    setError('');
    if (files.length + photos.length > 3) return setError('Choose up to three photos in total.');
    if (files.some((file) => !formats.includes(file.type) || file.size > 8 * 1024 * 1024))
      return setError('Choose JPG, PNG or WebP files up to 8 MB each.');
    setPhotos([...photos, ...files]);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    if (description.length > 5000) return setError('Shorten the description to 5,000 characters.');
    setBusy(true);
    setError('');
    try {
      const priceMinor = Math.round(Number(form.get('price')) * 100);
      const slots = changedSlots(form, rows, priceMinor);
      const images = [];
      for (const file of photos) {
        if (!(file instanceof File)) {
          images.push(file);
          continue;
        }
        let image = uploaded.current.get(file);
        if (!image) {
          image = await uploadToImageKit(file, '/courtside/courts');
          uploaded.current.set(file, image);
        }
        images.push(image);
      }
      await apiFetch(court ? '/courts/' + court.id : '/courts', {
        method: court ? 'PATCH' : 'POST',
        body: JSON.stringify({
          name: form.get('name'),
          area: form.get('area'),
          address: form.get('address'),
          surface: form.get('surface'),
          description,
          priceMinor,
          ...(!court && { currency: 'BDT', isActive: true }),
          ...(photos !== court?.images && { images }),
          slots,
        }),
      });
      toast.success(court ? 'Changes saved.' : 'Venue published.');
      onPublished();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not publish the venue. Try again.');
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      wide
      busy={busy}
      title={court ? 'Edit court or turf' : 'Add a court or turf'}
      description={court ? court.name : 'Set the venue details, available times and prices.'}
      onClose={onClose}
    >
      <form onSubmit={submit} aria-busy={busy}>
        <fieldset
          disabled={busy}
          className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 [&_label]:grid [&_label]:min-w-0 [&_label]:gap-2 [&_input]:min-w-0 [&_input]:max-w-full"
        >
          <Label>
            Name
            <Input
              name="name"
              defaultValue={court?.name}
              required
              maxLength={120}
              placeholder="Dhanmondi Court 01"
            />
          </Label>
          <Label>
            Area
            <Input
              name="area"
              defaultValue={court?.area}
              required
              maxLength={120}
              placeholder="Dhanmondi"
            />
          </Label>
          <Label className="col-span-full">
            Address
            <Input name="address" defaultValue={court?.address} required maxLength={300} />
          </Label>
          <Label>
            Surface
            <Input
              name="surface"
              defaultValue={court?.surface}
              maxLength={80}
              placeholder="Synthetic"
            />
          </Label>
          <Label>
            Base price (BDT)
            <Input
              name="price"
              defaultValue={court ? court.priceMinor / 100 : undefined}
              type="number"
              min="0"
              step="0.01"
              max="1000000"
              required
            />
          </Label>
          <CourtSlotFields
            rows={rows}
            drafts={drafts}
            editing={!!court}
            setDrafts={setDrafts}
            clearError={() => setError('')}
          />
          <div className="col-span-full min-w-0" data-color-mode="light">
            <div className="mb-2 flex items-center justify-between">
              <Label htmlFor="venue-description">Description</Label>
              <span className="text-xs tabular-nums text-muted-foreground">
                {description.length}/5000
              </span>
            </div>
            <div className="overflow-hidden rounded-md border border-input focus-within:border-ring [&_.w-md-editor]:shadow-none [&_.w-md-editor-toolbar_button]:size-9!">
              <MDEditor
                value={description}
                onChange={(v) => setDescription(v ?? '')}
                commands={toolbar}
                extraCommands={[]}
                preview="edit"
                height={160}
                visibleDragbar={false}
                textareaProps={{
                  id: 'venue-description',
                  maxLength: 5000,
                  placeholder: 'Describe the court, facilities and house rules.',
                }}
              />
            </div>
          </div>
          <div className="col-span-full min-w-0">
            <div className="mb-2 flex items-center justify-between">
              <Label htmlFor="venue-images">Venue images</Label>
              <span className="text-xs text-muted-foreground">{photos.length}/3</span>
            </div>
            <Input
              id="venue-images"
              ref={picker}
              type="file"
              className="hidden"
              multiple
              accept={formats.join(',')}
              disabled={photos.length === 3}
              onChange={(e) => {
                choose(Array.from(e.target.files ?? []));
                e.target.value = '';
              }}
            />
            {photos.length > 0 && (
              <div className="mb-2 grid grid-cols-3 gap-2">
                {photos.map((file, i) => (
                  <Photo
                    key={file instanceof File ? file.name + i : file.fileId}
                    file={file}
                    remove={() => {
                      setPhotos(photos.filter((_, index) => index !== i));
                      setError('');
                    }}
                  />
                ))}
              </div>
            )}
            {photos.length < 3 && (
              <Button
                type="button"
                variant="ghost"
                className="w-full rounded-md border border-dashed border-court-muted"
                aria-describedby="photo-help"
                onClick={() => picker.current?.click()}
              >
                <ImagePlus size={18} />
                {photos.length ? 'Add more photos' : 'Choose photos'}
              </Button>
            )}
            <p id="photo-help" className="mt-2 text-xs text-muted-foreground">
              Up to 3 JPG, PNG or WebP files, 8 MB each.
            </p>
          </div>
          {error && (
            <p role="alert" className="col-span-full text-sm text-red-700">
              {error}
            </p>
          )}
          <Button
            className="col-span-full"
            loading={busy}
            type="submit"
            aria-label={court ? 'Save changes' : 'Publish venue'}
          >
            {court ? 'Save changes' : 'Publish venue'}
          </Button>
        </fieldset>
      </form>
    </Modal>
  );
}
