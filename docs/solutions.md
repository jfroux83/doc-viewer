# Solution & Architecture Proposal

A proposed design for the **doc-viewer** project — a visual, node-based tool for documenting
Laravel / Inertia / React applications. Derived from [`overview.md`](./overview.md).

---

## 1. What we're building (restated)

A single-user tool to **map and search the architecture** of your other Laravel projects:

- Register an **App** to document.
- Inside an app, build one or more **Workflows** on a **canvas**.
- A workflow is a graph of **Blocks** (route, controller, react page, component, service, model)
  connected into a process flow.
- Each block carries **typed attributes** (HTTP verb, permissions, method visibility, the methods it
  calls, the table + fields it touches, etc.).
- A **global search** indexes those attributes so that searching a table or field name reveals every
  block/workflow it appears in — i.e. **impact analysis** before you change something.

The hard parts are: (a) the **canvas editor**, (b) a **data model** flexible enough for per-type
attributes yet **searchable**, and (c) the **impact/search** layer. Everything else is standard
Laravel + Inertia CRUD.

---

## 2. Recommended architecture

### Backend (Laravel 13 + Inertia v3)

Entities:

| Table | Purpose | Key columns |
|---|---|---|
| `apps` | A project being documented | `name`, `description`, `repo_path` |
| `workflows` | One canvas per row | `app_id`, `name`, `description`, `viewport` (json: pan/zoom) |
| `blocks` | A node on a canvas | `workflow_id`, `type` (enum), `label`, `position_x`, `position_y`, `attributes` (json) |
| `connections` | An edge between blocks | `workflow_id`, `source_block_id`, `target_block_id`, `source_handle`, `target_handle`, `label` |
| `block_references` | **Derived search index** | `block_id`, `reference_type` (table/field/method/route/permission), `value` |

**Why a separate `block_references` table.** Per-block attributes live in a flexible `attributes`
JSON column (each block type has a different shape — see §4). JSON is great for storage but poor for
fast, reliable cross-workflow search. So on every block save we **flatten the searchable bits**
(table names, field names, method names, route names, permissions) into `block_references`. Global
search then becomes a trivial indexed query, and impact analysis is a join:

```
reference (table=users) → blocks → workflows → apps   (+ walk connections for up/downstream blocks)
```

This keeps the write model flexible and the read/search model fast — rebuilt automatically via a
model observer on `Block`.

Controllers & Inertia pages:

- `Apps/Index`, `Apps/Show` (list of workflows) — plain CRUD.
- `Workflows/Canvas` — the editor. Loads `blocks` + `connections` as props.
- `Search/Index` — `GET /search?q=` returns grouped matches with deep links into the canvas.

**Saving the canvas.** Debounced **autosave** of the whole graph to
`PUT /workflows/{id}/canvas` (`blocks[]` + `connections[]` + `viewport`). For a single-user local
tool this is simpler and more robust than granular per-node writes, and easily fast enough.

### Frontend (React + TypeScript + Tailwind v4)

Already scaffolded. We add:

- A small **in-house UI kit** (`resources/js/Components/ui/`): `Button`, `Card`, `Panel`, `Input`,
  `Select`, `Badge`, `Modal`, `Toolbar`. JSX + Tailwind + TS, zero deps — exactly the overview's goal.
- **Canvas feature** (`resources/js/Features/Canvas/`): the node editor, palette, block components,
  and the property panel.
- A shared **block type registry** (TS) describing each block type's color, icon, default attributes,
  and which fields feed the search index — single source of truth shared by palette, node renderer,
  and property panel.

---

## 3. The key decision — canvas & drag-and-drop: library vs build our own

The overview asks to compare a drag-and-drop library against building our own. It helps to split this
into **two separate problems**, because they have very different difficulty:

### Problem A — Palette drag (drop a new block onto the canvas)

Dragging a block type from a sidebar palette onto the canvas, and repositioning blocks.

| | Native (HTML5 DnD / pointer events) | Library (e.g. `dnd-kit`) |
|---|---|---|
| Effort | Low | Low |
| Deps | **Zero** | +1 |
| Control | Full | High |
| **Verdict** | ✅ **Build our own** | Not needed |

This part is genuinely easy and aligns with the "minimize libraries" goal. Recommendation: **custom**,
using pointer events (`onPointerDown/Move/Up`) so dragging-to-position and palette-drop share one code
path and work on touch.

### Problem B — The node graph (edges, connection handles, pan, zoom)

Drawing bezier edges between handles, panning, zooming, selection box, a minimap. This is where the
real complexity lives and where bugs hide (coordinate transforms between screen ↔ canvas space, edge
routing, connection validation, viewport persistence).

| Criterion | **React Flow** (`@xyflow/react`) | **Fully custom** (SVG + transforms) |
|---|---|---|
| License / size | MIT, ~focused single dep | Zero deps |
| Pan / zoom / fit-view | Built-in, correct | You implement the transform math |
| Edges + handles | Built-in, with validation | You build bezier + handle hit-testing |
| **Your node UIs** | **Still your own JSX/Tailwind/TS** | Your own |
| Minimap / controls | Built-in | Build each |
| Time to MVP | Days | Weeks, with edge-case tail |
| Maintenance risk | Low (maintained) | All on us |
| Alignment w/ "custom components" goal | Partial | Full |

