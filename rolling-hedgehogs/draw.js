// 그리기: 캔버스 2D로 원근 투영한 정원과 고슴도치 조각
const CAM=18, PITCH=[86,65].map(a=>a*Math.PI/180);     // 시점: 탑뷰, 쿼터뷰
const mul=(v,k)=>[v[0]*k,v[1]*k,v[2]*k], add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], unit=v=>mul(v,1/Math.hypot(...v));
const random=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

function makeView(w,h,pts,phi=PITCH[1],yaw=0){ // pts: 화면에 꼭 들어와야 하는 점들, phi: 내려다보는 각도, yaw: 보드를 시계 방향으로 돌린 각도
  const SN=Math.sin(phi),CS=Math.cos(phi),c=Math.cos(yaw),s=Math.sin(yaw);
  const raw=(x,y,z,up=0)=>{const a=x-3,b=y-2.2,X=a*c-b*s,Y=a*s+b*c,f=CAM/(CAM-(Y*CS+z*SN));return [X*f,(Y*SN-z*CS-up)*f,f]};   // up: 화면에서 위로 솟은 높이
  const q=pts.map(p=>raw(...p)),X=q.map(p=>p[0]),Y=q.map(p=>p[1]);
  const x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y);
  const k=Math.min(w/(x1-x0),h/(y1-y0)),ox=w/2-k*(x0+x1)/2,oy=h/2-k*(y0+y1)/2;
  return {w,h,k,sn:SN,cs:CS,c,s,yaw,p:(x,y,z=0)=>{const r=raw(x,y,z);return [ox+k*r[0],oy+k*r[1],k*r[2]]},
    at:(x,y,a,b)=>[x+a*c+b*s,y-a*s+b*c],                                       // 화면 기준 오른쪽 a, 아래쪽 b만큼 옮긴 보드 좌표
    dep:(x,y,z=0)=>(x*s+y*c)*CS+z*SN};                                         // 클수록 카메라에 가깝다
}
// 엄마가 기다리는 자리. 출구가 화면 앞쪽으로 오면 보드를 가리지 않게 물러난다
const mom=c=>[.78,-2.5-.75*Math.max(0,-c)];
function full(yaw){const c=Math.cos(yaw),s=Math.sin(yaw),m=mom(c),o=[[3.5,-3.55,1.6],[-.55,-3.95,0],[5.75,-3.95,0],[-.3,-3.9,-.42],[5.5,-3.9,-.42]];
  for(const x of [-1.65,7.65])for(const y of [-1.6,7.7])o.push([x,y,-.4],[x,y,.9]);
  for(const a of [-1,1])o.push([m[0]+a*c,m[1]-a*s,0,2.15],[m[0]+a*c,m[1]-a*s,0,-.1]);return o}
const FULL=full(0);

function poly(g,v,pts,fill){g.beginPath();pts.forEach((p,i)=>{const s=v.p(...p);i?g.lineTo(s[0],s[1]):g.moveTo(s[0],s[1])});g.closePath();if(fill){g.fillStyle=fill;g.fill()}}
const ring=(x,y,z,r,n=26)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i/n*6.2832),y+r*Math.sin(i/n*6.2832),z]);
function slab(x0,y0,x1,y1,r,z){const o=[];[[x1-r,y1-r,0],[x0+r,y1-r,1],[x0+r,y0+r,2],[x1-r,y0+r,3]].forEach(([x,y,q])=>{for(let i=0;i<=6;i++){const t=(q+i/6)*Math.PI/2;o.push([x+r*Math.cos(t),y+r*Math.sin(t),z])}});return o}
function leaf(g,x,y,s,a,c){g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(-s,0);g.quadraticCurveTo(0,-s*.75,s,0);g.quadraticCurveTo(0,s*.75,-s,0);g.fill();g.restore()}

