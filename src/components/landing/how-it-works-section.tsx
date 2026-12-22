import { ArrowRight, MapPin, Sparkles, Users } from 'lucide-react';

const steps = [
    {
        number: '01',
        icon: MapPin,
        title: 'Find your court',
        body: 'Search clubs near you and see live availability without making a call.',
    },
    {
        number: '02',
        icon: Users,
        title: 'Bring your crew',
        body: 'Invite players to the booking. Everyone gets the time and place in one tap.',
    },
    {
        number: '03',
        icon: Sparkles,
        title: 'Show up ready',
        body: 'Get reminders, directions, and a clean record of every game you play.',
    },
];
export function HowItWorksSection() {
    return (
        <section className="mx-auto w-[calc(100%-32px)] max-w-290 py-24 sm:w-[calc(100%-48px)] sm:py-32">
            <div className="mb-10 flex flex-col justify-between gap-6 sm:mb-16 sm:flex-row sm:items-end">
                <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-[.13em] text-brand">
                        The simple way to play
                    </p>
                    <h2 className="mt-3 text-[clamp(2.6rem,5vw,4rem)] font-bold leading-[.98] tracking-[-.07em]">
                        Less planning.
                        <br />
                        <span className="text-court-heading-muted">
                            More court time.
                        </span>
                    </h2>
                </div>
                <p className="max-w-67.5 text-sm leading-relaxed text-muted-foreground">
                    From the first search to the final rally, CourtSide keeps
                    the details out of your way.
                </p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {steps.map(({ number, icon: Icon, title, body }, index) => (
                    <article
                        className={`group relative min-h-61.25 rounded-2xl border p-6 transition hover:-translate-y-1 hover:shadow-[0_16px_32px_rgba(15,61,46,.08)] sm:min-h-72.5 ${index === 1 ? 'border-transparent bg-accent' : 'border-border'}`}
                        key={number}>
                        <span className="absolute right-6 top-7 text-[11px] font-extrabold text-court-muted">
                            {number}
                        </span>
                        <div className="mb-9 grid size-11 place-items-center rounded-xl bg-foreground text-lime">
                            <Icon />
                        </div>
                        <h3 className="text-[22px] font-bold tracking-tighter">
                            {title}
                        </h3>
                        <p className="my-2 max-w-62.5 text-[13px] leading-relaxed text-muted-foreground">
                            {body}
                        </p>
                        <a
                            href="#browse-courts"
                            className="group/link inline-flex items-center gap-2 text-xs font-bold text-foreground">
                            {index === 0
                                ? 'Find a court'
                                : index === 1
                                  ? 'Invite players'
                                  : 'Play more'}{' '}
                            <ArrowRight
                                className="transition group-hover/link:translate-x-1"
                                size={15}
                            />
                        </a>
                    </article>
                ))}
            </div>
        </section>
    );
}
