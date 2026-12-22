'use client';

import { LogIn, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { authClient } from '@/lib/auth-client';
import { LogoutButton } from '@/components/auth/logout-button';
import { Brand } from './brand';

export function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const { data: session, isPending } = authClient.useSession();
    const user = session?.user;
    const role =
        user?.role === 'admin' ||
        user?.role === 'provider' ||
        user?.role === 'player'
            ? user.role
            : 'player';
    const initials = user?.name?.trim().slice(0, 2).toUpperCase() || 'US';
    const [accountOpen, setAccountOpen] = useState(false);
    const closeMenu = () => setMenuOpen(false);
    return (
        <header className="border-b border-border bg-background">
            <nav
                className="relative z-10 mx-auto flex h-18.5 w-[calc(100%-32px)] max-w-290 items-center justify-between sm:h-22 sm:w-[calc(100%-48px)]"
                aria-label="Main navigation">
                <Link href="/" aria-label="CourtSide home">
                    <Brand className="h-auto w-33.75 sm:w-39.5" />
                </Link>
                <div
                    className={
                        (menuOpen ? 'flex' : 'hidden') +
                        ' absolute left-0 right-0 top-18.5 flex-col gap-2 rounded-xl border border-border bg-background p-4 shadow-xl sm:static sm:flex sm:flex-row sm:items-center sm:gap-8 sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none'
                    }>
                    <Link
                        className="py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
                        href="/courts"
                        onClick={closeMenu}>
                        Browse courts
                    </Link>
                    <Link
                        className="py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
                        href="/how-it-works"
                        onClick={closeMenu}>
                        How it works
                    </Link>
                    <Link
                        className="py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
                        href="/contact"
                        onClick={closeMenu}>
                        Contact
                    </Link>
                    <div className="mt-2 flex items-center justify-end gap-2 border-t border-border pt-3 sm:mt-0 sm:border-0 sm:pt-0">
                        {user ? (
                            <div className="relative">
                                <button
                                    className="grid size-10 cursor-pointer place-items-center overflow-hidden rounded-full bg-lime text-xs font-extrabold text-foreground transition hover:-translate-y-0.5"
                                    type="button"
                                    aria-label="Open account menu"
                                    aria-expanded={accountOpen}
                                    onClick={() =>
                                        setAccountOpen(!accountOpen)
                                    }>
                                    {user.image ? (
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
                                </button>
                                {accountOpen && (
                                    <div className="absolute right-0 top-12 z-30 w-60 rounded-xl border border-border bg-background p-2 shadow-xl">
                                        <div className="border-b border-border px-3 pb-3 pt-2">
                                            <p className="truncate text-sm font-bold text-foreground">
                                                {user.name}
                                            </p>
                                            <p className="truncate text-xs text-muted-foreground">
                                                {user.email}
                                            </p>
                                        </div>
                                        <Link
                                            className="mt-2 block rounded-lg px-3 py-2.5 text-sm font-semibold text-foreground hover:bg-secondary"
                                            href={`/dashboard/${role}`}
                                            onClick={() => {
                                                setAccountOpen(false);
                                                closeMenu();
                                            }}>
                                            Open dashboard
                                        </Link>
                                        <LogoutButton className="mt-1 h-10 w-full justify-start rounded-lg px-3" />
                                    </div>
                                )}
                            </div>
                        ) : (
                            <Link
                                aria-disabled={isPending}
                                className="inline-flex h-9 items-center gap-2 rounded-full border border-border px-4 text-sm font-semibold text-foreground transition hover:bg-secondary"
                                href="/login"
                                onClick={closeMenu}>
                                <LogIn size={15} /> Login
                            </Link>
                        )}
                    </div>
                </div>
                <button
                    className="grid cursor-pointer size-10 place-items-center border-0 bg-transparent text-foreground sm:hidden"
                    type="button"
                    aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                    aria-expanded={menuOpen}
                    onClick={() => setMenuOpen(!menuOpen)}>
                    {menuOpen ? <X /> : <Menu />}
                </button>
            </nav>
        </header>
    );
}
