import { Suspense } from 'react';
import { ErrorPage } from '@/components/error-page';
import { Skeleton } from '@/components/ui/skeleton';
type Props = { searchParams: Promise<{ from?: string }> };
async function AuthFailure({ searchParams }: Props) {
  return <ErrorPage kind="google" register={(await searchParams).from === 'register'} />;
}
export default function AuthError(props: Props) {
  return (
    <Suspense fallback={<Skeleton className="mx-auto my-20 h-72 max-w-xl" />}>
      <AuthFailure {...props} />
    </Suspense>
  );
}
