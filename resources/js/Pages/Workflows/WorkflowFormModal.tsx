import { Button, Field, Input, Modal, Select, Textarea } from '@/Components/ui';
import type { Category, Workflow } from '@/types';
import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

interface WorkflowFormModalProps {
    open: boolean;
    onClose: () => void;
    /** Required when creating a new workflow. */
    projectId?: number;
    /** When provided, the modal edits this workflow instead of creating one. */
    workflow?: Workflow | null;
    /** Categories available to assign in this project. */
    categories?: Category[];
}

export default function WorkflowFormModal({
    open,
    onClose,
    projectId,
    workflow,
    categories = [],
}: WorkflowFormModalProps) {
    const isEdit = Boolean(workflow);

    const form = useForm({
        name: workflow?.name ?? '',
        description: workflow?.description ?? '',
        category_id: workflow?.category_id ?? '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                onClose();

                if (!isEdit) {
                    form.reset();
                }
            },
        };

        if (isEdit && workflow) {
            form.put(`/workflows/${workflow.id}`, options);
        } else if (projectId) {
            form.post(`/projects/${projectId}/workflows`, options);
        }
    };

    return (
        <Modal open={open} onClose={onClose} title={isEdit ? 'Edit workflow' : 'New workflow'}>
            <form onSubmit={submit} className="flex flex-col gap-4">
                <Field label="Name" required error={form.errors.name}>
                    <Input
                        value={form.data.name}
                        onChange={(event) => form.setData('name', event.target.value)}
                        placeholder="Checkout flow"
                        autoFocus
                    />
                </Field>

                {categories.length > 0 && (
                    <Field label="Category" error={form.errors.category_id}>
                        <Select
                            value={form.data.category_id === null ? '' : String(form.data.category_id)}
                            onChange={(event) =>
                                form.setData(
                                    'category_id',
                                    event.target.value ? Number(event.target.value) : '',
                                )
                            }
                        >
                            <option value="">Uncategorized</option>
                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </Select>
                    </Field>
                )}

                <Field label="Description" error={form.errors.description}>
                    <Textarea
                        value={form.data.description ?? ''}
                        onChange={(event) => form.setData('description', event.target.value)}
                        placeholder="What does this workflow document?"
                    />
                </Field>

                <div className="flex items-center justify-end gap-2 pt-2">
                    <Button variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={form.processing}>
                        {isEdit ? 'Save changes' : 'Create workflow'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
