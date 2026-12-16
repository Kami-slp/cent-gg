# Architecture

## First delivery

Next.js App Router serves public pages and a same-origin REST API. React and TypeScript render accessible client interactions. Tailwind CSS, shadcn-style primitives, KaTeX and Recharts cover layout, controls, formulae and charts. The stage-one service uses local SQLite so timing, access control and grading can run on the server before accounts are introduced.

- `app/` contains routes and the HTTP boundary. Public catalogue information is separate from private attempt data.
- `components/` contains landing, workspace, simulator, review and shared UI.
- `lib/` contains shared DTOs and server-only storage and domain operations.
- `data/seed.json` is the initial authored catalogue. Items and exam definitions are imported into separate database tables. The exam configuration contains section ordering, item references, durations, scoring weights and the within-section review policy.
- `public/art/` contains locally served mathematical illustrations and question media.

## Attempt lifecycle

A high-entropy anonymous cookie identifies a local workspace. Only a hash of the token is persisted. Mutations require same-origin requests. Session cookies use HttpOnly and SameSite, and Secure over HTTPS. Neither answer keys nor explanations are included in active attempt responses. Start, read, answer and advance operations verify ownership. Premium access is denied unless a later entitlement service grants it.

Each attempt stores an immutable content/configuration snapshot and absolute section deadline. Server-side transactions reconcile elapsed sections on every read or write, lock completed sections, and grade from the snapshot. No browser timer is authoritative. A submitted section forfeits unused time. The server rejects stale writes to a previous section; retries cannot advance a second section. Results are derived only from completed attempts. Indexed local state survives a process restart.

## Target backend

The current REST surface is intentionally small. All paths below the `/api` prefix return JSON.

| Method and path | Behaviour |
| --- | --- |
| GET /exams | Public catalogue with section sizes and durations. |
| GET /dashboard | Owned attempts, history, study metrics and exam date. |
| POST /date | Store or clear the date with `{date: "YYYY-MM-DD"}` or `{date: null}`. |
| POST /attempts | Start or resume an exam using `{examId}`. |
| GET /attempts/{id} | Reconcile deadlines and return active questions, selections and cursor, or completion status. |
| PATCH /attempts/{id} | Apply `answer`, `move` or `finish` against the expected section index. |
| GET /results/{id} | Return a completed attempt's score, section breakdown and full answer review. |

In stage 2, move the HTTP contract and domain operations to FastAPI behind the same origin. PostgreSQL and SQLAlchemy become the system of record, with Alembic managing releases. Docker Compose runs the web application, API and database. Preserve anonymous-to-account ownership with explicit account linking.

| Entity | Relationships and integrity |
| --- | --- |
| Users, Sessions | Unique normalized email. User/Admin role, password hash and verification timestamp. Sessions reference users with indexed expiry and unique token hash. |
| Subjects, Topics | Unique subject slug and unique topic slug within a subject. Each topic belongs to one subject. |
| Questions, AnswerOptions | A question belongs to a topic and records level, source, rights, revision and publication state. Options are unique by position within a question. Publication validates exactly one correct option. |
| Exams, ExamSections, ExamQuestions | Ordered child records with positive durations and unique positions. Question references target published revisions. Exam rules include scoring and permitted navigation. |
| ExamAttempts, UserAnswers | Attempts reference a user and immutable exam revision, store section deadlines and completion time. Unique answer per attempt/question. Enforce option membership and section membership before writes. Index owner/status and owner/completion time. |
| Bookmarks | Composite unique user/question pair. |
| Plans, Subscriptions, Payments | Versioned plan prices, currency, duration or season end. Subscriptions reference users and plans with validity dates. Payments reference subscriptions with unique provider transaction IDs. |

Administrative writes use role guards and transactions. Imported batches must pass schema, answer-key, media and rights validation before publication. A storage adapter will accept validated image formats and enforce size limits. Stage 3 checks entitlements at the API boundary for every premium read and attempt creation. Checkout is deferred.

## Verification

Validate a fresh workspace, a full navigation loop, partial answers, reload and expiry, review counts, cross-session ownership and restricted answer disclosure. Protect account and administrative work in later stages with migration, integration and authorization tests.
