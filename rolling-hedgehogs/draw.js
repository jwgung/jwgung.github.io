// 그리기: 캔버스 2D로 원근 투영한 정원과 고슴도치 조각
const CAM=18, PITCH=[65,86,47].map(a=>a*Math.PI/180);     // 시점: 비스듬히, 위에서, 낮게
const mul=(v,k)=>[v[0]*k,v[1]*k,v[2]*k], add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], unit=v=>mul(v,1/Math.hypot(...v));
const random=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

function makeView(w,h,pts,phi=PITCH[0],yaw=0){ // pts: 화면에 꼭 들어와야 하는 점들, phi: 내려다보는 각도, yaw: 보드를 시계 방향으로 돌린 각도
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
function garden(g,v){                          // 뒤쪽 배경: 받침, 잔디, 옆 울타리, 낙엽 둥지
  const R=random(5),W='#8a5230',W2='#5f351f';
  for(const [c,z] of [[W2,-.42],[W,0]]){poly(g,v,slab(-.55,-3.95,5.75,0,.6,z),c);poly(g,v,slab(-1.6,-1.65,7.6,7.6,.55,z),c)}
  poly(g,v,slab(-.35,-3.8,5.55,-.5,.5,0),'#8fc65a');
  poly(g,v,[[-.6,-1.4,0],[6.6,-1.4,0],[6.6,6.6,0],[-.6,6.6,0]],'#8fc65a');
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if((x+y)%2)poly(g,v,[[x-.5,y-.5,0],[x+.5,y-.5,0],[x+.5,y+.5,0],[x-.5,y+.5,0]],'#84bc50');
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){poly(g,v,ring(...v.at(x,y,0,.02),0,.41),'#b4dd7d');poly(g,v,ring(...v.at(x,y,0,-.02),0,.4),'#6fa53f');poly(g,v,ring(...v.at(x,y,0,.05),0,.31),'#7bb148')}
  poly(g,v,[[-.6,-.5,0],[6.6,-.5,0],[6.6,-.32,0],[-.6,-.32,0]],'#4f8a3355');
  poly(g,v,ring(3.5,-2.5,0,1.15,40),'#6b3b1d');
  for(let i=0;i<190;i++){const a=R()*6.283,r=1.22*Math.sqrt(R()),s=v.p(3.5+r*Math.cos(a)*1.12,-2.5+r*Math.sin(a),R()*.06);leaf(g,s[0],s[1],s[2]*(.12+R()*.08),R()*6.3,['#e2742a','#f0a03a','#c94c25','#f6c95a','#a83a1f'][i%5])}
  mushroom(g,v,5.12,-3.1,.62);mushroom(g,v,5.22,-2.1,.45);
  for(const [x,y] of [[-.05,-3.35],[.55,-3.55],[1.75,-3.5],[4.75,-3.55]]){const c=v.p(x,y);for(let i=0;i<5;i++){g.fillStyle='#fffaf0';g.beginPath();g.arc(c[0]+Math.cos(i*1.257)*c[2]*.08,c[1]+Math.sin(i*1.257)*c[2]*.07,c[2]*.055,0,7);g.fill()}g.fillStyle='#f6b93b';g.beginPath();g.arc(c[0],c[1],c[2]*.05,0,7);g.fill()}
}
// 울타리 네 면. face: 바깥쪽이 카메라를 향하는 정도(-1 뒤쪽, 0 옆쪽, 1 앞쪽). 앞쪽 면은 보드를 가리지 않게 낮춘다
const WALLS=[[v=>-v.s,(g,v,h)=>hedge(g,v,-1.45,-.58,-1.45,7.3,h,11)],[v=>v.s,(g,v,h)=>hedge(g,v,6.58,7.45,-1.45,7.3,h,12)],[v=>v.c,(g,v,h)=>hedge(g,v,-1.45,7.45,6.62,7.4,h,16)]];
const tall=(f,low)=>.85-(.85-low)*Math.max(0,f), isNear=f=>f>.01;
const walls=(g,v,near)=>WALLS.map(w=>[w[0](v),w[1]]).filter(([f])=>isNear(f)===near).sort((a,b)=>a[0]-b[0]).forEach(([f,d])=>d(g,v,tall(f,.2)));
function exitHedge(g,v){const h=tall(-v.c,.38),L=[()=>hedge(g,v,-.6,2.42,-1.45,-.6,h,13),()=>hedge(g,v,2.44,4.56,-1.28,-.76,.2,15),()=>hedge(g,v,4.58,6.6,-1.45,-.6,h,14)];
  if(Math.abs(v.s)<.01){L[0]();L[2]();L[1]()}else(v.s>0?L:L.reverse()).forEach(f=>f())}   // 옆에서 볼 때는 먼 쪽부터
