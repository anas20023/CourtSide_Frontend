'use client';

import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { authClient } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';

export function LogoutButton({ className }: Readonly<{ className?: string }>) {
    const router = useRouter();

    async function handleLogout() {
        const { error } = await authClient.signOut();
        if (error) {
            toast.error('Unable to log out. Please try again.');
            return;
        }
        router.replace('/login');
        router.refresh();
    }

    return <Button className={className} variant="danger" size="sm" type="button" onClick={handleLogout}>Log out</Button>;
}
