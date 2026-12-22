// 단계마다 60개씩 300개 선별: 첫 60문제는 유지하고 서로 비슷하지 않은 배치를 고른다
const fs=require('fs'),E=require('../engine.js'),J=f=>JSON.parse(fs.readFileSync(f));
const U=[[[0,0],[1,0],[2,0],[0,1],[2,1]],[[0,0],[1,0],[0,1],[0,2],[1,2]],[[0,0],[2,0],[0,1],[1,1],[2,1]],[[0,0],[1,0],[1,1],[0,2],[1,2]]];
const PER=60,old=J('puzzles.json'),enc=v=>`${v.o}${v.x}${v.y} ${v.b.map(p=>p.join('')).sort().join(' ')} ${v.d}`.replace('  ',' ');
const dec=t=>{const a=t.split(' '),[o,x,y]=[...a[0]].map(Number),d=+a.pop();return {o,x,y,d,n:a.length-1,b:a.slice(1).map(s=>[+s[0],+s[1]]),over:0,w:1,sol:E.solve(E.flat(U[o].map(p=>[p[0]+x,p[1]+y])),a.slice(1).map(s=>[+s[0],+s[1]]))}};
const range=[[3,10],[10,14],[15,20],[21,31],[32,78]],out=[],all=[];
const sim=(a,b)=>{const s=new Set(a.b.map(p=>p+''));const c=b.b.filter(p=>s.has(p+'')).length/Math.max(1,a.b.length,b.b.length);return c+(a.o===b.o?.2:0)+(a.x===b.x&&a.y===b.y?.3:0)+(a.sol.slice(0,8)===b.sol.slice(0,8)?.5:0)+(a.sol.slice(-10)===b.sol.slice(-10)?.2:0)};
range.forEach(([lo,hi],l)=>{const got=old.slice(l*12,l*12+12).map(dec),have=new Set(got.map(enc));
 let pool=l?J(`part${l}.json`):J('pool0.json').filter(v=>v.n>0);pool=pool.filter(v=>!have.has(enc(v)));
 const by={};pool.forEach(v=>(by[v.d]=by[v.d]||[]).push(v));const cap=l<4?400:90;for(const k in by)by[k]=by[k].slice(0,cap);
 const cand=Object.values(by).flat().map(v=>({v,s:Math.max(0,...got.map(o=>sim(o,v)))}));
 const count={};got.forEach(v=>count[v.d]=(count[v.d]||0)+1);const quota=d=>l<4?Math.ceil(PER/(hi-lo+1))+2:(d<=55?3:1);
 while(got.length<PER){let best=null,bs=9;for(const c of cand){if(c.used||(count[c.v.d]||0)>=quota(c.v.d))continue;const s=c.s-Math.min(c.v.over,3)*.05;if(s<bs){bs=s;best=c}}
  if(!best){for(const c of cand)if(!c.used&&c.s<bs){bs=c.s;best=c}}
  best.used=1;got.push(best.v);count[best.v.d]=(count[best.v.d]||0)+1;for(const c of cand){const s=sim(best.v,c.v);if(s>c.s)c.s=s}}
 got.sort((a,b)=>a.d-b.d||a.n-b.n);if(!l){const f=old.slice(0,3);got.sort((a,b)=>{const i=f.indexOf(enc(a)),j=f.indexOf(enc(b));return (i<0?9:i)-(j<0?9:j)})}
 out.push(...got)});
const codes=out.map(enc);let bad=0;out.forEach(v=>{const c=E.flat(U[v.o].map(p=>[p[0]+v.x,p[1]+v.y]));const s=E.solve(c,v.b);if(!s||s.length!==v.d||v.b.length===4||E.blocked(c,v.b))bad++});
const h={};out.forEach(v=>h[v.n]=(h[v.n]||0)+1);const OLD=old.map(c=>codes.indexOf(c));
console.log(codes.length,'unique',new Set(codes).size,'bad',bad,'badgers',h,'old kept',OLD.every(i=>i>=0));[0,1,2,3,4].forEach(l=>console.log(l+1,out.slice(l*60,l*60+60).map(v=>v.d).join(' ')));
const T='/mnt/project-files/rolling-hedgehogs/puzzles.js';let s=fs.readFileSync(T,'utf8');const rows=[];for(let i=0;i<codes.length;i+=5)rows.push("  '"+codes.slice(i,i+5).join("', '")+"'");
s=s.replace(/^\/\/.*\n/,"// 문제 300개(단계마다 60개). 형식: '조각방향·조각x·조각y [오소리xy ...] 최단횟수'\n").replace(/const PUZZLES=\[[\s\S]*?\n\]/,'const PUZZLES=[\n'+rows.join(',\n')+'\n]');
s=s.replace(/^const FIRST60=.*\n/m,'').replace("if(typeof module","const FIRST60=["+OLD.join()+"]; // 첫 버전 60문제의 새 번호(예전 기록 변환용)\nif(typeof module");
fs.writeFileSync(T,s);