const LAYERS={back:(g,v)=>{garden(g,v);walls(g,v,false)},exit:exitHedge,near:(g,v)=>walls(g,v,true)};

const SPINES=Array.from({length:46},(_,i)=>{const z=1-(2*i+1)/46,r=Math.sqrt(1-z*z),a=i*2.39996;return [r*Math.cos(a),r*Math.sin(a),z]});
const COAT=[['#6b4a3c','#8f6753','#b88d72','#dfbb97'],['#7d5136','#a8734e','#cc9b6f','#edca9c'],['#69524a','#8f7564','#b59c86','#dcc7ab']];   // 가시: 그늘, 바탕, 빛, 끝
const seen=(d,v)=>{const x=d[0]*v.c-d[1]*v.s,y=d[0]*v.s+d[1]*v.c;return [x,y*v.sn-d[2]*v.cs,y*v.cs+d[2]*v.sn]};   // 화면 오른쪽, 화면 아래, 카메라 쪽
const dot2=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const arc=(g,x,y,rx,ry,a,b,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.ellipse(x,y,rx,ry,0,a,b);g.stroke()};
function heart(g,x,y,s,c){g.fillStyle=c;g.beginPath();g.moveTo(x,y+s*.9);g.bezierCurveTo(x-s*1.5,y-s*.1,x-s*.75,y-s*1.05,x,y-s*.3);g.bezierCurveTo(x+s*.75,y-s*1.05,x+s*1.5,y-s*.1,x,y+s*.9);g.fill()}

function quill(g,x0,y0,x1,y1,w,T){              // 끝이 둥근 가시 하나
  const line=(a,b,c,d,lw,col)=>{g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()},dx=x1-x0,dy=y1-y0;
  line(x0,y0,x1,y1,w*1.16,T[0]);line(x0,y0,x1,y1,w,T[1]);line(x0+dx*.8,y0+dy*.8,x1,y1,w*.86,T[2]);line(x0+dx*.3-w*.16,y0+dy*.3-w*.18,x1-w*.16,y1-w*.18,w*.3,T[3]+'b0')}