**The nuance that matters:** React Flow is *headless about node content* — you render each node as your
own React component with your own Tailwind classes. So adopting it for the **engine** (pan/zoom/edges)
still lets you "create your own components" for everything visible. It doesn't really conflict with the
spirit of the overview; it just removes the most tedious, least-differentiated 20%.

### Recommendation

- **Palette + block dragging:** build our own (zero-dep, easy, on-brand). ✅
- **Canvas engine (edges/pan/zoom):** **start with React Flow (`@xyflow/react`)**.

Rationale: the graph plumbing is high-effort, low-differentiation, and easy to get subtly wrong. React
Flow gets us to a working, persistable editor in days while we still hand-build every block, panel,
and the whole search/impact layer — which is where the project's actual value is.

**If zero-dependency is a hard requirement**, the custom path is viable but budget for it: a
`<div>` canvas with a CSS `transform: translate() scale()` layer for pan/zoom, blocks positioned
absolutely, and a sibling `<svg>` layer drawing cubic-bezier `<path>` edges between handle anchor
points. Build it in this order: render+drag blocks → SVG edges → handles+connect → pan → zoom →
minimap. It's a real but bounded build.

> Pragmatic middle path: keep the canvas behind a thin `CanvasEngine` interface (`nodes`, `edges`,
> `onNodesChange`, `onConnect`, `viewport`). Implement it with React Flow now; swap to a custom engine
> later without touching block components, panels, or persistence.

---

## 4. Per-type block attributes (the typed model)

One TS discriminated union, mirrored by the `attributes` JSON column. Example shape:

```ts
type BlockType = 'route' | 'controller' | 'reactPage' | 'component' | 'service' | 'model';

type RouteAttrs      = { method: 'GET'|'POST'|'PUT'|'PATCH'|'DELETE'; uri: string; name?: string; permissions: string[] };
type ControllerAttrs = { class: string; method: string; visibility: 'public'|'protected'|'private'; calls: string[] };
type ModelAttrs      = { table: string; fields: string[]; relations: string[] };
// reactPage / component / service follow the same pattern…
```

The **block type registry** maps each type → `{ color, icon, defaultAttrs, searchIndexFields }`.
`searchIndexFields` tells the `Block` observer which attribute paths to flatten into
`block_references` (e.g. model → `table`, `fields[]`; route → `name`, `permissions[]`). This is what
makes "search a field, see every impacted workflow" work without bespoke code per type.

---

## 5. Global search & impact analysis

- `GET /search?q=users` → query `block_references` (indexed; add SQLite/MySQL fulltext later if needed).
- Group results by **reference type** then **app → workflow → block**.
- Each hit deep-links to `Workflows/Canvas` with the target block id, which the canvas pans-to and
  highlights.
- **Impact view:** for a matched block, walk `connections` to show upstream (callers) and downstream
  (callees) blocks, and list the *other* workflows referencing the same table/field. That's the
  "what does changing this break?" answer the overview wants.

---

## 6. Theme — light & professional

- Tailwind v4 design tokens in `app.css` `@theme`: neutral **slate/zinc** surfaces, single **indigo**
  accent, generous radius, soft shadows.
- Canvas: faint dot-grid background, white cards with a **type-colored left border** + small icon,
  subtle hover/selected ring. Color-coding by Laravel element type doubles as a legend.
- Build the UI kit (§2) first so every screen is consistent.

---

## 7. Suggested phased roadmap

1. **Foundation** — migrations/models (`App`, `Workflow`, `Block`, `Connection`, `BlockReference`),
   App CRUD, theme tokens + UI kit.
2. **Canvas MVP** — render a workflow, palette → drop blocks, drag to position, debounced autosave.
3. **Connections** — handles + edges between blocks.
4. **Attribute panels** — per-type property forms driven by the block registry; observer fills
   `block_references`.
5. **Search & impact** — global search page + impact/traversal view.
6. **Polish** — minimap, zoom controls, keyboard shortcuts, JSON export/import of an app.

---

## 8. Tech choices at a glance

| Concern | Choice |
|---|---|
| Backend | Laravel 13, Inertia v3, MySQL (already configured) |
| Frontend | React 19 + TypeScript + Tailwind v4 (scaffolded) |
| UI components | **Hand-built** JSX/Tailwind/TS kit |
| Palette / block drag | **Custom** (pointer events, zero-dep) |
| Canvas engine | **React Flow** to start, behind a swappable `CanvasEngine` interface |
| Block attributes | JSON column + TS discriminated union + type registry |
| Search | `block_references` index table, rebuilt via model observer |
| Auth | None (single user, per overview) |

**Bottom line:** build everything that carries the product's value by hand (UI kit, blocks, panels,
search, impact), and lean on one focused MIT library for the commodity graph plumbing — with an
interface that lets you replace it later if you want a truly zero-dependency canvas.
