// Runs actual PostgreSQL semantics via the repository's pinned PGlite dependency.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { initialState, verifyAudit } from '../autonomous-contracting/engine.mjs';
import { postgresStore } from '../autonomous-contracting/store.mjs';
const schema=readFileSync(new URL('../autonomous-contracting/schema-review.sql',import.meta.url),'utf8');
test('isolated schema: authenticated/anon/service role denied; runtime persists, replays and cannot mutate audit',async()=>{
 const pg=new PGlite();
 try {
  await pg.exec('create role anon; create role authenticated; create role service_role bypassrls; create role contracting_os_runtime login nobypassrls');
  await pg.exec(schema);
  for(const role of ['anon','authenticated','service_role']){
   await pg.exec('set role '+role);
   await assert.rejects(pg.query('select * from contracting_os.department_state'),/permission denied/);
   await pg.exec('reset role');
  }
  await pg.exec('set role contracting_os_runtime');
  await pg.query('insert into contracting_os.department_state(singleton,state) values(true,$1)',[JSON.stringify(initialState())]);
  const query=(sql,args=[])=>pg.query(sql,args);
  const pool={query,connect:async()=>({query,release(){}})};
  let store=postgresStore(pool);
  const now=Date.parse('2030-01-01T00:00:00Z');
  const c={id:'db-test-intake',type:'intake',pursuitId:'synthetic-db',source:'synthetic',title:'Synthetic',deadline:'2030-02-01T00:00:00Z'};
  await store.command(c,'owner',now);
  // Recreate process-side repository instance; persisted state is authoritative.
  store=postgresStore(pool);
  assert.equal((await store.read()).pursuits['synthetic-db'].stage,'discover');
  assert(verifyAudit((await store.read()).audit));
  await store.command(c,'owner',now);
  await assert.rejects(store.command({...c,title:'tampered replay'},'owner',now),/conflict/);
  assert.equal((await pg.query('select count(*)::int as n from contracting_os.audit')).rows[0].n,1);
  await assert.rejects(pg.query('update contracting_os.audit set entry=entry'),/permission denied/);
  await assert.rejects(pg.query('delete from contracting_os.audit'),/permission denied/);
  assert.equal((await pg.query('select revision::int as n from contracting_os.department_state')).rows[0].n,1);
  await pg.exec('reset role');
 }finally{await pg.close();}
});
