// Explicit QA session is memory-only for known county storage consumers.
export class QASandboxStorage{constructor(){this.store=new Map();}getItem(k){return this.store.has(String(k))?this.store.get(String(k)):null;}setItem(k,v){this.store.set(String(k),String(v));}removeItem(k){this.store.delete(String(k));}}
export function createCountySession(mode,getPersistent){
 if(mode==='qa')return {mode,storage:new QASandboxStorage(),persistent:false};
 try{const storage=getPersistent();if(storage&&typeof storage.getItem==='function'&&typeof storage.setItem==='function'&&typeof storage.removeItem==='function')return {mode:'player',storage,persistent:true};}catch{}
 return {mode:'player',storage:new QASandboxStorage(),persistent:false};
}
export function sessionUrl(href,mode){const url=new URL(href);if(mode==='qa')url.searchParams.set('mode','qa');else url.searchParams.delete('mode');return url.href;}
