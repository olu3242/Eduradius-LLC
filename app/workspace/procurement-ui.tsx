import type { Workspace } from '../../lib/workspace';
export const workforce=[
 ['SCOUT','Discovery','Review official supplier portal for new solicitations. No live feed configured.','Opportunities'],
 ['MATCH','Qualification','Review opportunity requirements against actual services and classifications.','Opportunities'],
 ['VERIFY','Compliance','Review missing or unverified evidence and supplier stages.','Government compliance'],
 ['PROPOSE','Proposal preparation','Prepare a response using the existing pursuit workflow.','Opportunities'],
 ['PROFILE','Capability statement','Review the agency-specific draft and supporting claims.','Capability statement'],
 ['WATCH','Review dates','Review upcoming and overdue document and registration dates.','Government compliance'],
 ['DELIVER','Contract performance','Review confirmed awards and delivery obligations.','Projects']
] as const;
export function ProcurementWorkforce({workspace,onNavigate}:{workspace:Workspace,onNavigate:(page:string)=>void}){
 const today=new Date().toISOString().slice(0,10);
 const missing=workspace.documents.filter(d=>d.status!=='Complete'||!d.link.trim());
 const overdue=workspace.documents.filter(d=>d.due&&d.due<today);
 const renewals=workspace.registrations.filter(r=>r.expires&&r.expires<today);
 return <section className="panel form-panel"><div className="panel-heading"><h2>Procurement workforce</h2><span>Manual review mode</span></div><p>These are guided work queues, not autonomous agents. No model, scheduler, external discovery feed or submission authority is connected.</p>{workforce.map(([name,title,task,page])=><div className="document-row" key={name}><div className="document-name"><strong>{name} — {title}</strong><small>{task}</small>{name==='VERIFY'&&<small>{missing.length} checklist items incomplete or without evidence references</small>}{name==='WATCH'&&<small>{overdue.length} document review dates and {renewals.length} registration review dates overdue</small>}</div><button className="button secondary" onClick={()=>onNavigate(page)}>Open queue</button></div>)}<p>External submissions and binding commitments require explicit owner authorization.</p></section>
}
