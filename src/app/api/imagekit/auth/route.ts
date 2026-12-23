import { NextResponse } from 'next/server';
import ImageKit from 'imagekit';
import { auth } from '@/lib/auth';
export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user)
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  const publicKey =
    process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY?.trim() || process.env.IMAGEKIT_PUBLIC_KEY?.trim();
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY?.trim();
  const urlEndpoint =
    process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT?.trim() ||
    process.env.IMAGEKIT_URL_ENDPOINT?.trim();
  if (!publicKey || !privateKey || !urlEndpoint)
    return NextResponse.json({ error: 'Image uploads are not configured yet.' }, { status: 503 });

  const imageKit = new ImageKit({ publicKey, privateKey, urlEndpoint });
  return NextResponse.json(
    { ...imageKit.getAuthenticationParameters(), publicKey },
    { headers: { 'Cache-Control': 'private, no-store' } },
  );
}