function hedge(g,v,x0,x1,y0,y1,h,seed){        // 잎으로 덮인 울타리 상자
  const R=random(seed),A=(x1-x0)*(y1-y0);
  [[x0,y1,x1,y1],[x1,y1,x1,y0],[x1,y0,x0,y0],[x0,y0,x0,y1]].forEach(([ax,ay,bx,by],n)=>{   // 카메라 쪽으로 보이는 옆면만 그린다
    const p=v.p(ax,ay,0),q=v.p(bx,by,0),u=v.p(ax,ay,h);if((q[0]-p[0])*(u[1]-p[1])-(q[1]-p[1])*(u[0]-p[0])>=0)return;
    poly(g,v,[[ax,ay,0],[bx,by,0],[bx,by,h],[ax,ay,h]],['#1b5230','#1f5a35'][n%2]);
    const Q=random(seed+97*(n+1));for(let i=0;i<Math.hypot(bx-ax,by-ay)*h*34;i++){const t=Q(),s=v.p(ax+(bx-ax)*t,ay+(by-ay)*t,Q()*h*.95);leaf(g,s[0],s[1],s[2]*(.07+Q()*.05),Q()*3.1,['#174727','#236a3d','#2c7a47'][i%3])}});
  poly(g,v,[[x0,y0,h],[x1,y0,h],[x1,y1,h],[x0,y1,h]],'#2f8449');
  const edge=(ax,ay,bx,by)=>{const n=Math.ceil(Math.hypot(bx-ax,by-ay)*5);for(let i=0;i<=n;i++){const s=v.p(ax+(bx-ax)*i/n,ay+(by-ay)*i/n,h-.02);g.fillStyle=i%2?'#2f8449':'#37924f';g.beginPath();g.arc(s[0],s[1],s[2]*(.1+R()*.04),0,7);g.fill()}};
  edge(x0,y0,x1,y0);edge(x0,y0,x0,y1);edge(x1,y0,x1,y1);edge(x0,y1,x1,y1);
  for(let i=0;i<A*26;i++){const s=v.p(x0+R()*(x1-x0),y0+R()*(y1-y0),h);leaf(g,s[0],s[1],s[2]*(.08+R()*.06),R()*3.1,['#3f9d57','#57b465','#2b7a44','#7cc873'][Math.floor(R()*4)])}
  for(let i=0;i<A*1.6;i++){const s=v.p(x0+.12+R()*(x1-x0-.24),y0+.1+R()*(y1-y0-.2),h+.03),r=s[2]*.07;g.fillStyle='#c8321f';g.beginPath();g.arc(s[0],s[1],r,0,7);g.fill();g.fillStyle='#ffb19d';g.beginPath();g.arc(s[0]-r*.3,s[1]-r*.35,r*.3,0,7);g.fill()}
}
function mushroom(g,v,x,y,s){
  const p=v.p(x,y,0),k=p[2]*s;poly(g,v,ring(...v.at(x,y,.12*s,.05),0,.3*s),'#2a5a2f66');
  g.fillStyle='#f7e6c6';g.beginPath();g.moveTo(p[0]-k*.13,p[1]-k*.4);g.quadraticCurveTo(p[0]-k*.08,p[1]-k*.15,p[0]-k*.19,p[1]);g.quadraticCurveTo(p[0],p[1]+k*.09,p[0]+k*.19,p[1]);g.quadraticCurveTo(p[0]+k*.08,p[1]-k*.15,p[0]+k*.13,p[1]-k*.4);g.fill();
  g.fillStyle='#d0402a';g.beginPath();g.ellipse(p[0],p[1]-k*.4,k*.42,k*.36,0,Math.PI,0);g.ellipse(p[0],p[1]-k*.4,k*.42,k*.12,0,0,Math.PI);g.fill();
  g.fillStyle='#fff0d8';for(const [a,b,r] of [[-.18,-.52,.07],[.1,-.62,.06],[.22,-.45,.05],[-.02,-.42,.05]]){g.beginPath();g.ellipse(p[0]+a*k,p[1]+b*k,r*k,r*k*.8,0,0,7);g.fill()}
}
function cell(g,v,x,y){poly(g,v,ring(...v.at(x,y,0,.02),0,.41),'#b4dd7d');poly(g,v,ring(...v.at(x,y,0,-.02),0,.4),'#6fa53f');poly(g,v,ring(...v.at(x,y,0,.05),0,.31),'#7bb148')}
function nest(g,v,R){
  poly(g,v,ring(3.5,-2.5,0,1.15,40),'#6b3b1d');
  for(let i=0;i<190;i++){const a=R()*6.283,r=1.22*Math.sqrt(R()),s=v.p(3.5+r*Math.cos(a)*1.12,-2.5+r*Math.sin(a),R()*.06);leaf(g,s[0],s[1],s[2]*(.12+R()*.08),R()*6.3,['#e2742a','#f0a03a','#c94c25','#f6c95a','#a83a1f'][i%5])}
}
function garden(g,v){                          // 뒤쪽 배경: 받침, 잔디, 옆 울타리, 낙엽 둥지
  const R=random(5),W='#8a5230',W2='#5f351f';
  for(const [c,z] of [[W2,-.42],[W,0]]){poly(g,v,slab(-.55,-3.95,5.75,0,.6,z),c);poly(g,v,slab(-1.6,-1.65,7.6,7.6,.55,z),c)}
  poly(g,v,slab(-.35,-3.8,5.55,-.5,.5,0),'#8fc65a');
  poly(g,v,[[-.6,-1.4,0],[6.6,-1.4,0],[6.6,6.6,0],[-.6,6.6,0]],'#8fc65a');
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if((x+y)%2)poly(g,v,[[x-.5,y-.5,0],[x+.5,y-.5,0],[x+.5,y+.5,0],[x-.5,y+.5,0]],'#84bc50');
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)cell(g,v,x,y);
  poly(g,v,[[-.6,-.5,0],[6.6,-.5,0],[6.6,-.32,0],[-.6,-.32,0]],'#4f8a3355');
  nest(g,v,R);
  mushroom(g,v,5.12,-3.1,.62);mushroom(g,v,5.22,-2.1,.45);
  for(const [x,y] of [[-.05,-3.35],[.55,-3.55],[1.75,-3.5],[4.75,-3.55]]){const c=v.p(x,y);for(let i=0;i<5;i++){g.fillStyle='#fffaf0';g.beginPath();g.arc(c[0]+Math.cos(i*1.257)*c[2]*.08,c[1]+Math.sin(i*1.257)*c[2]*.07,c[2]*.055,0,7);g.fill()}g.fillStyle='#f6b93b';g.beginPath();g.arc(c[0],c[1],c[2]*.05,0,7);g.fill()}
}
// 울타리 네 면. face: 바깥쪽이 카메라를 향하는 정도(-1 뒤쪽, 0 옆쪽, 1 앞쪽). 앞쪽 면은 보드를 가리지 않게 낮춘다
const WALLS=[[v=>-v.s,(g,v,h)=>hedge(g,v,-1.45,-.58,-1.45,7.3,h,11)],[v=>v.s,(g,v,h)=>hedge(g,v,6.58,7.45,-1.45,7.3,h,12)],[v=>v.c,(g,v,h)=>hedge(g,v,-1.45,7.45,6.62,7.4,h,16)]];
const tall=(f,low)=>.85-(.85-low)*Math.max(0,f), isNear=f=>f>.01;
const walls=(g,v,near)=>WALLS.map(w=>[w[0](v),w[1]]).filter(([f])=>isNear(f)===near).sort((a,b)=>a[0]-b[0]).forEach(([f,d])=>d(g,v,tall(f,.2)));
function exitHedge(g,v){const h=tall(-v.c,.38),L=[()=>hedge(g,v,-.6,2.42,-1.45,-.6,h,13),()=>hedge(g,v,2.44,4.56,-1.28,-.76,.2,15),()=>hedge(g,v,4.58,6.6,-1.45,-.6,h,14)];
  if(Math.abs(v.s)<.01){L[0]();L[2]();L[1]()}else(v.s>0?L:L.reverse()).forEach(f=>f())}   // 옆에서 볼 때는 먼 쪽부터
