// 규칙 엔진. 조각은 공 10개(U자 5칸 × 2층). 바깥쪽 공을 축으로 90도 굴러간다.
// 좌표 [x,y,z]: x 오른쪽, y 아래쪽(화면 앞), z 위쪽. 보드는 7×7, 출구는 위쪽 벽의 3·4열.
const N=7, GATE=[3,4];
const DIR={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]}, BACK={U:'D',D:'U',L:'R',R:'L'};
const ground=c=>c.filter(p=>p[2]===0);
const key=c=>c.map(p=>p.join(',')).sort().join(' ');
const flat=cells=>cells.flatMap(([x,y])=>[[x,y,0],[x,y,1]]);
function pivot(c,d){                          // 회전축: 진행 방향으로 가장 바깥에 놓인 공의 중심
  const a=DIR[d][0]?0:1, s=DIR[d][0]||DIR[d][1];
  return {a,s,at:Math.max(...ground(c).map(p=>p[a]*s))*s};
}
function roll(c,d){                           // 한 번 굴린 뒤의 공 위치(순서 유지, 충돌 검사 없음)
  const {a,s,at}=pivot(c,d);
  return c.map(p=>{const q=[...p];q[a]=at+p[2]*s;q[2]=(at-p[a])*s||0;return q});
}
function blocked(c,bad){                      // 놓을 수 없으면 {wall, cells}, 놓을 수 있으면 null
  const g=ground(c);
  let h=g.filter(p=>p[0]<0||p[0]>=N||p[1]>=N||p[1]===-1||p[1]<-3||(p[1]<-1&&!GATE.includes(p[0])));
  if(h.length)return {wall:true,cells:h};
  h=g.filter(p=>bad.some(b=>b[0]===p[0]&&b[1]===p[1]));
  return h.length?{wall:false,cells:h}:null;
}
const won=c=>c.every(p=>p[1]<-1);             // 낮은 울타리(-1행)를 완전히 넘은 상태
function solve(c,bad){                        // 최단 풀이(너비 우선 탐색). 풀 수 없으면 null
  const seen=new Map([[key(c),null]]);let q=[c];
  while(q.length){const next=[];
    for(const s of q){let k=key(s);
      if(won(s)){let r='';for(let e;e=seen.get(k);k=e[0])r=e[1]+r;return r}
      for(const d in DIR){const t=roll(s,d);if(blocked(t,bad))continue;
        const j=key(t);if(!seen.has(j)){seen.set(j,[k,d]);next.push(t)}}}
    q=next}
  return null;
}
if(typeof module!=='undefined')module.exports={N,GATE,DIR,BACK,ground,key,flat,pivot,roll,blocked,won,solve};
