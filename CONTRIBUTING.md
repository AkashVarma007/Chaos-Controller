# Contributing to Chaos Controller

Thanks for taking a look. This is a solo-maintained project, so the process is
light — but the checks below are not optional, because `main` is expected to
typecheck and build at all times.

By participating you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).

---

## Setup

You need **Node.js 22+** and **pnpm 10+**. The frontend and the backend are
separate packages with separate package managers — that is deliberate, not an
oversight: the backend's lockfile is `npm` because the Encore CLI drives it.

### Frontend

```bash
pnpm install
cp .env.example .env
pnpm dev
```

✅ **Verify** — Vite prints `ready in …` and serves on <http://localhost:5173>.
The Blue Team Dashboard will show a fetch error until the backend is running;
the Full Chaos Dashboard works standalone because it runs off the simulator.

### Backend (optional, only for live metrics)

Requires the [Encore CLI](https://encore.dev/docs/install).

```bash
cd server
npm install
encore run
```

✅ **Verify** — `curl http://localhost:4000/ecom/health` returns
`{"status":"ok"}`. See [`server/README.md`](server/README.md) for the full
endpoint list.

---

## Checks before you open a PR

```bash
pnpm typecheck     # tsc --noEmit, must be clean
pnpm build         # tsc --noEmit && vite build, must succeed
```

Both must pass. There is currently **no linter and no frontend test suite** — so
typecheck and build are the entire automated safety net, and CI runs exactly
these two commands. Please describe what you manually exercised in the PR.

Backend tests run through the Encore CLI:

```bash
cd server && encore test
```

Plain `vitest` will not work — Encore's runtime library is loaded via
`ENCORE_RUNTIME_LIB`, which the CLI sets.

---

## Conventions

Match the surrounding code. Concretely, as measured across `src/`:

| Thing | Convention |
| --- | --- |
| Indentation | 2 spaces |
| Import quotes | single quotes |
| Components | named `export function ComponentName()`, no default exports |
| Internal imports | `@/` alias, e.g. `import { Card } from '@/components/ui/Card'` |
| TypeScript | `strict` is on; keep it that way. The codebase currently has zero `@ts-ignore` and zero `TODO` markers — please do not be the first |
| Styling | Tailwind v4 utility classes. Theme tokens live in `src/app/index.css` under `@theme` |

### Where things go

```
src/
├── app/          entry point, root component, global stylesheet
├── components/
│   ├── red/      attack surface — injecting failure
│   ├── blue/     defense surface — observing and mitigating
│   ├── common/   shared metric/chart wrappers
│   └── ui/       presentational primitives (Card, Button, Badge, Modal…)
├── core/         ports and adapters (see below)
├── store/        Zustand store, failure logic, scenario definitions
└── lib/          small pure helpers
```

### Ports and adapters

`src/core/` holds an indirection seam: each concern is a directory with a
`port.ts` (the type), an `adapters/` directory (the implementations), and an
`index.ts` that picks the one currently in use.

```ts
// src/core/storage/index.ts
export { createLocalStorage as createStorage } from './adapters/local';
export type { StoragePort, StorageFactory } from './port';
```

Swap an implementation by changing only the `index.ts` re-export. Be aware that
some of these are seams rather than abstractions today — `core/time` and
`core/rng` are one-line passthroughs to `Date.now()`, `setInterval`, and
`Math.random()`, kept so timers and randomness can later be made deterministic
for tests. Use them (`now()`, `setSafeInterval()`, `random()`) instead of the
globals so that stays possible.

---

## How to add a chaos action

A failure mode is three pieces. Follow `logicLatencyInject` as the reference.

1. **Logic** — add a `logicYourFailure(set, get, severity?)` function to
   `src/store/simulationLogic.ts`. Mutate state through `set`, read through
   `get`, and call `get().addLog(...)` so the event surfaces in the event log.
   Use `setSafeTimeout` from `@/core/time` for anything delayed.

2. **Wiring** — declare `handleYourFailure` in the `SimulationState` type in
   `src/store/simulationStore.ts` and delegate to your logic function in the
   store body:

   ```ts
   handleYourFailure: (severity) => logicYourFailure(set, get, severity),
   ```

   If it should be permission-gated, add an entry to the `required` map inside
   `hasPermission`.

3. **Control** — surface it in `src/components/red/ManualChaosGrid.tsx` (or a
   dedicated panel) and, if the Blue Team should be able to see or mitigate it,
   add the corresponding panel under `src/components/blue/`.

To add it to a canned scenario, append a step to the relevant entry in
`src/store/scenarios.ts` with an `atMs` offset.

## How to add a backend metric

See the "Adding a service" section of [`server/README.md`](server/README.md).
The short version: instrument the handler with `recordRequest` from
`server/metrics/metrics.ts` inside a `finally` block, then extend
`BlueSnapshotLite` in both `server/metrics/metrics.ts` and the client mirror at
`src/core/blueMetricsClient.ts` — those two types are hand-synchronised and will
drift silently if you change only one.

---

## Pull requests

- Branch off `main`.
- Keep the diff scoped to one concern.
- Fill in the PR template — especially the "how I verified this" section.
- Say so explicitly if you could not run the backend checks (no Encore CLI is a
  perfectly acceptable reason).
