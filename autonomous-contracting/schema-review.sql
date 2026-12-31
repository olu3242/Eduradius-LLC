-- REVIEW ONLY. Do not run against any existing product or unverified Supabase project.
-- DBA creates LOGIN role contracting_os_runtime separately; never commit password.
-- This isolated schema is intentionally NOT exposed to PostgREST.
begin;
create schema contracting_os;
revoke all on schema contracting_os from public, anon, authenticated, service_role;
create table contracting_os.department_state (
 singleton boolean primary key default true check(singleton),
 revision bigint not null default 0 check(revision>=0),
 state jsonb not null check(jsonb_typeof(state)='object')
);
create table contracting_os.audit (
 seq bigint primary key check(seq>0),
 entry jsonb not null check(jsonb_typeof(entry)='object')
);
alter table contracting_os.department_state enable row level security;
alter table contracting_os.audit enable row level security;
revoke all on all tables in schema contracting_os from public, anon, authenticated, service_role;
grant usage on schema contracting_os to contracting_os_runtime;
grant select, insert, update on contracting_os.department_state to contracting_os_runtime;
grant select, insert on contracting_os.audit to contracting_os_runtime;
create policy runtime_read on contracting_os.department_state for select to contracting_os_runtime using(singleton);
create policy runtime_insert on contracting_os.department_state for insert to contracting_os_runtime with check(singleton);
create policy runtime_update on contracting_os.department_state for update to contracting_os_runtime using(singleton) with check(singleton);
create policy runtime_audit_read on contracting_os.audit for select to contracting_os_runtime using(true);
create policy runtime_audit_append on contracting_os.audit for insert to contracting_os_runtime with check(true);
commit;
