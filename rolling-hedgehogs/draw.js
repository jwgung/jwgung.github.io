// 그리기: 캔버스 2D로 원근 투영한 정원과 고슴도치 조각
const PHI=65*Math.PI/180, SN=Math.sin(PHI), CS=Math.cos(PHI), CAM=26;
const mul=(v,k)=>[v[0]*k,v[1]*k,v[2]*k], add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], unit=v=>mul(v,1/Math.hypot(...v));
const random=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

function makeView(w,h,pts){                    // pts: 화면에 꼭 들어와야 하는 점들
  const raw=(x,y,z)=>{const Y=y-2.2,f=CAM/(CAM-(Y*CS+z*SN));return [(x-3)*f,(Y*SN-z*CS)*f,f]};
  const q=pts.map(p=>raw(...p)),X=q.map(p=>p[0]),Y=q.map(p=>p[1]);
  const x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y);
  const k=Math.min(w/(x1-x0),h/(y1-y0)),ox=w/2-k*(x0+x1)/2,oy=h/2-k*(y0+y1)/2;
  return {w,h,k,p:(x,y,z=0)=>{const r=raw(x,y,z);return [ox+k*r[0],oy+k*r[1],k*r[2]]}};
}
const FULL=[[-1.7,7.7,-.4],[7.7,7.7,-.4],[-1.6,-1.6,.95],[7.6,-1.6,.95],[3.5,-3.55,2.1],[3.5,-4,0]];

function poly(g,v,pts,fill){g.beginPath();pts.forEach((p,i)=>{const s=v.p(...p);i?g.lineTo(s[0],s[1]):g.moveTo(s[0],s[1])});g.closePath();if(fill){g.fillStyle=fill;g.fill()}}
const ring=(x,y,z,r,n=26)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i/n*6.2832),y+r*Math.sin(i/n*6.2832),z]);
function slab(x0,y0,x1,y1,r,z){const o=[];[[x1-r,y1-r,0],[x0+r,y1-r,1],[x0+r,y0+r,2],[x1-r,y0+r,3]].forEach(([x,y,q])=>{for(let i=0;i<=6;i++){const t=(q+i/6)*Math.PI/2;o.push([x+r*Math.cos(t),y+r*Math.sin(t),z])}});return o}
function leaf(g,x,y,s,a,c){g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(-s,0);g.quadraticCurveTo(0,-s*.75,s,0);g.quadraticCurveTo(0,s*.75,-s,0);g.fill();g.restore()}

