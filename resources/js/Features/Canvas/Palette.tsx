import { cn } from '@/lib/cn';
import type { BlockType } from '@/types';
import type { DragEvent } from 'react';
import { BLOCK_TYPE_LIST } from './blockTypes';

interface PaletteProps {
    onDragStart: (event: DragEvent, type: BlockType) => void;
}

export default function Palette({ onDragStart }: PaletteProps) {
    return (
        <aside className="flex w-60 shrink-0 flex-col border-r border-slate-200 bg-white">
            <div className="shrink-0 border-b border-slate-200 px-4 py-3">
                <h2 className="text-sm font-semibold text-slate-900">Blocks</h2>
                <p className="text-xs text-slate-400">Drag onto the canvas</p>
            </div>

            <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-3">
                {BLOCK_TYPE_LIST.map((meta) => (
                    <div
                        key={meta.type}
                        draggable
                        onDragStart={(event) => onDragStart(event, meta.type)}
                        className="flex cursor-grab items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2 transition-colors hover:border-brand-300 hover:bg-slate-50 active:cursor-grabbing"
                    >
                        <span
                            className={cn(
                                'grid h-7 w-7 shrink-0 place-items-center rounded-md text-[10px] font-bold',
                                meta.iconClass,
                            )}
                        >
                            {meta.abbr}
                        </span>
                        <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900">{meta.label}</p>
                            <p className="truncate text-xs text-slate-400">{meta.description}</p>
                        </div>
                    </div>
                ))}
            </div>
        </aside>
    );
}
