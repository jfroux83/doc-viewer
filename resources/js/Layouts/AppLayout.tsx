import { cn } from '@/lib/cn';
import { Link, router, usePage } from '@inertiajs/react';
import { useState, type FormEvent, type ReactNode } from 'react';

interface NavItem {
    label: string;
    href: string;
}

const navItems: NavItem[] = [
    { label: 'Apps', href: '/projects' },
    { label: 'Search', href: '/search' },
];

interface AppLayoutProps {
    children: ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
    const { url } = usePage();
    const [term, setTerm] = useState('');

    const search = (event: FormEvent) => {
        event.preventDefault();

        if (term.trim() !== '') {
            router.get('/search', { q: term });
        }
    };

    return (
        <div className="min-h-full">
            <header className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-6">
                    <Link href="/projects" className="flex items-center gap-2 font-semibold text-slate-900">
                        <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-600 text-sm font-bold text-white">
                            D
                        </span>
                        doc-viewer
                    </Link>

                    <form onSubmit={search} className="ml-auto hidden sm:block">
                        <input
                            type="search"
                            value={term}
                            onChange={(event) => setTerm(event.target.value)}
                            placeholder="Search tables, fields, permissions…"
                            className="w-72 rounded-lg border-0 bg-slate-100 px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-inset focus:ring-brand-600"
                        />
                    </form>

                    <nav className="flex items-center gap-1 text-sm">
                        {navItems.map((item) => {
                            const active = url.startsWith(item.href);

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={cn(
                                        'rounded-lg px-3 py-1.5 transition-colors',
                                        active
                                            ? 'bg-slate-100 text-slate-900'
                                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                                    )}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
        </div>
    );
}
