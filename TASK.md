# Smart Library — Phased Roadmap

Status: `[ ]` pending · `[~]` implemented, awaiting verification · `[x]` user verified · `[!]` blocked

## Phase 0 — Workspace, PostgreSQL boundary, Design System foundations
- [x] Initialize JavaScript Next.js App Router project at `C:\laragon\www\smart-library-web`.
- [x] Install Knex.js, pg and dotenv; add safe `.env.example` and migration scripts.
- [x] Live `db:check` verified PostgreSQL 16 and dedicated `smart_library` database (2026-11-02).
- [x] Add centralized Light/Dark tokens based on local Smart Library reference evidence.
- [x] Add global UI primitives: Button, Field, Badge, Panel, DataTable, Pagination, Modal.
- [x] Add global shell primitives: Sidebar, Topbar, AppShell.
- [x] Add isolated design-system showcase with labeled fixtures and theme toggle.
- [x] ESLint passes.
- [x] Production build verified successfully during Phase 0.1/1.
- [x] Production HTTP smoke test on temporary port 3107 returned HTTP 200 and showcase markup. Interactive browser visual checks remain pending.
- [~] Visual comparison against live Figma Version 2 at matching viewport.
- [x] USER GATE 0: approved by user on 2026-11-02.
- [x] Phase 0.1: Tailwind CSS v4 configured with `@theme inline` mapping to centralized tokens.
- [x] Phase 0.1: UI primitives and layout migrated to Tailwind utilities; dead CSS files removed.
- [x] Phase 0.1: Configurable page-size selector (`10`, `25`, `50`, `100`) added to `Pagination` with page reset/clamping in showcase.
- [ ] USER GATE 0.1: user verification of Tailwind foundation and page-size selector.

## Phase 1 — Database schema, migrations, seed, Superadmin CLI
- [x] PostgreSQL 16 and allowlisted dedicated DB guard (`smart_library` by default).
- [x] Initial normalized schema and reversible Knex migration.
- [x] Development seed for roles/domain data; no default user or credential.
- [x] Interactive hidden-password Superadmin CLI with `--role`, `--username`, `--name`; Argon2 hash.
- [x] Focused database guard and CLI validation tests (4/4 pass).
- [x] Initial architecture and Superadmin bootstrap documentation.
- [x] Live `db:check` and `db:status` verified PostgreSQL 16 / `smart_library` and one completed migration with no pending migrations; user reported migration, seed, and Superadmin `admin` creation succeeded. No password was exposed or re-entered by agent.
- [x] Hidden CLI prompts repaired and covered by mock TTY tests; full backend tests 6/6 passed.
- [x] Full lint passes; backend focused tests pass (4/4); production Next.js build passes (static `/` and `/_not-found`).
- [~] Browser/UI visual validation and live Figma 1:1 comparison still require user review; no claim of pixel parity.
- [~] USER GATE 1: user requested moving to Phase 2 after CLI fix; UI 1:1 review still pending.

## Phase 2 — Authentication, Petugas shell and master data
- [~] Database-backed opaque sessions, Argon2 login, logout, and server-side authorization implemented; authenticated login/logout journey not yet manually verified.
- [~] Petugas layout, Dashboard, Buku, Kategori, Siswa, real-data lists, and edit/create overlays implemented; authenticated CRUD and responsive browser journeys remain to be verified.
- [!] User rejected visual 1:1 claim. Final local Version 2 exports confirmed by user; visual rework implemented for Login/Dashboard/Buku/Kategori/Siswa. A real 1024 × 880 Login screenshot was compared to `v2-login.png`; text/details and spacing still differ, so parity is not claimed. Authenticated Dashboard/Buku/Kategori/Siswa and Light/Dark screenshots still require real browser comparison. `v2-dashboard-dark.png` is Admin, not Petugas.
- [x] USER GATE 2: user approved moving to Phase 3 on 2026-11-02. Phase 2 implementation committed and pushed; live authenticated browser CRUD journeys, full pixel parity, and production PostgreSQL password enforcement remain noted as unverified.
- [x] Production-hardening pass: catalogue book edits now lock the row, reject stale stock totals, and derive availability from outstanding copies; creation initializes availability from total. Production Knex config accepts deployment environment credentials without loading `.env.local` or exposing production seeds. Required role constants are bootstrapped in forward migration 003 (not yet applied to local DB). Layout unified across all Petugas routes via AppShell: single shared vertical flex layout with explicit padding (top 22px, horizontal 32px desktop / 20px mobile, bottom 48px, gap 20px) and no inner max-w/mx-auto wrapping; Topbar, Dashboard and RecordList now share the exact same fluid gutters. Lint, 12 backend tests and build passed; live authenticated browser CRUD and visual parity remain unverified. No deployment/production readiness claim yet.