function hedge(g,v,x0,x1,y0,y1,h,seed){        // 잎으로 덮인 울타리 상자
  const R=random(seed),A=(x1-x0)*(y1-y0);
  if(x1<3)poly(g,v,[[x1,y0,0],[x1,y1,0],[x1,y1,h],[x1,y0,h]],'#1f5a35');
  if(x0>3)poly(g,v,[[x0,y0,0],[x0,y1,0],[x0,y1,h],[x0,y0,h]],'#174a2b');
  poly(g,v,[[x0,y1,0],[x1,y1,0],[x1,y1,h],[x0,y1,h]],'#1b5230');
  for(let i=0;i<(x1-x0)*h*34;i++){const s=v.p(x0+R()*(x1-x0),y1,R()*h*.95);leaf(g,s[0],s[1],s[2]*(.07+R()*.05),R()*3.1,['#174727','#236a3d','#2c7a47'][i%3])}
  poly(g,v,[[x0,y0,h],[x1,y0,h],[x1,y1,h],[x0,y1,h]],'#2f8449');
  const edge=(ax,ay,bx,by)=>{const n=Math.ceil(Math.hypot(bx-ax,by-ay)*5);for(let i=0;i<=n;i++){const s=v.p(ax+(bx-ax)*i/n,ay+(by-ay)*i/n,h-.02);g.fillStyle=i%2?'#2f8449':'#37924f';g.beginPath();g.arc(s[0],s[1],s[2]*(.1+R()*.04),0,7);g.fill()}};
  edge(x0,y0,x1,y0);edge(x0,y0,x0,y1);edge(x1,y0,x1,y1);edge(x0,y1,x1,y1);
  for(let i=0;i<A*26;i++){const s=v.p(x0+R()*(x1-x0),y0+R()*(y1-y0),h);leaf(g,s[0],s[1],s[2]*(.08+R()*.06),R()*3.1,['#3f9d57','#57b465','#2b7a44','#7cc873'][Math.floor(R()*4)])}
  for(let i=0;i<A*1.6;i++){const s=v.p(x0+.12+R()*(x1-x0-.24),y0+.1+R()*(y1-y0-.2),h+.03),r=s[2]*.07;g.fillStyle='#c8321f';g.beginPath();g.arc(s[0],s[1],r,0,7);g.fill();g.fillStyle='#ffb19d';g.beginPath();g.arc(s[0]-r*.3,s[1]-r*.35,r*.3,0,7);g.fill()}
}
function mushroom(g,v,x,y,s){
  const p=v.p(x,y,0),k=p[2]*s;poly(g,v,ring(x+.12*s,y+.05,0,.3*s),'#2a5a2f66');
  g.fillStyle='#f7e6c6';g.beginPath();g.moveTo(p[0]-k*.13,p[1]-k*.4);g.quadraticCurveTo(p[0]-k*.08,p[1]-k*.15,p[0]-k*.19,p[1]);g.quadraticCurveTo(p[0],p[1]+k*.09,p[0]+k*.19,p[1]);g.quadraticCurveTo(p[0]+k*.08,p[1]-k*.15,p[0]+k*.13,p[1]-k*.4);g.fill();
  g.fillStyle='#d0402a';g.beginPath();g.ellipse(p[0],p[1]-k*.4,k*.42,k*.36,0,Math.PI,0);g.ellipse(p[0],p[1]-k*.4,k*.42,k*.12,0,0,Math.PI);g.fill();
  g.fillStyle='#fff0d8';for(const [a,b,r] of [[-.18,-.52,.07],[.1,-.62,.06],[.22,-.45,.05],[-.02,-.42,.05]]){g.beginPath();g.ellipse(p[0]+a*k,p[1]+b*k,r*k,r*k*.8,0,0,7);g.fill()}
}
function garden(g,v){                          // 뒤쪽 배경: 받침, 잔디, 옆 울타리, 낙엽 둥지
  const R=random(5),W='#8a5230',W2='#5f351f';
  for(const [c,z] of [[W2,-.42],[W,0]]){poly(g,v,slab(1.55,-3.95,5.45,0,.6,z),c);poly(g,v,slab(-1.6,-1.65,7.6,7.6,.55,z),c)}
  poly(g,v,slab(1.75,-3.8,5.25,-.5,.5,0),'#8fc65a');
  poly(g,v,[[-.6,-1.4,0],[6.6,-1.4,0],[6.6,6.6,0],[-.6,6.6,0]],'#8fc65a');
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if((x+y)%2)poly(g,v,[[x-.5,y-.5,0],[x+.5,y-.5,0],[x+.5,y+.5,0],[x-.5,y+.5,0]],'#84bc50');
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){poly(g,v,ring(x,y+.02,0,.41),'#b4dd7d');poly(g,v,ring(x,y-.02,0,.4),'#6fa53f');poly(g,v,ring(x,y+.05,0,.31),'#7bb148')}
  poly(g,v,[[-.6,-.5,0],[6.6,-.5,0],[6.6,-.32,0],[-.6,-.32,0]],'#4f8a3355');
  poly(g,v,ring(3.5,-2.5,0,1.15,40),'#6b3b1d');
  for(let i=0;i<190;i++){const a=R()*6.283,r=1.22*Math.sqrt(R()),s=v.p(3.5+r*Math.cos(a)*1.12,-2.5+r*Math.sin(a),R()*.06);leaf(g,s[0],s[1],s[2]*(.12+R()*.08),R()*6.3,['#e2742a','#f0a03a','#c94c25','#f6c95a','#a83a1f'][i%5])}
  mushroom(g,v,2.12,-3.1,.62);mushroom(g,v,1.98,-2.1,.45);mushroom(g,v,5.02,-2.75,.55);
  hedge(g,v,-1.45,-.58,-1.45,7.3,.85,11);hedge(g,v,6.58,7.45,-1.45,7.3,.85,12);
}
function farHedge(g,v){hedge(g,v,-.6,2.42,-1.45,-.6,.85,13);hedge(g,v,4.58,6.6,-1.45,-.6,.85,14);hedge(g,v,2.44,4.56,-1.28,-.76,.2,15)}
function nearHedge(g,v){hedge(g,v,-1.45,7.45,6.62,7.4,.32,16)}

