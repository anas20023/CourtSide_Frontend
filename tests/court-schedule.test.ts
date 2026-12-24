import assert from 'node:assert/strict';
import { test } from 'node:test';
import { changedSlots } from '../src/lib/court-schedule';

function formData() {
  const form = new FormData();
  for (const [id, start, end] of [
    ['a', '14:00', '15:00'],
    ['b', '13:00', '14:00'],
  ]) {
    form.set('start-' + id, start);
    form.set('end-' + id, end);
    form.set('active-' + id, 'on');
  }
  return form;
}
const existing = { id: 'a', startsAt: '14:00', endsAt: '15:00', priceMinor: 90000, isActive: true };
const rows = [{ key: 'a', slot: existing }, { key: 'b' }];

test('schedule sends only changed slots and keeps base prices in minor units', () => {
  const form = formData();
  assert.deepEqual(changedSlots(form, rows, 90000), [
    { id: undefined, startsAt: '13:00', endsAt: '14:00', priceMinor: 90000, isActive: true },
  ]);
  form.delete('active-a');
  form.set('price-b', '850.75');
  const slots = changedSlots(form, rows, 90000);
  assert.deepEqual(slots[0], { ...existing, isActive: false });
  assert.equal(slots[1].priceMinor, 85075);
});

test('slot validation checks unchanged and new rows together in chronological order', () => {
  const form = formData();
  form.set('end-b', '14:30');
  assert.throws(() => changedSlots(form, rows, 90000), /Slots 2 and 1 overlap/);
  form.set('end-b', '13:00');
  assert.throws(() => changedSlots(form, rows, 90000), /Slot 2 must end after/);
});