// 옆에서 본 목표 그림: 바닥과 낮은 울타리, 낙엽 둥지만 그린다
const sideView=(w,h)=>makeView(w,h,[[3,1.75,0],[4.6,1,-.55],[3,1.4,2.65],[2.6,-5.45,0]],.36,1.45), SIDE_MOM=[3,-4.55];
const SIDE={back:(g,v)=>{poly(g,v,slab(-.6,-9,5.2,5,.5,-.4),'#8a5230');poly(g,v,slab(-.6,-9,5.2,5,.5,0),'#8fc65a');for(let y=0;y<5;y++)for(let x=0;x<5;x++)cell(g,v,x,y);nest(g,v,random(5))},
  exit:(g,v)=>hedge(g,v,2.44,4.56,-1.28,-.72,.36,15),near:()=>{}};
const LAYERS={back:(g,v)=>{garden(g,v);walls(g,v,false)},exit:exitHedge,near:(g,v)=>walls(g,v,true)};

const seen=(d,v)=>{const x=d[0]*v.c-d[1]*v.s,y=d[0]*v.s+d[1]*v.c;return [x,y*v.sn-d[2]*v.cs,y*v.cs+d[2]*v.sn]};   // 화면 오른쪽, 화면 아래, 카메라 쪽
const dot2=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
function heart(g,x,y,s,c){g.fillStyle=c;g.beginPath();g.moveTo(x,y+s*.9);g.bezierCurveTo(x-s*1.5,y-s*.1,x-s*.75,y-s*1.05,x,y-s*.3);g.bezierCurveTo(x+s*.75,y-s*1.05,x+s*1.5,y-s*.1,x,y+s*.9);g.fill()}

