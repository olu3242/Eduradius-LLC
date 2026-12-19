# Autonomous Contracting OS — development candidate

## Source reconciliation and safety
- GitHub default `main` b9d3c7f501b81d90111d7388fd11ec4d2c87b424 exposes README only. Existing full application branch `work/government-procurement-dec2026` at 29a19b3b2425d164136e8f2e4aa5f74cdce35e38 is the development base (408 tree entries). It includes the connected intake-to-closeout workflows and procurement integration center. Its README identifies the import from Site version 5 source c94dec275b4be820cc1eb2725dd57f8a48613290, corroborated by the Site versions API.
- The Site source checkout could not be completed because Git TLS certificate validation failed. Do not disable TLS checks. Byte-for-byte reconciliation and full build are outstanding.
- Current Site metadata indicates workspace-wide access (not public, not owner-only). The recovered development branch additionally enforces server-side owner authentication. Do not change the live audience.
- The original D1 migrations, existing routes, data and hosting are untouched. No live records, credentials, customer information or internal feedback belong in this public repository.
- Four Supabase connection inventories were inspected; no dedicated contracting database was identified. Do not reuse any existing product database. No database migration was applied.

## Architecture
Existing workspace (D1 / existing Postgres portability adapter) remains authoritative for contracting records. Owner-only `/api/autonomous-contracting` provides an HTTPS bridge to an isolated Node service; uses existing owner and CSRF guards; explicitly imports only ID, title and owner-confirmed UTC deadline from D1. Does not change the D1 record. The service owns references, draft tasks and approval state; no external submission channel exists.

The state aggregate is serialised with a Postgres row lock. One transaction writes audit and state together; the append-only audit role cannot update or delete the audit table. Hash chaining detects changed snapshots but is not a tamper-proof external anchor. The initial aggregate is paused and routines disabled until the owner enables them. Snapshot storage is a development-scale design, bounded to ~8 MB; migrate to normalized indexed tables and archive before scaling. The in-memory transport is for tests only.

The runtime currently has deterministic, evidence-gated specialist roles; it does not impersonate human staff, connect to AI provider APIs or perform live autonomous discovery. The staged queue, routine tick, approvals and feedback are implemented. No unseen source material or fabricated evidence is generated. An accepted lesson is included in later proposal draft outlines, not automatically applied to production policies. No hallucinated metrics or awards.

## Manager mandate (public, generic template)
You are the Government Contracting Department Manager reporting to the Chief of Staff. Own the qualified pipeline, timely compliant proposals, sustainable margin, and verified business outcomes. Maintain the opportunity-to-closeout flow; coordinate scout, eligibility, capture, drafting, compliance, pricing, teaming, deadline, and performance specialists. Use approved private GitHub knowledge (pin reviewed commit/version) and a dedicated Supabase operational database. Never put private records in this repository.

Use official source evidence; distinguish confirmed data from unknowns; escalate unresolved eligibility, regulatory, scope, financial or evidence issues. Prepare draft deliverables, identify gaps, and provide recommendations with supporting evidence. Never submit, sign, contact external parties, purchase, change permissions, deploy code or alter legal representations autonomously. Create a Chief of Staff handoff for cross-department requests. Collect explicit owner feedback, stated rationale and applicable context; propose experiments and only use evaluated, approved lessons. Report real results, not activity counts alone. Pause on uncertainty and keep evidence for rollback. Do not assume credentials, access, schedules or live execution have been enabled.

Proposed targets (not achieved): 10 qualified opportunities per week; 2–4 quality-reviewed proposals monthly; no missed deadlines or unauthorized commitments. Owner can revise numeric targets; revenue and awards remain owner-verified.

## Development commands
`node --test tests/autonomous-contracting.test.mjs` (Node 24). An additional `tests/autonomous-contracting-postgres.test.mjs` exercises the schema via the repository’s pinned PGlite dependency; not executed in this environment. Existing `pnpm test` includes both test files via glob; full existing dependency install, tsc, lint, build, worker and PostgreSQL regressions must run on the complete checkout before any merge or staging deployment.

No dependency additions. The Node staging process uses existing locked `pg`. Set `CONTRACTING_OS_MODE=staging`, `CONTRACTING_OS_DB_CONFIRM` (approved dedicated Supabase ref), `CONTRACTING_OS_DATABASE_URL` (restricted role, verify-full TLS), `CONTRACTING_OS_SERVICE_TOKEN` (separate 32+ character secret), and run `node autonomous-contracting/start.mjs` only after approved schema provisioning. Default binds loopback; for remote integration use an authenticated TLS reverse proxy with request/rate limits. Keep service credential server-side. No browser key.

