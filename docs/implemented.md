# Implementation Log

Running record of what's been built, so context survives between sessions.
**Read this first when resuming work.**

- **What we're building:** see [`overview.md`](./overview.md)
- **Architecture & decisions:** see [`solutions.md`](./solutions.md)
- **Stack:** Laravel 13 · Inertia v3 · React 19 + TypeScript · Tailwind v4 · MySQL (`doc_viewer_dev`)
- **Testing:** none — the user has opted out of automated tests for this project. Verify with
  `npm run build`, `npm run typecheck`, and manual loading via Herd (`http://doc-viewer.test`).

---

## Key decisions / conventions

- **Model naming:** the "app you document" is modeled as **`Project`** (table `projects`), *not* `App`,
  to avoid colliding with Laravel's `App\` namespace / `App` facade. UI may still label it "App".
- **Per-block attributes** live in a flexible `blocks.attributes` JSON column (cast to array).
- **Blocks have a `uuid`** (auto-set on create via model `creating` hook). The React Flow node id IS
  the uuid → stable across reloads/saves. Canvas autosave upserts blocks by uuid; no temp-id juggling.
- **Search/impact index:** a derived `block_references` table will be (re)built from block attributes
  via a model observer — *not yet implemented* (Increment 5).
- **Canvas engine:** **React Flow (`@xyflow/react` v12)** — decided. Lazy-loaded only on the Canvas
  page (~177 kB chunk). Block/Connection data is mapped to RF nodes/edges in `Pages/Workflows/Canvas.tsx`.
- **Theme:** light-only (no `dark:` variants) per overview's "light professional" goal.
- **Brand color** is centralised as `--color-brand-*` (indigo) in `app.css @theme` → use `bg-brand-600`
  etc.; re-theme the whole app from that one block.
- **Frontend layout conventions:** UI primitives in `resources/js/Components/ui/` (barrel `index.ts`,
  import via `@/Components/ui`); page shells in `resources/js/Layouts/`; helpers in `resources/js/lib/`.
- Code style enforced by Pint (`vendor/bin/pint --dirty`).

---

## Data model (current schema)

```
projects        (id, name, description?, repo_path?, timestamps)
  └─ workflows  (id, project_id→, name, description?, viewport json?, timestamps)
       ├─ blocks       (id, workflow_id→, uuid (unique), type, label, position_x, position_y, attributes json?, timestamps)
       │    └─ block_references (id, block_id→, reference_type, value, timestamps)  [indexed on type+value]
       └─ connections  (id, workflow_id→, source_block_id→blocks, target_block_id→blocks,
                        source_handle?, target_handle?, label?, timestamps)
```

All foreign keys are `cascadeOnDelete` (deleting a project tears down its whole graph — verified).
Block `type` is one of: `route`, `controller`, `reactPage`, `component`, `service`, `model`.

---

## Increment log

### ✅ Increment 0 — Stack scaffolding (prior session)
TypeScript + React + Inertia v3 wired onto the blank Laravel app. Vite config, `app.tsx` entry,
root `app.blade.php`, `Pages/Welcome.tsx`, tsconfig with `@/*` alias. Build + typecheck green.

### ✅ Increment 1 — Data model (foundation)
- Created models + migrations + factories: `Project`, `Workflow`, `Block`, `Connection`, `BlockReference`.
- Defined columns, `cascadeOnDelete` FKs, casts (`attributes`/`viewport` → array, positions → float),
  and Eloquent relationships (incl. `Block::outgoing/incomingConnections`, `Connection::source/targetBlock`).
- Factories filled for `Project`, `Workflow`, `Block`.
- Migrated against MySQL — all tables created. Verified casts, relationship traversal, and cascade
  delete via tinker. Pint clean.
- Files: `app/Models/*.php`, `database/migrations/2026_06_12_1416*_*.php`, `database/factories/*.php`.

### ✅ Increment 2 — Theme + UI kit
- Light/professional theme tokens in `resources/css/app.css`: `--color-brand-*` (indigo) scale +
  base `body` background/text; `color-scheme: light`.
