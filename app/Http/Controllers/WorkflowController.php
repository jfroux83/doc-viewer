<?php

namespace App\Http\Controllers;

use App\Http\Requests\WorkflowRequest;
use App\Models\Project;
use App\Models\Workflow;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class WorkflowController extends Controller
{
    /**
     * Allowed block types. Mirrors the `BlockType` union in resources/js/types.
     *
     * @var list<string>
     */
    private const BLOCK_TYPES = [
        'route', 'middleware', 'request', 'controller', 'resource',
        'model', 'service', 'enum', 'trait', 'exception',
        'job', 'event', 'listener', 'mail', 'command', 'schedule',
        'database', 'table', 'field', 'migration',
        'page', 'component', 'view',
        'config', 'helper', 'export', 'import', 'globalType', 'localType',
    ];

    public function store(WorkflowRequest $request, Project $project): RedirectResponse
    {
        $project->workflows()->create($request->validated());

        return to_route('projects.show', $project);
    }

    public function show(Workflow $workflow): Response
    {
        $workflow->load(['project', 'blocks', 'connections']);

        $uuidByPk = $workflow->blocks->pluck('uuid', 'id');

        return Inertia::render('Workflows/Canvas', [
            'workflow' => $workflow->only('id', 'name', 'description', 'viewport', 'project_id', 'category_id'),
            'project' => $workflow->project->only('id', 'name'),
            'categories' => $workflow->project->categories()->orderBy('name')->get(['id', 'name']),
            'blocks' => $workflow->blocks->map(fn ($block) => [
                'uuid' => $block->uuid,
                'type' => $block->type,
                'label' => $block->label,
                'position_x' => $block->position_x,
                'position_y' => $block->position_y,
                'attributes' => $block->attributes ?? [],
            ])->values(),
            'connections' => $workflow->connections
                ->map(fn ($connection) => [
                    'source' => $uuidByPk[$connection->source_block_id] ?? null,
                    'target' => $uuidByPk[$connection->target_block_id] ?? null,
                    'source_handle' => $connection->source_handle,
                    'target_handle' => $connection->target_handle,
                    'label' => $connection->label,
                ])
                ->filter(fn ($connection) => $connection['source'] && $connection['target'])
                ->values(),
        ]);
    }

    public function update(WorkflowRequest $request, Workflow $workflow): RedirectResponse
    {
        $workflow->update($request->validated());

        return back();
    }

    /**
     * Persist the full canvas graph. Blocks are upserted by their client-stable
     * uuid; connections are fully replaced (they hold no external references).
     */
    public function updateCanvas(Request $request, Workflow $workflow): RedirectResponse
    {
        $data = $request->validate([
            'viewport' => ['nullable', 'array'],
            'viewport.x' => ['required_with:viewport', 'numeric'],
            'viewport.y' => ['required_with:viewport', 'numeric'],
            'viewport.zoom' => ['required_with:viewport', 'numeric'],
            'blocks' => ['present', 'array'],
            'blocks.*.uuid' => ['required', 'uuid'],
            'blocks.*.type' => ['required', Rule::in(self::BLOCK_TYPES)],
            'blocks.*.label' => ['required', 'string', 'max:255'],
            'blocks.*.position_x' => ['required', 'numeric'],
            'blocks.*.position_y' => ['required', 'numeric'],
            'blocks.*.attributes' => ['nullable', 'array'],
            'connections' => ['present', 'array'],
            'connections.*.source' => ['required', 'uuid'],
            'connections.*.target' => ['required', 'uuid'],
            'connections.*.source_handle' => ['nullable', 'string'],
            'connections.*.target_handle' => ['nullable', 'string'],
            'connections.*.label' => ['nullable', 'string', 'max:255'],
        ]);

        DB::transaction(function () use ($workflow, $data) {
            $keepIds = [];
            $idByUuid = [];

            foreach ($data['blocks'] as $block) {
                $model = $workflow->blocks()->updateOrCreate(
                    ['uuid' => $block['uuid']],
                    [
                        'type' => $block['type'],
                        'label' => $block['label'],
                        'position_x' => $block['position_x'],
                        'position_y' => $block['position_y'],
                        'attributes' => $block['attributes'] ?? [],
                    ],
                );

                $idByUuid[$block['uuid']] = $model->id;
                $keepIds[] = $model->id;
            }

            $workflow->blocks()->whereNotIn('id', $keepIds ?: [0])->delete();
            $workflow->connections()->delete();

            foreach ($data['connections'] as $connection) {
                if (! isset($idByUuid[$connection['source']], $idByUuid[$connection['target']])) {
                    continue;
                }

                $workflow->connections()->create([
                    'source_block_id' => $idByUuid[$connection['source']],
                    'target_block_id' => $idByUuid[$connection['target']],
                    'source_handle' => $connection['source_handle'] ?? null,
                    'target_handle' => $connection['target_handle'] ?? null,
                    'label' => $connection['label'] ?? null,
                ]);
            }

            if (! empty($data['viewport'])) {
                $workflow->update(['viewport' => $data['viewport']]);
            }
        });

        return back();
    }

    public function destroy(Workflow $workflow): RedirectResponse
    {
        $projectId = $workflow->project_id;

        $workflow->delete();

        return to_route('projects.show', $projectId);
    }
}
