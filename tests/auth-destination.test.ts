import assert from 'node:assert/strict';
import { test } from 'node:test';
import { authDestination } from '../src/lib/auth-destination';

test('switching authentication screens retains the booking intent only', () => {
  const result = authDestination(new URLSearchParams('court=court-1&date=2026-12-28&other=value'));
  assert.equal(result.destination, '/courts/court-1?date=2026-12-28');
  assert.equal(result.query, 'court=court-1&date=2026-12-28');
  assert.deepEqual(authDestination(new URLSearchParams(result.query)), result);
});

test('role dashboard links preserve the selected view across authentication', () => {
  const callbackURL = '/dashboard/player?view=payments';
  const { query, destination } = authDestination(new URLSearchParams({ callbackURL }));
  assert.equal(destination, callbackURL);
  assert.equal(new URLSearchParams(query).get('callbackURL'), callbackURL);
});

test('invalid court paths and untrusted callbacks are ignored', () => {
  for (const callbackURL of [
    'https://example.org',
    '//example.org',
    '/dashboard/player/../../login',
    '/dashboard/player?view=payments&next=external',
  ]) {
    assert.deepEqual(authDestination(new URLSearchParams({ court: '../login', callbackURL })), {
      destination: null,
      query: '',
    });
  }
});
