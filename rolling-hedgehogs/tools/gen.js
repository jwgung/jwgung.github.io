const E=require('../engine.js');
// 전체 상태 그래프(오소리 없음)를 만들고 오소리 배치마다 출구에서 거꾸로 탐색
const U=[[[0,0],[1,0],[2,0],[0,1],[2,1]],[[0,0],[1,0],[0,1],[0,2],[1,2]],[[0,0],[2,0],[0,1],[1,1],[2,1]],[[0,0],[1,0],[1,1],[0,2],[1,2]]];
const id=new Map(),S=[],adj=[],mask=[];
const bit=c=>E.ground(c).reduce((m,p)=>p[1]>=0?m|(1n<<BigInt(p[1]*7+p[0])):m,0n);
const add=c=>{const k=E.key(c);if(!id.has(k)){id.set(k,S.length);S.push(c)}return id.get(k)};
const starts=[];
U.forEach((u,o)=>{for(let y=0;y<7;y++)for(let x=0;x<7;x++){const c=E.flat(u.map(p=>[p[0]+x,p[1]+y]));if(!E.blocked(c,[]))starts.push([add(c),o,x,y,u.map(p=>[p[0]+x,p[1]+y])])}});
for(let i=0;i<S.length;i++){adj[i]=[];mask[i]=bit(S[i]);if(E.won(S[i]))continue;for(const d in E.DIR){const t=E.roll(S[i],d);if(!E.blocked(t,[]))adj[i].push(add(t))}}
const goals=S.map((c,i)=>E.won(c)?i:-1).filter(i=>i>=0);
adj.forEach((a,i)=>a.forEach(n=>{if(!adj[n].includes(i))adj[n].push(i)}));
console.error('states',S.length,'starts',starts.length,'goals',goals.length);
const lo=mask.map(m=>Number(m&0xffffffn)),hi=mask.map(m=>Number(m>>24n)); 
const dist=new Int16Array(S.length),ways=new Float64Array(S.length),q=new Int32Array(S.length);
function bfs(bl,bh){dist.fill(-1);ways.fill(0);let h=0,t=0;for(const g of goals){dist[g]=0;ways[g]=1;q[t++]=g}
 while(h<t){const s=q[h++];for(const n of adj[s]){if((lo[n]&bl)||(hi[n]&bh))continue;if(dist[n]<0){dist[n]=dist[s]+1;q[t++]=n}if(dist[n]===dist[s]+1)ways[n]+=ways[s]}}return t}
let seed=+process.argv[4]||20261222;const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cut=b=>{let l=0,h=0;for(const c of b)c<24?l|=1<<c:h|=1<<(c-24);return[l,h]};
const BANDS=[[3,10,[0,1,2,3]],[10,14,[2,3]],[15,20,[3,5]],[21,31,[3,5]],[32,99,[5,6]]];
const pool=BANDS.map(()=>new Map());
const ONLY=process.argv[3];const T0=Date.now(),LIM=(+process.argv[2]||60)*1000;let tries=0;
while(Date.now()-T0<LIM){tries++;
 const lv=ONLY?+ONLY:[0,0,1,2,3,4,4,4][Math.floor(rnd()*8)],[a,z,ns]=BANDS[lv],n=ns[Math.floor(rnd()*ns.length)];
 const b=new Set();while(b.size<n)b.add(Math.floor(rnd()*49));const B=[...b];const[l,h]=cut(B);bfs(l,h);
 const c=starts.filter(s=>{const d=dist[s[0]];return d>=a&&d<=z&&!(lo[s[0]]&l)&&!(hi[s[0]]&h)});if(!c.length)continue;
 c.sort((p,q)=>dist[q[0]]-dist[p[0]]);const s=lv>3?c[0]:c[Math.floor(rnd()*c.length)];
 const d=dist[s[0]],w=ways[s[0]];if(lv>0&&w>(lv>2?2:3))continue;
 // 모든 오소리가 최단 길이에 영향을 주는 배치만 사용
 let need=true,over=0;const D=[];for(const r of B){const[l2,h2]=cut(B.filter(v=>v!==r));bfs(l2,h2);D.push(dist[s[0]]);if(lv?dist[s[0]]>=d:(dist[s[0]]>=d&&ways[s[0]]<=w)){need=false;break}}
 if(!need)continue;
 // 풀이 중 오소리를 다리 사이에 두는 횟수
 const bad=B.map(v=>[v%7,Math.floor(v/7)]);const sol=E.solve(S[s[0]],bad);if(sol.length!==d)throw 1;
 let t=S[s[0]],back=0;for(const m of sol){t=E.roll(t,m);if(m==='D')back++;const xs=t.map(p=>p[0]),ys=t.map(p=>p[1]);if(bad.some(p=>p[0]>=Math.min(...xs)&&p[0]<=Math.max(...xs)&&p[1]>=Math.min(...ys)&&p[1]<=Math.max(...ys)))over++}
 pool[lv].set(B.sort().join()+'|'+s[0],{d,w,n,over,back,o:s[1],x:s[2],y:s[3],u:s[4],b:bad,sol});
}
console.error('tries',tries,pool.map(p=>p.size));
pool.forEach((p,i)=>{const h={};for(const v of p.values())h[v.d]=(h[v.d]||0)+1;console.error(i+1,JSON.stringify(h))});
require('fs').writeFileSync('part'+(ONLY||'x')+'.json',JSON.stringify(ONLY?[...pool[+ONLY].values()]:pool.map(p=>[...p.values()])));
