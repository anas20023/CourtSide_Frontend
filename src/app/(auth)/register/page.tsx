import { AuthShell } from '@/components/auth/auth-shell';
import { FormWithDestination } from '@/components/auth/auth-form';

export const metadata = { title: 'Create an account' };

export default function RegisterPage() {
  return (
    <AuthShell
      eyebrow="Get started"
      title="Create your CourtSide account."
      description="Save your details and book badminton courts in fewer steps."
    >
      <FormWithDestination register />
    </AuthShell>
  );
}
