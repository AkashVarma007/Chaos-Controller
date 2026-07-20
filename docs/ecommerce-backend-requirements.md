## E‑Commerce Backend — Requirements for Platform & Reliability

This document describes the **functional and non‑functional requirements** for the e‑commerce backend that your AWS monitoring server and Chaos Controller UI will observe.

The goal is to design a **mission‑critical order ingestion platform** that:

- Guarantees **100% ingestion uptime** (submit order always works, even during failures).
- Guarantees **zero data loss** for accepted orders.
- Exposes rich signals for Blue Team monitoring and Red Team chaos experiments.

---

### 1. Core domain capabilities

#### 1.1 Users & sessions

- Basic user model (or external IdP) with:
  - Unique user ID.
  - Minimal profile (email, name).
- Request correlation:
  - Every request should carry a **correlation/trace ID** to enable end‑to‑end tracing.

#### 1.2 Product & catalog

- Product entities with:
  - ID, name, price, currency.
  - Optional stock/availability flag.
- APIs:
  - `GET /products` — list products (paged).
  - `GET /products/{id}` — product details.
- Reads should be **cache‑friendly** (see section 4).

#### 1.3 Orders

- Order entity with at least:
  - `id` (UUID).
  - `userId`.
  - Line items (productId, quantity, price).
  - `status` (see below).
  - Timestamps for created, queued, processed, completed, failed.
- APIs:
  - `POST /orders` (Submit Order):
    - **Idempotent**: same idempotency key must not double‑create orders.
    - Validates payload.
    - Writes to **order ingestion queue** and a minimal persistent record.
    - Returns quickly with `202 Accepted` or `201 Created`.
  - `GET /orders/{id}` — full order details.
  - `GET /orders/{id}/status` — lightweight status for SLO / UX.
- Order status lifecycle:
  - `PENDING_INGEST` → `QUEUED` → `PROCESSING` → `COMPLETED` / `FAILED` / `CANCELED`.

#### 1.4 Payments (stub)

- Payment component that:
  - Simulates external payment provider interactions.
  - Has **success, decline, and error** paths to drive failure metrics.
- Payment state:
  - `PENDING` → `AUTHORIZED` → `CAPTURED` → `FAILED`.

#### 1.5 Inventory (stub)

- Simple inventory reservations:
  - On order processing: reserve stock.
  - On cancellation/failure: release stock.
- Enough to simulate contention and backlogs if needed.

---

### 2. Ingestion & queueing (100% uptime, zero data loss)

#### 2.1 Primary order queue

- Dedicated **durable queue** for order ingestion (e.g. SQS).
- All successful `POST /orders` result in:
  - A message on the queue.
  - A minimal order record persisted (even if processing later fails).

#### 2.2 Dead‑letter queue (DLQ)

- DLQ for poison messages and repeated failures.
- Clear rules:
  - After N failed processing attempts, move message to DLQ.
  - Store failure reason and relevant metadata.

#### 2.3 Ingestion guarantees

- Once an order is **accepted**:
  - It must either be:
    - Eventually processed successfully, or
    - Present in DLQ / failed state with traceable context.
- API must be resilient during:
  - DB degraded/unavailable.
  - Worker outages.
  - Regional issues (in future multi‑region phase).

---

### 3. Order processing workers

#### 3.1 Worker responsibilities

- Consume messages from the primary order queue.
- For each message:
  - Fetch or validate product & user info.
  - Execute payment flow.
  - Reserve inventory.
  - Update order status in DB.
  - Emit events/audit logs.

#### 3.2 Reliability behaviour

- Clear retry strategy:
  - Distinguish between transient and permanent errors.
  - Use retry with backoff for transient ones.
- DLQ behaviour:
  - After repeated failures, send to DLQ and mark order as `FAILED`.
- Idempotency:
  - Worker processing must be **idempotent** for a given order ID (to tolerate duplicates).

---

### 4. Storage & data model

You’ll choose the specific database technology, but the platform requirements are:

- Strong enough consistency for:
  - Order creation and status transitions.
  - Payment and inventory decisions.
- Good support for:
  - **Auditability** (who did what when).
  - Queryability for analytics / dashboards.

#### 4.1 Order store

- Required:
  - Table/collection for orders with all key fields and status.
  - Indexes for:
    - Lookup by order ID.
    - Optional: by user ID and date.

#### 4.2 Event/audit log (recommended)

- Separate table/log store for:
  - Order lifecycle events (QUEUED, PROCESSING, COMPLETED, FAILED).
  - Payment and inventory events.
  - Operational actions (retries, DLQ moves, manual interventions).

This is especially useful for debugging chaos scenarios and validating monitoring.

---

### 5. Cache layer

- Caching for:
  - Product catalog.
  - Possibly order summaries or user profile metadata.
- Requirements:
  - Reads use the cache first, then DB on miss.
  - Cache invalidation or TTL strategy is explicit.
  - Ability to:
    - Flush cache (for chaos experiments).
    - Measure hit ratio and latency (feeding Blue Team metrics).

---

### 6. Rate limiting & backpressure

- Edge/API rate limiting:
  - Global or per‑tenant quotas (`perSecond`, `burst`).
  - Configurable via environment/config.
- Behaviour under overload:
  - Prefer **429 Too Many Requests** and controlled queue growth over failures.
  - Ensure order queue does not grow unbounded without alerts.

---

### 7. Autoscaling & capacity

- Deploy application tiers in a way that supports autoscaling:
  - API tier (handles `POST /orders`, reads, etc.).
  - Worker tier (queue consumers).
- Requirements:
  - Capacity can be adjusted automatically (ECS/K8s/ASG).
  - Scale signals:
    - Queue depth.
    - CPU/RAM utilization.
    - RPS and error rate.

Monitoring server will use these to populate autoscaling metrics.

---

### 8. Multi‑AZ / multi‑region readiness

For v1, you don’t need full active‑active multi‑region, but you should:

- Run DB in at least Multi‑AZ (or equivalent) to support:
  - Failover scenarios.
  - Metrics like `dbStatus`, `replicationLagMs`.
- Keep app design multi‑region‑aware:
  - Clear way to identify current region.
  - Configurable endpoints and region‑specific resources.

Later you can extend to:

- Route 53 + health checks for region failover.
- Data replication strategies across regions.

---

### 9. Observability & SLOs

- Logging:
  - Structured logs with correlation IDs.
  - Important operational events (queue overflow, DLQ moves, failovers).
- Metrics:
  - Expose or emit the signals the monitoring server needs:
    - RPS, latency, error counts (through AWS).
    - Queue/worker metrics.
    - DB/cache health.
- Tracing:
  - Basic distributed tracing across:
    - API → queue → worker → DB/cache.

Define initial SLOs, for example:

- Availability: 99.9% for `POST /orders`.
- Error rate < 1% over given window.

---

### 10. Operational controls (for chaos & platform demos)

While not required on day 1, it’s very beneficial to plan for:

- **Health endpoints**:
  - `/healthz` and `/readyz` per service.
- **Control APIs** (can be guarded / non‑prod only):
  - Pause/resume workers.
  - Trigger cache flush.
  - Tighten/loosen rate limits.
  - Simulate dependency latency or timeouts.

These controls will later be used by the Chaos Controller’s Red Team view to run realistic experiments against this backend.