- Hand-built, dependency-free UI kit in `resources/js/Components/ui/`: `Button` (primary/secondary/
  ghost/danger × sm/md), `Card` (+Header/Title/Body/Footer), `Input`, `Textarea`, `Label`, `Field`
  (label+error/hint wrapper), `Badge` (7 colors), `Modal` (portal + Escape + scroll-lock). Barrel
  `index.ts`. Plus `lib/cn.ts` classname helper.
- App shell `resources/js/Layouts/AppLayout.tsx` (top bar, brand, active-aware nav).
- Rebuilt `Pages/Welcome.tsx` on the kit/layout to exercise everything. Typecheck + build green.

### ✅ Increment 3 — Project (App) CRUD
- `ProjectController` resource (`index`, `store`, `show`, `update`, `destroy`) + `ProjectRequest`
  validation (name required; description/repo_path nullable).
- Routes: `Route::resource('projects')->except(['create','edit'])`; `/` redirects to `projects.index`.
  Create/edit happen in a modal, so no dedicated create/edit pages.
- Inertia pages `Pages/Projects/Index.tsx` (app-card grid, empty state, delete-with-confirm) and
  `Pages/Projects/Show.tsx` (breadcrumb, edit/delete, workflows list + empty state). Shared
  `Pages/Projects/ProjectFormModal.tsx` handles both create and edit via Inertia `useForm`.
- Shared TS types in `resources/js/types/index.ts` (`Project`, `Workflow`).
- `AppLayout` nav/brand now point at `/projects`. Removed orphaned `Welcome.tsx`.
- No Ziggy installed → frontend uses plain string URLs (`/projects`, `/projects/${id}`).
- Verified: `/` → 302 → `/projects` (200, component `Projects/Index`). Pint + typecheck + build green.

### ✅ Increment 4 — Workflow CRUD + canvas stub
- `WorkflowController` (`store`, `show`, `update`, `destroy`) + `WorkflowRequest` (name required,
  description nullable). Routes via `Route::resource('projects.workflows')->shallow()` →
  `POST /projects/{project}/workflows`, `GET|PUT|DELETE /workflows/{workflow}`.
- `Projects/Show` now creates/edits/deletes workflows (shared `Pages/Workflows/WorkflowFormModal.tsx`);
  workflow cards link to the canvas. Edit modal is `key`ed by workflow id so `useForm` re-seeds.
- **Canvas page** `Pages/Workflows/Canvas.tsx`: full-screen shell + React Flow (`Background`,
  `Controls`, `MiniMap`, `fitView`), maps `blocks`→nodes and `connections`→edges. Read-only for now
  (no add/drag-persist yet); shows an empty-state hint. Installed `@xyflow/react`.
- Added `Block`, `Connection`, `Viewport`, `BlockType` to `resources/js/types/index.ts`.
- Verified with seed data: `/workflows/{id}` → component `Workflows/Canvas` with block payload. Green.
- **Note:** a demo `Project "Demo App" → "Checkout flow" → 1 block` was left in the DB for eyeballing.

### ✅ Increment 5a — Canvas visuals (registry + custom nodes + palette)
- **Block-type registry** `resources/js/Features/Canvas/blockTypes.ts`: per-type `label`,
  `description`, monogram `abbr`, `iconClass`, and `defaultAttributes` (the typed-attribute seeds from
  solutions.md §4). `BLOCK_TYPES` map + ordered `BLOCK_TYPE_LIST`. Single source of truth for palette,
  nodes, and (later) property panels.
- **Custom RF node** `Features/Canvas/BlockNode.tsx` (typed `Node<BlockNodeData,'block'>`): white card,
  type monogram, label, left target + right source `Handle`s, selected ring.
- **Palette** `Features/Canvas/Palette.tsx`: draggable list of block types (sets
  `application/block-type` on dragstart — drop handling comes in 5b).
