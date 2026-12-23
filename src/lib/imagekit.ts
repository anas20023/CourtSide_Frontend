import { authClient } from './auth-client';
export async function uploadToImageKit(
  file: File,
  folder: string,
  authEndpoint = '/api/imagekit/auth',
) {
  const tokenResult = authEndpoint.startsWith('http') ? await authClient.$fetch('/token') : null;
  const token = (tokenResult?.data as { token?: string } | null)?.token;
  const authResponse = await fetch(
    authEndpoint,
    token ? { headers: { Authorization: `Bearer ${token}` } } : undefined,
  );
  const auth = await authResponse.json();
  if (!authResponse.ok) throw new Error(auth.error ?? 'Unable to authorize image upload.');
  const form = new FormData();
  form.append('file', file);
  form.append('fileName', file.name);
  form.append('folder', folder);
  form.append('publicKey', auth.publicKey);
  form.append('signature', auth.signature);
  form.append('expire', String(auth.expire));
  form.append('token', auth.token);
  const response = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
    method: 'POST',
    body: form,
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.message ?? 'Image upload failed.');
  return { url: result.url as string, fileId: result.fileId as string };
}
