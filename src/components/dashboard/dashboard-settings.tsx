'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    KeyRound,
    LockKeyhole,
    LogOut,
    ShieldCheck,
    UserRound,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { authClient } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type ProfileUser =
    | { name: string; email: string; image?: string | null }
    | undefined;

function ProfileDetails({
    user,
    refetch,
}: Readonly<{ user: ProfileUser; refetch: () => Promise<void> }>) {
    const [name, setName] = useState(user?.name ?? '');
    const [image, setImage] = useState(user?.image ?? '');
    const [isSaving, setIsSaving] = useState(false);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setIsSaving(true);
        const { error } = await authClient.updateUser({
            name,
            image: image.trim() || null,
        });
        setIsSaving(false);
        if (error) {
            toast.error('Unable to update your profile.');
            return;
        }
        await refetch();
        toast.success('Profile updated.');
    }

    return (
        <section className="rounded-xl border border-border bg-background p-6 sm:p-7">
            <div className="flex items-center gap-3 border-b border-border pb-5">
                <span className="grid size-10 place-items-center rounded-lg bg-accent text-brand">
                    <UserRound size={19} />
                </span>
                <div>
                    <h2 className="text-lg font-bold">Profile details</h2>
                    <p className="text-sm text-muted-foreground">
                        Update the details shown on your account.
                    </p>
                </div>
            </div>
            <form className="mt-6 grid gap-5" onSubmit={handleSubmit}>
                <div className="flex items-center gap-4">
                    <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-lime text-lg font-extrabold text-foreground">
                        {image ? (
                            <span
                                className="size-full bg-cover bg-center"
                                role="img"
                                aria-label={`${user?.name ?? 'User'} avatar`}
                                style={{ backgroundImage: `url(${image})` }}
                            />
                        ) : (
                            user?.name?.trim().slice(0, 2).toUpperCase() || 'US'
                        )}
                    </span>
                    <div>
                        <p className="text-sm font-bold">Profile image</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            Use a public image URL for your avatar.
                        </p>
                    </div>
                </div>
                <Label>
                    Full name
                    <Input
                        className="mt-2 h-11"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        autoComplete="name"
                        required
                    />
                </Label>
                <Label>
                    Profile image URL
                    <Input
                        className="mt-2 h-11"
                        value={image}
                        onChange={(event) => setImage(event.target.value)}
                        type="url"
                        placeholder="https://..."
                    />
                </Label>
                <Label>
                    Email address
                    <Input
                        className="mt-2 h-11 bg-court-wash"
                        value={user?.email ?? ''}
                        readOnly
                        disabled
                    />
                </Label>
                <p className="-mt-2 text-xs leading-5 text-muted-foreground">
                    Email changes stay disabled until a Better Auth
                    verification-email flow is configured.
                </p>
                <Button
                    className="h-11 w-fit px-5"
                    type="submit"
                    disabled={isSaving}>
                    {isSaving ? 'Saving…' : 'Save profile'}
                </Button>
            </form>
        </section>
    );
}

