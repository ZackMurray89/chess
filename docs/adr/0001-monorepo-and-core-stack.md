# 0001: Monorepo and core stack

Status: Accepted

## Context

The project needs a Next.js web app, a real-time API with WebSockets, and a
chess engine shared by both. Next.js on serverless hosting cannot hold
persistent WebSocket connections.

## Decision

- pnpm workspaces + Turborepo, set up by hand rather than from a template
- `apps/web`: Next.js, Tailwind, shadcn/ui
- `apps/api`: Hono on Node with WebSockets, deployed separately
- `packages/engine`: dependency-free TypeScript chess engine, shared by both apps
- `packages/db`: Drizzle schema and migrations on Neon Postgres
- `packages/shared`: Zod schemas and shared types
- Better Auth for authentication
- Biome for linting and formatting

## Consequences

- One repo gives atomic changes across engine, API, and UI
- Two deployables to operate instead of one
- The server validates all moves with the same engine the client uses
