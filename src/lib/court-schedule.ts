type Slot = { id: string; startsAt: string; endsAt: string; priceMinor: number; isActive: boolean };
type SlotRow = { key: string; slot?: Slot };

export function changedSlots(form: FormData, rows: SlotRow[], basePrice: number) {
  const times = rows.map(({ key, slot }, index) => {
    const startsAt = String(form.get('start-' + key) ?? '');
    const endsAt = String(form.get('end-' + key) ?? '');
    if (!startsAt || !endsAt || endsAt <= startsAt)
      throw new Error('Slot ' + (index + 1) + ' must end after it starts.');
    const price = form.get('price-' + key);
    const priceMinor = price ? Math.round(Number(price) * 100) : basePrice;
    const isActive = form.has('active-' + key);
    const changed =
      !slot ||
      slot.startsAt !== startsAt ||
      slot.endsAt !== endsAt ||
      slot.priceMinor !== priceMinor ||
      slot.isActive !== isActive;
    return {
      number: index + 1,
      changed,
      value: { id: slot?.id, startsAt, endsAt, priceMinor, isActive },
    };
  });
  const sorted = [...times].sort((a, b) => a.value.startsAt.localeCompare(b.value.startsAt));
  for (let i = 1; i < sorted.length; i++) {
    const previous = sorted[i - 1],
      current = sorted[i];
    if (current.value.startsAt < previous.value.endsAt)
      throw new Error(
        'Slots ' + previous.number + ' and ' + current.number + ' overlap. Change their times.',
      );
  }
  return times.filter((row) => row.changed).map((row) => row.value);
}
