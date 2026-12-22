import type { Metadata } from 'next';
import './globals.css';
import { Sora, Inter } from 'next/font/google';
import { cn } from '@/lib/utils';
import { Toaster } from 'react-hot-toast';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

const sora = Sora({ subsets: ['latin'] });
const title = 'CourtSide | Book Badminton Courts Online';
const description =
    'Find badminton courts, check available time slots and book online with CourtSide.';
export const metadata: Metadata = {
    metadataBase: new URL(
        process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
    ),
    title: { default: title, template: '%s | CourtSide' },
    description,
    applicationName: 'CourtSide',
    icons: { icon: '/favicon.ico' },
    openGraph: {
        type: 'website',
        siteName: 'CourtSide',
        title,
        description,
        url: '/',
        images: [
            {
                url: '/og-image.png',
                width: 1200,
                height: 630,
                alt: 'CourtSide, book badminton courts online',
            },
        ],
    },
    twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: ['/og-image.png'],
    },
};
export default function RootLayout({
    children,
}: Readonly<{ children: React.ReactNode }>) {
    return (
        <html
            lang="en"
            className={cn(sora.className, 'font-sans', inter.variable)}>
            <body>
                {children}
                <Toaster
                    position="top-center"
                    toastOptions={{
                        style: {
                            borderRadius: '14px',
                            background: '#0f3d2e',
                            color: '#f6f8f2',
                            fontWeight: 400,
                        },
                    }}
                />
            </body>
        </html>
    );
}