- Canvas page now renders palette sidebar + `nodeTypes={{ block: BlockNode }}`. Typecheck + build green.
- **Convention:** canvas building blocks live in `resources/js/Features/Canvas/` (NOT under `Pages/`,
  so the Inertia page resolver doesn't treat them as routable pages).

### ✅ Increment 5b — Canvas editing + persistence
- **`blocks.uuid`** added (migration `..._add_uuid_to_blocks_table`, backfilled + unique); `Block`
  auto-generates it on create. RF node id = uuid (stable identity).
- **Save endpoint** `PUT /workflows/{workflow}/canvas` → `WorkflowController@updateCanvas`
  (route `workflows.canvas.update`). Validates the graph, then in a transaction: upserts blocks by
  uuid, deletes blocks not in the payload (cascades their connections/refs), **fully replaces**
  connections (mapping uuid→pk), and saves the viewport.
- **`show()`** reshaped to emit canvas-friendly payload: blocks with `uuid`, connections as
  `{source,target}` **uuids** (pk→uuid mapped), plus `viewport`.
- **Canvas editing** (`Pages/Workflows/Canvas.tsx`): `useNodesState`/`useEdgesState`, drag-to-move,
  `onConnect` to draw edges, palette **drop-to-add** via `screenToFlowPosition` (new node gets
  `crypto.randomUUID()` + the type's `defaultAttributes`), and **debounced autosave** (700 ms) via
  `router.put(..., { preserveState: true })` — saves on position/add/remove/connect and `onMoveEnd`
  (viewport). Header shows a save-status hint ("Saving…/All changes saved/Save failed").
- Inertia payload typing friction: attributes are `Record<string,unknown>` → cast to
  `RequestPayload` at the `router.put` boundary.
- Verified end-to-end (controller exercised + `show` round-trip): blocks upsert by uuid, old blocks
  pruned, connections + viewport persist and re-serve with uuid-matched edges. Pint/typecheck/build green.
- **Demo data** now: `Demo App → Checkout flow` with `GET /cart → CartController@show` (one edge).
- **Fix 1:** `onDrop`/`onDragOver` must be **props on `<ReactFlow>`**, not the wrapper div — otherwise
  React Flow never gets the native `dragover`, `preventDefault` isn't called, and the browser blocks
  the drop ("not-allowed" cursor).
- **Fix 2:** `crypto.randomUUID()` throws on plain-http hosts (it's secure-context-only) — the app is
  served at `http://doc-viewer.test`. New nodes now use `resources/js/lib/uuid.ts` (`uuidv4`, backed by
  `crypto.getRandomValues`, which works on http). Diagnosed via the `browser-logs` MCP tool.

### ✅ Increment 6 — Per-type attribute panels
- Extended the block-type registry (`Features/Canvas/blockTypes.ts`) with a **`fields` schema** per
  type (`{key,label,kind,options?,placeholder?}`; kinds: `text`/`select`/`list`). This drives the
  panel now and will feed the `block_references` search index later.
- New UI primitive `Components/ui/Select.tsx` (added to the barrel).
- **`Features/Canvas/PropertyPanel.tsx`**: right sidebar shown when a node is selected. Edits the
  node **label** + each registry field (text input, select, or a chip-style `ListInput` for arrays),
  plus a "Delete block" button. Local `ListInput` adds on Enter/blur, removes via chip ✕.
- Canvas wiring: `selectedNodeId` state, `onNodeClick`/`onPaneClick` select/clear, `updateNodeData`
  helper patches `node.data` (label/attributes) and triggers the existing debounced autosave;
  `deleteSelected` removes the node + its edges.
- Verified: editing attributes (incl. a list) persists and re-serves via `show()`. Typecheck/build green.
- **Hover tooltip:** `BlockNode` shows a CSS `group-hover` popover above the node listing its set
  attributes (registry labels; lists comma-joined; "No attributes set" when empty).

### ✅ Increment 6.1 — Expanded block taxonomy (28 types)
- Grew the palette from 6 → **28 block types** (user's real-project taxonomy): route, middleware,
  request, controller, resource, model, service, enum, trait, exception, job, event, listener, mail,
  command, database, table, field, migration, page, component, view, config, helper, export, import,
  globalType, localType. Each has a color, monogram, description, `defaultAttributes`, and `fields`.
- Renamed `reactPage` → **`page`** (no data used the old key).
- `BlockType` union (`resources/js/types/index.ts`) updated to match.
- Backend: allowed types now centralised in `WorkflowController::BLOCK_TYPES` (const), used by the
  `updateCanvas` validation `Rule::in`. Verified a new type (`middleware`) round-trips.
- Tailwind note: registry `iconClass` strings are literal complete classes, so the v4 scanner picks
  up every color used; `slate/zinc/stone` use the `-100` shade (their `-50` is near-white).
- **Fix (stale type crash):** a legacy `reactPage` block crashed the canvas (`meta.fields` of
  undefined). Migrated the row to `page`, and added `getBlockType()` (registry) with a generic
  fallback for unknown types — `BlockNode`/`PropertyPanel` use it so unrecognised types never crash.
- Added **`schedule`** block (command/cron/description) → **29 types**. Palette is now fixed-height
  with a scrollable list (`shrink-0` header + `flex-1 overflow-y-auto` body).

### ✅ Increment 8 — Workflow categories (per project)
- New `categories` table (`project_id`→ cascade, `name`, unique per project) + `workflows.category_id`
  (nullable FK, `nullOnDelete` — deleting a category just un-categorises its workflows). Models:
  `Category` (belongsTo project, hasMany workflows), `Project::categories()`, `Workflow::category()`.
- `CategoryController` (`store` nested under project, `update`, `destroy` shallow) + `CategoryRequest`
  (name required). Routes: `Route::resource('projects.categories')->shallow()->only([...])`.
- `WorkflowRequest` now accepts `category_id` (nullable, exists) — used by existing store/update.
- `ProjectController@show` returns `categories` (sorted by name) + workflows with `category_id`.
- Frontend: `Projects/Show` groups workflows under category sections (alphabetical, then an
  "Uncategorized" bucket shown only if non-empty); extracted a `WorkflowCard`. New
  `Pages/Projects/CategoryManagerModal.tsx` (add / inline-rename on blur+Enter / delete via Inertia
  `router`). `WorkflowFormModal` gained an optional category `<Select>` (hidden when a project has no
  categories — e.g. the canvas edit modal — and preserves the existing `category_id` on save).
- `Category` TS type added; `Workflow` gained `category_id`. Verified routes + show round-trip. Green.
- `WorkflowController@show` (canvas) also passes `categories` + the workflow's `category_id`, so the
  canvas "Edit workflow" modal shows the category dropdown too.

### ✅ Increment 8.1 — Pill/tag input for list fields
- Upgraded `PropertyPanel`'s `ListInput` (used by all `kind: 'list'` fields — route permissions,
  controller calls, model fields/relations, props, methods, enum cases, …): add via **Enter or
  comma**, paste comma-separated to add many, **Backspace** removes last when empty, ✕ removes a pill,
  duplicates ignored. Rendered as rounded brand-colored pills.

### ✅ Increment 7 — Global search & impact
- **Index build:** `App\Support\BlockIndexer::sync()` rebuilds a block's `block_references` from its
  label + searchable attribute values. `BlockIndexer::KEY_TYPES` maps attribute keys → reference types
  (table, field, relation, permission, class, method, model, event, name, uri, prop, case, function,
  config_key, queue, command). `BlockObserver@saved` (registered via `#[ObservedBy]` on `Block`) keeps
  it in sync; block deletes cascade refs at the DB level. Canvas autosave's per-block `updateOrCreate`
  fires the observer, so the index self-maintains.
- **Reindex command:** `php artisan blocks:reindex` (`App\Console\Commands\ReindexBlocks`) rebuilds
  the whole index with a progress bar — run it if references ever look stale or after bulk data changes.
- **Search:** `GET /search?q=` → `SearchController` does `block_references.value LIKE %q%`, eager-loads
  `block.workflow.project|category`, groups by `type|value`, and returns each matched value with the
  list of blocks/workflows/apps referencing it (the impact view). Route name `search`.
- **UI:** `Pages/Search/Index.tsx` (grouped result cards, each block links to its canvas) + a header
  search box and "Search" nav item in `AppLayout`. Verified: `?q=login` → name/uri results. Green.

---

## Next up

- **Increment 7 — `block_references` index + global search/impact** (solutions.md §5): a `Block`
  observer (`saved`/`deleted`) that flattens searchable attribute values (per registry `fields` whose
  key is searchable — table/fields/permissions/route name/class/method/etc.) into `block_references`;
  then `GET /search?q=` grouped results + an impact view that walks `connections` and lists other
  workflows referencing the same table/field. Add a search entry point in `AppLayout`.
- Polish backlog: inline node rename (currently via panel only), edge labels/delete UX, multi-select.
