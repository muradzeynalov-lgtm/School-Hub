# Workspace

## Overview

School Life Tracker — a web app for students to manage tasks, notes, and class information.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/school-tracker)
- **API framework**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Features

- **Dashboard** — overview with upcoming tasks, recent notes, task completion stats
- **Tasks** — create/edit/delete assignments, homework, projects, exams with priority, due dates, and subject labels; filter by status and subject
- **Notes** — write and organize class notes by subject
- **Subjects** — manage school subjects with color coding, teacher, and room info

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── school-tracker/     # React + Vite frontend (served at /)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
│       └── src/schema/
│           ├── subjects.ts
│           ├── tasks.ts
│           └── notes.ts
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## API Routes

All routes under `/api`:
- `GET/POST /api/subjects` — list/create subjects
- `PUT/DELETE /api/subjects/:id` — update/delete subject
- `GET/POST /api/tasks` — list/create tasks (query: subjectId, completed)
- `PUT/DELETE /api/tasks/:id` — update/delete task
- `GET/POST /api/notes` — list/create notes (query: subjectId)
- `PUT/DELETE /api/notes/:id` — update/delete note

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`.

- **Always typecheck from the root** — run `pnpm run typecheck`
- **`emitDeclarationOnly`** — only emit `.d.ts` files during typecheck
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API client and Zod schemas
- `pnpm --filter @workspace/db run push` — push schema changes to database
