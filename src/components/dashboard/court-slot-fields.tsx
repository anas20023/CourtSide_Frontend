import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Court } from './provider-inventory-panel';

type Props = {
  rows: { key: string; slot?: Court['slots'][number] }[];
  drafts: number[];
  editing: boolean;
  setDrafts: (drafts: number[]) => void;
  clearError: () => void;
};

export function CourtSlotFields({ rows, drafts, editing, setDrafts, clearError }: Props) {
  const nextDraft = useRef(1);
  return (
    <section className="col-span-full flex min-w-0 flex-col gap-3" aria-labelledby="slots-heading">
      <div>
        <h3 id="slots-heading" className="font-semibold">
          Daily slots · Dhaka time
        </h3>
        <p className="text-xs text-muted-foreground">
          Leave a slot price blank to use the base price for a new slot.
        </p>
      </div>
      {rows.map(({ key, slot }, i) => (
        <fieldset key={key} className="min-w-0 rounded-md border px-3 pb-3">
          <legend className="px-1 text-sm font-medium">
            Slot {i + 1}
            {slot?._count.bookings ? ' · Time locked by booking history' : ''}
          </legend>
          <div className="grid min-w-0 grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
            {(['start', 'end'] as const).map((field) => (
              <Label key={field}>
                {field === 'start' ? 'Starts' : 'Ends'}
                <Input
                  type="time"
                  readOnly={!!slot?._count.bookings}
                  required
                  name={field + '-' + key}
                  defaultValue={field === 'start' ? slot?.startsAt : slot?.endsAt}
                />
              </Label>
            ))}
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
            {!slot && (editing || drafts.length > 1) && (
              <Button
                type="button"
                size="sm"
                className="self-end justify-self-end"
                variant="ghost"
                aria-label={'Remove slot ' + (i + 1)}
                onClick={() => {
                  setDrafts(drafts.filter((id) => 'draft-' + id !== key));
                  clearError();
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
          clearError();
        }}
      >
        Add slot
      </Button>
    </section>
  );
}
