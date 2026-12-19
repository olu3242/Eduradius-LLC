// Isolated, owner-only HTTPS bridge. Existing D1 records remain authoritative and untouched.
import { requireOwner } from '../../../lib/server/access';
import { crossSiteRejection, json, readJson } from '../../../lib/server/http';
import { env } from '../../../lib/server/platform';
import { getOpportunity } from '../../../lib/server/workflow-store';
export const dynamic = 'force-dynamic';
type Config = { CONTRACTING_OS_SERVICE_URL?: string; CONTRACTING_OS_SERVICE_TOKEN?: string; CONTRACTING_OS_ENABLED?: string };
async function forward(path: '/state' | '/command', command?: Record<string, unknown>) {
  const config = env as unknown as Config;
  if (config.CONTRACTING_OS_ENABLED !== 'staging' || !config.CONTRACTING_OS_SERVICE_URL || !config.CONTRACTING_OS_SERVICE_TOKEN || config.CONTRACTING_OS_SERVICE_TOKEN.length < 32)
    return json({ error: 'Autonomous backend is not enabled.' }, 503);
  try {
    const base = new URL(config.CONTRACTING_OS_SERVICE_URL);
    if (base.protocol !== 'https:' || base.username || base.password || base.search || base.hash || base.pathname !== '/') return json({error:'Invalid backend configuration.'},503);
    const response = await fetch(new URL(path,base),{method: command ? 'POST':'GET',headers:{Authorization:'Bearer '+config.CONTRACTING_OS_SERVICE_TOKEN,'Content-Type':'application/json'},body: command ? JSON.stringify(command):undefined,redirect:'error',signal:AbortSignal.timeout(10000)});
    if (![200,400,403,409].includes(response.status)) return json({error:'Autonomous backend unavailable.'},503);
    return json(await response.json(),response.status);
  } catch { return json({error:'Autonomous backend unavailable.'},503); }
}
export async function GET(request: Request) {
  const access=await requireOwner(request); if (!access.ok) return access.response;
  return forward('/state');
}
export async function POST(request: Request) {
  const rejected=await crossSiteRejection(request);if(rejected)return rejected;
  const access=await requireOwner(request);if(!access.ok)return access.response;
  const body=await readJson<Record<string,unknown>>(request,32000);
  if(body==='too_large')return json({error:'Too large.'},413);
  if(!body || typeof body!=='object'||Array.isArray(body)||typeof body.type!=='string')return json({error:'Invalid command.'},400);
  if(body.type==='importOpportunity'){
    if(typeof body.opportunityId!=='string'||typeof body.deadline!=='string')return json({error:'Opportunity ID and confirmed UTC deadline required.'},400);
    // Deliberate field allowlist: do not copy contact details, notes or documents.
    try{
      const p=await getOpportunity(body.opportunityId);
      if(!p)return json({error:'Opportunity not found.'},404);
      return forward('/command',{id:body.id,type:'intake',pursuitId:p.id,source:'workspace-opportunity:'+p.id,title:p.title,deadline:body.deadline,eligibility:'unknown',requirements:[]});
    }catch{return json({error:'Opportunity unavailable.'},503);}
  }
  const allowed=['intake','evidence','pricing','resume','pause','routine','objectives','specialist','feedback','evaluate','decision','recordOutcome','handoff'];
  if(!allowed.includes(body.type))return json({error:'Command not allowed.'},403);
  return forward('/command',body);
}
