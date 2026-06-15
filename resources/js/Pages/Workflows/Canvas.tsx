import { Button } from '@/Components/ui';
import BlockNode, { type BlockNodeData, type BlockNodeType } from '@/Features/Canvas/BlockNode';
import { BLOCK_TYPES } from '@/Features/Canvas/blockTypes';
import Palette from '@/Features/Canvas/Palette';
import PropertyPanel from '@/Features/Canvas/PropertyPanel';
import { uuidv4 } from '@/lib/uuid';
import WorkflowFormModal from '@/Pages/Workflows/WorkflowFormModal';
import type { BlockType, Category, Viewport, Workflow } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import type { RequestPayload } from '@inertiajs/core';
import {
    addEdge,
    Background,
    Controls,
    MiniMap,
    ReactFlow,
    useEdgesState,
    useNodesState,
    type Connection as FlowConnection,
    type Edge,
    type EdgeChange,
    type Node,
    type NodeChange,
    type NodeTypes,
    type ReactFlowInstance,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useCallback, useMemo, useRef, useState, type DragEvent } from 'react';

interface CanvasBlock {
    uuid: string;
    type: BlockType;
    label: string;
    position_x: number;
    position_y: number;
    attributes: Record<string, unknown>;
}

interface CanvasConnection {
    source: string;
    target: string;
    source_handle: string | null;
    target_handle: string | null;
    label: string | null;
}

interface CanvasProps {
    workflow: Workflow;
    project: { id: number; name: string };
    categories: Category[];
    blocks: CanvasBlock[];
    connections: CanvasConnection[];
}

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

const nodeTypes: NodeTypes = { block: BlockNode };

const SAVE_DEBOUNCE_MS = 700;

const statusLabel: Record<SaveStatus, string> = {
    idle: '',
    saving: 'Saving…',
    saved: 'All changes saved',
    error: 'Save failed — retrying on next change',
};

