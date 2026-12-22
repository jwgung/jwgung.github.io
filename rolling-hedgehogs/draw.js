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
const FULL=[[-1.7,7.7,-.4],[7.7,7.7,-.4],[-1.6,-1.6,.95],[7.6,-1.6,.95],[3.5,-3.55,2.6],[3.5,-4,0]];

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
  for(const [c,z] of [[W2,-.42],[W,0]]){poly(g,v,slab(-.55,-3.95,5.75,0,.6,z),c);poly(g,v,slab(-1.6,-1.65,7.6,7.6,.55,z),c)}
  poly(g,v,slab(-.35,-3.8,5.55,-.5,.5,0),'#8fc65a');
  poly(g,v,[[-.6,-1.4,0],[6.6,-1.4,0],[6.6,6.6,0],[-.6,6.6,0]],'#8fc65a');
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if((x+y)%2)poly(g,v,[[x-.5,y-.5,0],[x+.5,y-.5,0],[x+.5,y+.5,0],[x-.5,y+.5,0]],'#84bc50');
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){poly(g,v,ring(x,y+.02,0,.41),'#b4dd7d');poly(g,v,ring(x,y-.02,0,.4),'#6fa53f');poly(g,v,ring(x,y+.05,0,.31),'#7bb148')}
  poly(g,v,[[-.6,-.5,0],[6.6,-.5,0],[6.6,-.32,0],[-.6,-.32,0]],'#4f8a3355');
  poly(g,v,ring(3.5,-2.5,0,1.15,40),'#6b3b1d');
  for(let i=0;i<190;i++){const a=R()*6.283,r=1.22*Math.sqrt(R()),s=v.p(3.5+r*Math.cos(a)*1.12,-2.5+r*Math.sin(a),R()*.06);leaf(g,s[0],s[1],s[2]*(.12+R()*.08),R()*6.3,['#e2742a','#f0a03a','#c94c25','#f6c95a','#a83a1f'][i%5])}
  mushroom(g,v,5.12,-3.1,.62);mushroom(g,v,5.22,-2.1,.45);
  for(const [x,y] of [[-.05,-3.35],[.55,-3.55],[1.75,-3.5],[4.75,-3.55]]){const c=v.p(x,y);for(let i=0;i<5;i++){g.fillStyle='#fffaf0';g.beginPath();g.arc(c[0]+Math.cos(i*1.257)*c[2]*.08,c[1]+Math.sin(i*1.257)*c[2]*.07,c[2]*.055,0,7);g.fill()}g.fillStyle='#f6b93b';g.beginPath();g.arc(c[0],c[1],c[2]*.05,0,7);g.fill()}
  hedge(g,v,-1.45,-.58,-1.45,7.3,.85,11);hedge(g,v,6.58,7.45,-1.45,7.3,.85,12);
}
function farHedge(g,v){hedge(g,v,-.6,2.42,-1.45,-.6,.85,13);hedge(g,v,4.58,6.6,-1.45,-.6,.85,14);hedge(g,v,2.44,4.56,-1.28,-.76,.2,15)}
function nearHedge(g,v){hedge(g,v,-1.45,7.45,6.62,7.4,.32,16)}

const SPINES=Array.from({length:46},(_,i)=>{const z=1-(2*i+1)/46,r=Math.sqrt(1-z*z),a=i*2.39996;return [r*Math.cos(a),r*Math.sin(a),z]});
const TONE=[['#c98d5c','#9a6039','#7a4727'],['#bd7f52','#8d5532','#6e3f23'],['#d59b68','#a66b41','#83502d']];
const seen=d=>[d[0],d[1]*SN-d[2]*CS,d[1]*CS+d[2]*SN];   // 화면 오른쪽, 화면 아래, 카메라 쪽
const dot2=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const arc=(g,x,y,rx,ry,a,b,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.ellipse(x,y,rx,ry,0,a,b);g.stroke()};
function tuft(g,x,y,dx,dy,w){                  // 끝이 둥근 가시 하나(현재 경로에 추가)
  const nx=-dy*w,ny=dx*w,ex=x+dx,ey=y+dy;g.moveTo(x+nx,y+ny);g.quadraticCurveTo(ex+nx*.35,ey+ny*.35,ex,ey);g.quadraticCurveTo(ex-nx*.35,ey-ny*.35,x-nx,y-ny);g.closePath()}
