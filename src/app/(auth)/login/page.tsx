import { AuthShell } from '@/components/auth/auth-shell';
import { FormWithDestination } from '@/components/auth/auth-form';

export const metadata = { title: 'Sign in' };

export default function LoginPage() {
  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in to CourtSide."
      description="Access your bookings and find your next available court."
    >
      <FormWithDestination register={false} />
    </AuthShell>
  );
}
