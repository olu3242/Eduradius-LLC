import { initialState, execute, verifyAudit } from './engine.mjs';
/** One isolated departmental state aggregate; serialize commands atomically.
 *  No D1 write and no public/Supabase Data API exposure. */
export function postgresStore(pool) {
  return {
    async read() {
      const r=await pool.query("select state from contracting_os.department_state where singleton=true");
      if(r.rows.length!==1) throw new Error('Department schema not initialized');
      const s=r.rows[0].state;
      if(!verifyAudit(s.audit))throw new Error('Audit integrity failure');
      return s;
    },
    async command(command,actor,now=Date.now()) {
      const c=await pool.connect();
      try{
        await c.query('begin');
        const r=await c.query("select state, revision from contracting_os.department_state where singleton=true for update");
        if(r.rows.length!==1)throw new Error('Department schema not initialized');
        const state=r.rows[0].state;
        if(!verifyAudit(state.audit))throw new Error('Audit integrity failure');
        const next=execute(state,command,actor,now);
        if(next!==state) {
          const a=next.audit.at(-1);
          await c.query('insert into contracting_os.audit(seq,entry) values($1,$2)',[a.seq,JSON.stringify(a)]);
          await c.query('update contracting_os.department_state set state=$1,revision=revision+1 where singleton=true',[JSON.stringify(next)]);
        }
        await c.query('commit');return next;
      }catch(e){await c.query('rollback');throw e;}finally{c.release();}
    }
  };
}
/** Local test double only. Serializes commands and returns defensive copies. */
export function memoryStore() {
  let state=initialState(),chain=Promise.resolve();
  return {async read(){await chain;return structuredClone(state);},
    command(command,actor,now){const run=chain.then(()=>{state=execute(state,command,actor,now);return structuredClone(state)});chain=run.catch(()=>{});return run;}};
}
