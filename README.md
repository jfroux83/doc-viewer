# doc-viewer

A visual, node-based tool for documenting **Laravel / Inertia / React** projects. Register an app,
build workflows on a canvas out of typed blocks (route, controller, model, service, …), connect them
into process flows, and search across everything to see the **impact** of a change before you make it.

> Single-user, self-hosted tool. No authentication.

## Features

- **Apps & workflows** — register apps to document; organise their workflows into custom **categories**.
- **Canvas editor** — drag blocks from a palette, connect them, move them; the canvas **autosaves**.
  Built on [React Flow](https://reactflow.dev/) (pan/zoom/minimap).
- **29 typed block types** — route, middleware, request, controller, resource, model, service, enum,
  trait, exception, job, event, listener, mail, command, schedule, database, table, field, migration,
  page, component, view, config, helper, export, import, global/local type.
- **Per-block attributes** — each type has its own fields (e.g. a Route has method/uri/name/permissions);
  list fields (permissions, fields, relations…) are pill/tag inputs. Hover a block to preview them.
- **Global search & impact** — search a table, field, permission, class, route name, etc. and see every
  block / workflow / app that references it.

## Tech stack

| Layer | Choice |
|---|---|
| Backend | Laravel 13 (PHP 8.4), Inertia v3 |
| Frontend | React 19 + TypeScript, Tailwind CSS v4, React Flow (`@xyflow/react`) |
| Database | MySQL |
| Tooling | Vite, Laravel Pint, Laravel Herd |

## Getting started

Requires PHP 8.4, Node, and MySQL (the project is set up for [Laravel Herd](https://herd.laravel.com/)).

```bash
composer install
npm install

cp .env.example .env            # then set your DB credentials
php artisan key:generate
php artisan migrate

npm run build                   # or `npm run dev` for hot reload
```

With Herd, the app is served at `http://doc-viewer.test`.

### Useful commands

```bash
npm run dev          # Vite dev server (HMR)
npm run build        # production assets
npm run typecheck    # tsc --noEmit
vendor/bin/pint      # format PHP

php artisan blocks:reindex   # rebuild the search index from all blocks
```

## How it works

- **Data model:** `Project → Category → Workflow → Block → Connection`. Blocks carry a flexible JSON
  `attributes` column and a stable `uuid` (the React Flow node id).
- **Canvas persistence:** the editor sends the whole graph to `PUT /workflows/{id}/canvas`, which
  upserts blocks by uuid, replaces connections, and stores the viewport.
- **Search index:** a `Block` observer flattens searchable attribute values into a `block_references`
  table; `GET /search` queries it and groups matches by value for impact analysis.

## Project docs

- [`docs/overview.md`](docs/overview.md) — original product notes
- [`docs/solutions.md`](docs/solutions.md) — architecture & design decisions
- [`docs/implemented.md`](docs/implemented.md) — running build log (read this to resume work)

## License

MIT.
