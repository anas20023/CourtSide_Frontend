'use client';

import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';

export function WaitlistSection() {
    const [email, setEmail] = useState('');
    function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!email.trim())
            return toast.error('Enter your email to join the list');
        toast.success('You’re on the list. We’ll keep you posted.');
        setEmail('');
    }
    return (
        <section
            className="mx-auto w-[calc(100%-32px)] max-w-290 py-20 sm:w-[calc(100%-48px)] sm:py-28"
            id="contact">
            <div className="grid items-center gap-8 rounded-2xl bg-accent px-6 py-10 sm:grid-cols-2 sm:gap-20 sm:px-16 sm:py-16">
                <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-[.13em] text-brand">
                        CourtSide is coming soon
                    </p>
                    <h2 className="mt-3 text-[clamp(2.6rem,5vw,4rem)] font-bold leading-[.98] tracking-[-.07em]">
                        Be first on court.
                    </h2>
                    <p className="mt-4 max-w-87.5 text-sm leading-relaxed text-muted-foreground">
                        Join the early access list for launch news, local club
                        drops, and a free first booking.
                    </p>
                </div>
                <form onSubmit={handleSubmit}>
                    <label
                        className="mb-2 block text-xs font-extrabold"
                        htmlFor="email">
                        Email address
                    </label>
                    <div className="flex flex-col gap-2 sm:flex-row">
                        <input
                            className="h-14 min-w-0 flex-1 rounded-full border border-court-line bg-white px-5 text-foreground outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/15"
                            id="email"
                            type="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            placeholder="you@example.com"
                            required
                        />
                        <Button type="submit">
                            Join the list <ArrowRight size={16} />
                        </Button>
                    </div>
                    <small className="mt-3 block text-[10px] text-court-muted">
                        We’ll only send useful updates. Unsubscribe anytime.
                    </small>
                </form>
            </div>
        </section>
    );
}
