import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Suspense } from 'react';

export default function DashboardRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-court-wash" />}>
      <DashboardLayout>{children}</DashboardLayout>
    </Suspense>
  );
}
