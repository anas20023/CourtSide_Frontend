import { Suspense } from 'react';
import { PaymentScreen, Verifying } from '@/components/payment/payment-screen';
async function Result({ searchParams }: PageProps<'/payment/result'>) {
  const { bookingId } = await searchParams;
  return <PaymentScreen id={typeof bookingId === 'string' ? bookingId : undefined} />;
}
export default function Page(props: PageProps<'/payment/result'>) {
  return (
    <Suspense fallback={<Verifying />}>
      <Result {...props} />
    </Suspense>
  );
}
