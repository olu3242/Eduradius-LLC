// Run only on a dedicated Node staging service, not the Cloudflare Site Worker.
import { postgresStore } from './store.mjs';
import { createService, startScheduler } from './service.mjs';
import { initialState } from './engine.mjs';
import { Pool } from 'pg';
const {CONTRACTING_OS_DATABASE_URL:url, CONTRACTING_OS_DB_CONFIRM:confirm, CONTRACTING_OS_SERVICE_TOKEN:token,
  CONTRACTING_OS_MODE:mode, CONTRACTING_OS_LISTEN:listen='127.0.0.1', PORT:port='8788'}=process.env;
if(mode!=='staging'||!url||!confirm||!token)throw new Error('Explicit dedicated staging configuration required');
const db=new URL(url);
if(!/^[a-z0-9]{20}$/.test(confirm)||db.protocol!=='postgresql:'||!(db.hostname==='db.'+confirm+'.supabase.co'|| (db.hostname.endsWith('.pooler.supabase.com')&&decodeURIComponent(db.username)==='contracting_os_runtime.'+confirm)))throw new Error('Database project confirmation mismatch');
if(db.searchParams.get('sslmode')!=='verify-full'||!['contracting_os_runtime','contracting_os_runtime.'+confirm].includes(decodeURIComponent(db.username)))throw new Error('Restricted role and verified TLS required');
const pool=new Pool({connectionString:url,max:3,connectionTimeoutMillis:10000});
const store=postgresStore(pool);
await pool.query('insert into contracting_os.department_state(singleton,state) values(true,$1) on conflict(singleton) do nothing',[JSON.stringify(initialState())]);
await store.read();
const server=createService({store,token});
const stop=startScheduler(store,{onError:message=>console.error(message)});
server.listen(Number(port),listen,()=>console.log('Contracting OS staging service listening'));
for(const event of ['SIGTERM','SIGINT'])process.on(event,()=>{stop();server.close(()=>pool.end());});
