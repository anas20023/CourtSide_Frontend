import { authDestination } from '@/lib/auth-destination';
import { Suspense } from 'react';
import { ErrorPage } from '@/components/error-page';
import { Skeleton } from '@/components/ui/skeleton';
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
async function AuthFailure({ searchParams }: Props) {
  const params = await searchParams;
  const { query } = authDestination({
    get(key) {
      const value = params[key];
      return typeof value === 'string' ? value : null;
    },
  });
  return <ErrorPage kind="google" register={params.from === 'register'} authQuery={query} />;
}
export default function AuthError(props: Props) {
  return (
    <Suspense fallback={<Skeleton className="mx-auto my-20 h-72 max-w-xl" />}>
      <AuthFailure {...props} />
    </Suspense>
  );
}
