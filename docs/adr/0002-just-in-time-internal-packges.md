# 0002: Just-in-time internal packages

Status: Accepted

## Context

Internal packages could be compiled to `dist` and consumed as build output, which
adds build-ordering complexity across the Turborepo graph.

## Decision

Internal packages export TypeScript source directly (`exports` points at
`src/index.ts`). Consumers transpile them: Next.js via `transpilePackages`, and
the API via its bundler.

## Consequences

- No per-package build step and simpler Turborepo task graph
- Packages are not publishable as-is, which is fine because they are private
- Consumers must be able to compile TypeScript
