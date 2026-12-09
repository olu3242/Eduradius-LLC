export const proposalTemplates=[
 {id:'rfp',title:'Request for Proposal (RFP)',sections:['Executive summary','Understanding of requirements','Technical approach','Delivery plan','Personnel and qualifications','Past performance','Pricing','Compliance matrix','Exceptions and assumptions']},
 {id:'rfq',title:'Request for Quotation (RFQ)',sections:['Solicitation reference','Scope and deliverables','Itemized pricing','Delivery schedule','Terms and assumptions','Required representations']},
 {id:'rfi',title:'Request for Information (RFI)',sections:['Company overview','Relevant capabilities','Response to agency questions','Technical considerations','Evidence and references']},
 {id:'teaming',title:'Prime contractor teaming',sections:['Company overview','Proposed workshare','Capabilities','Relevant experience','Dependencies and exclusions']},
 {id:'sow',title:'Statement of Work',sections:['Objectives','Scope','Deliverables','Acceptance criteria','Milestones','Responsibilities','Change control']}
] as const;
export function proposalDraft(id:string,agency:string,reference:string){
 const template=proposalTemplates.find(t=>t.id===id);if(!template)throw Error('Unknown template');
 return ['DRAFT — FOR REVIEW',template.title,'Agency: '+agency,'Solicitation: '+reference,'Follow the actual solicitation instructions; this template does not establish compliance.',...template.sections.map(s=>s+'\n[Complete using verified evidence and solicitation requirements]')].join('\n\n');
}
