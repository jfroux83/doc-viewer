import { cn } from '@/lib/cn';
import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    title?: ReactNode;
    footer?: ReactNode;
    className?: string;
    children: ReactNode;
}

export default function Modal({ open, onClose, title, footer, className, children }: ModalProps) {
    useEffect(() => {
        if (!open) {
            return;
        }

        const onKeydown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        document.addEventListener('keydown', onKeydown);
        document.body.style.overflow = 'hidden';

        return () => {
            document.removeEventListener('keydown', onKeydown);
            document.body.style.overflow = '';
        };
    }, [open, onClose]);

    if (!open) {
        return null;
    }

    return createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                onClick={onClose}
                aria-hidden="true"
            />
            <div
                role="dialog"
                aria-modal="true"
                className={cn(
                    'relative w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl',
                    className,
                )}
            >
                {title && (
                    <div className="border-b border-slate-200 px-5 py-4">
                        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
                    </div>
                )}
                <div className="px-5 py-4">{children}</div>
                {footer && (
                    <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-4">
                        {footer}
                    </div>
                )}
            </div>
        </div>,
        document.body,
    );
}
