# Stage 1 — Priority Inbox Design

This document explains the approach used for the Stage 1 Priority Inbox assignment.

**Goal:** Always display the top-`n` most important unread notifications (n = 10 by default). Importance is a function of notification type (weight) and recency.

**Scoring formula**
- Assign a base weight by type: `Placement=3`, `Result=2`, `Event=1`.
- Compute a recency multiplier using exponential decay: recency = exp(-lambda * elapsed_seconds). We use a half-life of 6 hours so recent notifications strongly influence score.
- Final score: score = weight * (1 + recency)

This keeps the type weight dominant while giving a boost to recent notifications of the same type.

**Algorithm**
- Use a min-heap of size `n` (Python `heapq`) to maintain the top-n notifications by score.
- For every incoming notification (initial load or streaming arrival): compute its score and
  - if heap size < n: push
  - else if score > heap[0].score: replace the root with the new item
- Complexity: O(log n) per notification for insert/replace. Memory O(n).

**Online / Streaming updates**
- The heap-based approach supports streaming updates efficiently: each new notification requires a single score computation and one O(log n) heap operation.
- When notification priorities change (e.g., re-weighting policy) or when notifications expire, you can lazily rebuild the heap or update affected entries. For large-scale systems, consider partitioning by user and keeping per-user top-n in an in-memory store (Redis sorted set) or using approximate streaming sketches.

**Tuning**
- Type weights and half-life are hyperparameters. Reduce half-life to favor very recent items, increase to favor stable weights.
- You can normalize scores or use additional signals (user engagement, read status, explicit pinning) by adjusting the score formula.

**Files created**
- `notifications_topn.py`: runnable script that reads `sample_notifications.json` and writes `top10_output.json`.
- `sample_notifications.json`: a small dataset to exercise the solution.

**How to run (local)**
1. Ensure Python 3.8+ is installed.
2. Run:

```
python notifications_topn.py
```

Output is printed and saved to `top10_output.json`.

**Label:** Stage 1

## Logging Middleware (critical requirement)

- A reusable JavaScript logging function `Log(stack, level, package, message)` was implemented in the frontend at `notification-app-fe/src/logging/logger.js`.
- Behavior: each call attempts an immediate POST to `/api/logs` and mirrors the message to the browser console. On network failures the logger enqueues messages and retries with exponential backoff (configurable attempts).
- Integration points used:
  - `notificationsApi` logs outgoing requests and responses.
  - `NotificationProvider` logs lifecycle events (startup fetch, dispatch actions).
  - UI pages (`AllNotifications`, `PriorityNotifications`) log user interactions (mark-as-viewed) and important UI computations (top-N computed).

Example usage:

```js
import { Log } from './logging/logger'
Log('backend', 'error', 'handler', 'received string, expected bool')
```

Why this demonstrates production readiness:
- **Observability:** structured logs capture lifecycle, API calls, and user actions to help diagnose issues months later.
- **Resilience:** network errors do not drop logs immediately — a retry queue preserves important events until connectivity is restored.
- **Reusability:** the `Log` function is a small, reusable package that can be used across frontend modules and can be adapted for backend Node/TypeScript services.

