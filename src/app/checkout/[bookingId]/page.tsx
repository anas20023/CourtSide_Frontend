import { Suspense } from 'react';
import { PaymentScreen, Verifying } from '@/components/payment/payment-screen';
async function Checkout({ params }: { params: Promise<{ bookingId: string }> }) {
  return <PaymentScreen id={(await params).bookingId} checkout />;
}
export default function Page(props: PageProps<'/checkout/[bookingId]'>) {
  return (
    <Suspense fallback={<Verifying />}>
      <Checkout params={props.params} />
    </Suspense>
  );
}
