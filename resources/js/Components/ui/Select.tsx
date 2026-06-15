import { cn } from '@/lib/cn';
import type { ComponentProps } from 'react';

export default function Select({ className, ...props }: ComponentProps<'select'>) {
    return (
        <select
            className={cn(
                'block w-full rounded-lg border-0 bg-white px-3 py-2 text-sm text-slate-900 ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-brand-600 disabled:cursor-not-allowed disabled:opacity-50',
                className,
            )}
            {...props}
        />
    );
}