export function DashboardSettings() {
    const router = useRouter();
    const { data: session, refetch } = authClient.useSession();
    const user = session?.user;
    const [isChangingPassword, setIsChangingPassword] = useState(false);

    async function handlePasswordSubmit(
        event: React.FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const currentPassword = String(form.get('currentPassword'));
        const newPassword = String(form.get('newPassword'));
        const confirmPassword = String(form.get('confirmPassword'));
        if (newPassword !== confirmPassword) {
            toast.error('New passwords do not match.');
            return;
        }
        setIsChangingPassword(true);
        const { error } = await authClient.changePassword({
            currentPassword,
            newPassword,
            revokeOtherSessions: true,
        });
        setIsChangingPassword(false);
        if (error) {
            toast.error(
                'Unable to change your password. Check your current password.',
            );
            return;
        }
        event.currentTarget.reset();
        toast.success('Password changed and other sessions revoked.');
    }

    async function handleRevokeOtherSessions() {
        const { error } = await authClient.revokeOtherSessions();
        if (error) {
            toast.error('Unable to revoke other sessions.');
            return;
        }
        toast.success('Other sessions have been revoked.');
    }

    async function handleSignOutEverywhere() {
        const { error } = await authClient.revokeSessions();
        if (error) {
            toast.error('Unable to revoke your sessions.');
            return;
        }
        await authClient.signOut();
        router.replace('/login');
        router.refresh();
    }

    return (
        <div className="grid gap-4 lg:grid-cols-[1.1fr_.9fr]">
            <ProfileDetails user={user} refetch={refetch} />
            <div className="grid content-start gap-4">
                <section className="rounded-xl border border-border bg-background p-6 sm:p-7">
                    <div className="flex items-center gap-3">
                        <span className="grid size-10 place-items-center rounded-lg bg-accent text-brand">
                            <LockKeyhole size={19} />
                        </span>
                        <div>
                            <h2 className="text-lg font-bold">
                                Password & security
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Change your password securely.
                            </p>
                        </div>
                    </div>
                    <form
                        className="mt-6 grid gap-4"
                        onSubmit={handlePasswordSubmit}>
                        <Label>
                            Current password
                            <Input
                                className="mt-2 h-11"
                                name="currentPassword"
                                type="password"
                                autoComplete="current-password"
                                minLength={8}
                                required
                            />
                        </Label>
                        <Label>
                            New password
                            <Input
                                className="mt-2 h-11"
                                name="newPassword"
                                type="password"
                                autoComplete="new-password"
                                minLength={8}
                                required
                            />
                        </Label>
                        <Label>
                            Confirm new password
                            <Input
                                className="mt-2 h-11"
                                name="confirmPassword"
                                type="password"
                                autoComplete="new-password"
                                minLength={8}
                                required
                            />
                        </Label>
                        <Button
                            className="h-11 w-full"
                            type="submit"
                            disabled={isChangingPassword}>
                            {isChangingPassword
                                ? 'Changing password…'
                                : 'Change password'}
                        </Button>
                    </form>
                </section>
                <section className="rounded-xl border border-border bg-background p-6 sm:p-7">
                    <div className="flex items-center gap-3">
                        <span className="grid size-10 place-items-center rounded-lg bg-accent text-brand">
                            <ShieldCheck size={19} />
                        </span>
                        <div>
                            <h2 className="text-lg font-bold">
                                Active sessions
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Protect your account across devices.
                            </p>
                        </div>
                    </div>
                    <div className="mt-6 grid gap-3">
                        <div className="flex items-center justify-between gap-4 rounded-lg bg-court-wash p-4">
                            <div>
                                <p className="text-sm font-bold">
                                    Current session
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    Protected by Better Auth
                                </p>
                            </div>
                            <span className="text-xs font-bold text-brand">
                                Active
                            </span>
                        </div>
                        <Button
                            variant="soft"
                            className="h-11 w-full"
                            type="button"
                            onClick={handleRevokeOtherSessions}>
                            Revoke other sessions
                        </Button>
                    </div>
                </section>
                <section className="rounded-xl border border-red-200 bg-red-50 p-6 sm:p-7">
                    <div className="flex items-center gap-3">
                        <span className="grid size-10 place-items-center rounded-lg bg-red-100 text-red-700">
                            <KeyRound size={19} />
                        </span>
                        <div>
                            <h2 className="text-lg font-bold text-red-950">
                                Sign out everywhere
                            </h2>
                            <p className="text-sm text-red-800/70">
                                Revoke every session and return to login.
                            </p>
                        </div>
                    </div>
                    <Button
                        variant="danger"
                        className="mt-5 h-11 w-full"
                        type="button"
                        onClick={handleSignOutEverywhere}>
                        <LogOut size={16} /> Sign out all sessions
                    </Button>
                </section>
            </div>
        </div>
    );
}
