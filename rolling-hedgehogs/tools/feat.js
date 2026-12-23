// 각 문제의 풀이 특징: L 길이, over 오소리를 다리 사이에 둔 횟수, down 출구 반대로 가는 횟수, dec 갈림길 수, rep 같은 자리 재방문 비율
const E=require('../engine.js'),{PUZZLES}=require('./puzzles380.js');
const foot=c=>E.ground(c).map(p=>p[0]+','+p[1]).sort().join(' ');
module.exports=PUZZLES.map((p,i)=>{let c=E.flat(p.cells);const sol=E.solve(c,p.bad),vis=[E.key(c)],box=[];let over=0,down=0,dec=0,prev=null;const used=new Set();
 for(const m of sol){const opt=Object.keys(E.DIR).filter(d=>d!==E.BACK[prev]&&!E.blocked(E.roll(c,d),p.bad)).length;if(opt>1)dec++;
  c=E.roll(c,m);prev=m;vis.push(E.key(c));if(m==='D')down++;const g=new Set(foot(c).split(' ')),xs=c.map(q=>q[0]),ys=c.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const u=p.bad.filter(b=>b[0]>=x0&&b[0]<=x1&&b[1]>=y0&&b[1]<=y1);if(u.length)over++;u.forEach(b=>used.add(b+''));box.push([x0,y0,x1,y1].join())}
 const seen=new Set([vis[0]]);let q=[E.flat(p.cells)];while(q.length){const n=[];for(const s of q){if(E.won(s))continue;for(const d in E.DIR){const t=E.roll(s,d);if(E.blocked(t,p.bad))continue;const k=E.key(t);if(!seen.has(k)){seen.add(k);n.push(t)}}}q=n}
 return {i,id:p.id,L:sol.length,n:p.bad.length,over,down,dec,rep:1-new Set(box).size/box.length,states:seen.size,vis,sol}});
if(require.main===module){const F=module.exports,av=(a,f)=>(a.reduce((s,v)=>s+f(v),0)/a.length).toFixed(2);
 for(const [a,b] of [[3,7],[8,11],[12,16],[17,22],[23,31],[32,45],[46,99]]){const g=F.filter(v=>v.L>=a&&v.L<=b);console.log(a,b,'n',g.length,'over',av(g,v=>v.over),'down',av(g,v=>v.down),'dec',av(g,v=>v.dec),'rep',av(g,v=>v.rep),'states',av(g,v=>v.states))}
 const jac=(a,b)=>{const s=new Set(a.vis);const c=b.vis.filter(k=>s.has(k)).length;return c/Math.min(a.vis.length,b.vis.length)};let near=0;F.forEach((v,i)=>{if(F.some((w,j)=>j!==i&&jac(v,w)>=.6))near++});console.log('puzzles sharing >=60% of route with another:',near)}
