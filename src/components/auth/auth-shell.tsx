import Image from 'next/image';
import Link from 'next/link';

export function AuthShell({
    children,
    eyebrow,
    title,
    description,
}: Readonly<{
    children: React.ReactNode;
    eyebrow: string;
    title: string;
    description: string;
}>) {
    return (
        <main className="min-h-screen bg-court-wash px-4 py-4 sm:px-6 lg:py-6">
            <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-300 gap-4 lg:min-h-[calc(100vh-3rem)] lg:grid-cols-[minmax(0,1.08fr)_minmax(360px,.92fr)]">
                <section className="relative hidden overflow-hidden rounded-xl bg-primary p-8 text-primary-foreground lg:flex lg:flex-col lg:justify-between xl:p-11">
                    <div className="relative z-10 flex items-center justify-between gap-4">
                        <Link
                            className="inline-flex rounded-xl bg-white px-3 py-2"
                            href="/"
                            aria-label="CourtSide home">
                            <Image
                                src="/navbar-logo.png"
                                alt="CourtSide"
                                width={182}
                                height={61}
                                priority
                                className="h-auto w-36"
                            />
                        </Link>
                        <span className="rounded-full border border-primary-foreground/20 px-3 py-1.5 text-[11px] font-bold text-primary-foreground/75">
                            Court booking
                        </span>
                    </div>
                    <div className="relative z-10 max-w-xl">
                        <h2 className="mt-4 max-w-lg text-5xl font-bold leading-[.94] tracking-[-.07em] xl:text-6xl">
                            Book the court. Keep the plan.
                        </h2>
                        <p className="mt-5 max-w-md text-sm leading-6 text-primary-foreground/70">
                            Find a time that works, invite your crew, and get on
                            court without the back-and-forth.
                        </p>
                        <div className="mt-7 flex flex-wrap gap-2 text-xs font-semibold text-primary-foreground/80">
                            <span className="rounded-full bg-primary-foreground/10 px-3 py-2">
                                Live availability
                            </span>
                            <span className="rounded-full bg-primary-foreground/10 px-3 py-2">
                                Dhanmondi · Uttara · Banani
                            </span>
                        </div>
                    </div>
                    <div className="relative z-10 mt-10 overflow-hidden rounded-xl border border-primary-foreground/15 bg-primary-foreground/10">
                        <Image
                            src="/court-hero.png"
                            alt="Badminton court"
                            width={900}
                            height={560}
                            className="h-44 w-full object-cover opacity-90 xl:h-52"
                            priority
                        />
                    </div>
                </section>
                <section className="flex items-center justify-center rounded-xl border border-border bg-background px-5 py-8 sm:px-8 lg:px-10">
                    <div className="w-full max-w-sm">
                        <div className="mb-7 lg:hidden">
                            <Link
                                className="inline-flex"
                                href="/"
                                aria-label="CourtSide home">
                                <Image
                                    src="/navbar-logo.png"
                                    alt="CourtSide"
                                    width={182}
                                    height={61}
                                    priority
                                    className="h-auto w-36"
                                />
                            </Link>
                        </div>
                        <p className="text-xs font-extrabold uppercase tracking-[.16em] text-brand">
                            {eyebrow}
                        </p>
                        <h1 className="mt-2 text-3xl font-bold tracking-[-.06em] text-foreground sm:text-4xl">
                            {title}
                        </h1>
                        <p className="mt-3 text-sm leading-5 text-muted-foreground">
                            {description}
                        </p>
                        <div className="mt-6">{children}</div>
                    </div>
                </section>
            </div>
        </main>
    );
}
