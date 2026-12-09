export const integrations=[
 ['INT-01','SAM.gov','Federal opportunity discovery','SAM_API_KEY','Server configuration; live verification pending'],
 ['INT-02','Vercel AI Gateway','AI procurement intelligence','AI_GATEWAY_MODEL; AI_GATEWAY_API_KEY or VERCEL_OIDC_TOKEN; PROCUREMENT_AI_ENABLED','Model catalog verified; runtime pending'],
 ['INT-03','PostgreSQL','Persistent storage','DATABASE_URL','Existing architecture; environment verification pending'],
 ['INT-04','Workspace authentication','Owner access','WORKSPACE_AUTH_MODE; WORKSPACE_ACCESS_TOKEN','Existing architecture; environment verification pending'],
 ['INT-05','Vercel','Hosting','Project and team identifiers','Existing preview deployment'],
 ['INT-06','GitHub','Source control','Repository and branch','Existing repository'],
 ['INT-07','Bexar County','Local procurement','Supplier ID; authorized source access','Manual intake'],
 ['INT-08','City of San Antonio','Municipal procurement','Supplier account reference','Manual intake'],
 ['INT-09','Texas ESBD','State opportunities','Approved ingestion method','Manual intake'],
 ['INT-10','Texas SmartBuy / CMBL','State registration','Supplier registration reference','Unverified'],
 ['INT-11','Texas DIR','Technology contracting','Contract or teaming reference if applicable','Unverified'],
 ['INT-12','Email provider','Notifications','Provider; verified sender; server credential','Provider selection pending'],
 ['INT-13','Private document storage','Evidence','Approved restricted storage location','Provider selection pending'],
 ['INT-14','Scheduler','Agent execution','Schedule; server authorization configuration','Not implemented'],
 ['INT-15','USAspending.gov','Award intelligence','Approved API access method','Not implemented'],
 ['INT-16','SBA','Small business programs','Certification references if applicable','Unverified'],
 ['INT-17','GSA eBuy','Federal opportunities','Eligible contract and authorized access','Future'],
 ['INT-18','Grants.gov','Grant discovery','Approved source access','Optional']
] as const;
export function IntegrationView(){
 return <section className="panel form-panel"><h2>Integration and configuration center</h2><p>Central inventory only. Statuses describe implementation, not live credential checks. Never enter API keys, passwords, tax IDs or database connection strings into workspace notes. Configure secrets directly in the approved provider dashboard.</p><p><a href="https://vercel.com/eduradiusllc/eduradius/settings/environment-variables" target="_blank" rel="noreferrer">Vercel environment settings</a></p>{integrations.map(([id,name,purpose,required,status])=><div className="document-row" key={id}><div className="document-name"><strong>{id} — {name}</strong><small>{purpose}</small><small>Required configuration: {required}</small><small>{status}</small></div></div>)}</section>
}
