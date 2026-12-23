// 380문제에서 50문제 선별: 풀이 경로가 서로 겹치지 않고, 제자리 반복이 적고, 다리 사이로 지나가는 풀이를 우선한다
const fs=require('fs'),F=require('./feat.js');
const BAND=[[3,8],[9,13],[14,19],[20,26],[27,38]],PER=10;
const share=(a,b)=>{const s=new Set(a.vis);return b.vis.filter(k=>s.has(k)).length/Math.min(a.vis.length,b.vis.length)};
const qual=(v,l)=>v.rep*2.5-Math.min(v.over/v.L,.4)*(l?1:.3)-Math.min(v.dec/v.L,.8)*.3-(l>1?Math.min(v.down/v.L,.2)*.8:0);
const cand=BAND.map(([a,b],l)=>F.filter(v=>v.L>=a&&v.L<=b&&v.rep<=.2&&(l?v.n>=2&&v.over>0:1)));
console.log('cand',cand.map(c=>c.length).join());
const M=new Map(),sh=(a,b)=>{const k=a.i<b.i?a.i*1e3+b.i:b.i*1e3+a.i;if(!M.has(k))M.set(k,share(a,b));return M.get(k)};
let R=1;const rnd=()=>(R=(R*48271)%2147483647)/2147483647;
const bads=v=>v.id.split(' ').slice(1,-1);
const pair=(a,b)=>{const s=sh(a,b),B=new Set(bads(a)),c=bads(b).filter(k=>B.has(k)).length/Math.max(1,Math.min(a.n,b.n));return Math.max(0,s-.35)**2*6+c*c*.25+(a.id.slice(0,3)===b.id.slice(0,3)?1.5:0)+(a.id[0]===b.id[0]?.01:0)};
// 단계마다 길이 5구간에 2문제씩. 첫 문제는 오소리 없는 연습 문제로 고정
const slot=(v,l)=>Math.min(4,Math.floor((v.L-BAND[l][0])/((BAND[l][1]-BAND[l][0]+1)/5)));
const G=[];cand.forEach((c,l)=>{for(let s=0;s<5;s++)for(let j=0;j<2;j++){const p=c.filter(v=>slot(v,l)===s&&(l||v.n>0));G.push({l,p:l===0&&s===0&&!j?[F[0]]:p})}});
if(G.some(g=>!g.p.length))throw G.map(g=>g.p.length).join();
let best=null;for(let run=0;run<6;run++){let X=G.map(g=>g.p[Math.floor(rnd()*g.p.length)]);const cost=(v,k)=>qual(v,G[k].l)+X.reduce((s,w,j)=>s+(j===k?0:w===v?99:pair(v,w)),0);
 for(let it=0,T=.4;it<30000;it++,T*=.9997){const k=Math.floor(rnd()*50),v=G[k].p[Math.floor(rnd()*G[k].p.length)];if(v===X[k])continue;const d=cost(v,k)-cost(X[k],k);if(d<0||rnd()<Math.exp(-d/T))X[k]=v}
 const tot=X.reduce((s,v,k)=>s+qual(v,G[k].l)+cost(v,k),0);if(!best||tot<best.tot)best={tot,X:[...X]}}
const X=best.X;const out=[];for(let l=0;l<5;l++)out.push(...X.slice(l*10,l*10+10).sort((a,b)=>a.L-b.L||a.n-b.n));
const mx=(A)=>A.map(v=>Math.max(...A.filter(w=>w!==v).map(w=>sh(v,w)))),av=a=>(a.reduce((s,v)=>s+v,0)/a.length).toFixed(2);
console.log('uniq',new Set(out).size,'max shared avg',av(mx(out)),'>=.6:',mx(out).filter(v=>v>=.6).length,'| 380 avg',av(mx(F)));
out.forEach((v,k)=>{if(k%10===0)console.log('--',k/10+1);console.log(v.id.padEnd(26),'L',v.L,'over',v.over,'down',v.down,'dec',v.dec,'rep',v.rep.toFixed(2),'shared',mx(out)[k].toFixed(2))});
fs.writeFileSync('out.json',JSON.stringify(out.map(v=>v.i)));
