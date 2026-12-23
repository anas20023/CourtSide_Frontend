'use client';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { apiFetch } from '@/lib/api';
import { uploadToImageKit } from '@/lib/imagekit';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
type UploadedImage = { url: string; fileId: string };
type MyCourt = {
  id: string;
  name: string;
  area: string;
  address: string;
  priceMinor: number;
  isActive: boolean;
};
export function ProviderCourtManager() {
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [courts, setCourts] = useState<MyCourt[]>([]);
  const [loadingCourts, setLoadingCourts] = useState(true);
  const [revision, refresh] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    apiFetch<{ items: MyCourt[] }>('/courts/mine?page=1&pageSize=10', { signal: controller.signal })
      .then((result) => setCourts(result.items))
      .catch((error) => {
        if (!controller.signal.aborted)
          toast.error(error instanceof Error ? error.message : 'Unable to load your courts.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingCourts(false);
      });
    return () => controller.abort();
  }, [revision]);
  async function handleImages(event: React.ChangeEvent<HTMLInputElement>) {
    const files = [...(event.target.files ?? [])];
    if (files.length > 3) {
      toast.error('Upload up to 3 images.');
      return;
    }
    if (files.some((file) => !file.type.startsWith('image/') || file.size > 8 * 1024 * 1024)) {
      toast.error('Each image must be an image up to 8 MB.');
      return;
    }
    setUploading(true);
    try {
      const uploaded = await Promise.all(
        files.map((file) =>
          uploadToImageKit(
            file,
            '/courtside/courts',
            `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1'}/media/imagekit-auth`,
          ),
        ),
      );
      setImages(uploaded);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const startsAt = String(form.get('startsAt'));
    const endsAt = String(form.get('endsAt'));
    if (new Date(endsAt) <= new Date(startsAt)) {
      toast.error('End time must be after start time.');
      return;
    }
    setSaving(true);
    try {
      await apiFetch('/courts', {
        method: 'POST',
        body: JSON.stringify({
          name: form.get('name'),
          area: form.get('area'),
          address: form.get('address'),
          surface: form.get('surface'),
          description: form.get('description'),
          priceMinor: Number(form.get('priceMinor')) * 100,
          currency: 'BDT',
          isActive: true,
          images,
          slots: [
            { startsAt, endsAt, priceMinor: Number(form.get('priceMinor')) * 100, isActive: true },
          ],
        }),
      });
      toast.success('Court or turf published.');
      event.currentTarget.reset();
      setImages([]);
      refresh((n) => n + 1);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to publish venue.');
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="grid gap-4 lg:col-span-2">
      <article className="rounded-xl border border-border bg-background p-5 sm:p-6">
        <p className="text-xs font-semibold text-muted-foreground">Your inventory</p>
        <h2 className="mt-1 text-xl font-bold">My courts and turfs</h2>
        <div className="mt-4">
          {loadingCourts ? (
            <div className="grid gap-2">
              {Array.from({ length: 3 }, (_, index) => (
                <Skeleton className="h-12 w-full" key={index} />
              ))}
            </div>
          ) : courts.length === 0 ? (
            <p className="rounded-lg bg-court-wash p-4 text-sm text-muted-foreground">
              You have not published a court yet.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Area</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {courts.map((court) => (
                  <TableRow key={court.id}>
                    <TableCell className="font-semibold">{court.name}</TableCell>
                    <TableCell>{court.area}</TableCell>
                    <TableCell>৳{(court.priceMinor / 100).toLocaleString('en-BD')}</TableCell>
                    <TableCell>{court.isActive ? 'Published' : 'Hidden'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </article>
      <article className="rounded-xl border border-border bg-background p-5 sm:p-6">
        <p className="text-xs font-semibold text-muted-foreground">Provider inventory</p>
        <h2 className="mt-1 text-xl font-bold">Publish a court or turf</h2>
        <form className="mt-5 grid gap-4" onSubmit={(event) => void submit(event)}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Label>
              Name
              <Input name="name" required placeholder="Dhanmondi Court 01" />
            </Label>
            <Label>
              Area
              <Input name="area" required placeholder="Dhanmondi" />
            </Label>
          </div>
          <Label>
            Address
            <Input name="address" required />
          </Label>
          <div className="grid gap-4 sm:grid-cols-2">
            <Label>
              Surface
              <Input name="surface" placeholder="Synthetic" />
            </Label>
            <Label>
              Price per slot (BDT)
              <Input name="priceMinor" type="number" min="0" required />
            </Label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Label>
              Slot starts
              <Input name="startsAt" type="datetime-local" required />
            </Label>
            <Label>
              Slot ends
              <Input name="endsAt" type="datetime-local" required />
            </Label>
          </div>
          <Label>
            Description
            <textarea
              name="description"
              className="min-h-24 rounded-lg border border-input p-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
              placeholder="Tell players what makes this venue useful."
            />
          </Label>
          <Label>
            Venue images
            <Input
              className="mt-2"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={(event) => void handleImages(event)}
              disabled={uploading}
            />
            <span className="mt-1 block text-xs font-normal text-muted-foreground">
              Up to 3 images, 8 MB each. {images.length}/3 uploaded.
            </span>
          </Label>
          <Button type="submit" loading={saving || uploading}>
            {saving ? 'Publishing…' : uploading ? 'Uploading…' : 'Publish venue'}
          </Button>
        </form>
      </article>
    </div>
  );
}
