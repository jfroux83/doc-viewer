import { Badge, Card, Input } from '@/Components/ui';
import { getBlockType } from '@/Features/Canvas/blockTypes';
import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

interface SearchBlock {
    block_label: string | null;
    block_type: string;
    workflow_id: number;
    workflow_name: string;
    category_name: string | null;
    project_id: number;
    project_name: string;
}

interface SearchResult {
    type: string;
    value: string;
    blocks: SearchBlock[];
}

interface SearchProps {
    query: string;
    results: SearchResult[];
}

export default function Index({ query, results }: SearchProps) {
    const [term, setTerm] = useState(query);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        router.get('/search', { q: term }, { preserveState: true });
    };

    const blockCount = results.reduce((total, result) => total + result.blocks.length, 0);

    return (
        <AppLayout>
            <Head title={query ? `Search: ${query}` : 'Search'} />

            <div className="mb-6">
                <h1 className="text-2xl font-semibold text-slate-900">Search</h1>
                <p className="mt-1 text-slate-600">
                    Find every block that references a table, field, permission, class, and more.
                </p>
            </div>

            <form onSubmit={submit} className="mb-8 max-w-xl">
                <Input
                    value={term}
                    onChange={(event) => setTerm(event.target.value)}
                    placeholder="e.g. orders, total_amount, cart.view, OrderController"
                    autoFocus
                />
            </form>

            {query === '' ? (
                <p className="text-slate-500">Type a term above to see where it is used.</p>
            ) : results.length === 0 ? (
                <Card className="px-5 py-10 text-center text-slate-500">
                    No matches for “{query}”.
                </Card>
            ) : (
                <>
                    <p className="mb-4 text-sm text-slate-500">
                        {results.length} match{results.length === 1 ? '' : 'es'} · {blockCount} block
                        {blockCount === 1 ? '' : 's'}
                    </p>

                    <div className="flex flex-col gap-4">
                        {results.map((result) => (
                            <Card key={`${result.type}-${result.value}`}>
                                <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-3">
                                    <Badge color="brand">{result.type}</Badge>
                                    <span className="font-mono text-sm font-medium text-slate-900">
                                        {result.value}
                                    </span>
                                    <span className="ml-auto text-xs text-slate-400">
                                        {result.blocks.length} block{result.blocks.length === 1 ? '' : 's'}
                                    </span>
                                </div>

                                <ul className="divide-y divide-slate-100">
                                    {result.blocks.map((block, index) => {
                                        const meta = getBlockType(block.block_type);

                                        return (
                                            <li key={`${block.workflow_id}-${block.block_label}-${index}`}>
                                                <Link
                                                    href={`/workflows/${block.workflow_id}`}
                                                    className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50"
                                                >
                                                    <span
                                                        className={`grid h-6 w-6 shrink-0 place-items-center rounded-md text-[10px] font-bold ${meta.iconClass}`}
                                                    >
                                                        {meta.abbr}
                                                    </span>
                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-medium text-slate-900">
                                                            {block.block_label || meta.label}
                                                        </p>
                                                        <p className="truncate text-xs text-slate-500">
                                                            {block.project_name} ›{' '}
                                                            {block.category_name
                                                                ? `${block.category_name} › `
                                                                : ''}
                                                            {block.workflow_name}
                                                        </p>
                                                    </div>
                                                    <span className="ml-auto text-xs text-slate-400">
                                                        {meta.label}
                                                    </span>
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </Card>
                        ))}
                    </div>
                </>
            )}
        </AppLayout>
    );
}
