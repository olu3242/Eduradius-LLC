import {requireOwner} from '../../../../lib/server/access';
import {crossSiteRejection,json} from '../../../../lib/server/http';
import {normalizeNotice,noticeKey,type Notice} from '../../../../lib/procurement-intelligence';
export const dynamic='force-dynamic';
export async function POST(request:Request){
 const rejected=await crossSiteRejection(request);if(rejected)return rejected;
 const access=await requireOwner(request);if(!access.ok)return access.response;
 const key=process.env.SAM_API_KEY;if(!key)return json({error:'SAM.gov integration is not configured.'},503);
 const now=new Date(),from=new Date(now.getTime()-7*86400000);
 const fmt=(d:Date)=>[String(d.getUTCMonth()+1).padStart(2,'0'),String(d.getUTCDate()).padStart(2,'0'),d.getUTCFullYear()].join('/');
 const url=new URL('https://api.sam.gov/opportunities/v2/search');
 url.search=new URLSearchParams({api_key:key,postedFrom:fmt(from),postedTo:fmt(now),limit:'100',offset:'0'}).toString();
 try{
 const response=await fetch(url,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000)});
 if(!response.ok)return json({error:'SAM.gov request failed.',providerStatus:response.status},502);
 const data=await response.json() as {opportunitiesData?:unknown[],totalRecords?:number};
 if(!Array.isArray(data.opportunitiesData))return json({error:'Unexpected SAM.gov response.'},502);
 const notices=new Map<string,Notice>();let skipped=0;
 for(const raw of data.opportunitiesData.slice(0,100)){
 try{const n=raw as Record<string,unknown>;if(typeof n.noticeId!=='string'||!/^[a-zA-Z0-9-]{1,100}$/.test(n.noticeId)||typeof n.title!=='string'||typeof n.fullParentPathName!=='string')throw Error('Missing fields');
 const deadline=typeof n.responseDeadLine==='string'&&/^\d{4}-\d{2}-\d{2}/.test(n.responseDeadLine)?n.responseDeadLine.slice(0,10):null;
 const notice=normalizeNotice({jurisdiction:'federal',agency:n.fullParentPathName,reference:typeof n.solicitationNumber==='string'&&n.solicitationNumber.trim()?n.solicitationNumber:n.noticeId,title:n.title,sourceUrl:'https://sam.gov/opp/'+n.noticeId+'/view',description:'',deadline});notices.set(noticeKey(notice),notice);
 }catch{skipped++}}
 return json({notices:[...notices.values()],skipped,totalRecords:data.totalRecords??null,partial:true,source:'SAM.gov',retrievedAt:now.toISOString()});
 }catch{return json({error:'SAM.gov connection unavailable.'},502)}
}