// 고슴도치 그림: tools/hog3d의 3D 모델을 렌더링한 이미지. hogs.webp는 192px 칸 10×6(털색마다 20칸), mom.webp는 320px 칸 5×3
// 털색 안의 순서: 0 보통, 1 눈 감음, 2 기쁨, 3 놀람, 4~7 오른쪽, 8~11 왼쪽, 12~15 아래, 16~19 위로 기울임(네 단계)
const art={hogs:null,dim:null,mom:null,ready:null};
if(typeof Image!=='undefined'){const q=((document.currentScript||{}).src||'').match(/\?.*$/)||'';
  for(const k of ['hogs','mom']){const m=new Image();m.onload=()=>{art[k]=m;
    if(k==='hogs'){const c=document.createElement('canvas');c.width=1920;c.height=1152;const g=c.getContext('2d');g.drawImage(m,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#3a1610';g.fillRect(0,0,1920,1152);art.dim=c}   // 아래층을 어둡게 할 때 덮는 판
    art.ready&&art.ready()};m.src=k+'.webp'+q}}
const FACE={roll:1,blink:1,happy:2,bump:3};
function hog(g,v,b,i,rot,nod,mood,low=0){
  const c=v.p(...b.c),R=c[2]*(.505-.02*Math.min(1,low)),X=c[0],Y=c[1],q=seen(nod([...v.at(0,0,0,v.cs),v.sn]),v);
  const H=g.createRadialGradient(X,Y+R*.14,R*.8,X,Y+R*.14,R*1.4);H.addColorStop(0,'#1a0d2280');H.addColorStop(1,'#1a0d2200');dot2(g,X,Y+R*.14,R*1.4,H);
  let n=FACE[mood]||0;const side=Math.abs(q[0])>Math.abs(q[1]),m=side?q[0]:q[1],l=Math.min(4,Math.round(Math.asin(Math.min(1,Math.abs(m)))/.19));
  if(l&&mood!=='bump')n=(side?(m>0?4:8):(m>0?12:16))+l-1;n+=i%3*20;
  if(!art.hogs){dot2(g,X,Y,R,'#9b6a4c');dot2(g,X,Y+R*.12,R*.7,'#f8e2bd');return}
  const d=2.22*R,k=low<1?low*.42:.42+.14*Math.min(1,low-1),put=m=>g.drawImage(m,n%10*192,Math.floor(n/10)*192,192,192,X-d/2,Y-d/2,d,d);
  put(art.hogs);if(k>.01){const a=g.globalAlpha;g.globalAlpha=a*k;put(art.dim);g.globalAlpha=a}
}
// 울타리 밖에서 기다리는 엄마 고슴도치. wave: 손 흔드는 각도(-.3~.3), mood: happy·blink·그 외
function mother(g,v,wave,mood,M=mom(v.c)){
  const p=v.p(M[0],M[1],0),s=p[2]*.94,d=2.68*s,n=(FACE[mood]||0)*5+Math.max(0,Math.min(4,Math.round(wave/.15)+2));
  poly(g,v,ring(...v.at(M[0],M[1],.15,.08),0,.82),'#2a5a2f55');
  if(art.mom)g.drawImage(art.mom,n%5*320,Math.floor(n/5)*320,320,320,p[0]-d/2,p[1]-1.08*s-d/2,d,d);
}
function badger(g,v,x,y,up=0){                 // 굴에서 머리만 내민 오소리. up: 0 보통, 1 놀람
  poly(g,v,ring(...v.at(x,y,0,.03),0,.47),'#5b3a22');poly(g,v,ring(x,y,0,.4),'#2c1a10');
  const p=v.p(...v.at(x,y,0,.2),.02+up*.12),k=p[2],X=p[0],Y=p[1];
  g.save();g.beginPath();g.rect(X-k,Y-k*2,k*2,k*2);g.ellipse(X,Y,.33*k,.14*k,0,0,7);g.clip();badgerHead(g,X,Y,k,up);g.restore();
}
function badgerHead(g,X,Y,k,up){
  const e=(a,b,w,h,c,t=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(X+a*k,Y+b*k,w*k,h*k,t,0,7);g.fill()};
  for(const s of [-1,1]){e(s*.24,-.47,.09,.09,'#2b2b31');e(s*.24,-.46,.05,.05,'#e9e4da')}
  e(0,-.12,.33,.34,'#55565f');e(0,-.22,.3,.3,'#faf6ec');
  for(const s of [-1,1]){g.fillStyle='#26262c';g.beginPath();g.moveTo(X+s*.08*k,Y-.505*k);g.quadraticCurveTo(X+s*.27*k,Y-.42*k,X+s*.29*k,Y-.2*k);g.quadraticCurveTo(X+s*.2*k,Y-.02*k,X+s*.1*k,Y-.1*k);g.quadraticCurveTo(X+s*.14*k,Y-.3*k,X+s*.08*k,Y-.505*k);g.fill();
    e(s*.165,-.25,.05+up*.02,.055+up*.02,'#fff');e(s*.16,-.24,.028,.034,'#111')}
  e(0,-.1,.07,.05,'#1b1b20');if(up)e(0,.0,.06,.055,'#a83232');
}
function chevron(g,x,y,s,a,fill,line){g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,-s);g.lineTo(s*.95,s*.1);g.lineTo(s*.4,s*.1);g.lineTo(s*.4,s*.8);g.lineTo(-s*.4,s*.8);g.lineTo(-s*.4,s*.1);g.lineTo(-s*.95,s*.1);g.closePath();g.lineJoin='round';g.lineWidth=s*.42;g.strokeStyle=line;g.stroke();g.fillStyle=fill;g.fill();g.restore()}
const TURN={U:0,R:Math.PI/2,D:Math.PI,L:-Math.PI/2};
function pieceBox(v,balls){const q=balls.map(b=>v.p(...b.c));return [Math.min(...q.map(p=>p[0]-p[2]*.55)),Math.min(...q.map(p=>p[1]-p[2]*.55)),Math.max(...q.map(p=>p[0]+p[2]*.55)),Math.max(...q.map(p=>p[1]+p[2]*.55))]}
function arrowSpots(v,balls){const b=pieceBox(v,balls),s=v.k*.62,x=(b[0]+b[2])/2,y=(b[1]+b[3])/2;const o={};for(const d in DIR){const [i,j]=DIR[d],X=Math.round(i*v.c-j*v.s),Y=Math.round(i*v.s+j*v.c);o[d]=[X?(X>0?b[2]+s:b[0]-s):x,X?y:(Y>0?b[3]+s:b[1]-s)]}return o}

const near=(v,b,h,m)=>{const c=v.p(...b.c);return Math.hypot(c[0]-h.x,c[1]-h.y)<c[2]*m};
// 오소리 앞을 가린 고슴도치는 오소리가 있는 자리만 비쳐 보이게 그린다
let pad;function veil(g,v,b,holes,f){
  const H=holes.filter(h=>v.dep(...b.c)>v.dep(...h.p)+.05&&near(v,b,h,1.15));if(!H.length)return f(g);
  const c=v.p(...b.c),m=c[2]*.75,r=v.r||2,n=Math.ceil(m*2*r);pad=pad||document.createElement('canvas');if(pad.width<n||pad.height<n){pad.width=pad.height=n}
  const q=pad.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,pad.width,pad.height);q.setTransform(r,0,0,r,(m-c[0])*r,(m-c[1])*r);f(q);
  q.globalCompositeOperation='destination-out';for(const h of H){const G=q.createRadialGradient(h.x,h.y,h.r*.8,h.x,h.y,h.r);G.addColorStop(0,'#000000ec');G.addColorStop(1,'#0000');dot2(q,h.x,h.y,h.r,G)}q.globalCompositeOperation='source-over';
  g.drawImage(pad,0,0,n,n,c[0]-m,c[1]-m,n/r,n/r);
}

