import type { BlockType } from '@/types';

export type FieldKind = 'text' | 'select' | 'list';

export interface BlockField {
    /** Key inside the block's `attributes`. */
    key: string;
    label: string;
    kind: FieldKind;
    /** Options for `select` fields. */
    options?: string[];
    placeholder?: string;
}

export interface BlockTypeMeta {
    type: BlockType;
    label: string;
    description: string;
    /** Tailwind classes for the small monogram icon (bg + text). */
    iconClass: string;
    /** Short monogram shown in the icon. */
    abbr: string;
    /** Seed attributes when a new block of this type is created. */
    defaultAttributes: Record<string, unknown>;
    /** Editable attributes, rendered by the property panel. */
    fields: BlockField[];
}

const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
const VISIBILITIES = ['public', 'protected', 'private'];
const YES_NO = ['no', 'yes'];

export const BLOCK_TYPES: Record<BlockType, BlockTypeMeta> = {
    // --- Backend HTTP layer ---
    route: {
        type: 'route',
        label: 'Route',
        description: 'An HTTP endpoint',
        iconClass: 'bg-blue-50 text-blue-600',
        abbr: 'RT',
        defaultAttributes: { method: 'GET', uri: '', name: '', permissions: [] },
        fields: [
            { key: 'method', label: 'Method', kind: 'select', options: HTTP_METHODS },
            { key: 'uri', label: 'URI', kind: 'text', placeholder: '/checkout' },
            { key: 'name', label: 'Route name', kind: 'text', placeholder: 'checkout.show' },
            { key: 'permissions', label: 'Permissions', kind: 'list', placeholder: 'Add a permission…' },
        ],
    },
    middleware: {
        type: 'middleware',
        label: 'Middleware',
        description: 'HTTP middleware',
        iconClass: 'bg-sky-50 text-sky-600',
        abbr: 'MW',
        defaultAttributes: { class: '', alias: '', appliesTo: [] },
        fields: [
            { key: 'class', label: 'Class', kind: 'text', placeholder: 'EnsureUserIsActive' },
            { key: 'alias', label: 'Alias', kind: 'text', placeholder: 'active' },
            { key: 'appliesTo', label: 'Applies to', kind: 'list', placeholder: 'Route / group…' },
        ],
    },
    request: {
        type: 'request',
        label: 'Form Request',
        description: 'Validation request',
        iconClass: 'bg-cyan-50 text-cyan-600',
        abbr: 'RQ',
        defaultAttributes: { class: '', rules: [] },
        fields: [
            { key: 'class', label: 'Class', kind: 'text', placeholder: 'StoreOrderRequest' },
            { key: 'rules', label: 'Rules', kind: 'list', placeholder: 'field: rule…' },
        ],
    },
    controller: {
        type: 'controller',
        label: 'Controller',
        description: 'A controller method',
        iconClass: 'bg-purple-50 text-purple-600',
        abbr: 'CT',
        defaultAttributes: { class: '', method: '', visibility: 'public', calls: [] },
        fields: [
            { key: 'class', label: 'Class', kind: 'text', placeholder: 'CheckoutController' },
            { key: 'method', label: 'Method', kind: 'text', placeholder: 'show' },
            { key: 'visibility', label: 'Visibility', kind: 'select', options: VISIBILITIES },
            { key: 'calls', label: 'Calls', kind: 'list', placeholder: 'Method it calls…' },
        ],
    },
    resource: {
        type: 'resource',
        label: 'API Resource',
        description: 'An Eloquent API resource',
        iconClass: 'bg-violet-50 text-violet-600',
        abbr: 'RS',
        defaultAttributes: { class: '', model: '', fields: [] },
        fields: [
            { key: 'class', label: 'Class', kind: 'text', placeholder: 'OrderResource' },
            { key: 'model', label: 'Model', kind: 'text', placeholder: 'Order' },
            { key: 'fields', label: 'Fields', kind: 'list', placeholder: 'Add a field…' },
        ],
    },

    // --- Domain layer ---
    model: {
        type: 'model',
        label: 'Model',
        description: 'An Eloquent model',
        iconClass: 'bg-green-50 text-green-600',
        abbr: 'MD',
        defaultAttributes: { class: '', table: '', fields: [], relations: [] },
        fields: [
            { key: 'class', label: 'Class', kind: 'text', placeholder: 'Order' },
            { key: 'table', label: 'Table', kind: 'text', placeholder: 'orders' },
            { key: 'fields', label: 'Fields', kind: 'list', placeholder: 'Add a field…' },
            { key: 'relations', label: 'Relations', kind: 'list', placeholder: 'Add a relation…' },
        ],
    },
    service: {
        type: 'service',
        label: 'Service',
        description: 'A service class',
        iconClass: 'bg-amber-50 text-amber-600',
        abbr: 'SV',
        defaultAttributes: { class: '', methods: [] },
        fields: [
            { key: 'class', label: 'Class', kind: 'text', placeholder: 'CheckoutService' },
            { key: 'methods', label: 'Methods', kind: 'list', placeholder: 'Add a method…' },
        ],
    },
    enum: {
        type: 'enum',
        label: 'Enum',
        description: 'A PHP enum',
        iconClass: 'bg-lime-50 text-lime-600',
        abbr: 'EN',
        defaultAttributes: { name: '', cases: [] },
        fields: [
            { key: 'name', label: 'Name', kind: 'text', placeholder: 'OrderStatus' },
            { key: 'cases', label: 'Cases', kind: 'list', placeholder: 'Add a case…' },
        ],
    },
    trait: {
        type: 'trait',
        label: 'Trait',
        description: 'A PHP trait',
        iconClass: 'bg-teal-50 text-teal-600',
        abbr: 'TR',
        defaultAttributes: { name: '', methods: [] },
        fields: [
            { key: 'name', label: 'Name', kind: 'text', placeholder: 'InteractsWithCart' },
            { key: 'methods', label: 'Methods', kind: 'list', placeholder: 'Add a method…' },
        ],
    },
    exception: {
        type: 'exception',
        label: 'Exception',
        description: 'An exception class',
        iconClass: 'bg-red-50 text-red-600',
        abbr: 'EX',
        defaultAttributes: { class: '', message: '' },
        fields: [
            { key: 'class', label: 'Class', kind: 'text', placeholder: 'PaymentFailedException' },
            { key: 'message', label: 'Message', kind: 'text', placeholder: 'Payment could not be processed' },
        ],
    },

    // --- Async / messaging ---
    job: {
        type: 'job',
        label: 'Job',
        description: 'A queued job',
        iconClass: 'bg-orange-50 text-orange-600',
        abbr: 'JB',
        defaultAttributes: { class: '', queue: '', connection: '' },
        fields: [
            { key: 'class', label: 'Class', kind: 'text', placeholder: 'ProcessOrder' },
            { key: 'queue', label: 'Queue', kind: 'text', placeholder: 'default' },
            { key: 'connection', label: 'Connection', kind: 'text', placeholder: 'redis' },
        ],
    },
    event: {
        type: 'event',
        label: 'Event',
        description: 'An application event',
        iconClass: 'bg-pink-50 text-pink-600',
        abbr: 'EV',
        defaultAttributes: { class: '', payload: [] },
        fields: [
            { key: 'class', label: 'Class', kind: 'text', placeholder: 'OrderPlaced' },
            { key: 'payload', label: 'Payload', kind: 'list', placeholder: 'Add a payload field…' },
        ],
    },
    listener: {
        type: 'listener',
        label: 'Listener',
        description: 'An event listener',
        iconClass: 'bg-rose-50 text-rose-600',
        abbr: 'LS',
        defaultAttributes: { class: '', event: '', queued: 'no' },
        fields: [
            { key: 'class', label: 'Class', kind: 'text', placeholder: 'SendOrderConfirmation' },
            { key: 'event', label: 'Event', kind: 'text', placeholder: 'OrderPlaced' },
            { key: 'queued', label: 'Queued', kind: 'select', options: YES_NO },
        ],
    },
    mail: {
        type: 'mail',
        label: 'Mail',
        description: 'A mailable',
        iconClass: 'bg-fuchsia-50 text-fuchsia-600',
        abbr: 'ML',
        defaultAttributes: { class: '', subject: '', view: '' },
        fields: [
            { key: 'class', label: 'Class', kind: 'text', placeholder: 'OrderShipped' },
            { key: 'subject', label: 'Subject', kind: 'text', placeholder: 'Your order has shipped' },
            { key: 'view', label: 'View', kind: 'text', placeholder: 'emails.order-shipped' },
        ],
    },
    command: {
        type: 'command',
        label: 'Command',
        description: 'An Artisan command',
        iconClass: 'bg-yellow-50 text-yellow-600',
        abbr: 'CD',
        defaultAttributes: { signature: '', description: '' },
        fields: [
            { key: 'signature', label: 'Signature', kind: 'text', placeholder: 'orders:prune' },
            { key: 'description', label: 'Description', kind: 'text', placeholder: 'Prune stale orders' },
        ],
    },

    schedule: {
        type: 'schedule',
        label: 'Schedule',
        description: 'A scheduled task',
        iconClass: 'bg-amber-100 text-amber-700',
        abbr: 'SC',
        defaultAttributes: { command: '', expression: '', description: '' },
        fields: [
            { key: 'command', label: 'Command', kind: 'text', placeholder: 'orders:prune' },
            { key: 'expression', label: 'Cron', kind: 'text', placeholder: '0 3 * * *' },
            { key: 'description', label: 'Description', kind: 'text', placeholder: 'Nightly cleanup' },
        ],
    },

    // --- Data ---
    database: {
        type: 'database',
        label: 'Database',
        description: 'A database / connection',
        iconClass: 'bg-slate-100 text-slate-600',
        abbr: 'DB',
        defaultAttributes: { name: '', connection: '' },
        fields: [
            { key: 'name', label: 'Name', kind: 'text', placeholder: 'shop' },
            { key: 'connection', label: 'Connection', kind: 'text', placeholder: 'mysql' },
        ],
    },
    table: {
        type: 'table',
        label: 'Table',
        description: 'A database table',
        iconClass: 'bg-emerald-50 text-emerald-600',
        abbr: 'TB',
        defaultAttributes: { name: '', columns: [] },
        fields: [
            { key: 'name', label: 'Name', kind: 'text', placeholder: 'orders' },
            { key: 'columns', label: 'Columns', kind: 'list', placeholder: 'Add a column…' },
        ],
    },
    field: {
        type: 'field',
        label: 'Field',
        description: 'A table column',
        iconClass: 'bg-teal-50 text-teal-600',
        abbr: 'FD',
        defaultAttributes: { name: '', dataType: '', table: '' },
        fields: [
            { key: 'name', label: 'Name', kind: 'text', placeholder: 'total_amount' },
            { key: 'dataType', label: 'Type', kind: 'text', placeholder: 'decimal(10,2)' },
            { key: 'table', label: 'Table', kind: 'text', placeholder: 'orders' },
        ],
    },
    migration: {
        type: 'migration',
        label: 'Migration',
        description: 'A schema migration',
        iconClass: 'bg-stone-100 text-stone-600',
        abbr: 'MG',
        defaultAttributes: { table: '', operation: 'create', columns: [] },
        fields: [
            { key: 'table', label: 'Table', kind: 'text', placeholder: 'orders' },
            { key: 'operation', label: 'Operation', kind: 'select', options: ['create', 'update', 'drop'] },
            { key: 'columns', label: 'Columns', kind: 'list', placeholder: 'Add a column…' },
        ],
    },

    // --- Frontend ---
    page: {
        type: 'page',
        label: 'Page',
        description: 'An Inertia page',
        iconClass: 'bg-brand-50 text-brand-600',
        abbr: 'PG',
        defaultAttributes: { path: '', props: [] },
        fields: [
            { key: 'path', label: 'Component path', kind: 'text', placeholder: 'Checkout/Show' },
            { key: 'props', label: 'Props', kind: 'list', placeholder: 'Add a prop…' },
        ],
    },
    component: {
        type: 'component',
        label: 'Component',
        description: 'A React component',
        iconClass: 'bg-indigo-50 text-indigo-600',
        abbr: 'CP',
        defaultAttributes: { name: '', props: [] },
        fields: [
            { key: 'name', label: 'Name', kind: 'text', placeholder: 'CartSummary' },
            { key: 'props', label: 'Props', kind: 'list', placeholder: 'Add a prop…' },
        ],
    },
    view: {
        type: 'view',
        label: 'View',
        description: 'A Blade view',
        iconClass: 'bg-orange-50 text-orange-700',
        abbr: 'VW',
        defaultAttributes: { path: '', data: [] },
        fields: [
            { key: 'path', label: 'Path', kind: 'text', placeholder: 'emails.order-shipped' },
            { key: 'data', label: 'Data', kind: 'list', placeholder: 'Add a variable…' },
        ],
    },

    // --- Support / shared ---
    config: {
        type: 'config',
        label: 'Config',
        description: 'A config file',
        iconClass: 'bg-zinc-100 text-zinc-600',
        abbr: 'CF',
        defaultAttributes: { file: '', keys: [] },
        fields: [
            { key: 'file', label: 'File', kind: 'text', placeholder: 'services.php' },
            { key: 'keys', label: 'Keys', kind: 'list', placeholder: 'Add a key…' },
        ],
    },
    helper: {
        type: 'helper',
        label: 'Helper',
        description: 'A helper file',
        iconClass: 'bg-stone-100 text-stone-700',
        abbr: 'HP',
        defaultAttributes: { file: '', functions: [] },
        fields: [
            { key: 'file', label: 'File', kind: 'text', placeholder: 'helpers.php' },
            { key: 'functions', label: 'Functions', kind: 'list', placeholder: 'Add a function…' },
        ],
    },
    export: {
        type: 'export',
        label: 'Export',
        description: 'A data export',
        iconClass: 'bg-emerald-50 text-emerald-700',
        abbr: 'XP',
        defaultAttributes: { class: '', sheet: '' },
        fields: [
            { key: 'class', label: 'Class', kind: 'text', placeholder: 'OrdersExport' },
            { key: 'sheet', label: 'Sheet', kind: 'text', placeholder: 'Orders' },
        ],
    },
    import: {
        type: 'import',
        label: 'Import',
        description: 'A data import',
        iconClass: 'bg-cyan-50 text-cyan-700',
        abbr: 'IM',
        defaultAttributes: { class: '', model: '' },
        fields: [
            { key: 'class', label: 'Class', kind: 'text', placeholder: 'OrdersImport' },
            { key: 'model', label: 'Model', kind: 'text', placeholder: 'Order' },
        ],
    },
    globalType: {
        type: 'globalType',
        label: 'Global Type',
        description: 'A shared TS type',
        iconClass: 'bg-violet-50 text-violet-700',
        abbr: 'GT',
        defaultAttributes: { name: '', definition: '' },
        fields: [
            { key: 'name', label: 'Name', kind: 'text', placeholder: 'Order' },
            { key: 'definition', label: 'Definition', kind: 'text', placeholder: 'resources/js/types' },
        ],
    },
    localType: {
        type: 'localType',
        label: 'Local Type',
        description: 'A component-local TS type',
        iconClass: 'bg-purple-50 text-purple-700',
        abbr: 'LT',
        defaultAttributes: { name: '', file: '' },
        fields: [
            { key: 'name', label: 'Name', kind: 'text', placeholder: 'CartItemProps' },
            { key: 'file', label: 'File', kind: 'text', placeholder: 'Cart/Item.tsx' },
        ],
    },
};

/**
 * Look up a block type's metadata, falling back to a generic entry for unknown
 * types (e.g. legacy data) so the canvas never crashes on a missing key.
 */
export function getBlockType(type: string): BlockTypeMeta {
    return (
        BLOCK_TYPES[type as BlockType] ?? {
            type: type as BlockType,
            label: type || 'Unknown',
            description: 'Unknown block type',
            iconClass: 'bg-slate-100 text-slate-500',
            abbr: '??',
            defaultAttributes: {},
            fields: [],
        }
    );
}

/** Palette entries, sorted alphabetically by label. */
export const BLOCK_TYPE_LIST: BlockTypeMeta[] = Object.values(BLOCK_TYPES).sort((a, b) =>
    a.label.localeCompare(b.label),
);
