import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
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

    let session;
    try {
        session = await auth.api.getSession({ headers: request.headers });
    } catch {
        if (isSecuredRoute) {
            const loginUrl = new URL('/login', request.url);
            loginUrl.searchParams.set('callbackURL', pathname);
            return NextResponse.redirect(loginUrl);
        }
        return NextResponse.next();
    }

    const dashboardPath = `/dashboard/${dashboardForRole(session?.user?.role)}`;

    if (!session?.user && isSecuredRoute) {
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('callbackURL', pathname);
        return NextResponse.redirect(loginUrl);
    }

    if (session?.user && isAuthRoute) {
        return NextResponse.redirect(new URL(dashboardPath, request.url));
    }

    if (session?.user && isSecuredRoute && pathname !== dashboardPath) {
        return NextResponse.redirect(new URL(dashboardPath, request.url));
    }

    return NextResponse.next();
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
