import { cn } from '@/lib/cn';
import type { BlockType } from '@/types';
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';
import { getBlockType } from './blockTypes';

export interface BlockNodeData extends Record<string, unknown> {
    label: string;
    blockType: BlockType;
    attributes: Record<string, unknown>;
}

export type BlockNodeType = Node<BlockNodeData, 'block'>;

const handleClass = '!h-2.5 !w-2.5 !rounded-full !border-2 !border-white !bg-slate-400';

function formatValue(value: unknown): string {
    if (Array.isArray(value)) {
        return value.join(', ');
    }

    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
        return String(value);
    }

    return '';
}

export default function BlockNode({ data, selected }: NodeProps<BlockNodeType>) {
    const meta = getBlockType(data.blockType);
    const attributes = data.attributes ?? {};

    const rows = meta.fields
        .map((field) => ({ label: field.label, value: formatValue(attributes[field.key]) }))
        .filter((row) => row.value !== '');

    return (
        <div
            className={cn(
                'group relative w-52 rounded-lg border bg-white shadow-sm transition-shadow',
                selected ? 'border-brand-500 ring-2 ring-brand-200' : 'border-slate-200',
            )}
        >
            <Handle type="target" position={Position.Left} className={handleClass} />

            <div className="flex items-center gap-2.5 px-3 py-2.5">
                <span
                    className={cn(
                        'grid h-7 w-7 shrink-0 place-items-center rounded-md text-[10px] font-bold',
                        meta.iconClass,
                    )}
                >
                    {meta.abbr}
                </span>
                <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">{data.label}</p>
                    <p className="text-xs text-slate-400">{meta.label}</p>
                </div>
            </div>

            <Handle type="source" position={Position.Right} className={handleClass} />

            {/* Attribute tooltip on hover */}
            <div className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 hidden w-60 -translate-x-1/2 group-hover:block">
                <div className="rounded-lg border border-slate-200 bg-white p-3 text-left shadow-lg">
                    <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        {meta.label}
                    </p>
                    {rows.length === 0 ? (
                        <p className="text-xs text-slate-400">No attributes set</p>
                    ) : (
                        <dl className="flex flex-col gap-1">
                            {rows.map((row) => (
                                <div key={row.label} className="flex gap-2 text-xs">
                                    <dt className="w-20 shrink-0 font-medium text-slate-500">{row.label}</dt>
                                    <dd className="min-w-0 break-words text-slate-800">{row.value}</dd>
                                </div>
                            ))}
                        </dl>
                    )}
                </div>
            </div>
        </div>
    );
}
