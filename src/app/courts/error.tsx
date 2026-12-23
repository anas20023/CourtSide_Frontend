'use client';
import { Button } from '@/components/ui/button';
export default function CourtsError({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-lg px-5 py-24">
      <h1 className="mb-5 text-xl font-semibold">Court availability could not be loaded.</h1>
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}
