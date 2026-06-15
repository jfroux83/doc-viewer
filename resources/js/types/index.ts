export interface Project {
    id: number;
    name: string;
    description: string | null;
    repo_path: string | null;
    workflows_count?: number;
    created_at: string;
    updated_at: string;
}

export interface Category {
    id: number;
    name: string;
}

export interface Workflow {
    id: number;
    project_id: number;
    category_id: number | null;
    name: string;
    description: string | null;
    viewport: Viewport | null;
    created_at: string;
    updated_at: string;
}

export interface Viewport {
    x: number;
    y: number;
    zoom: number;
}

export type BlockType =
    | 'route'
    | 'middleware'
    | 'request'
    | 'controller'
    | 'resource'
    | 'model'
    | 'service'
    | 'enum'
    | 'trait'
    | 'exception'
    | 'job'
    | 'event'
    | 'listener'
    | 'mail'
    | 'command'
    | 'schedule'
    | 'database'
    | 'table'
    | 'field'
    | 'migration'
    | 'page'
    | 'component'
    | 'view'
    | 'config'
    | 'helper'
    | 'export'
    | 'import'
    | 'globalType'
    | 'localType';

export interface Block {
    id: number;
    workflow_id: number;
    type: BlockType;
    label: string;
    position_x: number;
    position_y: number;
    attributes: Record<string, unknown> | null;
    created_at: string;
    updated_at: string;
}

export interface Connection {
    id: number;
    workflow_id: number;
    source_block_id: number;
    target_block_id: number;
    source_handle: string | null;
    target_handle: string | null;
    label: string | null;
    created_at: string;
    updated_at: string;
}
