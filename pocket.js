// The phone copy of Pulse: the diary lives in this browser's own storage and never leaves the phone.
window.POCKET=true;
(()=>{let conn;const open=()=>conn||(conn=new Promise((ok,no)=>{const r=indexedDB.open('pulse',1);r.onupgradeneeded=()=>r.result.createObjectStore('docs');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}));
const mem={},subs=new Set;let loaded;const load=()=>loaded||(loaded=open().then(d=>new Promise((ok,no)=>{const c=d.transaction('docs').objectStore('docs').openCursor();c.onsuccess=()=>{const k=c.result;if(!k)return ok();mem[k.key]=k.value;k.continue()};c.onerror=()=>no(c.error)})));
const write=(path,v)=>load().then(open).then(d=>new Promise((ok,no)=>{const t=d.transaction('docs','readwrite'),s=t.objectStore('docs');v===undefined?s.delete(path):s.put(v,path);t.oncomplete=()=>{if(v===undefined)delete mem[path];else mem[path]=v;ok();subs.forEach(f=>f(path))};t.onabort=t.onerror=()=>no({code:t.error&&t.error.name==='QuotaExceededError'?'quota_exceeded':'unavailable'})}));
const watch=(pre,f,bad)=>{const go=p=>{if(!p||p===pre||p.startsWith(pre+'/'))f()};subs.add(go);load().then(()=>f(),e=>bad&&bad(e));return()=>subs.delete(go)};
const query=(p,o)=>({where:(k,op,v)=>query(p,{...o,w:[k,v]}),orderBy:(k,d)=>query(p,{...o,s:[k,d]}),limit:n=>query(p,{...o,n}),
 onSnapshot:(f,bad)=>watch(p,()=>{let l=Object.keys(mem).filter(k=>k.startsWith(p+'/')&&(!o.w||mem[k][o.w[0]]>=o.w[1]));if(o.s){const [k,d]=o.s,m=d==='desc'?-1:1;l.sort((a,b)=>mem[a][k]<mem[b][k]?-m:mem[a][k]>mem[b][k]?m:0)}if(o.n)l=l.slice(0,o.n);f({docs:l.map(k=>({id:k.slice(p.length+1),data:()=>mem[k]})),metadata:{fromCache:false}})},bad)});
const db={collection:p=>query(p,{}),doc:p=>({set:o=>write(p,JSON.parse(JSON.stringify(o))),delete:()=>write(p),onSnapshot:(f,bad)=>watch(p,()=>f({exists:!!mem[p],data:()=>mem[p],metadata:{fromCache:false}}),bad)})};
window.claude={use:async n=>{if(n==='user')return{id:async()=>'me'};if(n==='db'){await load();return db}return null}};
navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{});
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>document.documentElement.dataset.offline='ready').catch(e=>console.warn('offline copy not saved',e)));
const icon=matchMedia('(display-mode: standalone)').matches||navigator.standalone;if(!icon)addEventListener('DOMContentLoaded',()=>{const p=document.createElement('p');p.id='tohome';p.innerHTML='<b>Put Pulse on your Home Screen first.</b> Tap Share, then Add to Home Screen, and open it from there. The icon keeps its own diary.<button>Not now</button>';p.querySelector('button').onclick=()=>p.remove();document.getElementById('app').append(p)});
})();
