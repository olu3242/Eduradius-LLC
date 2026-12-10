import {requireOwner} from '../../../../lib/server/access';
import {json} from '../../../../lib/server/http';
import {env} from '../../../../lib/server/platform';
export const dynamic='force-dynamic';
export async function GET(request:Request){
 const access=await requireOwner(request);if(!access.ok)return access.response;
 const present=(k:string)=>Boolean(process.env[k]?.trim());
 let database=false;try{if(env.DB){await env.DB.prepare('SELECT 1 AS ok').first();database=true}}catch{}
 return json({checkedAt:new Date().toISOString(),checks:{
 'INT-01':present('SAM_API_KEY')?'Configured — live test required':'Missing SAM_API_KEY',
 'INT-02':present('AI_GATEWAY_MODEL')&&(present('AI_GATEWAY_API_KEY')||present('VERCEL_OIDC_TOKEN'))?'Configured — AI adapter not implemented':'Model or authentication missing',
 'INT-03':database?'Database query passed':present('DATABASE_URL')?'Database query failed':'Missing DATABASE_URL',
 'INT-04':'Owner authentication passed',
 'INT-12':present('RESEND_API_KEY')?'Credential present — delivery not implemented':'Credential missing',
 'INT-14':present('CRON_SECRET')?'Secret present — scheduler not implemented':'Secret missing'
 }});
}
