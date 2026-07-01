# Support Tickets

A small full-stack feature: a responsive **Support Tickets** page backed by a
TypeScript **AWS Lambda** endpoint. Built with React, Vite, TypeScript,
Tailwind 4, shadcn/ui, and TanStack Query.

---

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
```

That's it — the app runs standalone. By default the data layer uses an
in-browser **mock** that mimics the backend endpoint (same latency and search
semantics), so no server is required to see it work.

### Running against the real Lambda (optional)

To exercise the actual Lambda handler over HTTP instead of the mock:

```bash
npm run dev:api    # starts the handler on http://localhost:8787 (dev wrapper)
```

Then start the frontend pointed at it:

```bash
# PowerShell
$env:VITE_API_URL="http://localhost:8787"; npm run dev
# bash
VITE_API_URL=http://localhost:8787 npm run dev
```

### Other scripts

| Script                 | Description                                            |
| ---------------------- | ------------------------------------------------------ |
| `npm run build`        | Type-check (`tsc -b`) and production build             |
| `npm run lint`         | Type-check only                                        |
| `npm run test:backend` | Run the Lambda handler smoke tests (Node `assert`)     |
| `npm run dev:api`      | Run the Lambda locally behind a tiny HTTP wrapper      |

---

## What it does

**Frontend** — a responsive page that loads tickets through an API abstraction
(`getTickets(search?)`) using TanStack Query, and renders them in a shadcn/ui
`Table`:

- **Search** by Subject or Requester (debounced, sent to the backend).
- **Filter** by Status.
- **Sort** by Created Date or Priority (click the column header to toggle).
- **Row selection** opens a **Dialog** with the full ticket details.
- Distinct **loading** (skeleton), **error** (with retry), and **success**
  (incl. empty) states. A "Simulate error" toggle (mock mode only) lets you see
  the error state on demand.

**Backend** — a TypeScript AWS Lambda handler for `GET /tickets?search=<term>`
that returns ticket JSON and supports the optional `search` filter on Subject /
Requester. Data comes from an in-memory fixture for this exercise.

---

## Project structure

```
shared/                 # Single source of truth shared by client + Lambda
  types.ts              #   Ticket domain types + status/priority enums
  fixtures.ts           #   In-memory ticket data
  search.ts             #   searchTickets() — the one matching rule both sides use
backend/
  handler.ts            # AWS Lambda handler: GET /tickets?search=<term>
  handler.test.ts       # Smoke tests (no framework — Node assert)
  local-server.ts       # Dev-only HTTP wrapper around the handler
src/
  api/tickets.ts        # getTickets() abstraction (real fetch OR mock)
  hooks/                # useTickets (TanStack Query), useDebouncedValue
  lib/tickets.ts        # client-side status filter + sort
  components/
    ui/                 # shadcn/ui primitives
    tickets/            # TicketsPage, table, toolbar, details dialog, states