const blob=(g,x,y,rx,ry,t,c0,c1)=>{const m=Math.max(rx,ry),G=g.createRadialGradient(x-rx*.35,y-ry*.45,m*.05,x,y,m*1.1);G.addColorStop(0,c0);G.addColorStop(1,c1);g.fillStyle=G;g.beginPath();g.ellipse(x,y,rx,ry,t,0,7);g.fill()};
const glow=(g,x,y,r,c)=>{const G=g.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,c+'d0');G.addColorStop(.5,c+'90');G.addColorStop(1,c+'00');dot2(g,x,y,r,G)};
// 말랑한 인형 느낌의 고슴도치. o: fx,fy 얼굴이 기운 정도, w 얼굴 눌림, turn 가시 회전, tone, mood, arm(손 흔드는 각도, 엄마만)
function critter(g,X,Y,R,o){
  const T=COAT[o.tone%3],ink='#2c2526',px=x=>X+x*R,py=y=>Y+y*R;g.lineCap='round';
  for(const [n,r0,r1,w,off] of [[19,.6,1.0,.21,0],[17,.5,.86,.2,.5]])for(let k=0;k<n;k++){const a=o.turn+(k+off)/n*6.28319,C=Math.cos(a),D=Math.sin(a),l=r1-(D>0?D*.1:0)+((k*5)%3)*.025;quill(g,px(C*r0),py(D*r0),px(C*l),py(D*l),w*R,T)}
  const bx=o.fx*.35,by=.09+o.fy*.35,fx=X+o.fx*R,fy=Y+o.fy*R;
  if(!o.show){for(let k=0;k<13;k++){const a=o.turn+k*2.4,r=.13*Math.sqrt(k)*1.35;quill(g,px(Math.cos(a)*r*.6),py(Math.sin(a)*r*.6),px(Math.cos(a)*(r+.2)),py(Math.sin(a)*(r+.2)),.2*R,T)}return}
  for(const s of [-1,1])blob(g,px(bx+s*.27),py(by+.79),.17*R,.1*R,0,T[2],T[0]);                                   // 발
  const G=g.createRadialGradient(px(bx-.22),py(by-.3),R*.08,px(bx),py(by),R*.86);G.addColorStop(0,'#fff3d9');G.addColorStop(.6,'#f8e2bd');G.addColorStop(1,'#deb688');
  g.fillStyle=G;g.beginPath();g.moveTo(px(bx),py(by-.68));g.bezierCurveTo(px(bx+.5),py(by-.68),px(bx+.72),py(by-.2),px(bx+.73),py(by+.22));g.bezierCurveTo(px(bx+.73),py(by+.66),px(bx+.42),py(by+.8),px(bx),py(by+.8));g.bezierCurveTo(px(bx-.42),py(by+.8),px(bx-.73),py(by+.66),px(bx-.73),py(by+.22));g.bezierCurveTo(px(bx-.72),py(by-.2),px(bx-.5),py(by-.68),px(bx),py(by-.68));g.fill();
  g.save();g.translate(fx,fy);g.scale(1,o.w);g.translate(-fx,-fy);const E=(x,y)=>[fx+x*R,fy+y*R];
  for(const [x0,y0,x1,y1] of [[-.5,-1.02,-.36,-.62],[.5,-1.0,.36,-.6],[-.25,-1.12,-.2,-.66],[.28,-1.1,.21,-.67],[.02,-1.16,.01,-.68],     // 앞머리: 뒷줄과 앞줄
    [-.66,-.72,-.45,-.36],[.65,-.74,.46,-.38],[-.42,-.86,-.29,-.42],[.4,-.88,.3,-.4],[-.16,-.92,-.13,-.34],[.17,-.93,.13,-.42]])quill(g,...E(x0,y0),...E(x1,y1),.2*R,T);
  for(const s of [-1,1]){blob(g,...E(s*.63,-.33),.19*R,.19*R,0,'#f9c9ad','#dc9377');blob(g,...E(s*.615,-.31),.115*R,.12*R,0,'#d98a70','#efac92')}   // 귀
  for(const s of [-1,1])glow(g,...E(s*.47,.2),.2*R,'#f39a80');
  blob(g,...E(0,.14),.24*R,.17*R,0,'#fff6e2','#f8e3c0');
  for(const s of [-1,1]){const [x,y]=E(s*.33,.02);
    if(o.mood==='happy')arc(g,x,y+.04*R,.095*R,.1*R,Math.PI*1.08,Math.PI*1.92,R*.065,ink);else if(o.mood==='roll'||o.mood==='blink')arc(g,x,y-.01*R,.095*R,.06*R,.2,Math.PI-.2,R*.065,ink);
    else{blob(g,x,y,.088*R,.096*R,0,'#57494a',ink);dot2(g,x-.028*R,y-.036*R,.026*R,'#ffffffe0')}}
  {const [x,y]=E(0,.09);blob(g,x,y,.125*R,.088*R,0,'#6a5a5a',ink);g.fillStyle='#ffffff80';g.beginPath();g.ellipse(x-.035*R,y-.035*R,.035*R,.018*R,-.3,0,7);g.fill()}
  {const [x,y]=E(0,.24);if(o.mood==='bump')blob(g,x,y+.03*R,.055*R,.065*R,0,'#c4604e','#a8453a');else if(o.mood==='happy'){g.fillStyle='#c05a49';g.beginPath();g.ellipse(x,y-.01*R,.09*R,.1*R,0,0,Math.PI);g.fill()}else arc(g,x,y-.03*R,.055*R,.04*R,.25,Math.PI-.25,R*.032,'#8a5a48')}
  g.restore();
  for(const s of [-1,1]){if(o.arm!=null&&s>0){g.save();g.translate(px(bx+.68),py(by+.2));g.rotate(.75+o.arm);const A=g.createLinearGradient(0,.05*R,0,-.5*R);A.addColorStop(0,'#f8d6b2');A.addColorStop(1,'#cf8f70');g.fillStyle=A;g.beginPath();g.ellipse(0,-.23*R,.13*R,.29*R,0,0,7);g.fill();g.restore();continue}
    g.save();g.translate(px(bx+s*.44),py(by+.42));g.rotate(s*1.05);const A=g.createLinearGradient(0,-.2*R,0,.21*R);A.addColorStop(0,'#fadcb8');A.addColorStop(.45,'#f3bf9b');A.addColorStop(1,'#bd7d60');g.fillStyle=A;g.beginPath();g.ellipse(0,0,.11*R,.22*R,0,0,7);g.fill();g.restore()}
}
// 고슴도치 그림을 조금씩 다른 크기로 여러 번 쓰므로, 같은 모습은 한 번만 그려 두고 쓴다. 최근 것 32개만 남긴다
const sprites=new Map();
function sprite(o,px){                          // {lit: 그림, dim: 같은 모양의 어두운 판}
  const key=[px,o.tone%3,o.mood,o.show,...[o.fx,o.fy,o.w,o.turn].map(x=>x.toFixed(2))].join('|');let e=sprites.get(key);if(e)return e;
  if(sprites.size>=32){const k=sprites.keys().next().value;e=sprites.get(k);sprites.delete(k)}else e={lit:document.createElement('canvas'),dim:document.createElement('canvas')};
  const n=Math.ceil(px*2.6);for(const c of [e.lit,e.dim])c.width=c.height=n;
  const p=e.lit.getContext('2d');p.setTransform(1,0,0,1,n/2,n/2);critter(p,0,0,px,o);
  const q=e.dim.getContext('2d');q.drawImage(e.lit,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#3a1610';q.fillRect(0,0,n,n);
  e.n=n/px;sprites.set(key,e);return e;
}
function hog(g,v,b,i,rot,nod,mood,low=0){
  const c=v.p(...b.c),R=c[2]*(.505-.02*Math.min(1,low)),X=c[0],Y=c[1],q=seen(nod([...v.at(0,0,0,v.cs),v.sn]),v),s=seen(rot(SPINES[20]),v);
  const H=g.createRadialGradient(X,Y+R*.14,R*.8,X,Y+R*.14,R*1.4);H.addColorStop(0,'#1a0d2280');H.addColorStop(1,'#1a0d2200');dot2(g,X,Y+R*.14,R*1.4,H);
  const e=sprite({fx:q[0]*.6,fy:q[1]*.6,w:Math.max(.35,Math.min(1,.35+q[2]*.7)),show:q[2]>-.1,turn:Math.atan2(s[1],s[0]),tone:i,mood},Math.ceil(v.k*.6*(v.r||2))),k=low<1?low*.42:.42+.14*Math.min(1,low-1),d=e.n*R;
  g.drawImage(e.lit,X-d/2,Y-d/2,d,d);if(k>.01){g.globalAlpha=k;g.drawImage(e.dim,X-d/2,Y-d/2,d,d);g.globalAlpha=1}
}
// 울타리 밖에서 기다리는 엄마 고슴도치. wave: 손 흔드는 각도, mood: happy·blink·그 외
function mother(g,v,wave,mood){
  const M=mom(v.c),p=v.p(M[0],M[1],0),k=p[2]*1.08,R=k*.97,X=p[0],Y=p[1]-R*.9;
  poly(g,v,ring(...v.at(M[0],M[1],.15,.08),0,.82),'#2a5a2f55');
  critter(g,X,Y,R,{fx:0,fy:-.04,w:1,show:true,turn:.1,tone:0,mood,arm:wave});
  const P=(x,y)=>[X+x*R,Y+y*R],G=g.createLinearGradient(0,Y+.3*R,0,Y+.62*R);G.addColorStop(0,'#ee6a4c');G.addColorStop(1,'#c43f28');g.fillStyle=G;                                   // 목도리
  g.beginPath();g.moveTo(...P(-.66,.27));g.quadraticCurveTo(...P(0,.55),...P(.66,.27));g.quadraticCurveTo(...P(.74,.38),...P(.67,.45));g.quadraticCurveTo(...P(0,.74),...P(-.67,.45));g.quadraticCurveTo(...P(-.74,.38),...P(-.66,.27));g.fill();
  g.lineCap='round';g.strokeStyle='#d24a30';g.lineWidth=.2*R;g.beginPath();g.moveTo(...P(-.3,.55));g.lineTo(...P(-.36,.82));g.stroke();blob(g,...P(-.29,.53),.13*R,.11*R,0,'#f27c5e','#c43f28');
  for(let i=0;i<5;i++)blob(g,...P(.52+Math.cos(i*1.257)*.12,-.72+Math.sin(i*1.257)*.12),.09*R,.09*R,0,'#ffffff','#f1e4d6');blob(g,...P(.52,-.72),.08*R,.08*R,0,'#ffd766','#eda42c');       // 꽃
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

// st: balls[{c}], rot(가시 회전), nod(얼굴 기울기), mood, blink(깜박일 번호), mom{wave,mood}, hearts(0~1), bad[[x,y]], alert{'x,y':1}, mark{cells,ok}, arrows{dir:'on'|'hint'}, pulse
function drawScene(g,v,st,layers){
  const L=layers||Object.fromEntries(Object.entries(LAYERS).map(([k,f])=>[k,()=>f(g,v)])),rot=st.rot||(x=>x),nod=st.nod||(x=>x);
  L.back();
  if(st.mark)for(const p of st.mark.cells)if(p[1]!==-1){poly(g,v,ring(p[0],p[1],.01,.47),st.mark.ok?'#fff6c9d9':'#e23b22cc');poly(g,v,ring(p[0],p[1],.01,.34),st.mark.ok?'#ffd23fcc':'#ff8a70cc')}
  g.beginPath();for(const b of st.balls){const [x,y,z]=b.c;ring(...v.at(x,y,.1+z*.2,.06+z*.1),0,.47,16).forEach((p,i)=>{const s=v.p(...p);i?g.lineTo(s[0],s[1]):g.moveTo(s[0],s[1])});g.closePath()}g.fillStyle='#1d3a1652';g.fill();
  const top=Math.max(...st.balls.map(b=>b.c[2]));
  const front=(p,b)=>v.dep(...b.c)>v.dep(...p)+.05;
  const holes=(st.bad||[]).map(p=>({p,bad:st.alert&&st.alert[p]}))
    .map(h=>{const c=v.p(...v.at(...h.p,0,-.02),.12);return {...h,x:c[0],y:c[1],r:c[2]*.46}}).filter(h=>st.balls.some(b=>front(h.p,b)&&near(v,b,h,.8)));
  const things=[...st.balls.map((b,i)=>({y:b.c[1],d:v.dep(...b.c),f:()=>veil(g,v,b,holes,q=>hog(q,v,b,i,rot,nod,st.mood||(st.blink===i%3?'blink':''),top-b.c[2]))})),...(st.bad||[]).map(p=>({y:p[1],d:v.dep(...p)-.3,f:()=>badger(g,v,p[0],p[1],st.alert&&st.alert[p]||0)}))].sort((a,b)=>a.d-b.d);
  const out=things.filter(t=>t.y<-1.02),inn=things.filter(t=>t.y>=-1.02),draw=l=>l.forEach(t=>t.f()),ma=()=>st.mom&&mother(g,v,st.mom.wave||0,st.mom.mood);
  if(v.c>.01){ma();draw(out);L.exit();draw(inn);L.near()}                       // 출구가 뒤쪽
  else if(v.c<-.01){draw(inn);L.near();L.exit();draw(out);ma()}                 // 출구가 앞쪽
  else{L.exit();if(v.s>0)ma();draw(things);if(v.s<0)ma();L.near()}              // 출구가 옆쪽
  for(const h of holes){g.lineWidth=v.k*.045;g.setLineDash([v.k*.13,v.k*.1]);g.lineCap='round';g.strokeStyle=h.bad?'#ff4a2e':'#fffdf6';g.beginPath();g.arc(h.x,h.y,h.r,0,7);g.stroke();g.setLineDash([])}
  if(st.hearts)for(let i=0;i<6;i++){const [a,,z]=[[.2,0,2.2],[1.7,0,2],[2.4,0,1.6],[4.75,0,1.9],[5.3,0,1.3],[1.95,0,2.6]][i],c=v.p(...v.at(2.6,-2.6,a-2.6,0),z),h=Math.max(0,Math.min(1,st.hearts*1.8-i*.14));if(h)heart(g,c[0],c[1]+(1-h)*c[2]*.7,c[2]*(.13+i%3*.035)*h,['#e8503a','#ff8f7d','#e8503a'][i%3])}
  if(st.arrows){const sp=arrowSpots(v,st.balls),s=v.k*.27;for(const d in st.arrows){const h=st.arrows[d]==='hint',[x,y]=sp[d];chevron(g,x,y,s*(h?1.35+.18*Math.sin(st.pulse||0):1),TURN[d]+v.yaw,h?'#ffd23f':'#fffaf0',h?'#5a2d10':'#3a2417b3')}}
}
if(typeof module!=='undefined')module.exports={PITCH,LAYERS,full,makeView,drawScene,FULL,arrowSpots,pieceBox};
