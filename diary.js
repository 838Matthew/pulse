// Pulse's memory. Everything he logs is one small private document under data/users/<his id>/, which only he can read.
// Numbers are added up here, by code. Nothing in this file guesses.
window.Diary=(()=>{
const pad=n=>String(n).padStart(2,'0'),key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>key(new Date()),back=(n,from)=>{const d=from?new Date(from+'T12:00'):new Date();d.setHours(12);d.setDate(d.getDate()-n);return key(d)};
const LISTS=['diary','about','advice'],data={diary:{},about:{},advice:{}},dirty={},failed=new Map,seen={},subs=[];
let db=null,uid=null,set={},setKnown=false,state='opening',note='',chain={},stamp=0,cache={};
const tell=()=>{cache={};for(const f of subs)f()};
const path=(l,id)=>'data/users/'+uid+'/lists/'+l+(id?'/'+id:'');
const newId=()=>Date.now().toString(36)+(stamp++%1296).toString(36).padStart(2,'0')+Math.random().toString(36).slice(2,5);
const wait=ms=>new Promise(r=>setTimeout(r,ms));

// one write at a time for each document; one quiet retry; a write that fails is kept here and can be tried again
function write(doc,run){const k=doc;dirty[k]=(dirty[k]||0)+1;
 const job=async()=>{if(!db){failed.set(k,run);return}try{await run()}catch(e){if(e&&e.code==='unavailable'){await wait(700+Math.random()*900);await run()}else throw e}failed.delete(k)};
 return chain[k]=(chain[k]||Promise.resolve()).then(job).catch(e=>{failed.set(k,run);note=e&&e.code==='quota_exceeded'?'Pulse is full, so new things are not being saved.':'';console.warn('not saved',e&&e.code)}).then(()=>{dirty[k]--;tell()})}
const put=(l,o)=>{data[l][o.id]=o;const {id,...body}=o;write(l+'/'+id,()=>db.doc(path(l,id)).set(body));tell();return o};
const drop=(l,id)=>{const o=data[l][id];delete data[l][id];gone.add(l+'/'+id);write(l+'/'+id,()=>db.doc(path(l,id)).delete());tell();return o};
const gone=new Set;

function listen(l,q){seen[l]=false;q.onSnapshot(s=>{const n={};for(const d of s.docs){const k=l+'/'+d.id;if(gone.has(k)&&!(data[l][d.id]))continue;n[d.id]=dirty[k]||failed.has(k)?data[l][d.id]||{id:d.id,...d.data()}:{id:d.id,...d.data()}}
   for(const id in data[l])if(!n[id]&&(dirty[l+'/'+id]||failed.has(l+'/'+id)))n[id]=data[l][id];
   data[l]=n;if(!s.metadata.fromCache)seen[l]=true;settle();tell()},e=>{state='lost';console.warn('diary closed',e&&e.code);tell()})}
let timer;const settle=()=>{if(state!=='lost'&&LISTS.every(l=>seen[l])&&setKnown){state='ready';clearTimeout(timer)}};
async function open(){if(!window.claude||!claude.use){state='off';tell();return}
 timer=setTimeout(()=>{if(state==='opening'){state='slow';tell()}},10000);
 const [d,u]=await Promise.all([claude.use('db'),claude.use('user')]).catch(()=>[null,null]);uid=u?await u.id():null;
 if(!d||!uid){clearTimeout(timer);state='off';tell();return}
 db=d;
 listen('diary',db.collection(path('diary')).where('day','>=',back(120)).orderBy('day','desc').limit(1000));
 listen('about',db.collection(path('about')).limit(300));listen('advice',db.collection(path('advice')).orderBy('at','desc').limit(80));
 db.doc('data/users/'+uid+'/settings').onSnapshot(s=>{if(!dirty.settings&&!failed.has('settings'))set={...(s.data()||{})};if(!s.metadata.fromCache){setKnown=true;settle()}tell()},()=>{state='lost';tell()});
 retry()}
function retry(){if(!db)return;const f=[...failed];failed.clear();for(const [k,run] of f)write(k,run)}
addEventListener('online',retry);

const byTime=(a,b)=>a.at-b.at,all=()=>cache.all||(cache.all=Object.values(data.diary).sort(byTime)),of=day=>{const c=cache.days||(cache.days=all().reduce((m,e)=>((m[e.day]=m[e.day]||[]).push(e),m),{}));return c[day]||[]};
const EAT=e=>e.kind==='food'||e.kind==='drink';
function sum(day){const l=of(day),t={day,n:l.length,p:0,k:0,ml:0,meals:0,km:0,min:0,moves:[],sleep:null,kg:null,steps:null};
 for(const e of l){if(EAT(e)){t.p+=e.p||0;t.k+=e.k||0;if(!e.alc)t.ml+=e.ml||0;if(e.kind==='food')t.meals++}else if(e.kind==='move'){t.moves.push(e);t.km+=e.km||0;t.min+=e.min||0}else if(e.kind==='sleep')t.sleep=(t.sleep||0)+(e.h||0);else if(e.kind==='weight')t.kg=e.kg;else if(e.kind==='steps')t.steps=Math.max(t.steps||0,e.steps||0)}
 t.p=Math.round(t.p);t.k=Math.round(t.k);return t}
const weights=()=>all().filter(e=>e.kind==='weight'&&e.kg>0);
// how far he has come from his first weight to his goal: 0 to 1. This is what reshapes the paper man
function shape(){const w=weights();if(!w.length||!set.goalKg)return 0;const a=set.startKg||w[0].kg,z=set.goalKg,n=w[w.length-1].kg;return a-z<.5?0:Math.min(1,Math.max(0,(a-n)/(a-z)))}
function saveSet(patch){set={...set,...patch};for(const k in set)if(set[k]==null||set[k]==='')delete set[k];const run=async()=>{if(!setKnown)throw{code:'unread'};await db.doc('data/users/'+uid+'/settings').set({...set})};write('settings',run);tell()}
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
// what he usually has around this hour, most often first
function usual(hour){const n={};for(const e of all())if(EAT(e)&&e.art&&e.src==='tap'){const h=new Date(e.at).getHours(),d=Math.min(Math.abs(h-hour),24-Math.abs(h-hour));if(d<3)n[e.art]=(n[e.art]||0)+1}return Object.keys(n).filter(k=>n[k]>1).sort((a,b)=>n[b]-n[a])}
// moving entries between his phone and Claude: plain text he copies and pastes himself. Adding the same text twice changes nothing
const KINDS=['food','drink','move','weight','sleep','steps','note'],LEN={name:240,art:8,src:12,about:90};
function pack(since=0){return'PULSE1:'+JSON.stringify({diary:all().filter(e=>Math.max(e.made||0,e.at)>since),about:Object.values(data.about).filter(e=>e.at>since)})}
function merge(text){const m=/PULSE1:\s*(\{[\s\S]*\})/.exec(text);if(!m)return null;let j;try{j=JSON.parse(m[1])}catch(e){return null}const added=[];
 for(const e of (Array.isArray(j.diary)?j.diary:[]).slice(0,3000)){if(!e||!KINDS.includes(e.kind)||!/^[a-z0-9]{6,24}$/.test(e.id||'')||!/^\d{4}-\d\d-\d\d$/.test(e.day)||!Number.isFinite(e.at))continue;const h=data.diary[e.id];if(h&&!(h.wait&&!e.wait))continue;
  const o={id:e.id,kind:e.kind,day:e.day,at:e.at};for(const k in LEN)if(typeof e[k]==='string')o[k]=e[k].slice(0,LEN[k]);for(const k of ['p','k','ml','km','min','kg','h','steps','made'])if(Number.isFinite(e[k])&&e[k]>=0)o[k]=e[k];for(const k of ['est','alc','wait'])if(typeof e[k]==='boolean')o[k]=e[k];added.push(put('diary',o))}
 let facts=0;for(const a of (Array.isArray(j.about)?j.about:[]).slice(0,300))if(a&&typeof a.text==='string'&&a.text.trim()&&!Object.values(data.about).some(f=>f.text.toLowerCase()===a.text.trim().toLowerCase())){put('about',{id:newId(),at:Date.now(),text:a.text.trim().slice(0,240),src:'you'});facts++}
 return{added,facts}}
return{open,pack,merge,retry,today,back,of,sum,all,weights,shape,usual,mean,saveSet,on:f=>subs.push(f),
 add:o=>put('diary',{id:newId(),day:today(),at:Date.now(),...o}),change:(id,p)=>data.diary[id]&&put('diary',{...data.diary[id],...p}),remove:id=>drop('diary',id),
 learn:(text,src)=>{const t=String(text).trim().slice(0,240);if(!t||Object.values(data.about).some(f=>f.text.toLowerCase()===t.toLowerCase()))return null;return put('about',{id:newId(),at:Date.now(),text:t,src})},
 fix:(id,text)=>data.about[id]&&put('about',{...data.about[id],text:String(text).trim().slice(0,240),src:'you'}),forget:id=>drop('about',id),
 advise:text=>put('advice',{id:newId(),at:Date.now(),day:today(),text:String(text).slice(0,240),result:null}),score:(id,result)=>data.advice[id]&&put('advice',{...data.advice[id],result}),
 get about(){return Object.values(data.about).sort(byTime)},get advice(){return Object.values(data.advice).sort(byTime)},get set(){return set},
 get state(){return state},get canSet(){return setKnown||!db},get unsaved(){return failed.size},get note(){return note}}
})();