const SPINES=Array.from({length:58},(_,i)=>{const z=1-(2*i+1)/58,r=Math.sqrt(1-z*z),a=i*2.39996;return [r*Math.cos(a),r*Math.sin(a),z]});
const TONE=[['#9c6540','#6d3f27'],['#8f5636','#623521'],['#a8734a','#754730']];
// 공마다 얼굴 방향(f), 얼굴의 오른쪽(r)과 위(u)를 처음 놓인 자세 기준으로 정한다
function faces(cells){
  const m=[0,1].map(a=>cells.reduce((s,p)=>s+p[a],0)/cells.length);
  return cells.map((p,i)=>{const ox=p[0]-m[0],oy=p[1]-m[1];
    const f=unit(p[2]?[ox*.22+(i%3-1)*.08,.5+oy*.12,1]:[ox*.6+(i%2?.25:-.25),-.9,-.35+oy*.2]);
    const r=unit(cross(p[2]?[0,-1,.5]:[0,0,1],f));return {f,r,u:cross(f,r)}});
}
const seen=d=>[d[0],d[1]*SN-d[2]*CS,d[1]*CS+d[2]*SN];   // 화면 오른쪽, 화면 아래, 카메라 쪽
function cap(g,c,R,d,ang,fill){                // 공 표면 위의 둥근 무늬
  const a=unit(Math.abs(d[2])<.9?cross(d,[0,0,1]):cross(d,[1,0,0])),b=cross(d,a);let vis=0;g.beginPath();
  for(let i=0;i<18;i++){const t=i/18*6.2832,q=seen(add(mul(d,Math.cos(ang)),add(mul(a,Math.sin(ang)*Math.cos(t)),mul(b,Math.sin(ang)*Math.sin(t)))));
    if(q[2]>0)vis=1;else{const h=Math.hypot(q[0],q[1])||1;q[0]/=h;q[1]/=h}
    const x=c[0]+R*q[0],y=c[1]+R*q[1];i?g.lineTo(x,y):g.moveTo(x,y)}
  if(vis){g.closePath();g.fillStyle=fill;g.fill()}
}
function hog(g,v,b,i,rot,happy){               // 몸을 만 고슴도치 한 마리
  const c=v.p(...b.c),R=c[2]*.5,f=rot(b.face.f),r=rot(b.face.r),u=rot(b.face.u),T=TONE[i%3];
  const S=SPINES.map(s=>rot(s)).filter(s=>dot(s,f)<.7).map(s=>[s,seen(s)]);
  const line=(from,to,w,col,test)=>{g.strokeStyle=col;g.lineWidth=R*w;g.beginPath();for(const [,q] of S)if(test(q[2])){g.moveTo(c[0]+q[0]*R*from,c[1]+q[1]*R*from);g.lineTo(c[0]+q[0]*R*to,c[1]+q[1]*R*to)}g.stroke()};
  g.lineCap='round';
  line(.8,1.17,.13,'#4a2817',z=>z<.35);line(1.06,1.17,.09,'#e6c08d',z=>z<.35&&z>-.5);
  const G=g.createRadialGradient(c[0]-R*.35,c[1]-R*.45,R*.1,c[0],c[1],R*1.05);G.addColorStop(0,T[0]);G.addColorStop(.62,T[1]);G.addColorStop(1,'#3c2013');
  g.fillStyle=G;g.beginPath();g.arc(c[0],c[1],R,0,7);g.fill();
  line(.78,1.05,.12,'#43240f',z=>z>=.35);line(.95,1.07,.085,'#ecc896',z=>z>=.35);
  const at=(x,y)=>unit(add(f,add(mul(r,x),mul(u,y)))),z=seen(f)[2];
  if(z>-.45){
    cap(g,c,R*1.02,at(-.62,.62),.24,'#5a321e');cap(g,c,R*1.02,at(.62,.62),.24,'#5a321e');
    cap(g,c,R,f,.68,'#f4d3a4');cap(g,c,R*1.01,at(0,-.18),.34,'#ffe9c9');
    for(const s of [-1,1]){const e=at(s*.33,.2),q=seen(e);if(q[2]>.05){cap(g,c,R*1.02,e,.12,'#24130b');g.fillStyle='#fff';g.beginPath();g.arc(c[0]+(q[0]-.035)*R,c[1]+(q[1]-.045)*R,R*.045,0,7);g.fill()}
      if(happy)cap(g,c,R*1.01,at(s*.5,-.12),.12,'#f0977a')}
    const n=seen(f);if(n[2]>-.1){g.fillStyle='#24130b';g.beginPath();g.ellipse(c[0]+n[0]*R*1.1,c[1]+n[1]*R*1.1,R*.13,R*.11,0,0,7);g.fill();g.fillStyle='#ffffff99';g.beginPath();g.arc(c[0]+n[0]*R*1.1-R*.04,c[1]+n[1]*R*1.1-R*.04,R*.035,0,7);g.fill()}
  }
}
function badger(g,v,x,y,up=0){                 // 굴에서 머리만 내민 오소리. up: 0 보통, 1 놀람
  poly(g,v,ring(x,y+.03,0,.47),'#5b3a22');poly(g,v,ring(x,y,0,.4),'#2c1a10');
  const p=v.p(x,y+.2,.02+up*.12),k=p[2],X=p[0],Y=p[1];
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
function arrowSpots(v,balls){const b=pieceBox(v,balls),s=v.k*.62,x=(b[0]+b[2])/2,y=(b[1]+b[3])/2;return {U:[x,b[1]-s],D:[x,b[3]+s],L:[b[0]-s,y],R:[b[2]+s,y]}}

// st: balls[{c,face}], rot, bad[[x,y]], alert{'x,y':1}, mark{cells,ok}, arrows{dir:'on'|'hint'}, happy, pulse
function drawScene(g,v,st,layers){
  const L=layers||{back:()=>garden(g,v),far:()=>farHedge(g,v),near:()=>nearHedge(g,v)},rot=st.rot||(x=>x);
  L.back();
  if(st.mark)for(const p of st.mark.cells)if(p[1]!==-1){poly(g,v,ring(p[0],p[1],.01,.47),st.mark.ok?'#fff6c9d9':'#e23b22cc');poly(g,v,ring(p[0],p[1],.01,.34),st.mark.ok?'#ffd23fcc':'#ff8a70cc')}
  g.beginPath();for(const b of st.balls){const [x,y,z]=b.c;ring(x+.1+z*.2,y+.06+z*.1,0,.47,16).forEach((p,i)=>{const s=v.p(...p);i?g.lineTo(s[0],s[1]):g.moveTo(s[0],s[1])});g.closePath()}g.fillStyle='#1d3a1652';g.fill();
  const things=[...st.balls.map((b,i)=>({y:b.c[1],d:b.c[1]*CS+b.c[2]*SN,f:()=>hog(g,v,b,i,rot,st.happy)})),...(st.bad||[]).map(p=>({y:p[1],d:p[1]*CS-.3,f:()=>badger(g,v,p[0],p[1],st.alert&&st.alert[p]||0)}))].sort((a,b)=>a.d-b.d);
  things.filter(t=>t.y<-1.02).forEach(t=>t.f());L.far();things.filter(t=>t.y>=-1.02).forEach(t=>t.f());L.near();
  // 조각에 가려진 오소리는 조각 위에 흰 원 표시로 알려 준다
  const at=st.balls.map(b=>[v.p(...b.c),b.c[1]*CS+b.c[2]*SN]),hidden=p=>{const s=v.p(p[0],p[1]-.05,.1);return at.some(([q,d])=>d>p[1]*CS&&Math.hypot(q[0]-s[0],q[1]-s[1])<v.k*.62)};
  if(st.mark&&!st.mark.ok)for(const p of st.mark.cells)if(p[1]!==-1&&hidden(p)){g.lineWidth=v.k*.1;g.strokeStyle='#ff4a2e';poly(g,v,ring(p[0],p[1],.01,.45));g.stroke()}
  for(const p of st.bad||[])if(hidden(p)){const c=v.p(p[0],p[1],.05),up=st.alert&&st.alert[p]||0,r=c[2]*.36;g.beginPath();g.arc(c[0],c[1],r,0,7);g.fillStyle='#fffdf6';g.fill();g.lineWidth=c[2]*.07;g.strokeStyle=up?'#e23b22':'#3a2110';g.stroke();badgerHead(g,c[0],c[1]+r*.62,c[2]*.78,up)}
  if(st.arrows){const sp=arrowSpots(v,st.balls),s=v.k*.27;for(const d in st.arrows){const h=st.arrows[d]==='hint',[x,y]=sp[d];chevron(g,x,y,s*(h?1.35+.18*Math.sin(st.pulse||0):1),TURN[d],h?'#ffd23f':'#fffaf0',h?'#5a2d10':'#3a2417b3')}}
}
if(typeof module!=='undefined')module.exports={makeView,drawScene,faces,FULL,arrowSpots,pieceBox};