The schema-review.sql is a review artifact, not a migration. After dedicated project verification, use Supabase migration tooling on an isolated local/staging database with DBA-provisioned no-bypass login role `contracting_os_runtime`, no ownership or broad privileges. Verify schema is not exposed via API, RLS denies anon/authenticated/service_role, runtime audit table is append-only, rollback and restoration. Use a trusted TLS certificate; do not set rejectUnauthorized=false.

Owner bridge config on isolated staging only: `CONTRACTING_OS_ENABLED=staging`, `CONTRACTING_OS_SERVICE_URL=https://approved-staging-service.example.test/`, `CONTRACTING_OS_SERVICE_TOKEN`. The placeholder URL is not a deployed endpoint. Leave unset on production.

## Example synthetic handoff
POST /api/autonomous-contracting with authenticated owner session / same-origin request:
- `{"id":"synthetic-import","type":"importOpportunity","opportunityId":"synthetic-id","deadline":"2030-02-01T00:00:00Z"}` (requires real synthetic D1 fixture).
- `{"id":"synthetic-resume","type":"resume"}` (enables staging runtime).
- `{"id":"synthetic-routine","type":"routine","enabled":true}` (daily reporting).
- GET /api/autonomous-contracting returns state, status and actual calculated metrics. 
- `evidence`, `pricing`, `decision`, `recordOutcome`, `feedback`, `evaluate`, `handoff`, `specialist`, `objectives`, `pause` are owner-only commands. Required evidence and transitions are in engine.mjs. Command IDs must be unique; exact replay safe, mismatched replay rejected.
- Approval never initiates an external action. Human submission receipt is a separate recorded outcome. Chief of Staff reports/messages are durable internal records, not delivered to a real ChatGPT Dot or Grok group.

## B01–B20 development acceptance
| Batch | Status / evidence |
|---|---|
| B01 | Partial: GitHub base and live Site saved version identified; direct Site source checkout blocked by TLS. |
| B02–B04 | Implemented draft department hierarchy, scoped specialist registry, objectives and observed counters. |
| B05 | Mandate and private knowledge contract documented. Private repository, pinning/sync implementation pending. |
| B06–B08 | Draft workflow, serial command runtime, idempotency, deadline blocking, internal scheduling and import event; durable real DB and recovery tests pending. |
| B09 | Chief of Staff internal handoff records; no external chat provisioning/delivery. |
| B10–B13 | Existing D1 opportunity reference bridge, evidence qualification, draft capture, requirement outline, pricing calculation. Live procurement ingestion, partner search, RFP generation and AI providers pending. |
| B14–B15 | Human-only decision gate and recorded feedback with evaluated lesson reuse. No automated approval or policy promotion. |
| B16 | Internal daily executive report, counters, escalations; no live delivery. |
| B17 | Existing owner/CSRF guards, isolated schema review, no public data API, authenticated service and audit; real RLS/advisors/role tests pending. |
| B18 | Owner API bridge; ChatGPT Dot/Grok integration not provisioned. |
| B19 | Disabled-by-default staged timer and queue; no hosted 24/7 worker. |
| B20 | 19 local dedicated tests passed, including HTTP lifecycle and mock Postgres transaction. PGlite schema/role test added for CI but not executed locally. Full app integration, hosted tests, live PostgreSQL proof and staging certification blocked. |

GO for review and isolated development only. NO-GO for merge, pilot, live agents or production. No deployment or production infrastructure change performed.

## Next gates
1. Resolve TLS trust and checkout full branch + read-only Site source; verify provenance and diff. Run existing full regression/build checks.
2. Provide approved dedicated Supabase staging project ref, account and restricted runtime role; create migration with Supabase tooling, run real DB security/transaction/restart tests.
3. Provide approved private knowledge repository and partner/LLM/official procurement connector scopes; implement live adapters with evidence validation, evaluation and budget controls. Add normalized durable queue leases/retry/dead-letter and scheduler recovery, external audit anchoring, key rotation and rate limits.
4. Provision isolated staging service and Site/preview, demonstrate owner bridge, denied access, scheduler, recovery, knowledge sync, ChatGPT Chief of Staff delivery and full opportunity-to-closeout workflow with synthetic data. Obtain owner signoff separately.
