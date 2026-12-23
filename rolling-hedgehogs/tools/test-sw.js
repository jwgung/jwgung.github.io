// 서비스 워커 검사: node tools/test-sw.js <배포된 폴더>. 설치, 오프라인, 버전 교체를 모의로 확인한다
const fs=require('fs'),path=require('path'),vm=require('vm'),D=path.resolve(process.argv[2]);const O='https://x.test',B=O+'/rolling-hedgehogs/';
let pass=0,fail=0,online=true,edit=s=>s;const ok=(n,c)=>{c?pass++:(fail++,console.log('FAIL',n))},store=new Map([['plate-calendar-1',new Map()]]);
const abs=u=>new URL(typeof u==='string'?u:u.url,B).href;
class Req{constructor(u,o={}){this.url=abs(u);this.method='GET';this.mode=o.mode||'no-cors'}}
const fetch_=async u=>{if(!online)throw new TypeError('offline');const p=new URL(abs(u)).pathname.replace('/rolling-hedgehogs/','')||'index.html',f=path.join(D,p);return fs.existsSync(f)?new Response(edit(fs.readFileSync(f),p)):new Response('',{status:404})};
const cache=m=>({put:async(k,r)=>void m.set(abs(k),r),addAll:async l=>{for(const q of l){const r=await fetch_(q);if(!r.ok)throw Error('404 '+q.url);m.set(abs(q),r)}}});
const caches={open:async n=>(store.has(n)||store.set(n,new Map()),cache(store.get(n))),keys:async()=>[...store.keys()],delete:async n=>store.delete(n),match:async(k,o)=>store.get(o.cacheName)?.get(abs(k))?.clone()};
const boot=()=>{const on={},self={addEventListener:(t,f)=>on[t]=f,skipWaiting:async()=>{},clients:{claim:async()=>{}}};vm.runInNewContext(edit(fs.readFileSync(path.join(D,'sw.js')),'sw.js').toString(),{self,caches,fetch:fetch_,Request:Req,URL,location:{href:B+'sw.js',origin:O},setTimeout,Promise,Error});
 const run=async t=>{let p;on[t]({waitUntil:q=>p=q});await p};return {install:()=>run('install'),activate:()=>run('activate'),get:async(u,mode)=>{let p;on.fetch({request:new Req(u,{mode}),respondWith:q=>p=q});return p?await p:null}}};
(async()=>{const html=fs.readFileSync(path.join(D,'index.html'),'utf8'),V=html.match(/game\.js\?v=(\w+)/)[1],need=[...html.matchAll(/(?:src|href)="([\w./?=-]+)"/g),...html.matchAll(/url\(([\w./?=-]+)\)/g)].map(m=>m[1]).filter(u=>!/apple-touch/.test(u)).concat('hogs.webp?v='+V,'mom.webp?v='+V);
 const a=boot();await a.install();await a.activate();online=false;const p=await a.get('./','navigate');ok('page offline',(await p.text())===html);ok('page offline with query',(await(await a.get('./?r=1','navigate')).text())===html);
 for(const u of need){const r=await a.get(u).catch(()=>null);ok('offline '+u,r&&r.ok&&(await r.arrayBuffer()).byteLength>0)}
 online=true;ok('other page not handled',(await a.get('README.md','navigate'))===null);
 const next=(b,f)=>/html|sw\.js/.test(f)?Buffer.from(b.toString().replaceAll(V,'newer123')):b;
 edit=(b,f)=>f==='sw.js'?next(b,f):b;let threw=false;const mid=boot();await mid.install().catch(()=>threw=true);ok('half deployed: not installed',threw);online=false;ok('old version still offline',(await(await a.get('./','navigate')).text())===html);
 online=true;edit=next;const b=boot();await b.install();await b.activate();ok('old cache removed, other app kept',[...store.keys()].sort().join()==='plate-calendar-1,rolling-hedgehogs-newer123');online=false;ok('new page offline',(await(await b.get('./','navigate')).text()).includes('newer123'));
 console.log('pass',pass,'fail',fail);process.exit(fail?1:0)})();
