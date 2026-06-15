import { cn } from '@/lib/cn';
import type { ComponentProps } from 'react';

export default function Textarea({ className, rows = 3, ...props }: ComponentProps<'textarea'>) {
    return (
        <textarea
            rows={rows}
            className={cn(
                'block w-full rounded-lg border-0 bg-white px-3 py-2 text-sm text-slate-900 ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-brand-600 disabled:cursor-not-allowed disabled:opacity-50',
                className,
            )}
            {...props}
        />
    );
}
