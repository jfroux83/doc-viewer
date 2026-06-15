import { cn } from '@/lib/cn';
import type { ComponentProps } from 'react';

export default function Label({ className, ...props }: ComponentProps<'label'>) {
    return <label className={cn('text-sm font-medium text-slate-700', className)} {...props} />;
}
