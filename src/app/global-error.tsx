'use client';
import './globals.css';
import { ErrorPage } from '@/components/error-page';
export default function PageError({ retry }: { retry: () => void }) {
  return (
    <html lang="en">
      <body>
        <ErrorPage kind="service" retry={retry} />
      </body>
    </html>
  );
}