function heart(g,x,y,s,c){g.fillStyle=c;g.beginPath();g.moveTo(x,y+s*.9);g.bezierCurveTo(x-s*1.5,y-s*.1,x-s*.75,y-s*1.05,x,y-s*.3);g.bezierCurveTo(x+s*.75,y-s*1.05,x+s*1.5,y-s*.1,x,y+s*.9);g.fill()}

// 공처럼 몸을 만 아기 고슴도치. 가시는 조각과 함께 돌고, 얼굴은 굴러갈 때만 기울었다가 앞을 본다
function hog(g,v,b,i,rot,nod,mood){
  const c=v.p(...b.c),R=c[2]*.52,T=TONE[i%3],X=c[0],Y=c[1];
  const q=seen(nod([-.1+(i*7%5-2)*.05,CS-.05,SN])),fx=X+q[0]*R*.62,fy=Y+(q[1]+.1)*R*.62;           // 얼굴 가운데
  const S=SPINES.map(s=>seen(rot(s)));
  const row=(test,from,len,w,col)=>{g.fillStyle=col;g.beginPath();for(const p of S)if(test(p))tuft(g,X+p[0]*R*from,Y+p[1]*R*from,p[0]*R*len,p[1]*R*len+R*.02,w/Math.max(.35,len));g.fill()};
  row(p=>p[2]<.45&&Math.hypot(p[0],p[1])>.6,.84,.34,.13,T[2]);
  for(let k=0;k<16;k++){const a=k/16*6.2832+(i%4)*.1;g.fillStyle=T[2];g.beginPath();tuft(g,X+Math.cos(a)*R*.84,Y+Math.sin(a)*R*.84,Math.cos(a)*R*.3,Math.sin(a)*R*.3,.5);g.fill()}
  const G=g.createRadialGradient(X-R*.35,Y-R*.45,R*.1,X,Y,R*1.05);G.addColorStop(0,T[0]);G.addColorStop(.7,T[1]);G.addColorStop(1,T[2]);dot2(g,X,Y,R*.97,G);
  g.fillStyle=T[2]+'b0';g.beginPath();for(const p of S)if(p[2]>=.3)tuft(g,X+p[0]*R*.8,Y+p[1]*R*.8,p[0]*R*.12,p[1]*R*.12-R*.17,.42);g.fill();
  if(q[2]<-.1)return;
  const w=Math.max(.35,Math.min(1,.35+q[2]*.7)),E=(x,y,rx,ry,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(fx+x*R,fy+y*R,rx*R,ry*R,0,0,7);g.fill()};
  g.save();g.translate(fx,fy);g.scale(1,w);g.translate(-fx,-fy);
  for(const s of [-1,1]){E(s*.53,-.5,.2,.2,T[1]);E(s*.53,-.48,.12,.12,'#f3a99a')}
  E(-.23,-.02,.47,.52,'#ffe9cb');E(.23,-.02,.47,.52,'#ffe9cb');E(0,.16,.6,.42,'#fff3de');                // 하트 모양 얼굴
  for(const s of [-1,1])E(s*.47,.2,.14,.09,'#ffab9b');
  const ink='#2b160c',ey=.02,shut=mood==='roll'||mood==='blink';
  for(const s of [-1,1]){const x=fx+s*.28*R,y=fy+ey*R;
    if(mood==='happy')arc(g,x,y+.06*R,.12*R,.13*R,Math.PI*1.08,Math.PI*1.92,R*.07,ink);
    else if(shut)arc(g,x,y-.02*R,.12*R,.09*R,.2,Math.PI-.2,R*.07,ink);
    else{E(s*.28,ey,.145,.175,ink);dot2(g,x-.045*R,y-.07*R,R*.06,'#fff');dot2(g,x+.05*R,y+.07*R,R*.03,'#ffffffd0')}}
  E(0,.17,.075,.055,'#4a2316');
  if(mood==='bump')E(0,.34,.075,.09,'#b0473c');
  else if(mood==='happy'){g.fillStyle='#b0473c';g.beginPath();g.ellipse(fx,fy+.27*R,.12*R,.13*R,0,0,Math.PI);g.fill()}
  else{arc(g,fx-.055*R,fy+.25*R,.055*R,.05*R,.1,Math.PI-.1,R*.04,ink);arc(g,fx+.055*R,fy+.25*R,.055*R,.05*R,.1,Math.PI-.1,R*.04,ink)}
  for(const s of [-1,1]){E(s*.2,.6,.12,.09,'#f2c79a')}
  g.restore();
}
// 울타리 밖에서 기다리는 엄마 고슴도치. wave: 손 흔드는 각도, mood: happy·blink·그 외
const MOM=[.78,-2.5];
function mother(g,v,wave,mood){
  const p=v.p(MOM[0],MOM[1],0),k=p[2]*1.08,X=p[0],Y=p[1],ink='#2b160c';
  poly(g,v,ring(MOM[0]+.15,MOM[1]+.08,0,.82),'#2a5a2f55');
  const E=(x,y,rx,ry,c,t=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(X+x*k,Y+y*k,rx*k,ry*k,t,0,7);g.fill()};
  const back=(n,rx,ry,len,w,c,o)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<=n;i++){const a=Math.PI*(.86+i/n*1.28)+o;tuft(g,X+Math.cos(a)*rx*k,Y-.92*k+Math.sin(a)*ry*k,Math.cos(a)*len*k,Math.sin(a)*len*k+len*k*.12,w)}g.fill()};
  back(17,.7,.78,.27,.42,'#6e3f23',0);
  E(0,-.88,.8,.86,'#8d5532');back(15,.56,.62,.24,.42,'#7a4727',.04);E(0,-.86,.62,.68,'#a66b41');
  for(const s of [-1,1])E(s*.27,-.05,.2,.1,'#e9b586');
  E(0,-.45,.5,.44,'#ffe9cb');E(0,-.38,.34,.32,'#fff6e6');                                              // 배
  E(-.45,-.5,.1,.2,'#e9b586',.5);                                                                     // 내린 팔
  g.save();g.translate(X+.42*k,Y-.62*k);g.rotate(.75+wave);g.fillStyle='#e9b586';g.beginPath();g.ellipse(0,-.24*k,.1*k,.27*k,0,0,7);g.fill();dot2(g,0,-.46*k,.12*k,'#f2c79a');g.restore();
  for(const s of [-1,1]){E(s*.47,-1.5,.19,.19,'#a66b41');E(s*.47,-1.48,.115,.115,'#f3a99a')}
  E(-.2,-1.13,.42,.42,'#ffe9cb');E(.2,-1.13,.42,.42,'#ffe9cb');E(0,-1.0,.54,.35,'#fff3de');
  for(const [x,l] of [[-.3,.2],[-.1,.26],[.1,.26],[.3,.2]]){g.fillStyle='#a66b41';g.beginPath();tuft(g,X+x*k,Y-1.6*k,x*.1*k,l*k,.55);g.fill()}     // 앞머리
  for(const s of [-1,1])E(s*.4,-.95,.12,.075,'#ffab9b');
  for(const s of [-1,1]){const x=X+(s*.23+.02)*k,y=Y-1.12*k;
    if(mood==='happy')arc(g,x,y+.04*k,.1*k,.11*k,Math.PI*1.08,Math.PI*1.92,k*.05,ink);
    else if(mood==='blink')arc(g,x,y,.1*k,.07*k,.2,Math.PI-.2,k*.05,ink);
    else{E(s*.23+.02,-1.12,.105,.13,ink);dot2(g,x-.03*k,y-.05*k,k*.042,'#fff');dot2(g,x+.035*k,y+.05*k,k*.02,'#ffffffd0');
      g.strokeStyle=ink;g.lineWidth=k*.032;g.beginPath();g.moveTo(x+s*.09*k,y-.07*k);g.lineTo(x+s*.16*k,y-.12*k);g.stroke()}}
  E(0,-.98,.065,.048,'#4a2316');
  if(mood==='happy'){g.fillStyle='#b0473c';g.beginPath();g.ellipse(X,Y-.9*k,.1*k,.11*k,0,0,Math.PI);g.fill()}
  else for(const s of [-1,1])arc(g,X+s*.045*k,Y-.92*k,.045*k,.04*k,.1,Math.PI-.1,k*.03,ink);
  g.fillStyle='#d9482b';g.beginPath();g.moveTo(X-.46*k,Y-.76*k);g.quadraticCurveTo(X,Y-.56*k,X+.46*k,Y-.76*k);g.lineTo(X+.42*k,Y-.62*k);g.quadraticCurveTo(X,Y-.42*k,X-.42*k,Y-.62*k);g.closePath();g.fill();   // 목도리
  g.beginPath();tuft(g,X-.2*k,Y-.58*k,-.06*k,.34*k,1.15);g.fill();
  for(let i=0;i<5;i++)dot2(g,X+(.44+Math.cos(i*1.257)*.1)*k,Y+(-1.62+Math.sin(i*1.257)*.1)*k,k*.075,'#fffaf0');dot2(g,X+.44*k,Y-1.62*k,k*.065,'#f6b93b');                                                   // 꽃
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