## Phase 3 — Circulation, fines and reports
- [~] Product rules confirmed by user 2026-11-02: default loan 7 calendar days; fine Rp1.000/day per borrowing transaction; fine payment must be full, no partial payments. Recorded in `docs/docs/knowledge/Circulation & Fines/Phase 3 Workflow Decisions.md`.
- [~] Phase 3 read endpoints and staff UI for Peminjaman, Pengembalian, Denda/Pembayaran and Monitoring Stok integrated with transactional services/actions, filters and pagination. Database-backed authenticated journeys and visual parity remain unverified; no user DB mutation has been performed for testing.
- [~] Laporan Peminjaman/Pengembalian implemented with filtered Excel `.xlsx` export (ExcelJS); browser download, report accuracy and workbook formula-safety require verification. `npm audit` reports moderate transitive advisories (no high/critical findings).
- [~] Transaction modals implemented; full Figma parity, history overlays and audit visibility remain pending.
- [~] Frontend spacing audit aligned circulation filter and panel rhythm with catalogue pages, bounded date controls, and normalized Dashboard section gaps. Source-level audit documented; authenticated responsive browser verification remains pending. Lint, 21 backend tests, and build passed locally; these checks do not establish visual parity.
- [x] USER GATE 3: user explicitly approved proceeding and pushing to `main` on 2026-11-02. This is approval to move forward, not evidence that authenticated browser journeys, isolated PostgreSQL transaction testing, workbook contents, or Figma pixel parity passed. Those unresolved checks remain visible above. Phase 3 integration and workflow documentation exist; broader phase documentation is still pending.
- [~] Revision requested 2026-12-11: added a current-stock composition donut and a six-month circulation trend to `/monitoring-stok`; renamed the displayed application to Administrasi Perpustakaan. Lint, 29 backend tests, a read-only local PostgreSQL 16 check, and isolated Chromium desktop/mobile chart checks passed. Build passed on retry with a Next.js upgrade advisory. Historical stock balances are not recorded; authenticated browser and user verification remain pending.
- [x] 2026-12-11 revision follow-up: charts now show four copy states (Tersedia, Dipinjam, Rusak, Hilang) with percentages, a 3/6/12-month selector backed by `GET /api/circulation/trend`, reference-like axis ticks, and full-year month labels. Migration `202612110005_book_condition` adds `stock_damaged`/`stock_lost` and was applied to the local PostgreSQL 16 database; the book form now captures Rusak/Hilang. Lint, 31 backend tests, build (retry passed, upgrade advisory remains), isolated Chromium checks at 375/1024/1520 px, and API 400/401 checks passed. Authenticated browser save of condition values is still unverified.

## Phase 4 — Superadmin
- [~] Server-only account services/actions: create/list Petugas/accounts, activation/deactivation with self/last-Superadmin safeguards, password reset, session revocation, own profile/password settings, and account audit listing. No UI; database integration tests remain pending.
- [~] Server-enforced account management and self-service settings implemented in `src/server/admin-accounts.js` and `src/app/actions/admin-accounts.js`; focused validation tests/lint pass, database integration and authenticated browser verification pending.
- [~] `/pengaturan` and Superadmin `/petugas` UI implemented using AppShell, global tokens and shared components. Account creation layout now separates three top-aligned fields from password guidance and the submit row; panels use global default padding. Lint and build pass; authenticated browser/responsive verification remains pending.
- [~] Bulk student import implemented as a durable database job processed in bounded 100-row requests, with `.xlsx` validation/preview, resumable browser orchestration, styled template, duplicate-NIS skip policy, overall-only progress UI, ownership checks and audit summaries. Parser/template tests pass; migration 004, authenticated browser flow, isolated PostgreSQL concurrency/integration and Vercel runtime remain unverified.
- [x] USER GATE 4: user approved proceeding and pushing to `main` on 2026-11-02. This is approval to advance, not evidence that live authenticated browser journeys, migration 004 application, isolated PostgreSQL testing, or Vercel execution limits have passed. Those unverified items remain recorded above. Phase 4 account and student import documentation are added.

## Phase 5 — Final documentation and quality audit
- [x] Complete `docs/docs/knowledge` tree with Architecture Overview, Authentication & Security, Circulation & Fines, Data Management, Frontend Features & Components, Infrastructure & Deployment, Getting Started, Testing Strategy, Troubleshooting & FAQ.
- [x] Architecture, data flow, security, module, design-system, testing, operations and deployment readiness docs written and reconciled across all implemented phases; Phase 5 audit evidence and dependency advisory status recorded in `docs/docs/knowledge/Testing Strategy/Phase 5 Quality Audit.md`.
- [x] Code quality, dead-code, hardcoded-style and token audit performed. Dependency audit reports 9 moderate transitive advisories originating from `exceljs` (no high or critical findings; `npm audit fix --force` would downgrade to 3.4.0 and is deferred). Secret pattern scan across tracked code confirmed 0 tracked non-example `.env` files and 0 credential-pattern matches. Service bounds and draft-resume UX hardened; 25 backend tests, lint, and build pass.
- [!] Visual parity, authenticated browser CRUD/journey tests, isolated PostgreSQL integration, migration 004 application, and Vercel execution/upload bounds remain explicitly noted as unverified. Automated checks do not constitute evidence for these items.
- [ ] USER GATE 5 / release sign-off.

## Release boundary
- [!] User requested **all roadmap features** for production on 2026-11-02; hosting provider not chosen. This is not a Phase 2-only limited release. Gates 2–5, live UI and data-flow checks, operations (TLS, backups/restore, secrets, rate limiting), and deployment choice must be closed before release.
