import { apiFetch, ApiError } from './api';

type UploadAuth = {
  publicKey: string;
  signature: string;
  expire: number;
  token: string;
};

async function profileUploadAuth(): Promise<UploadAuth> {
  const response = await fetch('/api/imagekit/auth', { cache: 'no-store' });
  const body = await response.json().catch(() => null);
  if (!response.ok)
    throw new ApiError(response.status, body?.error ?? 'Unable to authorize profile upload.');
  return body;
}

export async function uploadToImageKit(
  file: File,
  folder: '/courtside/profiles' | '/courtside/courts',
) {
  // Profile uploads use the session cookie. Court uploads require a provider or admin JWT.
  const auth =
    folder === '/courtside/profiles'
      ? await profileUploadAuth()
      : await apiFetch<UploadAuth>('/media/imagekit-auth', { cache: 'no-store' });

  if (!auth?.publicKey || !auth.signature || !auth.token || !Number.isFinite(auth.expire)) {
    throw new Error('Image upload authorization is incomplete. Check the ImageKit configuration.');
  }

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
  const result = await response.json().catch(() => null);
  if (
    response.status === 401 ||
    response.status === 403 ||
    result?.message === 'Your account cannot be authenticated.'
  ) {
    throw new Error('ImageKit rejected the upload credentials. Check the ImageKit key pair.');
  }
  if (!response.ok) throw new Error(result?.message ?? 'Image upload failed.');
  if (typeof result?.url !== 'string' || typeof result.fileId !== 'string') {
    throw new Error('ImageKit did not return the uploaded image.');
  }
  return { url: result.url as string, fileId: result.fileId as string };
}
