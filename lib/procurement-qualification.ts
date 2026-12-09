export const factors=[['technical',25],['eligibility',20],['experience',15],['capacity',15],['commercial',10],['strategy',10],['timeline',5]] as const;
export type Factor=typeof factors[number][0];
export type Assessment={eligibility:'unknown'|'passed'|'failed';scores:Partial<Record<Factor,number>>;evidence:string};
export function qualify(a:Assessment){
 if(!['unknown','passed','failed'].includes(a.eligibility))throw Error('Invalid eligibility');
 for(const [k] of factors){const v=a.scores[k];if(v!==undefined&&(!Number.isFinite(v)||v<0||v>100))throw Error('Invalid score')}
 const complete=factors.every(([k])=>a.scores[k]!==undefined);
 const score=complete?factors.reduce((s,[k,w])=>s+w*(a.scores[k]??0)/100,0):null;
 const recommendation=a.eligibility==='failed'?'No-bid':a.eligibility!=='passed'||!a.evidence.trim()?'Eligibility review':score===null?'Assessment incomplete':score>=85?'High priority':score>=70?'Detailed review':score>=50?'Consider teaming':'Low priority';
 return {score,recommendation,mode:'owner-assessed' as const};
}
