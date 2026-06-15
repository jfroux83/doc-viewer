import { Button, Field, Input, Select } from '@/Components/ui';
import { useState, type KeyboardEvent } from 'react';
import { getBlockType } from './blockTypes';
import type { BlockNodeType } from './BlockNode';

interface PropertyPanelProps {
    node: BlockNodeType;
    onLabelChange: (label: string) => void;
    onAttributeChange: (key: string, value: unknown) => void;
    onDelete: () => void;
    onClose: () => void;
}

export default function PropertyPanel({
    node,
    onLabelChange,
    onAttributeChange,
    onDelete,
    onClose,
}: PropertyPanelProps) {
    const meta = getBlockType(node.data.blockType);
    const attributes = node.data.attributes ?? {};

    return (
        <aside className="flex w-72 shrink-0 flex-col border-l border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                <div className="flex items-center gap-2">
                    <span
                        className={`grid h-6 w-6 place-items-center rounded-md text-[10px] font-bold ${meta.iconClass}`}
                    >
                        {meta.abbr}
                    </span>
                    <h2 className="text-sm font-semibold text-slate-900">{meta.label}</h2>
                </div>
                <button
                    type="button"
                    onClick={onClose}
                    className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                    aria-label="Close panel"
                >
                    ✕
                </button>
            </div>

            <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
                <Field label="Label">
                    <Input value={node.data.label} onChange={(event) => onLabelChange(event.target.value)} />
                </Field>

                {meta.fields.map((field) => {
                    const value = attributes[field.key];

                    if (field.kind === 'select') {
                        return (
                            <Field key={field.key} label={field.label}>
                                <Select
                                    value={typeof value === 'string' ? value : ''}
                                    onChange={(event) => onAttributeChange(field.key, event.target.value)}
                                >
                                    {field.options?.map((option) => (
                                        <option key={option} value={option}>
                                            {option}
                                        </option>
                                    ))}
                                </Select>
                            </Field>
                        );
                    }

                    if (field.kind === 'list') {
                        return (
                            <Field key={field.key} label={field.label}>
                                <ListInput
                                    values={Array.isArray(value) ? (value as string[]) : []}
                                    placeholder={field.placeholder}
                                    onChange={(next) => onAttributeChange(field.key, next)}
                                />
                            </Field>
                        );
                    }

                    return (
                        <Field key={field.key} label={field.label}>
                            <Input
                                value={typeof value === 'string' ? value : ''}
                                placeholder={field.placeholder}
                                onChange={(event) => onAttributeChange(field.key, event.target.value)}
                            />
                        </Field>
                    );
                })}
            </div>

            <div className="border-t border-slate-200 p-4">
                <Button variant="danger" size="sm" className="w-full" onClick={onDelete}>
                    Delete block
                </Button>
            </div>
        </aside>
    );
}

interface ListInputProps {
    values: string[];
    placeholder?: string;
    onChange: (values: string[]) => void;
}

function ListInput({ values, placeholder, onChange }: ListInputProps) {
    const [draft, setDraft] = useState('');

    /** Add one or more values (comma-separated input is split), de-duplicated. */
    const add = (raw: string) => {
        const additions = raw
            .split(',')
            .map((item) => item.trim())
            .filter((item) => item.length > 0);

        if (additions.length > 0) {
            const next = [...values];

            for (const item of additions) {
                if (!next.includes(item)) {
                    next.push(item);
                }
            }

            onChange(next);
        }

        setDraft('');
    };

    const remove = (value: string) => {
        onChange(values.filter((item) => item !== value));
    };

    const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter' || event.key === ',') {
            event.preventDefault();
            add(draft);
        } else if (event.key === 'Backspace' && draft === '' && values.length > 0) {
            event.preventDefault();
            remove(values[values.length - 1]);
        }
    };

    return (
        <div className="flex flex-col gap-2">
            {values.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                    {values.map((value) => (
                        <span
                            key={value}
                            className="inline-flex items-center gap-1 rounded-full bg-brand-50 py-0.5 pl-2.5 pr-1.5 text-xs font-medium text-brand-700 ring-1 ring-inset ring-brand-200"
                        >
                            {value}
                            <button
                                type="button"
                                onClick={() => remove(value)}
                                className="grid h-4 w-4 place-items-center rounded-full text-brand-400 hover:bg-brand-100 hover:text-brand-700"
                                aria-label={`Remove ${value}`}
                            >
                                ✕
                            </button>
                        </span>
                    ))}
                </div>
            )}
            <Input
                value={draft}
                placeholder={placeholder}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={onKeyDown}
                onBlur={() => add(draft)}
            />
        </div>
    );
}
