import { Badge, Button, Card } from '@/Components/ui';
import AppLayout from '@/Layouts/AppLayout';
import WorkflowFormModal from '@/Pages/Workflows/WorkflowFormModal';
import type { Category, Project, Workflow } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import CategoryManagerModal from './CategoryManagerModal';
import ProjectFormModal from './ProjectFormModal';

interface ShowProps {
    project: Project;
    categories: Category[];
    workflows: Workflow[];
}

export default function Show({ project, categories, workflows }: ShowProps) {
    const [editingProject, setEditingProject] = useState(false);
    const [managingCategories, setManagingCategories] = useState(false);
    const [creatingWorkflow, setCreatingWorkflow] = useState(false);
    const [editingWorkflow, setEditingWorkflow] = useState<Workflow | null>(null);

    const destroyProject = () => {
        if (confirm(`Delete "${project.name}" and all its workflows? This cannot be undone.`)) {
            router.delete(`/projects/${project.id}`);
        }
    };

    const destroyWorkflow = (workflow: Workflow) => {
        if (confirm(`Delete workflow "${workflow.name}"? This cannot be undone.`)) {
            router.delete(`/workflows/${workflow.id}`, { preserveScroll: true });
        }
    };

    // Categories arrive already sorted by name; append an "Uncategorized" bucket last.
    const groups = [
        ...categories.map((category) => ({
            key: `c-${category.id}`,
            name: category.name,
            items: workflows.filter((workflow) => workflow.category_id === category.id),
        })),
        {
            key: 'uncategorized',
            name: 'Uncategorized',
            items: workflows.filter((workflow) => workflow.category_id === null),
        },
    ].filter((group) => group.key !== 'uncategorized' || group.items.length > 0);

    return (
        <AppLayout>
            <Head title={project.name} />

            <div className="mb-2 text-sm">
                <Link href="/projects" className="text-slate-500 hover:text-slate-700">
                    Apps
                </Link>
                <span className="mx-1.5 text-slate-300">/</span>
                <span className="text-slate-700">{project.name}</span>
            </div>

            <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900">{project.name}</h1>
                    {project.description && <p className="mt-1 text-slate-600">{project.description}</p>}
                    {project.repo_path && (
                        <p className="mt-2 font-mono text-xs text-slate-400">{project.repo_path}</p>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="secondary" onClick={() => setEditingProject(true)}>
                        Edit
                    </Button>
                    <Button variant="danger" onClick={destroyProject}>
                        Delete
                    </Button>
                </div>
            </div>

            <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
                    Workflows
                    <Badge color="slate">{workflows.length}</Badge>
                </h2>
                <div className="flex items-center gap-2">
                    <Button variant="secondary" onClick={() => setManagingCategories(true)}>
                        Manage categories
                    </Button>
                    <Button onClick={() => setCreatingWorkflow(true)}>New workflow</Button>
                </div>
            </div>

            {workflows.length === 0 && categories.length === 0 ? (
                <Card className="flex flex-col items-center justify-center gap-3 py-14 text-center">
                    <p className="text-slate-600">No workflows yet.</p>
                    <Button onClick={() => setCreatingWorkflow(true)}>Create your first workflow</Button>
                </Card>
            ) : (
                <div className="flex flex-col gap-8">
                    {groups.map((group) => (
                        <section key={group.key}>
                            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
                                {group.name}
                                <Badge color="slate">{group.items.length}</Badge>
                            </h3>

                            {group.items.length === 0 ? (
                                <p className="text-sm text-slate-400">No workflows in this category.</p>
                            ) : (
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                    {group.items.map((workflow) => (
                                        <WorkflowCard
                                            key={workflow.id}
                                            workflow={workflow}
                                            onEdit={() => setEditingWorkflow(workflow)}
                                            onDelete={() => destroyWorkflow(workflow)}
                                        />
                                    ))}
                                </div>
                            )}
                        </section>
                    ))}
                </div>
            )}

            <ProjectFormModal
                open={editingProject}
                onClose={() => setEditingProject(false)}
                project={project}
            />
            <CategoryManagerModal
                open={managingCategories}
                onClose={() => setManagingCategories(false)}
                projectId={project.id}
                categories={categories}
            />
            <WorkflowFormModal
                open={creatingWorkflow}
                onClose={() => setCreatingWorkflow(false)}
                projectId={project.id}
                categories={categories}
            />
            <WorkflowFormModal
                key={editingWorkflow?.id ?? 'none'}
                open={editingWorkflow !== null}
                onClose={() => setEditingWorkflow(null)}
                workflow={editingWorkflow}
                categories={categories}
            />
        </AppLayout>
    );
}

interface WorkflowCardProps {
    workflow: Workflow;
    onEdit: () => void;
    onDelete: () => void;
}

function WorkflowCard({ workflow, onEdit, onDelete }: WorkflowCardProps) {
    return (
        <Card className="flex flex-col transition-shadow hover:shadow-md">
            <Link href={`/workflows/${workflow.id}`} className="flex-1 px-5 py-4">
                <h4 className="font-semibold text-slate-900">{workflow.name}</h4>
                {workflow.description && (
                    <p className="mt-2 line-clamp-2 text-sm text-slate-600">{workflow.description}</p>
                )}
            </Link>
            <div className="flex items-center justify-end gap-1 border-t border-slate-200 px-3 py-2">
                <Button variant="ghost" size="sm" onClick={onEdit}>
                    Edit
                </Button>
                <Button variant="ghost" size="sm" onClick={onDelete}>
                    Delete
                </Button>
            </div>
        </Card>
    );
}
