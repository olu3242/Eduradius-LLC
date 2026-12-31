import { createServer } from 'node:http';
import { timingSafeEqual, createHash } from 'node:crypto';
import { metrics, newCommandId } from './engine.mjs';
const sha=v=>createHash('sha256').update(v).digest();
const fail=(res,status,error)=>send(res,status,{error});
function send(res,status,body){res.writeHead(status,{'content-type':'application/json','cache-control':'no-store','x-content-type-options':'nosniff'});res.end(JSON.stringify(body));}
async function body(req) {
  let size=0;const chunks=[];
  for await(const chunk of req){size+=chunk.length;if(size>32_000)throw new Error('Request too large');chunks.push(chunk);}
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
export function createService({store,token,clock=Date.now}) {
  if(typeof token!=='string'||token.length<32)throw new Error('Service credential required');
  const expected=sha('Bearer '+token);
  return createServer(async(req,res)=>{
    if(!timingSafeEqual(sha(req.headers.authorization??''),expected))return fail(res,401,'Unauthorized');
    try {
      if(req.method==='GET'&&req.url==='/state'){
        const state=await store.read();return send(res,200,{state,metrics:metrics(state,clock()),mode:'draft-only'});
      }
      if(req.method==='POST'&&req.url==='/command'){
        let command;try{command=await body(req)}catch{return fail(res,400,'Invalid or oversized request')}
        // Workspace token represents an owner-authorized bridge, not an autonomous specialist.
        if(command?.type==='tick')return fail(res,403,'Runtime commands require internal scheduler');
        try{const state=await store.command(command,'owner',clock());return send(res,200,{state,metrics:metrics(state,clock()),mode:'draft-only'});}
        catch{return fail(res,409,'Command rejected or state unavailable');}
      }
      return fail(res,404,'Not found');
    }catch{return fail(res,503,'Autonomous backend unavailable');}
  });
}
export function startScheduler(store,{intervalMs=60_000,onError=()=>{},clock=Date.now}={}) {
  let running=false;
  const timer=setInterval(async()=>{
    if(running)return;running=true;
    try{await store.command({id:newCommandId(),type:'tick'},'runtime',clock());}
    catch{onError('Autonomous tick failed');}finally{running=false;}
  },intervalMs);
  return ()=>clearInterval(timer);
}