export default function Canvas({ workflow, project, categories, blocks, connections }: CanvasProps) {
    const [editing, setEditing] = useState(false);
    const [status, setStatus] = useState<SaveStatus>('idle');
    const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

    const initialNodes = useMemo<Node[]>(
        () =>
            blocks.map((block) => ({
                id: block.uuid,
                type: 'block',
                position: { x: block.position_x, y: block.position_y },
                data: {
                    label: block.label,
                    blockType: block.type,
                    attributes: block.attributes ?? {},
                } satisfies BlockNodeData,
            })),
        [blocks],
    );

    const initialEdges = useMemo<Edge[]>(
        () =>
            connections.map((connection, index) => ({
                id: `e-${index}-${connection.source}-${connection.target}`,
                source: connection.source,
                target: connection.target,
                sourceHandle: connection.source_handle ?? undefined,
                targetHandle: connection.target_handle ?? undefined,
                label: connection.label ?? undefined,
            })),
        [connections],
    );

    const [nodes, setNodes, onNodesChangeBase] = useNodesState(initialNodes);
    const [edges, setEdges, onEdgesChangeBase] = useEdgesState(initialEdges);

    // Refs let the debounced save always read the latest graph without re-creating it.
    const nodesRef = useRef(nodes);
    nodesRef.current = nodes;
    const edgesRef = useRef(edges);
    edgesRef.current = edges;
    const instanceRef = useRef<ReactFlowInstance<Node, Edge> | null>(null);
    const timerRef = useRef<number | null>(null);

    const saveNow = useCallback(() => {
        const payload = {
            blocks: nodesRef.current.map((node) => {
                const data = node.data as BlockNodeData;

                return {
                    uuid: node.id,
                    type: data.blockType,
                    label: data.label,
                    position_x: node.position.x,
                    position_y: node.position.y,
                    attributes: data.attributes ?? {},
                };
            }),
            connections: edgesRef.current.map((edge) => ({
                source: edge.source,
                target: edge.target,
                source_handle: edge.sourceHandle ?? null,
                target_handle: edge.targetHandle ?? null,
                label: typeof edge.label === 'string' ? edge.label : null,
            })),
            viewport: instanceRef.current?.getViewport() ?? null,
        };

        router.put(`/workflows/${workflow.id}/canvas`, payload as unknown as RequestPayload, {
            preserveState: true,
            preserveScroll: true,
            onStart: () => setStatus('saving'),
            onSuccess: () => setStatus('saved'),
            onError: () => setStatus('error'),
        });
    }, [workflow.id]);

    const scheduleSave = useCallback(() => {
        if (timerRef.current) {
            window.clearTimeout(timerRef.current);
        }

        timerRef.current = window.setTimeout(saveNow, SAVE_DEBOUNCE_MS);
    }, [saveNow]);

    const onNodesChange = useCallback(
        (changes: NodeChange[]) => {
            onNodesChangeBase(changes);

            if (changes.some((change) => ['position', 'remove', 'add'].includes(change.type))) {
                scheduleSave();
            }
        },
        [onNodesChangeBase, scheduleSave],
    );

    const onEdgesChange = useCallback(
        (changes: EdgeChange[]) => {
            onEdgesChangeBase(changes);

            if (changes.some((change) => ['remove', 'add'].includes(change.type))) {
                scheduleSave();
            }
        },
        [onEdgesChangeBase, scheduleSave],
    );

    const onConnect = useCallback(
        (params: FlowConnection) => {
            setEdges((eds) => addEdge(params, eds));
            scheduleSave();
        },
        [setEdges, scheduleSave],
    );

    const onDragOver = useCallback((event: DragEvent) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
    }, []);

    const onDrop = useCallback(
        (event: DragEvent) => {
            event.preventDefault();

            const type = event.dataTransfer.getData('application/block-type') as BlockType;

            if (!type || !instanceRef.current) {
                return;
            }

            const meta = BLOCK_TYPES[type];
            const position = instanceRef.current.screenToFlowPosition({
                x: event.clientX,
                y: event.clientY,
            });

            const newNode: Node = {
                id: uuidv4(),
                type: 'block',
                position,
                data: {
                    label: meta.label,
                    blockType: type,
                    attributes: { ...meta.defaultAttributes },
                } satisfies BlockNodeData,
            };

            setNodes((nds) => nds.concat(newNode));
            scheduleSave();
        },
        [setNodes, scheduleSave],
    );

    const onDragStart = (event: DragEvent, type: BlockType) => {
        event.dataTransfer.setData('application/block-type', type);
        event.dataTransfer.effectAllowed = 'move';
    };

    const updateNodeData = useCallback(
        (id: string, patch: (data: BlockNodeData) => Partial<BlockNodeData>) => {
            setNodes((nds) =>
                nds.map((node) =>
                    node.id === id
                        ? { ...node, data: { ...node.data, ...patch(node.data as BlockNodeData) } }
                        : node,
                ),
            );
            scheduleSave();
        },
        [setNodes, scheduleSave],
    );

    const deleteSelected = useCallback(() => {
        if (!selectedNodeId) {
            return;
        }

        setNodes((nds) => nds.filter((node) => node.id !== selectedNodeId));
        setEdges((eds) =>
            eds.filter((edge) => edge.source !== selectedNodeId && edge.target !== selectedNodeId),
        );
        setSelectedNodeId(null);
        scheduleSave();
    }, [selectedNodeId, setNodes, setEdges, scheduleSave]);

    const selectedNode = (nodes.find((node) => node.id === selectedNodeId) as BlockNodeType | undefined) ?? null;

    const defaultViewport = (workflow.viewport as Viewport | null) ?? undefined;

    return (
        <div className="flex h-screen flex-col bg-slate-50">
            <Head title={`${workflow.name} — ${project.name}`} />

            <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4">
                <div className="flex items-center gap-2 text-sm">
                    <Link href="/projects" className="text-slate-500 hover:text-slate-700">
                        Apps
                    </Link>
                    <span className="text-slate-300">/</span>
                    <Link href={`/projects/${project.id}`} className="text-slate-500 hover:text-slate-700">
                        {project.name}
                    </Link>
                    <span className="text-slate-300">/</span>
                    <span className="font-medium text-slate-900">{workflow.name}</span>
                </div>
                <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-400">{statusLabel[status]}</span>
                    <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
                        Edit workflow
                    </Button>
                </div>
            </header>

            <div className="flex min-h-0 flex-1">
                <Palette onDragStart={onDragStart} />

                <div className="relative flex-1">
                    <ReactFlow
                        nodes={nodes}
                        edges={edges}
                        nodeTypes={nodeTypes}
                        onNodesChange={onNodesChange}
                        onEdgesChange={onEdgesChange}
                        onConnect={onConnect}
                        onInit={(instance) => (instanceRef.current = instance)}
                        onMoveEnd={scheduleSave}
                        onNodeClick={(_, node) => setSelectedNodeId(node.id)}
                        onPaneClick={() => setSelectedNodeId(null)}
                        onDrop={onDrop}
                        onDragOver={onDragOver}
                        defaultViewport={defaultViewport}
                        fitView={!defaultViewport}
                        proOptions={{ hideAttribution: true }}
                    >
                        <Background />
                        <Controls />
                        <MiniMap />
                    </ReactFlow>

                    {nodes.length === 0 && (
                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                            <div className="rounded-xl border border-dashed border-slate-300 bg-white/70 px-6 py-5 text-center">
                                <p className="text-slate-600">This canvas is empty.</p>
                                <p className="mt-1 text-sm text-slate-400">
                                    Drag a block from the left to get started.
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {selectedNode && (
                    <PropertyPanel
                        node={selectedNode}
                        onLabelChange={(label) => updateNodeData(selectedNode.id, () => ({ label }))}
                        onAttributeChange={(key, value) =>
                            updateNodeData(selectedNode.id, (data) => ({
                                attributes: { ...data.attributes, [key]: value },
                            }))
                        }
                        onDelete={deleteSelected}
                        onClose={() => setSelectedNodeId(null)}
                    />
                )}
            </div>

            <WorkflowFormModal
                open={editing}
                onClose={() => setEditing(false)}
                workflow={workflow}
                categories={categories}
            />
        </div>
    );
}
