'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { authClient } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

function dashboardForRole(role: unknown) {
    return role === 'admin' || role === 'provider' || role === 'player' ? role : 'player';
}

function Field({
    id,
    label,
    type = 'text',
    autoComplete,
    required = true,
}: Readonly<{
    id: string;
    label: string;
    type?: string;
    autoComplete?: string;
    required?: boolean;
}>) {
    return (
        <Label className="mt-3 block" htmlFor={id}>
            {label}
            <Input
                className="mt-1.5 h-11 rounded-lg"
                id={id}
                name={id}
                type={type}
                autoComplete={autoComplete}
                minLength={type === 'password' ? 8 : undefined}
                required={required}
            />
        </Label>
    );
}

export function LoginForm() {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setIsSubmitting(true);
        const { data, error } = await authClient.signIn.email({
            email: String(form.get('email')),
            password: String(form.get('password')),
            rememberMe: true,
            callbackURL: '/',
        });
        setIsSubmitting(false);
        if (error) {
            toast.error('Unable to sign in. Check your email and password.');
            return;
        }
        toast.success('Welcome back.');
        const role = (data?.user as { role?: unknown } | undefined)?.role;
        router.replace(`/dashboard/${dashboardForRole(role)}`);
        router.refresh();
    }

    return (
        <form onSubmit={handleSubmit} noValidate={false}>
            <Field
                id="email"
                label="Email address"
                type="email"
                autoComplete="email"
            />
            <Field
                id="password"
                label="Password"
                type="password"
                autoComplete="current-password"
            />
            <Button
                className="mt-4 h-11 w-full"
                type="submit"
                disabled={isSubmitting}>
                {isSubmitting ? 'Signing in…' : 'Sign in'}
            </Button>
            <p className="mt-4 text-center text-sm text-muted-foreground">
                New to CourtSide?{' '}
                <Link
                    className="font-bold text-brand hover:underline"
                    href="/register">
                    Create an account
                </Link>
            </p>
        </form>
    );
}

export function RegistrationForm() {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const password = String(form.get('password'));
        if (password !== String(form.get('confirmPassword'))) {
            toast.error('Passwords do not match.');
            return;
        }
        setIsSubmitting(true);
        const { data, error } = await authClient.signUp.email({
            name: String(form.get('name')),
            email: String(form.get('email')),
            password,
            callbackURL: '/',
        });
        setIsSubmitting(false);
        if (error) {
            toast.error('Unable to create your account. Please try again.');
            return;
        }
        toast.success('Account created successfully.');
        const role = (data?.user as { role?: unknown } | undefined)?.role;
        router.replace(`/dashboard/${dashboardForRole(role)}`);
        router.refresh();
    }

    return (
        <form onSubmit={handleSubmit} noValidate={false}>
            <Field id="name" label="Full name" autoComplete="name" />
            <Field
                id="email"
                label="Email address"
                type="email"
                autoComplete="email"
            />
            <Field
                id="password"
                label="Password"
                type="password"
                autoComplete="new-password"
            />
            <Field
                id="confirmPassword"
                label="Confirm password"
                type="password"
                autoComplete="new-password"
            />
            <Button
                className="mt-4 h-11 w-full"
                type="submit"
                disabled={isSubmitting}>
                {isSubmitting ? 'Creating account…' : 'Create account'}
            </Button>
            <p className="mt-4 text-center text-sm text-muted-foreground">
                Already have an account?{' '}
                <Link
                    className="font-bold text-brand hover:underline"
                    href="/login">
                    Sign in
                </Link>
            </p>
        </form>
    );
}
