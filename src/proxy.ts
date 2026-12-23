import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { authDestination } from '@/lib/auth-destination';
import { auth } from '@/lib/auth';

const securedPrefixes = ['/dashboard', '/profile', '/bookings', '/settings', '/account'];
const authRoutes = ['/login', '/register'];

function isUnder(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

function dashboardForRole(role: unknown) {
  return role === 'admin' || role === 'provider' || role === 'player' ? role : 'player';
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isSecuredRoute = securedPrefixes.some((prefix) => isUnder(pathname, prefix));
  const isAuthRoute = authRoutes.includes(pathname);

  if (!isSecuredRoute && !isAuthRoute) return NextResponse.next();

  const session = await auth.api.getSession({ headers: request.headers }).catch(() => null);
  if (!session?.user) {
    if (!isSecuredRoute) return NextResponse.next();
    const loginUrl = new URL('/login', request.url);
    const view = request.nextUrl.searchParams.get('view');
    loginUrl.searchParams.set(
      'callbackURL',
      pathname + (view && /^[a-z]+$/.test(view) ? '?view=' + view : ''),
    );
    return NextResponse.redirect(loginUrl);
  }

  const role = dashboardForRole(session.user.role);
  const dashboardPath = '/dashboard/' + role;
  if (pathname === dashboardPath) return NextResponse.next();

  const target = new URL(dashboardPath, request.url);
  if (isAuthRoute || pathname === '/dashboard') {
    const { destination, query } = authDestination(request.nextUrl.searchParams);
    if (destination?.startsWith(dashboardPath + '?')) {
      target.search = new URL(destination, request.url).search;
    } else if (role === 'player' && destination?.startsWith('/courts/')) {
      target.search = query;
    }
  }
  return NextResponse.redirect(target);
}

export const config = {
  matcher: [
    '/login',
    '/register',
    '/dashboard/:path*',
    '/profile/:path*',
    '/bookings/:path*',
    '/settings/:path*',
    '/account/:path*',
  ],
};
