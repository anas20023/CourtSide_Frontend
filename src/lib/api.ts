import { authClient } from './auth-client';
const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1';
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
  format: 'json' | 'pdf' = 'json',
): Promise<T> {
  const tokenResult = await authClient.$fetch('/token');
  const token = (tokenResult.data as { token?: string } | null)?.token;
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  if (response.ok && format === 'pdf') {
    if (!response.headers.get('content-type')?.startsWith('application/pdf'))
      throw new Error('Invalid invoice response.');
    return (await response.blob()) as T;
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const details = Array.isArray(body?.details)
      ? body.details
          .map(
            (item: { field?: string; path?: string[]; message?: string }) =>
              `${item.field || item.path?.join('.') || 'request'}: ${item.message || 'invalid'}`,
          )
          .join(', ')
      : '';
    throw new ApiError(response.status, body?.error || details || 'Request failed');
  }
  return body as T;
}
