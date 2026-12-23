'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ImagePlus, X } from 'lucide-react';
import MDEditor, { commands } from '@uiw/react-md-editor';
import '@uiw/react-md-editor/markdown-editor.css';
import toast from 'react-hot-toast';
import { apiFetch } from '@/lib/api';
import { uploadToImageKit } from '@/lib/imagekit';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Modal } from '@/components/ui/modal';
import { Skeleton } from '@/components/ui/skeleton';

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
    <div className="relative aspect-[4/3] overflow-hidden rounded-md border bg-secondary">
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
  const nextDraft = useRef(1);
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
    const slots = [];
    const priceMinor = Math.round(Number(form.get('price')) * 100);
    const times = [];
    for (const [index, { key, slot }] of rows.entries()) {
      const start = String(form.get('start-' + key));
      const end = String(form.get('end-' + key));
      const price = form.get('price-' + key);
      const amount = price ? Math.round(Number(price) * 100) : priceMinor;
      const startsAt = start,
        endsAt = end,
        isActive = form.has('active-' + key);
      if (endsAt <= startsAt) return setError('Slot ' + (index + 1) + ' must end after it starts.');
      times.push({ startsAt, endsAt, number: index + 1 });
      if (
        slot &&
        start === slot.startsAt &&
        end === slot.endsAt &&
        amount === slot.priceMinor &&
        slot.isActive === isActive
      )
        continue;
      slots.push({ id: slot?.id, startsAt, endsAt, isActive, priceMinor: amount });
    }
    times.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
    for (let i = 1; i < times.length; i++) {
      if (times[i].startsAt < times[i - 1].endsAt)
        return setError(
          'Slots ' +
            times[i - 1].number +
            ' and ' +
            times[i].number +
            ' overlap. Change their times.',
        );
    }
    if (description.length > 5000) return setError('Shorten the description to 5,000 characters.');
    setBusy(true);
    setError('');
    try {
      const images = [];
      for (const file of photos) {
        if (!(file instanceof File)) {
          images.push(file);
          continue;
        }
        let image = uploaded.current.get(file);
        if (!image) {
          image = await uploadToImageKit(
            file,
            '/courtside/courts',
            (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1') +
              '/media/imagekit-auth',
          );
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
      onClose={() => {
        if (!busy) onClose();
      }}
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
          <section
            className="col-span-full flex min-w-0 flex-col gap-3"
            aria-labelledby="slots-heading"
          >
            <div>
              <h3 id="slots-heading" className="font-semibold">
                Daily slots · Dhaka time
              </h3>
              <p className="text-xs text-muted-foreground">
                Leave a slot price blank to use the base price for a new slot.
              </p>
            </div>
            {rows.map(({ key, slot }, i) => (
              <fieldset
                key={key}

                className="min-w-0 rounded-md border px-3 pb-3"
              >
                <legend className="px-1 text-sm font-medium">
                  Slot {i + 1}
                  {slot?._count.bookings ? ' · Time locked by booking history' : ''}
                </legend>
                <div className="grid min-w-0 grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
                  <Label>
                    Starts
                    <Input
                      type="time"
                      readOnly={!!slot?._count.bookings}
                      required
                      name={'start-' + key}
                      defaultValue={slot ? slot.startsAt : undefined}
                    />
                  </Label>
                  <Label>
                    Ends
                    <Input
                      type="time"
                      readOnly={!!slot?._count.bookings}
                      required
                      name={'end-' + key}
                      defaultValue={slot ? slot.endsAt : undefined}
                    />
                  </Label>
                  <Label>
                    Price (BDT)
                    <Input
                      type="number"
                      name={'price-' + key}
                      defaultValue={slot ? slot.priceMinor / 100 : undefined}
                      required={!!slot}
                      min="0"
                      step="0.01"
                      max="1000000"
                      placeholder="Base price"
                    />
                  </Label>
                  <Label className="flex items-center gap-2 self-end py-2">
                    <Input
                      className="size-4 p-0 accent-brand"
                      type="checkbox"
                      name={'active-' + key}
                      defaultChecked={slot?.isActive ?? true}
                    />
                    Published
                  </Label>
                  {!slot && (court || drafts.length > 1) && (
                    <Button
                      type="button"
                      size="sm"
                      className="self-end justify-self-end"
                      variant="ghost"
                      aria-label={'Remove slot ' + (i + 1)}
                      onClick={() => {
                        setDrafts(drafts.filter((id) => 'draft-' + id !== key));
                        setError('');
                      }}
                    >
                      Remove slot
                    </Button>
                  )}
                </div>
              </fieldset>
            ))}
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="self-start"
              onClick={() => {
                setDrafts([...drafts, nextDraft.current++]);
                setError('');
              }}
            >
              Add slot
            </Button>
          </section>
          <div className="col-span-full min-w-0" data-color-mode="light">
            <div className="mb-2 flex items-center justify-between">
              <Label htmlFor="venue-description">Description</Label>
              <span className="text-xs tabular-nums text-muted-foreground">
                {description.length}/5000
              </span>
            </div>
            <div className="overflow-hidden rounded-md border border-input focus-within:border-ring [&_.w-md-editor]:shadow-none [&_.w-md-editor-toolbar_button]:!size-9">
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
            type="submit"
            aria-label={court ? 'Save changes' : 'Publish venue'}
          >
            {busy ? <Skeleton className="h-4 w-28" /> : court ? 'Save changes' : 'Publish venue'}
          </Button>
        </fieldset>
      </form>
    </Modal>
  );
}
