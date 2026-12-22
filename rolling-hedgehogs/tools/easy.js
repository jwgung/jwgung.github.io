// 1단계용: 오소리가 풀이 경로 위의 잘못된 이동을 막거나 다리 사이에 놓이는 배치
const E=require('../engine.js');
const U=[[[0,0],[1,0],[2,0],[0,1],[2,1]],[[0,0],[1,0],[0,1],[0,2],[1,2]],[[0,0],[2,0],[0,1],[1,1],[2,1]],[[0,0],[1,0],[1,1],[0,2],[1,2]]];
let s=7;const R=n=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)%n};
const pool=[],seen=new Set(),T=Date.now();
while(Date.now()-T<12000){const n=R(4),o=R(4),x=R(6),y=R(6);const u=U[o].map(p=>[p[0]+x,p[1]+y]),c=E.flat(u);if(E.blocked(c,[]))continue;
 const b=[];while(b.length<n){const p=[R(7),R(7)];if(!b.some(q=>q+''===p+''))b.push(p)}
 if(E.blocked(c,b))continue;const k=[o,x,y,b.map(p=>p.join('')).sort()].join();if(seen.has(k))continue;seen.add(k);
 const sol=E.solve(c,b);if(!sol||sol.length>10)continue;
 const use=new Set();let over=0,t=c;const visit=t=>{const X=t.map(p=>p[0]),Y=t.map(p=>p[1]);b.forEach((p,i)=>{if(p[0]>=Math.min(...X)&&p[0]<=Math.max(...X)&&p[1]>=Math.min(...Y)&&p[1]<=Math.max(...Y)){use.add(i);over++}});for(const d in E.DIR){const h=E.blocked(E.roll(t,d),b);if(h&&!h.wall)b.forEach((p,i)=>{if(h.cells.some(q=>q[0]===p[0]&&q[1]===p[1]))use.add(i)})}};
 visit(t);for(const m of sol){t=E.roll(t,m);visit(t)}
 if(use.size<n)continue;pool.push({d:sol.length,w:1,n,over,back:0,o,x,y,u,b,sol})}
const h={};pool.forEach(v=>{const k=v.d+':'+v.n;h[k]=(h[k]||0)+1});console.log(pool.length,JSON.stringify(h));require('fs').writeFileSync('pool0.json',JSON.stringify(pool));
