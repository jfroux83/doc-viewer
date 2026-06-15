import { Badge, Button, Card } from '@/Components/ui';
import AppLayout from '@/Layouts/AppLayout';
import type { Project } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import ProjectFormModal from './ProjectFormModal';

interface IndexProps {
    projects: Project[];
}

export default function Index({ projects }: IndexProps) {
    const [creating, setCreating] = useState(false);

    const destroy = (project: Project) => {
        if (confirm(`Delete "${project.name}" and all its workflows? This cannot be undone.`)) {
            router.delete(`/projects/${project.id}`, { preserveScroll: true });
        }
    };

    return (
        <AppLayout>
            <Head title="Apps" />

            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900">Apps</h1>
                    <p className="mt-1 text-slate-600">Projects you are documenting.</p>
                </div>
                <Button onClick={() => setCreating(true)}>Register an app</Button>
            </div>

            {projects.length === 0 ? (
                <Card className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                    <p className="text-slate-600">No apps yet.</p>
                    <Button onClick={() => setCreating(true)}>Register your first app</Button>
                </Card>
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {projects.map((project) => (
                        <Card key={project.id} className="flex flex-col transition-shadow hover:shadow-md">
                            <Link href={`/projects/${project.id}`} className="flex-1 px-5 py-4">
                                <div className="flex items-start justify-between gap-3">
                                    <h2 className="font-semibold text-slate-900">{project.name}</h2>
                                    <Badge color="brand">
                                        {project.workflows_count ?? 0} workflow
                                        {project.workflows_count === 1 ? '' : 's'}
                                    </Badge>
                                </div>
                                {project.description && (
                                    <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                                        {project.description}
                                    </p>
                                )}
                            </Link>
                            <div className="flex items-center justify-end gap-1 border-t border-slate-200 px-3 py-2">
                                <Button variant="ghost" size="sm" onClick={() => destroy(project)}>
                                    Delete
                                </Button>
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            <ProjectFormModal open={creating} onClose={() => setCreating(false)} />
        </AppLayout>
    );
}
