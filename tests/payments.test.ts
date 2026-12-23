import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  gatewayUrl,
  managementAction,
  money,
  paymentState,
  type PaymentAttempt,
  type PaymentStatusResponse,
} from '../src/lib/payments';

test('checkout links require the exact HTTPS sandbox origin without credentials', () => {
  const origin = 'https://sandbox.sslcommerz.com';
  assert.equal(gatewayUrl(origin + '/checkout'), origin + '/checkout');
  for (const url of [
    'http://sandbox.sslcommerz.com',
    '//sandbox.sslcommerz.com',
    origin + '.example.org',
    origin + ':8080',
    'https://user@sandbox.sslcommerz.com',
    'javascript:alert(1)',
    'blob:' + origin + '/checkout',
  ]) {
    assert.throws(() => gatewayUrl(url));
  }
});
test('currency is displayed in major units with two decimal places', () => {
  assert.match(money({ currency: 'BDT', amountMinor: 50000 }), /500\.00/);
  assert.match(money({ currency: 'BDT', amountMinor: 1050 }), /10\.50/);
});

function state(
  attempt?: PaymentAttempt['status'],
  status: PaymentStatusResponse['status'] = 'PENDING',
  now = 1,
  booking: PaymentStatusResponse['booking']['status'] = 'PENDING',
) {
  const createdAt = new Date(0).toISOString();
  return paymentState(
    {
      bookingId: 'test',
      amountMinor: 1000,
      currency: 'BDT',
      createdAt,
      status,
      paidAt: null,
      booking: { status: booking, holdExpiresAt: new Date(2).toISOString() },
      attempts: attempt ? [{ status: attempt, createdAt }] : [],
    },
    now,
  );
}
test('a hold closes at its exact deadline without treating unresolved attempts as failed', () => {
  assert.equal(state(), 'ready');
  assert.equal(state(undefined, 'PENDING', 2), 'closed');
  assert.equal(state('FAILED', 'FAILED', 2), 'closed');
  assert.equal(state('PENDING'), 'resume');
  assert.equal(state('PENDING', 'PENDING', 2), 'checking');
  assert.equal(state('INITIALIZING'), 'checking');
  assert.equal(state('REVIEW', 'PENDING', 3), 'review');
});
test('failed and cancelled checkouts can only restart on a pending booking', () => {
  assert.equal(state('FAILED', 'FAILED'), 'failed');
  assert.equal(state('CANCELLED', 'FAILED'), 'cancelled');
  assert.equal(state('FAILED', 'FAILED', 1, 'CANCELLED'), 'closed');
  assert.equal(state('CANCELLED', 'FAILED', 1, 'EXPIRED'), 'closed');
  assert.equal(state('PAID', 'PAID', 3, 'PAID'), 'paid');
  assert.equal(state('PAID', 'REFUNDED', 3, 'COMPLETED'), 'refunded');
});

test('provider actions require both the correct booking state and verified payment', () => {
  assert.equal(managementAction('PENDING', 'PAID'), null);
  assert.equal(managementAction('PAID', 'PENDING'), null);
  assert.equal(managementAction('PAID', 'PAID'), 'APPROVED');
  assert.equal(managementAction('APPROVED', 'PAID'), 'COMPLETED');
  assert.equal(managementAction('APPROVED', 'REFUNDED'), null);
});
