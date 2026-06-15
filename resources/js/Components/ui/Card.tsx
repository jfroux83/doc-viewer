import { cn } from '@/lib/cn';
import type { ComponentProps } from 'react';

export function Card({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            className={cn('rounded-xl border border-slate-200 bg-white shadow-sm', className)}
            {...props}
        />
    );
}

export function CardHeader({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            className={cn('flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4', className)}
            {...props}
        />
    );
}

export function CardTitle({ className, ...props }: ComponentProps<'h3'>) {
    return <h3 className={cn('text-base font-semibold text-slate-900', className)} {...props} />;
}

export function CardBody({ className, ...props }: ComponentProps<'div'>) {
    return <div className={cn('px-5 py-4', className)} {...props} />;
}

export function CardFooter({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            className={cn('flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-4', className)}
            {...props}
        />
    );
}
