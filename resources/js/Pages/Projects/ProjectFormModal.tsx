import { Button, Field, Input, Modal, Textarea } from '@/Components/ui';
import type { Project } from '@/types';
import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

interface ProjectFormModalProps {
    open: boolean;
    onClose: () => void;
    /** When provided, the modal edits this project; otherwise it creates a new one. */
    project?: Project | null;
}

export default function ProjectFormModal({ open, onClose, project }: ProjectFormModalProps) {
    const isEdit = Boolean(project);

    const form = useForm({
        name: project?.name ?? '',
        description: project?.description ?? '',
        repo_path: project?.repo_path ?? '',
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

        if (isEdit && project) {
            form.put(`/projects/${project.id}`, options);
        } else {
            form.post('/projects', options);
        }
    };

    return (
        <Modal open={open} onClose={onClose} title={isEdit ? 'Edit app' : 'Register an app'}>
            <form onSubmit={submit} className="flex flex-col gap-4">
                <Field label="Name" required error={form.errors.name}>
                    <Input
                        value={form.data.name}
                        onChange={(event) => form.setData('name', event.target.value)}
                        placeholder="My Laravel App"
                        autoFocus
                    />
                </Field>

                <Field label="Description" error={form.errors.description}>
                    <Textarea
                        value={form.data.description ?? ''}
                        onChange={(event) => form.setData('description', event.target.value)}
                        placeholder="What is this app for?"
                    />
                </Field>

                <Field
                    label="Repository path"
                    hint="Optional — local path or URL of the app's codebase."
                    error={form.errors.repo_path}
                >
                    <Input
                        value={form.data.repo_path ?? ''}
                        onChange={(event) => form.setData('repo_path', event.target.value)}
                        placeholder="C:\Users\you\Herd\my-app"
                    />
                </Field>

                <div className="flex items-center justify-end gap-2 pt-2">
                    <Button variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={form.processing}>
                        {isEdit ? 'Save changes' : 'Register app'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
