// Pure, deterministic contracting OS. No network, tools, external submissions or credentials.
import { randomUUID, createHash } from 'node:crypto';
export const STAGES = ['discover','qualify','capture','prepare','review','approve','submit','learn'];
export const SPECIALISTS = Object.freeze({
  scout:'discover', eligibility:'qualify', capture:'capture', proposal:'prepare',
  compliance:'review', pricing:'capture', partners:'capture', deadlines:'monitor', performance:'learn'
});
const own = (o,k) => Object.hasOwn(o,k);
const limit = (v,n=2000) => typeof v === 'string' && v.trim().length > 0 && v.length <= n;
const requireValue = (condition,message) => { if (!condition) throw new Error(message); };
const canonical = v => Array.isArray(v) ? v.map(canonical) : v && typeof v==='object' ? Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])) : v;
const digest = v => createHash('sha256').update(JSON.stringify(canonical(v))).digest('hex');
const iso = x => new Date(x).toISOString();
const day = 86400000;
export function initialState() {
  return {version:1, paused:true, department:'government-contracting', manager:'contracting-manager',
    reportsTo:'chief-of-staff', agents:Object.entries(SPECIALISTS).map(([id,skill])=>({id,skill,enabled:true,version:1})),
    objectives:{qualifiedPerWeek:10,proposalsPerMonth:2,missedDeadlines:0,unauthorizedActions:0},
    pursuits:{}, tasks:{}, routines:{daily:{intervalMs:day,nextAt:null,enabled:false}},
    events:{}, commands:{}, feedback:[], improvements:[], messages:[], reports:[], audit:[]};
}
const audit = (s, type, actor, payload, now) => {
  const entry = {seq:s.audit.length+1, at:iso(now),type,actor,payload,previous:s.audit.at(-1)?.hash??null};
  entry.hash=digest(entry); s.audit.push(entry);
};
export function verifyAudit(entries) {
  return entries.every((entry,i)=>{const {hash,...data}=entry;return data.seq===i+1 && data.previous===(entries[i-1]?.hash??null) && hash===digest(data)});
}
const idOk = id => typeof id==='string' && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,95}$/.test(id) && !['constructor','prototype','__proto__'].includes(id);
const pFor = (s,id) => {requireValue(idOk(id)&&own(s.pursuits,id),'Unknown pursuit');return s.pursuits[id]};
const task = (s,p,stage,now) => {
  const agent = s.agents.find(x=>x.skill===stage&&x.enabled);
  if(!agent){p.blocker='No enabled specialist for '+stage;return;}
  const key=p.id+':'+stage;
  if (own(s.tasks,key)) return;
  s.tasks[key]={key,pursuitId:p.id,stage,agent:agent.id,status:'queued',attempts:0,availableAt:now};
};
const textList = (v,max=30) => Array.isArray(v)&&v.length<=max&&v.every(x=>limit(x,500));
const money = n => Number.isSafeInteger(n)&&n>=0&&n<=1e12;
export function estimatePricing(costCents,priceCents) {
  requireValue(money(costCents)&&money(priceCents)&&priceCents>0,'Invalid pricing in integer cents');
  return {costCents,priceCents,marginCents:priceCents-costCents,marginPct:Math.round((priceCents-costCents)*10000/priceCents)/100};
}
export function execute(state, command, actor, now=Date.now()) {
  const s=structuredClone(state);
  requireValue(actor==='owner' || actor==='runtime','Unauthorized actor');
  requireValue(command&&typeof command==='object'&&!Array.isArray(command)&&idOk(command.id),'Invalid command id');
  requireValue(Number.isFinite(now),'Invalid clock');
  const signature=digest({actor,command});
  if(own(s.commands,command.id)){requireValue(s.commands[command.id]===signature,'Command id conflict');return state;}
  const {type}=command;
  requireValue(actor==='owner'|| type==='tick','Runtime cannot perform owner commands');
  switch(type) {
    case 'intake': {
      const {pursuitId,source,title,deadline,requirements=[],eligibility='unknown',costCents,priceCents}=command;
      requireValue(idOk(pursuitId)&&limit(source,500)&&limit(title,300)&&textList(requirements),'Invalid opportunity reference');
      requireValue(typeof deadline==='string'&&Number.isFinite(Date.parse(deadline))&&/T.*Z$/.test(deadline),'UTC deadline required');
      requireValue(['unknown','eligible','ineligible'].includes(eligibility),'Invalid eligibility');
      requireValue(!own(s.pursuits,pursuitId),'Pursuit already exists');
      const pricing=costCents===undefined&&priceCents===undefined?null:estimatePricing(costCents,priceCents);
      const p={id:pursuitId,source,title,deadline:iso(Date.parse(deadline)),requirements,eligibility,pricing,stage:'discover',status:'active',artifacts:{},blocker:null,createdAt:iso(now)};
      s.pursuits[pursuitId]=p; task(s,p,'discover',now); s.events[command.id]={type:'opportunity.imported',pursuitId,at:iso(now)};break;
    }
    case 'evidence': {
      const p=pFor(s,command.pursuitId);
      requireValue(p.status==='blocked'&&p.stage==='qualify','Evidence can only resolve qualification');
      requireValue(['eligible','ineligible','unknown'].includes(command.eligibility)&&textList(command.requirements)&&limit(command.rationale),'Evidence and rationale required');
      p.eligibility=command.eligibility;p.requirements=command.requirements;p.blocker=null;p.status='active';
      s.tasks[p.id+':qualify'].status='queued';s.tasks[p.id+':qualify'].availableAt=now;break;
    }
    case 'pricing': {
      const p=pFor(s,command.pursuitId);
      requireValue(p.stage==='capture'&&p.status==='blocked','Pricing only resolves capture');
      p.pricing=estimatePricing(command.costCents,command.priceCents);
      p.status='active';p.blocker=null;s.tasks[p.id+':capture'].status='queued';s.tasks[p.id+':capture'].availableAt=now;break;
    }
    case 'resume': s.paused=false;break;
    case 'pause': s.paused=true;break;
    case 'routine': {
      requireValue(typeof command.enabled==='boolean','Invalid routine setting');
      s.routines.daily={intervalMs:day,enabled:command.enabled,nextAt:command.enabled?now:null};break;
    }
    case 'objectives': {
      const {qualifiedPerWeek,proposalsPerMonth}=command;
      requireValue(Number.isInteger(qualifiedPerWeek)&&qualifiedPerWeek>0&&qualifiedPerWeek<=1000&&Number.isInteger(proposalsPerMonth)&&proposalsPerMonth>0&&proposalsPerMonth<=1000,'Invalid targets');
      s.objectives={...s.objectives,qualifiedPerWeek,proposalsPerMonth};break;
    }
    case 'specialist': {
      requireValue(idOk(command.agentId)&&own(SPECIALISTS,command.skillRole)&&typeof command.enabled==='boolean','Invalid specialist scope');
      const existing=s.agents.find(a=>a.id===command.agentId);
      const skill=SPECIALISTS[command.skillRole];
      if(existing){requireValue(existing.skill===skill,'Skill and permission expansion prohibited');existing.enabled=command.enabled;existing.version++;}
      else s.agents.push({id:command.agentId,skill,enabled:command.enabled,version:1});
      break;
    }
    case 'feedback': {
      requireValue(limit(command.rationale)&&limit(command.lesson)&&limit(command.context),'Feedback requires context, stated rationale and lesson');
      s.feedback.push({id:command.id,context:command.context,rationale:command.rationale,lesson:command.lesson,at:iso(now)});
      s.improvements.push({id:command.id,status:'proposed',lesson:command.lesson,evaluation:null});break;
    }
    case 'evaluate': {
      const item=s.improvements.find(x=>x.id===command.feedbackId);
      requireValue(item&&item.status==='proposed'&&limit(command.evaluation)&&typeof command.accepted==='boolean','Evaluation evidence required');
      item.evaluation=command.evaluation;item.status=command.accepted?'accepted':'rejected';break;
    }
    case 'decision': {
      const p=pFor(s,command.pursuitId);
      requireValue(p.stage==='approve'&&p.status==='awaiting_owner','Pursuit not awaiting approval');
      requireValue(typeof command.approved==='boolean'&&limit(command.rationale),'Explicit decision and rationale required');
      requireValue(Date.parse(p.deadline)>now,'Deadline passed');
      if(command.approved)requireValue(limit(command.reviewEvidence,500),'Owner compliance review evidence required');
      p.artifacts.approval={approved:command.approved,rationale:command.rationale,reviewEvidence:command.reviewEvidence??null,at:iso(now)};
      p.stage=command.approved?'submit':'learn';p.status=command.approved?'ready_for_human_submission':'closed';
      // Deliberately no portal, email, payment, or signature tool. Human records actual outcome separately.
      if(!command.approved) task(s,p,'learn',now);break;
    }
    case 'recordOutcome': {
      const p=pFor(s,command.pursuitId);
      requireValue(p.status==='ready_for_human_submission'&&limit(command.evidence,500)&&['submitted','withdrawn','no_bid'].includes(command.outcome),'Human evidence required');
      p.artifacts.outcome={result:command.outcome,evidence:command.evidence,at:iso(now)};
      p.stage='learn';p.status='closed';task(s,p,'learn',now);break;
    }
    case 'handoff': {
      requireValue(limit(command.message)&&limit(command.destination,100),'Handoff requires destination and message');
      s.messages.push({from:'contracting-manager',to:'chief-of-staff',requestedDestination:command.destination,message:command.message,at:iso(now)});break;
    }
    case 'tick': {
      if(s.paused) return state;
      const before=digest(s);
      for (const p of Object.values(s.pursuits)) {
        if(!['closed','expired'].includes(p.status)&&Date.parse(p.deadline)<=now){p.status='expired';p.blocker='Deadline passed';}
        if((p.status==='active'||p.stage==='learn')&&!own(s.tasks,p.id+':'+p.stage))task(s,p,p.stage,now);
      }
      const r=s.routines.daily;
      if(r.enabled&&r.nextAt<=now){
        s.reports.push({at:iso(now),to:'chief-of-staff',metrics:metrics(s,now)});
        r.nextAt=now+r.intervalMs;
      }
      const queued=Object.values(s.tasks).filter(t=>t.status==='queued'&&t.availableAt<=now).sort((a,b)=>a.availableAt-b.availableAt).slice(0,25);
      for(const t of queued) {
        const p=pFor(s,t.pursuitId);
        if(p.status==='expired'){t.status='cancelled';continue;}
        if(!s.agents.some(a=>a.id===t.agent&&a.enabled)){
          const replacement=s.agents.find(a=>a.skill===t.stage&&a.enabled);
          if(!replacement){p.blocker='No enabled specialist for '+t.stage;continue;}
          t.agent=replacement.id;
        }
        t.attempts++; runStage(s,p,t,now);
      }
      if(before===digest(s)) return state;
      break;
    }
    default: throw new Error('Unknown command');
  }
  requireValue(JSON.stringify(s).length<8_000_000,'State capacity reached; pause and archive with operator review');
  s.commands[command.id]=signature;
  audit(s,type,actor,{commandId:command.id,pursuitId:command.pursuitId??null,commandDigest:signature},now);
  return s;
}
function runStage(s,p,t,now) {
  const finish=(artifact,next)=>{p.artifacts[t.stage]={...artifact,agent:t.agent,at:iso(now)};t.status='done';p.stage=next;p.blocker=null;if(next==='approve'){p.status='awaiting_owner';s.messages.push({to:'chief-of-staff',from:s.manager,pursuitId:p.id,message:'Owner approval required',at:iso(now)});}else if(next)task(s,p,next,now);};
  const block=reason=>{p.status='blocked';p.blocker=reason;t.status='blocked';s.messages.push({to:'chief-of-staff',from:s.manager,pursuitId:p.id,message:reason,at:iso(now)});};
  if(t.stage==='discover')return finish({source:p.source,referenceOnly:true},'qualify');
  if(t.stage==='qualify'){
    if(p.eligibility==='ineligible'){p.status='closed';return finish({recommendation:'no_bid'},'learn');}
    if(p.eligibility!=='eligible'||!p.requirements.length)return block('Missing verified eligibility or solicitation requirements');
    return finish({recommendation:'qualified',requirements:p.requirements},'capture');
  }
  if(t.stage==='capture'){
    if(!p.pricing||p.pricing.marginCents<=0)return block('Positive-margin pricing evidence required');
    return finish({recommendation:'pursue',pricing:p.pricing,partnerResearch:'not_run'},'prepare');
  }
  if(t.stage==='prepare')return finish({draft:true,outline:p.requirements.map(requirement=>({requirement,response:'Owner input required'})),lessons:s.improvements.filter(x=>x.status==='accepted').map(x=>x.lesson)},'review');
  if(t.stage==='review')return finish({status:'human_review_required',checks:p.requirements.map(requirement=>({requirement,status:'unverified'})),bindingActions:'disabled'},'approve');
  if(t.stage==='learn'){p.artifacts.learn={status:'reviewed_record',at:iso(now)};t.status='done';return;}
  throw new Error('Unsupported stage');
}
export function metrics(s,now=Date.now()) {
  const pursuits=Object.values(s.pursuits),tasks=Object.values(s.tasks),recent=(a,ms)=>a&&Date.parse(a.at)>=now-ms;
  return {qualifiedLast7Days:pursuits.filter(p=>p.artifacts.qualify?.recommendation==='qualified'&&recent(p.artifacts.qualify,7*day)).length,
    draftsLast30Days:pursuits.filter(p=>recent(p.artifacts.prepare,30*day)).length,
    awaitingOwner:pursuits.filter(p=>p.status==='awaiting_owner').length,blocked:pursuits.filter(p=>p.status==='blocked').length,
    expired:pursuits.filter(p=>p.status==='expired').length,tasksDone:tasks.filter(t=>t.status==='done').length,
    humanRecordedSubmissions:pursuits.filter(p=>p.artifacts.outcome?.result==='submitted').length,
    approvedLessons:s.improvements.filter(x=>x.status==='accepted').length};
}
export const newCommandId=()=>randomUUID();
