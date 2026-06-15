<?php

namespace App\Http\Controllers;

use App\Models\BlockReference;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SearchController extends Controller
{
    public function index(Request $request): Response
    {
        $query = trim((string) $request->query('q', ''));

        $results = [];

        if ($query !== '') {
            $references = BlockReference::query()
                ->where('value', 'like', '%'.$query.'%')
                ->with(['block.workflow.project', 'block.workflow.category'])
                ->orderBy('reference_type')
                ->orderBy('value')
                ->limit(500)
                ->get();

            $results = $references
                ->groupBy(fn (BlockReference $reference) => $reference->reference_type.'|'.$reference->value)
                ->map(function ($group) {
                    /** @var BlockReference $first */
                    $first = $group->first();

                    return [
                        'type' => $first->reference_type,
                        'value' => $first->value,
                        'blocks' => $group
                            ->map(fn (BlockReference $reference) => [
                                'block_label' => $reference->block?->label,
                                'block_type' => $reference->block?->type,
                                'workflow_id' => $reference->block?->workflow?->id,
                                'workflow_name' => $reference->block?->workflow?->name,
                                'category_name' => $reference->block?->workflow?->category?->name,
                                'project_id' => $reference->block?->workflow?->project?->id,
                                'project_name' => $reference->block?->workflow?->project?->name,
                            ])
                            ->filter(fn (array $block) => $block['workflow_id'] !== null)
                            ->unique(fn (array $block) => $block['workflow_id'].'|'.$block['block_label'])
                            ->values(),
                    ];
                })
                ->filter(fn (array $result) => $result['blocks']->isNotEmpty())
                ->sortBy([['type', 'asc'], ['value', 'asc']])
                ->values();
        }

        return Inertia::render('Search/Index', [
            'query' => $query,
            'results' => $results,
        ]);
    }
}