```

### Key design decisions & tradeoffs

- **Shared `shared/` module.** The Ticket type, fixture, and search rule live in one place imported by both the client mock and the Lambda, so their behaviour
  can't drift. In a real repo this would be a small internal package.
- **API abstraction, not direct imports.** The UI only ever calls `getTickets()`. Swapping the mock for the real endpoint is a single env var
  (`VITE_API_URL`) — no component changes.
- **Search server-side, filter/sort client-side.** Search is the parameter the endpoint owns, so it's sent to the backend (and is part of the query key).
  Status filtering and sorting are purely presentational over the already-fetched rows, so they're done on the client to stay instant and avoid extra round
  trips. With server-side pagination, sorting/filtering would move to the backend too.
- **`keepPreviousData` + debounce.** Keeps the current rows visible while a new search is in flight, so the table doesn't flash an empty skeleton on every keystroke.
- **HTTP API (v2) event shape.** The handler targets the modern API Gateway v2 / Function URL payload; the core logic is transport-agnostic and trivially adapted to a REST API (v1) event.

---

## Bonus — production design (AWS Lambda + Amazon DocumentDB)

How I'd implement `GET /tickets?search=<term>` for real.

### Architecture

```
Client → API Gateway (HTTP API) → Lambda (Node/TS) → Amazon DocumentDB
```

The Lambda lives in a VPC (DocumentDB is VPC-only), reuses a single pooled
`MongoClient` across invocations (created outside the handler so warm starts
skip reconnecting), and reads the connection string + credentials from
**Secrets Manager** (or SSM Parameter Store), never from code.

### Data model

DocumentDB is document-oriented (MongoDB-compatible), so one `tickets`
collection, one document per ticket:

```jsonc
{
  "_id": "TKT-1001",          // human-friendly ID as the primary key
  "subject": "Unable to reset password",
  "requester": { "name": "Alice Johnson", "email": "alice@…" },
  "status": "Open",           // enum: Open | In Progress | Resolved | Closed
  "priority": "High",         // enum: Low | Medium | High | Urgent
  "createdDate": "2026-06-21T09:14:00.000Z",  // store as BSON Date
  "description": "…"
}
```

Statuses/priorities are constrained enums (validated at the app boundary and,
ideally, with a DocumentDB schema-validation rule). `createdDate` is stored as a
real `Date` so range queries and sorting are correct.

### Efficient searching

The endpoint filters by **Subject or Requester**. Options, from simplest to most
capable:

1. **Anchored prefix / case-insensitive regex** on `subject` and `requester`.
   `{$regex: '^term', $options: 'i'}` can use an index (anchored only);
   unanchored `/term/` does a collection scan and won't scale.
2. **Normalized lowercase fields** (`subject_lc`, `requester_name_lc`) written
   alongside the originals, queried with anchored prefixes — index-friendly and
   predictable.
3. **A dedicated search engine** (OpenSearch) fed by DocumentDB change streams
   when true full-text / fuzzy / typo-tolerant search across many fields is
   required. DocumentDB has no MongoDB-style `$text` index, so heavy search
   belongs in OpenSearch rather than being forced into the database.

For this endpoint I'd start with **(2)**: store normalized fields and run an
`$or` of two anchored prefix matches — covers "search by subject or requester"
with index support and no extra infrastructure. The query, mirroring the
`searchTickets` rule used here:

```js
const filter = term
  ? { $or: [
      { subject_lc:        { $regex: `^${escapeRegex(term.toLowerCase())}` } },
      { requester_name_lc: { $regex: `^${escapeRegex(term.toLowerCase())}` } },
    ] }
  : {};

db.collection("tickets")
  .find(filter)
  .sort({ createdDate: -1 })
  .limit(50);   // always paginate (limit + range/`_id` cursor)
```

(`escapeRegex` prevents user input from injecting regex metacharacters.)

### Indexes

```js
// Support the two search predicates (anchored prefix uses these):
db.tickets.createIndex({ subject_lc: 1 });
db.tickets.createIndex({ requester_name_lc: 1 });

// Default + filtered listing, newest first:
db.tickets.createIndex({ createdDate: -1 });
db.tickets.createIndex({ status: 1, createdDate: -1 });  // status filter + sort
```

The `$or` lets DocumentDB use the `subject_lc` and `requester_name_lc` indexes
for each branch. The compound `{status, createdDate}` index serves the common
"filter by status, sorted by date" view without an in-memory sort. I'd confirm
plans with `explain()` and adjust to the real query mix; over-indexing slows
writes, so each index should map to an actual access pattern.

### Operational concerns

- **Pagination** is mandatory at scale — never return an unbounded collection.
- **Validation** of `search` length / query params at the edge.
- **Least-privilege IAM**, secrets in Secrets Manager, TLS to DocumentDB.
- **Observability** — structured logs, CloudWatch metrics/alarms.
