import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50',
    {
        variants: {
            variant: {
                default: 'bg-primary text-primary-foreground hover:bg-primary-hover hover:-translate-y-0.5 active:translate-y-0',
                secondary: 'bg-secondary text-secondary-foreground hover:bg-accent hover:-translate-y-0.5 active:translate-y-0',
                brand: 'bg-brand text-white hover:bg-primary hover:-translate-y-0.5 active:translate-y-0',
                success: 'bg-emerald-600 text-white hover:bg-emerald-700 hover:-translate-y-0.5 active:translate-y-0',
                danger: 'bg-red-600 text-white hover:bg-red-700 hover:-translate-y-0.5 active:translate-y-0',
                ghost: 'bg-transparent text-foreground hover:bg-secondary hover:-translate-y-0.5 active:translate-y-0',
                soft: 'bg-accent text-accent-foreground hover:bg-court-soft hover:-translate-y-0.5 active:translate-y-0',
            },
            size: {
                default: 'h-12 px-5', sm: 'h-10 px-4 text-xs', lg: 'h-14 px-7 text-base', icon: 'h-11 w-11',
            },
        },
        defaultVariants: { variant: 'default', size: 'default' },
    },
);

function Button({ className, variant, size, ...props }: React.ComponentProps<'button'> & VariantProps<typeof buttonVariants>) {
    return <button className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { Button, buttonVariants };