// st: balls[{c}], rot(가시 회전), nod(얼굴 기울기), mood, blink(깜박일 번호), mom{wave,mood}, hearts(0~1), bad[[x,y]], alert{'x,y':1}, mark{cells,ok}, arrows{dir:'on'|'hint'}, pulse
function drawScene(g,v,st,layers){
  const L=layers||{back:()=>garden(g,v),far:()=>farHedge(g,v),near:()=>nearHedge(g,v)},rot=st.rot||(x=>x),nod=st.nod||(x=>x);
  L.back();
  if(st.mark)for(const p of st.mark.cells)if(p[1]!==-1){poly(g,v,ring(p[0],p[1],.01,.47),st.mark.ok?'#fff6c9d9':'#e23b22cc');poly(g,v,ring(p[0],p[1],.01,.34),st.mark.ok?'#ffd23fcc':'#ff8a70cc')}
  g.beginPath();for(const b of st.balls){const [x,y,z]=b.c;ring(x+.1+z*.2,y+.06+z*.1,0,.47,16).forEach((p,i)=>{const s=v.p(...p);i?g.lineTo(s[0],s[1]):g.moveTo(s[0],s[1])});g.closePath()}g.fillStyle='#1d3a1652';g.fill();
  const things=[...st.balls.map((b,i)=>({y:b.c[1],d:b.c[1]*CS+b.c[2]*SN,f:()=>hog(g,v,b,i,rot,nod,st.mood||(st.blink===i%3?'blink':''))})),...(st.bad||[]).map(p=>({y:p[1],d:p[1]*CS-.3,f:()=>badger(g,v,p[0],p[1],st.alert&&st.alert[p]||0)}))].sort((a,b)=>a.d-b.d);
  if(st.mom)mother(g,v,st.mom.wave||0,st.mom.mood);things.filter(t=>t.y<-1.02).forEach(t=>t.f());L.far();things.filter(t=>t.y>=-1.02).forEach(t=>t.f());L.near();
  // 조각에 가려진 오소리는 조각 위에 흰 원 표시로 알려 준다
  const at=st.balls.map(b=>[v.p(...b.c),b.c[1]*CS+b.c[2]*SN]),hidden=p=>{const s=v.p(p[0],p[1]-.05,.1);return at.some(([q,d])=>d>p[1]*CS&&Math.hypot(q[0]-s[0],q[1]-s[1])<v.k*.62)};
  if(st.mark&&!st.mark.ok)for(const p of st.mark.cells)if(p[1]!==-1&&hidden(p)){g.lineWidth=v.k*.1;g.strokeStyle='#ff4a2e';poly(g,v,ring(p[0],p[1],.01,.45));g.stroke()}
  for(const p of st.bad||[])if(hidden(p)){const c=v.p(p[0],p[1],.05),up=st.alert&&st.alert[p]||0,r=c[2]*.36;g.beginPath();g.arc(c[0],c[1],r,0,7);g.fillStyle='#fffdf6';g.fill();g.lineWidth=c[2]*.07;g.strokeStyle=up?'#e23b22':'#3a2110';g.stroke();badgerHead(g,c[0],c[1]+r*.62,c[2]*.78,up)}
  if(st.hearts)for(let i=0;i<6;i++){const c=v.p(...[[.2,-2.6,2.2],[1.7,-2.6,2],[2.4,-2.6,1.6],[4.75,-2.6,1.9],[5.3,-2.6,1.3],[1.95,-2.6,2.6]][i]),h=Math.max(0,Math.min(1,st.hearts*1.8-i*.14));if(h)heart(g,c[0],c[1]+(1-h)*c[2]*.7,c[2]*(.13+i%3*.035)*h,['#e8503a','#ff8f7d','#e8503a'][i%3])}
  if(st.arrows){const sp=arrowSpots(v,st.balls),s=v.k*.27;for(const d in st.arrows){const h=st.arrows[d]==='hint',[x,y]=sp[d];chevron(g,x,y,s*(h?1.35+.18*Math.sin(st.pulse||0):1),TURN[d],h?'#ffd23f':'#fffaf0',h?'#5a2d10':'#3a2417b3')}}
}
if(typeof module!=='undefined')module.exports={makeView,drawScene,FULL,arrowSpots,pieceBox};
