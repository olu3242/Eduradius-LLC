export type Notice={jurisdiction:'local'|'state'|'federal';agency:string;reference:string;title:string;sourceUrl:string;description:string;deadline:string|null};
export function normalizeNotice(n:Notice):Notice{
 if(!['local','state','federal'].includes(n.jurisdiction))throw Error('Invalid jurisdiction');
 const agency=n.agency.trim(),reference=n.reference.trim(),title=n.title.trim();
 if(!agency||!reference||!title)throw Error('Agency, reference and title required');
 const url=new URL(n.sourceUrl);if(url.protocol!=='https:'||url.username||url.password)throw Error('HTTPS source required');
 if(n.deadline&&(!/^\d{4}-\d{2}-\d{2}$/.test(n.deadline)||!Number.isFinite(Date.parse(n.deadline))||new Date(n.deadline).toISOString().slice(0,10)!==n.deadline))throw Error('Invalid deadline');
 return {...n,agency,reference,title,sourceUrl:url.href,description:n.description.trim()};
}
export function noticeKey(n:Notice){return JSON.stringify([n.jurisdiction,n.agency.trim().toLowerCase(),n.reference.trim().toLowerCase()])}
const topics=['artificial intelligence','AI governance','automation','software development','systems integration','data analytics','cybersecurity','training','modernization'];
export function assessNotice(n:Notice,today:string){
 const body=(n.title+' '+n.description).toLowerCase();
 const matches=topics.filter(t=>body.includes(t.toLowerCase()));
 return {matches,deadlineState:!n.deadline?'unknown':n.deadline<today?'past-date':'review',recommendation:matches.length?'Review technical fit':'Review relevance',eligibility:'Unverified',mode:'keyword-screening' as const};
}
