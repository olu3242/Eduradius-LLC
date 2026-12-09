import {normalizeNotice,noticeKey,type Notice} from './procurement-intelligence';
export function validateNotices(input:unknown):Notice[]{
 if(!Array.isArray(input)||input.length>500)throw Error('Expected at most 500 notices');
 const keys=new Set<string>();
 return input.map(raw=>{
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Invalid notice');
 const n=raw as Record<string,unknown>;
 for(const k of ['jurisdiction','agency','reference','title','sourceUrl','description'])if(typeof n[k]!=='string'||(n[k] as string).length>(k==='description'?20000:2048))throw Error('Invalid notice field: '+k);
 if(n.deadline!==null&&typeof n.deadline!=='string')throw Error('Invalid deadline');
 const clean=normalizeNotice({jurisdiction:n.jurisdiction as Notice['jurisdiction'],agency:n.agency as string,reference:n.reference as string,title:n.title as string,sourceUrl:n.sourceUrl as string,description:n.description as string,deadline:n.deadline as string|null});
 const key=noticeKey(clean);if(keys.has(key))throw Error('Duplicate solicitation reference');keys.add(key);return clean;
 });
}
