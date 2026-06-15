import { Button, Input, Modal } from '@/Components/ui';
import type { Category } from '@/types';
import { router, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

interface CategoryManagerModalProps {
    open: boolean;
    onClose: () => void;
    projectId: number;
    categories: Category[];
}

export default function CategoryManagerModal({
    open,
    onClose,
    projectId,
    categories,
}: CategoryManagerModalProps) {
    const createForm = useForm({ name: '' });

    const create = (event: FormEvent) => {
        event.preventDefault();
        createForm.post(`/projects/${projectId}/categories`, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => createForm.reset(),
        });
    };

    return (
        <Modal open={open} onClose={onClose} title="Manage categories">
            <div className="flex flex-col gap-4">
                {categories.length === 0 ? (
                    <p className="text-sm text-slate-500">No categories yet. Add one below.</p>
                ) : (
                    <ul className="flex flex-col gap-2">
                        {categories.map((category) => (
                            <CategoryRow key={category.id} category={category} />
                        ))}
                    </ul>
                )}

                <form onSubmit={create} className="flex items-start gap-2 border-t border-slate-200 pt-4">
                    <div className="flex-1">
                        <Input
                            value={createForm.data.name}
                            onChange={(event) => createForm.setData('name', event.target.value)}
                            placeholder="New category name"
                        />
                        {createForm.errors.name && (
                            <p className="mt-1 text-xs text-red-600">{createForm.errors.name}</p>
                        )}
                    </div>
                    <Button type="submit" disabled={createForm.processing}>
                        Add
                    </Button>
                </form>
            </div>
        </Modal>
    );
}

function CategoryRow({ category }: { category: Category }) {
    const [name, setName] = useState(category.name);

    const rename = () => {
        const trimmed = name.trim();

        if (!trimmed || trimmed === category.name) {
            setName(category.name);

            return;
        }

        router.put(`/categories/${category.id}`, { name: trimmed }, { preserveScroll: true, preserveState: true });
    };

    const destroy = () => {
        if (confirm(`Delete category "${category.name}"? Its workflows become uncategorized.`)) {
            router.delete(`/categories/${category.id}`, { preserveScroll: true, preserveState: true });
        }
    };

    return (
        <li className="flex items-center gap-2">
            <Input
                value={name}
                onChange={(event) => setName(event.target.value)}
                onBlur={rename}
                onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                        event.currentTarget.blur();
                    }
                }}
            />
            <Button variant="ghost" size="sm" onClick={destroy}>
                Delete
            </Button>
        </li>
    );
}
