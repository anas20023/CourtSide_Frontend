'use client';

import { LogIn, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Brand } from './brand';

export function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [isLoggedIn] = useState(false);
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
                    className={(menuOpen ? 'flex' : 'hidden') + ' absolute left-0 right-0 top-18.5 flex-col gap-2 rounded-xl border border-border bg-background p-4 shadow-xl sm:static sm:flex sm:flex-row sm:items-center sm:gap-8 sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none'}>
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
                        {isLoggedIn ? (
                            <button
                                className="grid size-10 place-items-center rounded-full bg-lime text-xs font-extrabold text-foreground"
                                type="button"
                                onClick={() =>
                                    toast('Your profile is coming soon.')
                                }
                                aria-label="Open account menu">
                                AK
                            </button>
                        ) : (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                    toast.success('Login will be available at launch.')
                                }>
                                <LogIn size={15} /> Login
                            </Button>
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
