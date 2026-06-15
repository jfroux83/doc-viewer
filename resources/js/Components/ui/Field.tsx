import { cn } from '@/lib/cn';
import type { ReactNode } from 'react';
import Label from './Label';

interface FieldProps {
    label?: ReactNode;
    htmlFor?: string;
    error?: string;
    hint?: string;
    required?: boolean;
    className?: string;
    children: ReactNode;
}

/**
 * Wraps a form control with a label, and an error or hint line below it.
 */
export default function Field({ label, htmlFor, error, hint, required, className, children }: FieldProps) {
    return (
        <div className={cn('flex flex-col gap-1.5', className)}>
            {label && (
                <Label htmlFor={htmlFor}>
                    {label}
                    {required && <span className="text-red-500"> *</span>}
                </Label>
            )}
            {children}
            {error ? (
                <p className="text-xs text-red-600">{error}</p>
            ) : hint ? (
                <p className="text-xs text-slate-500">{hint}</p>
            ) : null}
        </div>
    );
}