// 목표 자세를 보여 주는 반투명 고슴도치
let film;function ghost(g,v,o){
  const r=v.r||2,w=Math.ceil(v.w*r),h=Math.ceil(v.h*r);film=film||document.createElement('canvas');if(film.width!==w||film.height!==h){film.width=w;film.height=h}
  const q=film.getContext('2d'),top=Math.max(...o.balls.map(b=>b.c[2]));q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,w,h);q.setTransform(r,0,0,r,0,0);
  o.balls.map((b,i)=>({b,i,d:v.dep(...b.c)})).sort((a,b)=>a.d-b.d).forEach(({b,i})=>hog(q,v,b,i,o.rot,o.nod||(x=>x),'',top-b.c[2]));
  g.globalAlpha=o.alpha;g.drawImage(film,0,0,v.w,v.h);g.globalAlpha=1;
}
// st: ghost{balls,rot,nod,alpha}, fade(조각을 흐리게), soft(아래층을 덜 어둡게), balls[{c}], rot(가시 회전), nod(얼굴 기울기), mood, blink(깜박일 번호), mom{wave,mood}, hearts(0~1), bad[[x,y]], alert{'x,y':1}, mark{cells,ok}, arrows{dir:'on'|'hint'}, pulse
function drawScene(g,v,st,layers){
  const L=layers||Object.fromEntries(Object.entries(LAYERS).map(([k,f])=>[k,()=>f(g,v)])),rot=st.rot||(x=>x),nod=st.nod||(x=>x);
  L.back();
  if(st.mark)for(const p of st.mark.cells)if(p[1]!==-1){poly(g,v,ring(p[0],p[1],.01,.47),st.mark.ok?'#fff6c9d9':'#e23b22cc');poly(g,v,ring(p[0],p[1],.01,.34),st.mark.ok?'#ffd23fcc':'#ff8a70cc')}
  g.beginPath();for(const b of st.balls){const [x,y,z]=b.c;ring(...v.at(x,y,.1+z*.2,.06+z*.1),0,.47,16).forEach((p,i)=>{const s=v.p(...p);i?g.lineTo(s[0],s[1]):g.moveTo(s[0],s[1])});g.closePath()}g.fillStyle='#1d3a1652';g.fill();
  const top=Math.max(...st.balls.map(b=>b.c[2]));
  const front=(p,b)=>v.dep(...b.c)>v.dep(...p)+.05;
  const holes=(st.bad||[]).map(p=>({p,bad:st.alert&&st.alert[p]}))
    .map(h=>{const c=v.p(...v.at(...h.p,0,-.02),.12);return {...h,x:c[0],y:c[1],r:c[2]*.46}}).filter(h=>st.balls.some(b=>front(h.p,b)&&near(v,b,h,.8)));
  const things=[...st.balls.map((b,i)=>({y:b.c[1],d:v.dep(...b.c),f:()=>veil(g,v,b,holes,q=>hog(q,v,b,i,rot,nod,st.mood||(st.blink===i%3?'blink':''),(top-b.c[2])*(st.soft||1)))})),...(st.bad||[]).map(p=>({y:p[1],d:v.dep(...p)-.3,f:()=>badger(g,v,p[0],p[1],st.alert&&st.alert[p]||0)}))].sort((a,b)=>a.d-b.d);
  const out=things.filter(t=>t.y<-1.02),inn=things.filter(t=>t.y>=-1.02),draw=l=>l.forEach(t=>t.f()),ma=()=>st.mom&&mother(g,v,st.mom.wave||0,st.mom.mood,st.mom.at);
  if(v.c>.01){ma();draw(out);L.exit();if(st.fade){g.globalAlpha=st.fade;draw(inn);g.globalAlpha=1}if(st.ghost)ghost(g,v,st.ghost);if(!st.fade)draw(inn);L.near()}                       // 출구가 뒤쪽
  else if(v.c<-.01){draw(inn);L.near();L.exit();draw(out);ma()}                 // 출구가 앞쪽
  else{L.exit();if(v.s>0)ma();draw(things);if(v.s<0)ma();L.near()}              // 출구가 옆쪽
  for(const h of holes){g.lineWidth=v.k*.045;g.setLineDash([v.k*.13,v.k*.1]);g.lineCap='round';g.strokeStyle=h.bad?'#ff4a2e':'#fffdf6';g.beginPath();g.arc(h.x,h.y,h.r,0,7);g.stroke();g.setLineDash([])}
  if(st.hearts)for(let i=0;i<6;i++){const [a,,z]=[[.2,0,2.2],[1.7,0,2],[2.4,0,1.6],[4.75,0,1.9],[5.3,0,1.3],[1.95,0,2.6]][i],c=v.p(...v.at(2.6,-2.6,a-2.6,0),z),h=Math.max(0,Math.min(1,st.hearts*1.8-i*.14));if(h)heart(g,c[0],c[1]+(1-h)*c[2]*.7,c[2]*(.13+i%3*.035)*h,['#e8503a','#ff8f7d','#e8503a'][i%3])}
  if(st.arrows){const sp=arrowSpots(v,st.balls),s=v.k*.27;for(const d in st.arrows){const h=st.arrows[d]==='hint',[x,y]=sp[d];chevron(g,x,y,s*(h?1.35+.18*Math.sin(st.pulse||0):1),TURN[d]+v.yaw,h?'#ffd23f':'#fffaf0',h?'#5a2d10':'#3a2417b3')}}
}
if(typeof module!=='undefined')module.exports={art,sideView,SIDE,SIDE_MOM,PITCH,LAYERS,full,makeView,drawScene,FULL,arrowSpots,pieceBox};
