import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NextRequest } from 'next/server';
import { auth } from '../src/lib/auth';
import { proxy } from '../src/proxy';

const origin = 'http://localhost:3000';
async function redirectFor(path: string) {
  const response = await proxy(new NextRequest(origin + path));
  return response.headers.get('location');
}

for (const role of ['admin', 'provider', 'player', 'user']) {
  test(`the session sends ${role} to the correct dashboard without a loop`, async (t) => {
    t.mock.method(auth.api, 'getSession', async () => ({ user: { role } }));
    const dashboard = '/dashboard/' + (role === 'user' ? 'player' : role);
    for (const path of ['/login', '/register', '/dashboard']) {
      assert.equal(await redirectFor(path), origin + dashboard);
    }
    assert.equal(await redirectFor(dashboard), null);
  });
}

test('dashboard callbacks cannot override the signed-in role', async (t) => {
  t.mock.method(auth.api, 'getSession', async () => ({ user: { role: 'provider' } }));
  for (const path of [
    '/dashboard/admin',
    '/dashboard?callbackURL=/dashboard/admin?view=users',
    '/dashboard?callbackURL=https://example.org',
    '/dashboard?court=alpha',
  ]) {
    assert.equal(await redirectFor(path), origin + '/dashboard/provider');
  }
  assert.equal(
    await redirectFor('/dashboard?callbackURL=/dashboard/provider?view=inventory'),
    origin + '/dashboard/provider?view=inventory',
  );
});

test('player court selections are carried to the dashboard', async (t) => {
  t.mock.method(auth.api, 'getSession', async () => ({ user: { role: 'player' } }));
  assert.equal(
    await redirectFor('/dashboard?court=alpha&date=2026-12-28'),
    origin + '/dashboard/player?court=alpha&date=2026-12-28',
  );
});

test('signed-out visitors can sign in and cannot enter the dashboard', async (t) => {
  t.mock.method(auth.api, 'getSession', async () => null);
  assert.equal(await redirectFor('/login'), null);
  assert.equal(await redirectFor('/register'), null);
  assert.equal(await redirectFor('/dashboard'), origin + '/login?callbackURL=%2Fdashboard');
});
