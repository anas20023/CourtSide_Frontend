import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GET } from '../src/app/api/imagekit/auth/route';
import { auth } from '../src/lib/auth';
import { uploadToImageKit } from '../src/lib/imagekit';

const file = new File(['image'], 'photo.png', { type: 'image/png' });

test('profile signing and upload use the same public key with the documented variables', async (t) => {
  const original = process.env;
  process.env = {
    ...original,
    NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY: 'public_test',
    NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT: 'https://ik.imagekit.io/test',
    IMAGEKIT_PRIVATE_KEY: 'private_test',
  };
  delete process.env.IMAGEKIT_PUBLIC_KEY;
  t.after(() => {
    process.env = original;
  });
  t.mock.method(auth.api, 'getSession', async () => ({ user: { id: 'test' } }));
  const tokens = new Set<string>();
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    if (url === '/api/imagekit/auth') {
      assert.equal(init.cache, 'no-store');
      const response = await GET(new Request('http://localhost/api/imagekit/auth'));
      assert.equal(response.status, 200);
      assert.match(response.headers.get('cache-control') ?? '', /no-store/);
      const body = await response.clone().json();
      assert.deepEqual(Object.keys(body).sort(), ['expire', 'publicKey', 'signature', 'token']);
      return response;
    }
    assert.equal(url, 'https://upload.imagekit.io/api/v1/files/upload');
    assert.ok(init.body instanceof FormData);
    assert.equal(init.body.get('publicKey'), 'public_test');
    assert.ok(init.body.get('signature'));
    assert.ok(Number(init.body.get('expire')) > Date.now() / 1000);
    tokens.add(String(init.body.get('token')));
    return Response.json({ url: 'https://ik.imagekit.io/test/photo.png', fileId: 'photo' });
  });
  await uploadToImageKit(file, '/courtside/profiles');
  await uploadToImageKit(file, '/courtside/profiles');
  assert.equal(tokens.size, 2);
});

test('incomplete authorization stops before sending the file to ImageKit', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ signature: 'signature', token: 'token', expire: 123456 }),
  );
  await assert.rejects(uploadToImageKit(file, '/courtside/profiles'), /incomplete/);
  assert.equal(fetchMock.mock.callCount(), 1);
});

test('a missing session is reported before attempting the upload', async (t) => {
  t.mock.method(auth.api, 'getSession', async () => null);
  const response = await GET(new Request('http://localhost/api/imagekit/auth'));
  assert.equal(response.status, 401);
});
