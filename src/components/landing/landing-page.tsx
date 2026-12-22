import { ClubsSection } from './clubs-section';
import { Footer } from './footer';
import { HeroSection } from './hero-section';
import { HowItWorksSection } from './how-it-works-section';
import { Navbar } from './navbar';
import { ReviewsSection } from './reviews-section';
import { WaitlistSection } from './waitlist-section';
import { ProviderCalloutSection } from './provider-callout-section';

export function LandingPage() {
    return (
        <div className="min-h-screen bg-background text-foreground">
            <Navbar />
            <main>
                <HeroSection />
                <section className="bg-foreground text-white">
                    <div className="mx-auto flex min-h-18.75 w-[calc(100%-32px)] max-w-290 flex-col items-start justify-center gap-3 py-5 sm:w-[calc(100%-48px)] sm:flex-row sm:items-center sm:justify-between sm:py-0">
                        <span className="text-[13px] text-court-light-copy">
                            Made for people who play
                        </span>
                        <div className="flex flex-wrap gap-4 text-xs font-semibold sm:gap-8">
                            <span>Instant availability</span>
                            <span>One-tap invites</span>
                            <span>Easy rescheduling</span>
                        </div>
                    </div>
                </section>
                <HowItWorksSection />
                <ClubsSection />
                <ProviderCalloutSection />
                <ReviewsSection />
                <WaitlistSection />
            </main>
            <Footer />
        </div>
    );
}
