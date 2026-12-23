'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
    Bell,
    CalendarDays,
    ChevronDown,
    LayoutDashboard,
    Menu,
    PanelLeftClose,
    PanelLeftOpen,
    Search,
    Settings2,
    ShieldCheck,
    Store,
    X,
} from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { LogoutButton } from '@/components/auth/logout-button';
import { Brand } from '@/components/landing/brand';
import { Button } from '@/components/ui/button';

function rolePath(role: unknown) {
    return role === 'admin' || role === 'provider' ? role : 'player';
}

export function DashboardLayout({
    children,
}: Readonly<{ children: React.ReactNode }>) {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const { data: session } = authClient.useSession();
    const user = session?.user;
    const role = rolePath(user?.role);
    const initials = user?.name?.trim().slice(0, 2).toUpperCase() || 'US';
    const navItems =
        role === 'admin'
            ? [
                  {
                      label: 'Overview',
                      href: `/dashboard/${role}`,
                      icon: LayoutDashboard,
                  },
                  {
                      label: 'Provider queue',
                      href: '/contact#provider-interest',
                      icon: ShieldCheck,
                  },
                  {
                      label: 'Settings',
                      href: `/dashboard/${role}?view=settings`,
                      icon: Settings2,
                  },
              ]
            : role === 'provider'
              ? [
                    {
                        label: 'Overview',
                        href: `/dashboard/${role}`,
                        icon: LayoutDashboard,
                    },
                    { label: 'Courts', href: '/courts', icon: Store },
                    {
                        label: 'Bookings',
                        href: `/dashboard/${role}?view=bookings`,
                        icon: CalendarDays,
                    },
                    {
                        label: 'Settings',
                        href: `/dashboard/${role}?view=settings`,
                        icon: Settings2,
                    },
                ]
              : [
                    {
                        label: 'Overview',
                        href: `/dashboard/${role}`,
                        icon: LayoutDashboard,
                    },
                    { label: 'Browse courts', href: '/courts', icon: Store },
                    {
                        label: 'Bookings',
                        href: `/dashboard/${role}?view=bookings`,
                        icon: CalendarDays,
                    },
                    {
                        label: 'Settings',
                        href: `/dashboard/${role}?view=settings`,
                        icon: Settings2,
                    },
                ];

    return (
        <div className="min-h-screen bg-court-wash text-foreground">
            {mobileOpen && (
                <button
                    className="fixed inset-0 z-30 cursor-default bg-foreground/35 lg:hidden"
                    type="button"
                    aria-label="Close navigation"
                    onClick={() => setMobileOpen(false)}
                />
            )}
            <aside
                className={`${mobileOpen ? 'translate-x-0' : '-translate-x-full'} ${collapsed ? 'lg:w-20' : 'lg:w-64'} fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-border bg-background transition-all duration-200 lg:translate-x-0`}>
                <div
                    className={`${collapsed ? 'lg:justify-center' : 'justify-between'} flex h-20 items-center border-b border-border px-4`}>
                    <Link
                        className={`${collapsed ? 'lg:hidden' : ''} block`}
                        href="/"
                        aria-label="CourtSide home">
                        <Brand className="h-auto w-32" />
                    </Link>
                    <span
                        className={`${collapsed ? 'hidden lg:block' : 'hidden'} rounded-lg bg-accent p-2 text-brand`}>
                        <Brand className="h-7 w-7 object-cover object-left" />
                    </span>
                    <button
                        className="grid size-9 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:bg-secondary lg:hidden"
                        type="button"
                        aria-label="Close navigation"
                        onClick={() => setMobileOpen(false)}>
                        <X size={18} />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto p-3">
                    <p
                        className={`${collapsed ? 'lg:text-center lg:text-[8px]' : ''} px-3 pb-3 pt-3 text-[10px] font-extrabold uppercase tracking-[.16em] text-court-muted`}>
                        {collapsed ? '' : 'Workspace'}
                    </p>
                    <nav
                        className="grid gap-1"
                        aria-label="Dashboard navigation">
                        {navItems.map(({ label, href, icon: Icon }) => (
                            <Link
                                className={`${collapsed ? 'lg:justify-center lg:px-0' : ''} flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold text-muted-foreground transition hover:bg-secondary hover:text-foreground`}
                                href={href}
                                key={label}
                                onClick={() => setMobileOpen(false)}>
                                <Icon size={17} />
                                <span className={collapsed ? 'lg:hidden' : ''}>
                                    {label}
                                </span>
                            </Link>
                        ))}
                    </nav>
                </div>
                <div className="border-t border-border p-3 flex flex-col justify-between">
                    <div
                        className={`${collapsed ? 'lg:justify-center' : ''} mb-2 flex items-center gap-3 rounded-lg bg-court-wash p-2`}>
                        <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-lime text-xs font-extrabold text-foreground">
                            {user?.image ? (
                                <span
                                    className="size-full bg-cover bg-center"
                                    role="img"
                                    aria-label={`${user.name} avatar`}
                                    style={{
                                        backgroundImage: `url(${user.image})`,
                                    }}
                                />
                            ) : (
                                initials
                            )}
                        </span>
                        <div className={collapsed ? 'lg:hidden' : 'min-w-0'}>
                            <p className="truncate text-xs font-bold">
                                {user?.name || 'CourtSide player'}
                            </p>
                            <p className="text-[10px] capitalize text-muted-foreground">
                                {role}
                            </p>
                        </div>
                    </div>
                    <div className='px-2'>
                        <LogoutButton
                            className={`${collapsed ? 'lg:size-8 lg:px-0' : ''} w-full`}
                            icononly={collapsed && !mobileOpen}
                        />
                    </div>
                </div>
            </aside>
            <div
                className={`${collapsed ? 'lg:pl-20' : 'lg:pl-64'} min-h-screen transition-all duration-200`}>
                <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur sm:px-8">
                    <div className="flex items-center gap-3">
                        <Button
                            className="lg:hidden"
                            variant="ghost"
                            size="icon"
                            type="button"
                            aria-label="Open navigation"
                            onClick={() => setMobileOpen(true)}>
                            <Menu size={19} />
                        </Button>
                        <button
                            className="hidden size-10 cursor-pointer place-items-center rounded-lg border border-border text-muted-foreground transition hover:bg-secondary hover:text-foreground lg:grid"
                            type="button"
                            onClick={() => setCollapsed(!collapsed)}
                            aria-label={
                                collapsed
                                    ? 'Expand sidebar'
                                    : 'Collapse sidebar'
                            }>
                            {collapsed ? (
                                <PanelLeftOpen size={18} />
                            ) : (
                                <PanelLeftClose size={18} />
                            )}
                        </button>
                        <span className="text-sm font-semibold text-court-muted">
                            {role} workspace
                        </span>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-4">
                        <Button
                            className="hidden sm:inline-flex"
                            variant="ghost"
                            size="icon"
                            type="button"
                            aria-label="Search">
                            <Search size={18} />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            type="button"
                            aria-label="Notifications">
                            <Bell size={18} />
                        </Button>
                        <div className="hidden h-6 w-px bg-border sm:block" />
                        <Link
                            className="hidden items-center gap-2 text-sm font-semibold sm:flex"
                            href={`/dashboard/${role}`}>
                            {user?.name || 'Account'}
                            <ChevronDown
                                size={15}
                                className="text-court-muted"
                            />
                        </Link>
                    </div>
                </header>
                <div>{children}</div>
            </div>
        </div>
    );
}
