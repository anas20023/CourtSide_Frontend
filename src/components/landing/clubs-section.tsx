'use client';

import { ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';

export function ClubsSection() {
    return (
        <section
            className="overflow-hidden bg-foreground py-24 text-surface-foreground sm:py-32"
            id="browse-courts">
            <div className="mx-auto grid w-[calc(100%-32px)] max-w-290 items-center gap-14 sm:w-[calc(100%-48px)] lg:grid-cols-[.85fr_1.15fr] lg:gap-20">
                <div className="max-w-137.5">
                    <p className="text-[11px] font-extrabold uppercase tracking-[.13em] text-lime">
                        For badminton clubs
                    </p>
                    <h2 className="mb-6 mt-3 text-[clamp(2.6rem,5vw,4rem)] font-bold leading-[.98] tracking-[-.07em]">
                        Fill more courts.
                        <br />
                        <span className="text-court-heading-muted">
                            Run a calmer club.
                        </span>
                    </h2>
                    <p className="mb-8 max-w-82.5 text-[15px] leading-relaxed text-court-light-copy">
                        Give your players a modern way to book while your team
                        gets one clear view of the day.
                    </p>
                    <Button
                        variant="secondary"
                        onClick={() =>
                            toast(
                                'Thanks — a club specialist will be in touch soon.',
                            )
                        }>
                        Talk to our team <ArrowRight size={16} />
                    </Button>
                </div>
                <div className="w-full -rotate-1 rounded-2xl bg-background p-5 text-foreground shadow-[0_30px_70px_rgba(0,0,0,.2)] sm:p-7">
                    <div className="flex items-center justify-between">
                        <div>
                            <small className="mb-1 block text-[9px] text-court-muted">
                                Today, Tuesday 14 May
                            </small>
                            <b className="text-base">Club overview</b>
                        </div>
                        <span className="rounded-full bg-accent px-2 py-1 text-[9px] font-extrabold text-brand">
                            <i className="mr-1 inline-block size-1.5 rounded-full bg-brand" />{' '}
                            Live
                        </span>
                    </div>
                    <div className="my-7 grid grid-cols-3 gap-3">
                        <div className="border-l border-border pl-3">
                            <small className="text-[9px] text-court-muted">
                                Bookings
                            </small>
                            <strong className="my-1 block text-2xl tracking-[-.06em]">
                                48
                            </strong>
                            <span className="text-[8px] text-brand">
                                ↑ 12% this week
                            </span>
                        </div>
                        <div className="border-l border-border pl-3">
                            <small className="text-[9px] text-court-muted">
                                Occupancy
                            </small>
                            <strong className="my-1 block text-2xl tracking-[-.06em]">
                                86<span className="text-xs">%</span>
                            </strong>
                            <span className="text-[8px] text-brand">
                                ↑ 8% this week
                            </span>
                        </div>
                        <div className="border-l border-border pl-3">
                            <small className="text-[9px] text-court-muted">
                                Open courts
                            </small>
                            <strong className="my-1 block text-2xl tracking-[-.06em]">
                                6
                            </strong>
                            <span className="text-[8px] text-court-muted">
                                Across 3 locations
                            </span>
                        </div>
                    </div>
                    <div className="border-t border-border pt-3">
                        <div className="flex justify-between text-[8px] text-court-muted">
                            <span>06:00</span>
                            <span>12:00</span>
                            <span>18:00</span>
                            <span>22:00</span>
                        </div>
                        <div className="mt-2 flex h-26.5 items-end gap-2 border-b border-border">
                            {[
                                44, 61, 54, 77, 68, 86, 72, 94, 79, 88, 66, 48,
                            ].map((height, index) => (
                                <i
                                    key={index}
                                    className={`flex-1 rounded-t bg-lime opacity-85 ${index % 3 === 2 ? 'bg-brand' : ''}`}
                                    style={{ height: `${height}%` }}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
