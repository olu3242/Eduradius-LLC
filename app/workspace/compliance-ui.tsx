import type { Workspace } from '../../lib/workspace';
const groups=[
 ['Corporate records','Legal business name and address evidence','Formation / entity documentation','Operating agreement'],
 ['Tax and financial evidence','Taxpayer identification verification (reference only)','Signed W-9 reference','Receipts and affiliate scope review'],
 ['Supplier and certifications','SAM / UEI / CAGE evidence','Bexar County supplier evidence','SBE eligibility','MBE eligibility','LOBE eligibility','DBE eligibility'],
 ['Insurance and security','General liability insurance','Professional liability insurance','Cyber liability insurance','Information security policy','Responsible AI governance policy','Data privacy policy'],
 ['Qualifications and proposals','Relevant past performance and references','Leadership qualifications','RFP response template','RFQ response template','Pricing proposal template','Compliance matrix']
] as const;
export function ComplianceView({workspace,onSeed,onOpenDocuments,onOpenEvidence}:{workspace:Workspace,onSeed:()=>void,onOpenDocuments:()=>void,onOpenEvidence:()=>void}){
 const records=workspace.documents;
 const today=new Date().toISOString().slice(0,10);
 return <section className="panel form-panel"><div className="panel-heading"><h2>Government contracting binder</h2><button className="button primary" onClick={onSeed}>Initialize missing checklist items</button></div><p>Evidence references only. Keep sensitive files in approved restricted storage. A checklist status is not proof of certification or insurance coverage.</p><div className="heading-actions"><button className="button secondary" onClick={onOpenDocuments}>Manage checklist</button><button className="button secondary" onClick={onOpenEvidence}>Manage evidence</button></div>{groups.map(([group,...names])=><section key={group}><h3>{group}</h3>{names.map(name=>{const r=records.find(d=>d.name===name);return <div className="document-row" key={name}><div className="document-name"><strong>{name}</strong><small>{r?.owner||'Unassigned'}{r?.due?' · Review '+r.due:''}</small></div><span>{r?.status||'Not initialized'}{r?.due&&r.due<today?' · Review overdue':''}</span></div>})}</section>)}</section>
}
export function seedCompliance(workspace:Workspace){
 for(const [, ...names] of groups) for(const name of names) if(!workspace.documents.some(d=>d.name===name)) workspace.documents.push({id:'gov-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-'),name,group:'Registration & evidence',status:'Missing',owner:'',due:'',link:'',notes:'Verify applicability and supporting evidence before marking complete.'});
}
