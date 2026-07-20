## E‑Commerce Metrics Backend — Implementation Checklist (No DB, No AWS)

This checklist breaks down the initial plan into concrete sub‑steps.  
Goal: **Real API endpoints + in‑memory metrics**, wired only to the **Blue Team dashboard**, while the **Full dashboard still uses the simulator**.

---

### Step 1 — Metrics service skeleton (Encore.ts, in `server/`)

- [x] **Create metrics service directory**
  - [x] Add `server/metrics/encore.service.ts` that declares the `metrics` service.
- [x] **Define basic types in `server/metrics/metrics.ts`**
  - [x] `TimePoint` { `time`, `value` }.
  - [x] `BlueSnapshotLite` with fields:
    - [x] `systemStatus`
    - [x] `currentRps`
    - [x] `errorRatePercent`
    - [x] `avgLatencyMs`
    - [x] `totalRequests`
    - [x] `totalErrors`
  - [x] `BlueHistoryLite` with arrays:
    - [x] `latency: TimePoint[]`
    - [x] `rps: TimePoint[]`
    - [x] `errorRate: TimePoint[]`.

---

### Step 2 — In‑memory metrics storage & updater

- [x] **Create in‑memory state in `metrics.ts`**
  - [x] Array of recent raw events: `{ time, path, method, durationMs, ok }[]` (capped length).
  - [x] `BlueHistoryLite` instance with empty arrays.
  - [x] Initial `BlueSnapshotLite` with zeros and `systemStatus: "HEALTHY"`.
- [x] **Implement `recordRequest` helper**
  - [x] `recordRequest(path, method, startedAt, ok)`:
    - [x] Compute `durationMs` from `startedAt`.
    - [x] Push to raw events (truncate to max size).
    - [x] Push latency point into `history.latency`.
- [x] **Background aggregation loop**
  - [x] Use `setInterval` (e.g. every 5s) to:
    - [x] Look at raw events from the last 60s.
    - [x] Compute:
      - [x] `currentRps` (requests / 60s window).
      - [x] `errorRatePercent` (errors / total).
      - [x] `avgLatencyMs`.
      - [x] `totalRequests` and `totalErrors` (overall counters).
    - [x] Update `BlueSnapshotLite` with these values.
    - [x] Append one point each to:
      - [x] `history.rps`.
      - [x] `history.errorRate`.
    - [x] Set `systemStatus` heuristically from error rate/latency (e.g. HEALTHY / DEGRADED / OFFLINE).

---

### Step 3 — Real e‑commerce API endpoints (no DB, just logic + metrics)

- [x] **Create `server/metrics/ecommerce.ts`**
  - [x] Implement `POST /ecom/orders`:
    - [x] Accept simple JSON payload (userId, items[]).
    - [x] Validate minimal fields and return appropriate HTTP codes.
    - [x] Use `recordRequest`:
      - [x] Store `startedAt = Date.now()` at the beginning.
      - [x] Call `recordRequest("/ecom/orders", "POST", startedAt, ok)` in success and error paths.
    - [x] Return a fake order ID and `status: "ACCEPTED"` (no DB).
  - [x] Implement optional `GET /ecom/health`:
    - [x] Always return simple `{ status: "ok" }`.
    - [x] Call `recordRequest("/ecom/health", "GET", startedAt, true)`.

---

### Step 4 — Metrics APIs for Blue Team dashboard

- [x] **Implement `GET /metrics/blue/snapshot` in `metrics.ts`**
  - [x] Expose current `BlueSnapshotLite` from in‑memory state.
  - [x] Mark endpoint as `expose: true`.
- [x] **Implement `GET /metrics/blue/history` in `metrics.ts`**
  - [x] Expose `BlueHistoryLite` from in‑memory state.
  - [x] Mark endpoint as `expose: true`.
- [ ] **Verify with curl/Postman**
  - [ ] `GET http://localhost:4000/metrics/blue/snapshot` returns live numbers.
  - [ ] `GET http://localhost:4000/metrics/blue/history` returns time series arrays.
  - [ ] Hitting `/ecom/orders` via Postman visibly changes metrics over time.

---

### Step 5 — Frontend: metrics client + hook (Blue Team only)

- [ ] **Add config**
  - [ ] In React app: `.env.local` with `VITE_METRICS_API_BASE=http://localhost:4000`.
- [ ] **Create metrics client**
  - [ ] `src/core/blueMetricsClient.ts` with:
    - [ ] `fetchBlueSnapshot()` → `GET ${BASE}/metrics/blue/snapshot`.
    - [ ] `fetchBlueHistory()` → `GET ${BASE}/metrics/blue/history`.
- [ ] **Create hook**
  - [ ] `src/core/hooks/useBlueMetrics.ts`:
    - [ ] State: `snapshot`, `history`, `loading`, `error`.
    - [ ] On mount:
      - [ ] Fetch snapshot + history once.
      - [ ] Start `setInterval` (e.g. every 5s) to refresh both.
    - [ ] Cleanup interval on unmount.

---

### Step 6 — Frontend: wire **BlueTeamDashboard** to new metrics

- [ ] **Update `BlueTeamDashboard`**
  - [ ] Import `useBlueMetrics`.
  - [ ] Use `snapshot` for:
    - [ ] System status.
    - [ ] RPS, error rate, avg latency, totals.
  - [ ] Use `history` for:
    - [ ] Latency chart.
    - [ ] RPS / error‑rate chart.
  - [ ] Remove any remaining use of `useSimulationStore` from Blue Team view.
- [ ] **Leave `MonitoringDashboard` unchanged**
  - [ ] It should continue to use the **simulator** (`useSimulationStore`).
  - [ ] `App.tsx` should still:
    - [ ] Only start the simulator when the **Full Chaos Dashboard** is active.

---

### Step 7 — Manual verification flow

- [ ] Start Encore backend:
  - [ ] From `server/`: `encore run`.
- [ ] Start React frontend:
  - [ ] From root: `pnpm dev` or `npm run dev`.
- [ ] In Postman:
  - [ ] Send `POST /ecom/orders` repeatedly with different payloads.
  - [ ] Optionally, send `GET /ecom/health`.
- [ ] In browser (Blue Team dashboard view):
  - [ ] Confirm that:
    - [ ] RPS, error rate, and latency change as you send requests.
    - [ ] History charts show real time behaviour (no random simulation).
- [ ] Switch to Full Chaos dashboard:
  - [ ] Confirm simulator still works and is unaffected by the new backend.


