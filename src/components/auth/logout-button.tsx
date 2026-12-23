'use client';

import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { authClient } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';

export function LogoutButton({
    className,
    icononly,
}: Readonly<{ className?: string; icononly?: boolean }>) {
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

    return (
        <Button
            className={className}
            variant="danger"
            size="sm"
            type="button"
            onClick={handleLogout}>
            {icononly ? <LogOut size={14} /> : 'Log out'}
        </Button>
    );
}
