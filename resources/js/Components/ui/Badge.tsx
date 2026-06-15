import { cn } from '@/lib/cn';
import type { ComponentProps } from 'react';

type BadgeColor = 'slate' | 'brand' | 'green' | 'amber' | 'red' | 'blue' | 'purple';

interface BadgeProps extends ComponentProps<'span'> {
    color?: BadgeColor;
}

const colors: Record<BadgeColor, string> = {
    slate: 'bg-slate-100 text-slate-700 ring-slate-200',
    brand: 'bg-brand-50 text-brand-700 ring-brand-200',
    green: 'bg-green-50 text-green-700 ring-green-200',
    amber: 'bg-amber-50 text-amber-700 ring-amber-200',
    red: 'bg-red-50 text-red-700 ring-red-200',
    blue: 'bg-blue-50 text-blue-700 ring-blue-200',
    purple: 'bg-purple-50 text-purple-700 ring-purple-200',
};

export default function Badge({ color = 'slate', className, ...props }: BadgeProps) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
                colors[color],
                className,
            )}
            {...props}
        />
    );
}
