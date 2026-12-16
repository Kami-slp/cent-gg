# Roadmap

## Stage 1 — local study workspace

- [x] Inspect the empty project, verify the current CISIA structure, define the architecture.
- [x] English landing, light/dark themes, keyboard-accessible controls and responsive workspace.
- [x] Mock catalogue and 71 original items in two rehearsals, including formulae, tables, graphs and an original diagram.
- [x] Database-configured timed simulator, autosave, resume, section locks and expiry.
- [x] Results with answer review, dashboard metrics, topic recommendations, exam date and history.
- [x] Build and run the project locally. Verify the production build with Playwright.

### Stage 1 verification — 25 November 2026

- TypeScript check and optimized Next.js build passed.
- Browser rehearsal returned a raw score of 0.75/6 for one correct answer, one incorrect answer and four skips. Verified reload, resume, detailed review, history, accuracy and exam-date persistence.
- Verified that a separate workspace cannot read another attempt and that solutions become available only after completion. Tested reconciliation across multiple elapsed sections and a repeated section-submission request.
- An open browser automatically submitted a time-limited fixture. The original scoring revision was preserved after the catalogue entry changed.
- Checked the responsive landing and workspace on desktop and mobile, including menu, theme persistence, model carousel, FAQ and full-exam launch.

## Stage 2 — accounts and persistent backend

- FastAPI REST service, SQLAlchemy models, Alembic migrations and PostgreSQL.
- Docker Compose development stack with database health checks.
- Registration, email verification, password recovery and User/Admin roles.
- Argon2id password hashing, session rotation and revocation, CSRF controls, rate limiting.
- Associate an anonymous workspace with a verified account and support cross-device resume.
- Run integration checks and document migration and recovery.

## Stage 3 — content operations and subscriptions

- Validated CSV/JSON imports, draft/publish workflow, media uploads and source/rightsholder tracking.
- Subject, topic, exam, user and subscription administration.
- Untimed topic practice, bookmarks, error review and advanced analytics.
- Configurable Free, Monthly and Season Pass entitlements enforced on the server. Manual grants before payment-provider integration.
- Run content, role and entitlement checks.

## Stage 4 — production readiness

- Dedicated SEO pages for mock test, practice questions, mathematics, preparation and the raw score calculator.
- Canonicals, metadata, Open Graph, sitemap and robots rules for the production origin.
- Accessibility, performance, security, regression and load testing.
- Production environment, backups, restore rehearsal, observability and release checklist.
