'use client';

import {
    ArrowRight,
    CalendarDays,
    Check,
    Clock3,
    MapPin,
    ShieldCheck,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';

const timeSlots = ['06:00', '07:30', '09:00', '10:30', '12:00', '17:00'];

export function BookingPreview() {
    const [selectedSlot, setSelectedSlot] = useState('09:00');
    return (
        <div className="relative min-w-0 max-w-full">
            <div className="absolute inset-[11%_-7%_4%_3%] -rotate-7 rounded-[44%_56%_53%_47%/49%_43%_57%_51%] bg-court-line" />
            <div
                className="relative z-1 rotate-[1.2deg] overflow-hidden rounded-[18px] border border-[#0f3d2e]/10 bg-white shadow-[0_28px_70px_rgba(15,61,46,.15),0_6px_16px_rgba(15,61,46,.06)]"
                aria-label="Court booking preview">
                <div className="flex h-11 items-center gap-4 border-b border-secondary bg-[#f3f6f0] px-4">
                    <div className="flex gap-1">
                        <i className="size-1.75 rounded-full bg-[#c6d0c5]" />
                        <i className="size-1.75 rounded-full bg-[#c6d0c5]" />
                        <i className="size-1.75 rounded-full bg-[#c6d0c5]" />
                    </div>
                    <span className="mx-auto min-w-0 max-w-[150px] truncate rounded bg-[#e9eee7] px-2 py-1 text-[8px] text-court-muted sm:max-w-none sm:px-9 sm:text-[9px]">
                        app.courtside.co / book
                    </span>
                    <span className="grid size-6 place-items-center rounded-full bg-lime text-[9px] font-extrabold text-foreground">
                        AK
                    </span>
                </div>
                <div className="grid min-h-100 grid-cols-1 sm:grid-cols-[148px_1fr]">
                    <aside className="hidden flex-col gap-2 border-r border-[#edf1eb] bg-[#fbfcfa] p-3 sm:flex">
                        <b className="mb-4 ml-1 text-[13px] tracking-tight text-foreground">
                            CourtSide
                        </b>
                        <span className="flex items-center gap-2 rounded-md bg-accent px-2 py-2 text-[10px] font-bold text-foreground">
                            <CalendarDays size={16} /> Book a court
                        </span>
                        <span className="flex items-center gap-2 px-2 py-2 text-[10px] font-bold text-court-muted">
                            <Clock3 size={16} /> My bookings
                        </span>
                        <span className="flex items-center gap-2 px-2 py-2 text-[10px] font-bold text-court-muted">
                            <Users size={16} /> My club
                        </span>
                        <div className="flex-1" />
                        <div className="flex items-center gap-2 border-t border-[#edf1eb] px-1 pt-2">
                            <span className="grid size-6 place-items-center rounded-full bg-lime text-[8px] font-extrabold">
                                AK
                            </span>
                            <span className="text-[9px]">
                                <b className="block">Alex Kim</b>
                                <small className="text-court-muted">Member</small>
                            </span>
                        </div>
                    </aside>
                    <div className="p-4 sm:p-7">
                        <div className="flex min-w-0 items-center justify-between gap-2">
                            <div>
                                <p className="mb-1 text-[10px] font-extrabold uppercase tracking-[.13em] text-brand">
                                    New booking
                                </p>
                                <h3 className="text-[23px] font-bold tracking-[-.06em] text-foreground">
                                    Find a court
                                </h3>
                            </div>
                            <span className="hidden shrink-0 items-center gap-1 rounded-md border border-court-line px-2 py-2 text-[9px] font-bold text-foreground sm:inline-flex">
                                <CalendarDays size={14} /> Tue, 14 May
                            </span>
                        </div>
                        <div className="my-4 grid grid-cols-1 gap-2 sm:flex sm:gap-3">
                            <div className="min-w-0 flex-1 rounded-md bg-court-panel p-2">
                                <small className="mb-1 block text-[8px] text-court-muted">
                                    Club
                                </small>
                                <strong className="flex min-w-0 items-center gap-1 truncate text-[8px] text-foreground">
                                    <MapPin size={14} /> Northside Racquet Club
                                </strong>
                            </div>
                            <div className="min-w-0 flex-1 rounded-md bg-court-panel p-2">
                                <small className="mb-1 block text-[8px] text-court-muted">
                                    Players
                                </small>
                                <strong className="flex min-w-0 items-center gap-1 truncate text-[8px] text-foreground">
                                    <Users size={14} /> 4 players
                                </strong>
                            </div>
                        </div>
                        <div className="flex items-center justify-between border-y border-[#edf1eb] py-3">
                            <div className="flex items-center gap-2">
                                <span className="grid size-8 place-items-center rounded-md bg-foreground text-[9px] font-extrabold text-lime">
                                    01
                                </span>
                                <span className="text-[10px] text-foreground">
                                    <b className="block">Court 01</b>
                                    <small className="text-court-muted">
                                        Indoor · Premium
                                    </small>
                                </span>
                            </div>
                            <span className="rounded-full bg-accent px-2 py-1 text-[8px] font-extrabold text-brand">
                                Available now
                            </span>
                        </div>
                        <div className="my-4 flex items-center justify-between text-[9px] font-extrabold text-foreground">
                            <span>Available times</span>
                            <span className="font-semibold text-court-muted">
                                45 min slots
                            </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            {timeSlots.map((time) => (
                                <button
                                    key={time}
                                    type="button"
                                    className={`h-8 rounded-md border text-[9px] font-semibold transition ${selectedSlot === time ? 'border-foreground bg-foreground text-lime' : 'border-court-line bg-white text-foreground hover:bg-accent'}`}
                                    onClick={() => setSelectedSlot(time)}>
                                    {time}
                                </button>
                            ))}
                        </div>
                        <div className="mt-5 flex items-center justify-between border-t border-[#edf1eb] pt-4">
                            <span>
                                <small className="block text-[8px] text-court-muted">
                                    Total
                                </small>
                                <strong className="text-base text-foreground">
                                    $18.00
                                </strong>
                            </span>
                            <Button
                                size="sm"
                                onClick={() =>
                                    toast.success(
                                        `Court 01 reserved for ${selectedSlot}`,
                                    )
                                }>
                                Reserve court <ArrowRight size={14} />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
            <div className="absolute bottom-16 -left-7 z-10 hidden items-center gap-2 rounded-xl border border-[#0f3d2e]/10 bg-white p-3 shadow-[0_14px_30px_rgba(15,61,46,.13)] sm:flex">
                <span className="grid size-7 place-items-center rounded-lg bg-lime text-foreground">
                    <Check size={15} />
                </span>
                <span className="text-[10px]">
                    <b className="block">Booking confirmed</b>
                    <small className="text-[8px] text-court-muted">
                        Court 01 · 09:00
                    </small>
                </span>
            </div>
            <div className="absolute -right-6 top-28 z-10 hidden items-center gap-2 rounded-xl border border-[#0f3d2e]/10 bg-white p-3 shadow-[0_14px_30px_rgba(15,61,46,.13)] sm:flex">
                <span className="grid size-7 place-items-center rounded-lg bg-foreground text-lime">
                    <Users size={15} />
                </span>
                <span className="text-[10px]">
                    <b className="block">+3 players joined</b>
                    <small className="text-[8px] text-court-muted">
                        Your doubles crew is ready
                    </small>
                </span>
            </div>
            <div className="mt-7 flex items-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck size={16} /> No booking fees for players
            </div>
        </div>
    );
}
