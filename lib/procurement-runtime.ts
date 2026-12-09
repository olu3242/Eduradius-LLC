import {validateNotices} from './procurement-validation';
import {assessNotice,noticeKey,type Notice} from './procurement-intelligence';
export type ScreeningResult={key:string;sourceUrl:string;assessment:ReturnType<typeof assessNotice>};
export function runScreening(input:unknown,today:string):ScreeningResult[]{
 return validateNotices(input).map(n=>({key:noticeKey(n),sourceUrl:n.sourceUrl,assessment:assessNotice(n,today)}));
}
export function mergeNotices(existing:Notice[],incoming:unknown){
 const map=new Map(validateNotices(existing).map(n=>[noticeKey(n),n]));
 for(const n of validateNotices(incoming)){const key=noticeKey(n);if(!map.has(key))map.set(key,n)}
 return validateNotices([...map.values()]);
}
