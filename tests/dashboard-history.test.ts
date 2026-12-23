import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { BookingPanel } from '../src/components/dashboard/booking-panel';

for (const role of ['player', 'provider', 'admin'] as const) {
  test(`${role} dashboard separates active bookings and history`, () => {
    const html = renderToStaticMarkup(createElement(BookingPanel, { role }));
    assert.match(html, /aria-label="Active bookings"/);
    assert.match(html, /aria-label="Booking history"/);
  });

  test(`${role} dashboard separates current and past payments`, () => {
    const html = renderToStaticMarkup(createElement(BookingPanel, { role, paymentsOnly: true }));
    assert.match(html, /aria-label="Payments for active bookings"/);
    assert.match(html, /aria-label="Payment history"/);
    assert.equal(html.includes('View all payments together'), role === 'player');
  });
}

test('the standalone player history only shows previous bookings', () => {
  const html = renderToStaticMarkup(
    createElement(BookingPanel, { role: 'player', history: true }),
  );
  assert.match(html, /aria-label="Booking history"/);
  assert.doesNotMatch(html, /aria-label="Active bookings"/);
});
