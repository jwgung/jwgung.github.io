// 진행, 입력, 저장, 소리
{
const $=id=>document.getElementById(id);
const START=SIZES.map((_,l)=>SIZES.slice(0,l).reduce((a,b)=>a+b,0)), levelOf=i=>START.filter(a=>a<=i).length-1;
const TX={
 ko:{title:'데굴데굴 고슴도치',lang:'English',undo:'되돌리기',reset:'처음부터',hint:'힌트',list:'문제 목록',prev:'이전 문제',next:'다음 문제',again:'다시 풀기',close:'닫기',inst:'앱 설치',ios:'Safari의 공유 버튼을 누르고 "홈 화면에 추가"를 선택하세요.',on:'소리 켜짐',off:'소리 꺼짐',view:'시점',views:['탑뷰','쿼터뷰'],
  name:(l,n)=>`${l}단계 ${n}번`,level:l=>`${l}단계`,solved:'푼 문제',
  tip:['밀어서 굴리세요. 낮은 울타리를 다리 사이에 끼우면 넘어갑니다.','오소리가 있는 칸에는 놓을 수 없습니다.','오소리를 다리 사이에 두고 지나갈 수 있습니다.'],
  play:'밀거나 화살표를 눌러 굴리세요.',badger:'오소리가 있는 칸이라 굴릴 수 없습니다.',wall:'높은 울타리에 막혀 굴릴 수 없습니다.',gate:'다리 사이에 낮은 울타리를 끼워야 넘어갈 수 있습니다.',hinted:'노란 화살표 방향으로 굴리세요.',
  win:'탈출 성공',done:n=>`푼 문제 ${n} / ${PUZZLES.length}`,
  board:'게임 보드. 방향키로 고슴도치를 굴립니다.',how:[['목표','낮은 울타리를 다리 사이에 끼우고 넘어 엄마에게 갑니다.'],['굴리기','민 방향으로 한 번 넘어갑니다. 어두운 고슴도치가 아래층입니다.'],['오소리','칸이 겹치면 안 됩니다. 다리 사이는 됩니다.']]},
 en:{title:'Rolling Hedgehogs',lang:'한국어',undo:'Undo',reset:'Restart',hint:'Hint',list:'Puzzles',prev:'Previous puzzle',next:'Next puzzle',again:'Play again',close:'Close',inst:'Install app',ios:'In Safari, tap the Share button, then choose "Add to Home Screen".',on:'Sound on',off:'Sound off',view:'View',views:['Top','Angled'],
  name:(l,n)=>`Level ${l}, puzzle ${n}`,level:l=>`Level ${l}`,solved:'Solved',
  tip:['Push to roll. Straddle the low hedge with the legs to get over it.','You can’t land on a badger.','You can pass with a badger between the legs.'],
  play:'Push, or tap an arrow, to roll.',badger:'A badger is on that spot.',wall:'The high hedge is in the way.',gate:'Straddle the low hedge with the legs to get over it.',hinted:'Roll in the direction of the yellow arrow.',
  win:'Escaped',done:n=>`Solved ${n} / ${PUZZLES.length}`,
  board:'Game board. Roll the hedgehogs with the arrow keys.',how:[['Goal','Straddle the low hedge, then roll over it to Mom.'],['Roll','The piece tips over once, the way you push. Darker hedgehogs are the lower layer.'],['Badgers','Never land on one. Between the legs is fine.']]}
};
const icon=n=>`<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
// 저장: i 현재 문제, m 풀던 기록, s 푼 문제. 문제 번호가 바뀌어도 기록이 유지되도록 문제 내용(id)으로 저장한다
const KEY='rolling-hedgehogs-3';let S={i:0,m:{},s:{},snd:1,lang:'',view:0},rest={}; // rest: 지금 목록에 없는 문제를 푼 기록. 지우지 않고 그대로 둔다
const numbered=(o,at)=>{const map=m=>Object.fromEntries(Object.entries(m||{}).map(([k,v])=>[at(k),v]).filter(([k])=>k>=0));return {i:Math.max(0,at(o.i)??0),m:map(o.m),s:map(o.s),snd:o.snd??1,lang:o.lang,view:o.view}};
try{const read=k=>{const o=JSON.parse(localStorage.getItem(k));return o&&typeof o==='object'?o:null},no=new Map(PUZZLES.map((p,i)=>[p.id,i]));let o;
  if(o=read(KEY)){S=numbered(o,k=>no.get(k)??-1);rest=Object.fromEntries(Object.entries(o.s||{}).filter(([k])=>!no.has(k)))}else if(o=read('rolling-hedgehogs-2'))S=numbered(o,k=>OLD300[k]??-1);else if(o=read('rolling-hedgehogs-1'))S=numbered(o,k=>OLD60[k]??-1);
}catch(e){}
if(!PUZZLES[S.i])S.i=0;if(!PITCH[S.view])S.view=0;if(!TX[S.lang])S.lang=/^ko/i.test(navigator.language||'ko')?'ko':'en';
const save=()=>{const ids=m=>Object.fromEntries(Object.entries(m).filter(([,v])=>v).map(([k,v])=>[PUZZLES[k].id,v]));try{localStorage.setItem(KEY,JSON.stringify({...S,i:PUZZLES[S.i].id,m:ids(S.m),s:{...rest,...ids(S.s)}}))}catch(e){}};
const t=()=>TX[S.lang], calm=()=>!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);

let P,cells,M,log,idle=null,winAt=0,anim=null,mark=null,hint=null,alert={},drag=null,tipKey='tip',queue=[],wait=null;
const I3=[[1,0,0],[0,1,0],[0,0,1]], ap=(m,v)=>[dot(m[0],v),dot(m[1],v),dot(m[2],v)];
const spin=(d,q)=>{const {a,s}=pivot(cells,d),c=Math.cos(q),n=Math.sin(q);return v=>{const w=[...v];w[a]=v[a]*c+s*v[2]*n;w[2]=-s*v[a]*n+v[2]*c;return w}};
function posed(d,q){                           // d 방향으로 q 라디안만큼 기운 모습
  if(!d||!q)return {balls:cells.map(c=>({c})),rot:v=>ap(M,v)};
  const {a,at}=pivot(cells,d),o=[0,0,0];o[a]=at;const r=spin(d,q);
  return {balls:cells.map(c=>({c:add(r([c[0]-o[0],c[1]-o[1],c[2]]),o)})),rot:v=>r(ap(M,v)),nod:spin(d,.75*Math.sin(2*q))};
}
// 목표 동작: 출구 앞에 세운 조각이 낮은 울타리에 걸쳤다가 넘어간다. 넘어가는 자세는 이것 하나뿐이다
const OVER=[3,4].flatMap(x=>[[x,0,0],[x,0,1],[x,-1,1],[x,-2,1],[x,-2,0]]),STAND=roll(OVER,'D'),DEMO=3700;
function demo(ms){                             // 시작하고 ms가 지난 때의 모습
  const T=[[600,STAND,0],[1300,STAND,1],[2400,OVER,0],[3100,OVER,1]].findIndex(p=>ms<p[0]),same=v=>v;
  if(T<0||calm()&&T!==2)return {balls:(calm()?OVER:roll(OVER,'U')).map(c=>({c})),rot:same,out:!calm()};
  const c=T<2?STAND:OVER;if(T%2===0)return {balls:c.map(c=>({c})),rot:same};
  const {at}=pivot(c,'U'),q=ease((ms-[600,2400][T>>1])/700)*Math.PI/2,r=spin('U',q);
  return {balls:c.map(p=>({c:add(r([p[0],p[1]-at,p[2]]),[0,at,0])})),rot:r,nod:spin('U',.75*Math.sin(2*q))};
}
const fresh=()=>solved()+Object.keys(rest).length<3, crossed=()=>cells.some(p=>p[1]<0);   // fresh: 아직 세 문제를 풀지 않은 사람
let show=null,side=null;                       // show{t,loop}: 옆에서 본 목표 동작을 작은 그림으로 보여 주는 중. loop면 조작할 때까지 반복한다
function teach(wait,loop){if(crossed()||won(cells))return;show={t:performance.now()+wait,loop};paint()}
function peek(now){                            // 작은 그림 켜고 끄기
  const on=!!show&&now>=show.t,c=$('peek');if(c.hidden===on){c.hidden=!on;side=on?sidePic(c):null}if(on)side((now-show.t)%(DEMO+500))}
function step(d){                              // 상태만 한 번 굴린다
  const r=spin(d,Math.PI/2),col=I3.map(e=>r(ap(M,e)).map(Math.round));
  cells=roll(cells,d);M=[0,1,2].map(i=>col.map(c=>c[i]));
}
const free=d=>!blocked(roll(cells,d),P.bad), landing=d=>ground(roll(cells,d));

// 소리
let ac;const tone=(f,to,len,vol,type='sine',at=0)=>{if(!S.snd)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
  const o=ac.createOscillator(),g=ac.createGain(),T=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,T);o.frequency.exponentialRampToValueAtTime(to,T+len);g.gain.setValueAtTime(vol,T);g.gain.exponentialRampToValueAtTime(.001,T+len);o.connect(g).connect(ac.destination);o.start(T);o.stop(T+len)}catch(e){}};
const sound={roll(){tone(190,85,.13,.35);tone(130,60,.12,.3,'triangle',.05)},bump(){tone(150,95,.18,.22,'square')},win(){[523,659,784,1047].forEach((f,i)=>tone(f,f*1.003,.32,.22,'triangle',i*.11))}};

// 화면. S.view 시점(0 탑뷰, 1 쿼터뷰)
let tab=0;const cv=$('cv'),g=cv.getContext('2d');let view,cache={},due=0,cam=null;   // cam: 시점이 바뀌는 중
function layers(v,to,g,set=LAYERS){const o={};for(const [k,f] of Object.entries(set)){const c=document.createElement('canvas');c.width=to.width;c.height=to.height;const q=c.getContext('2d');q.scale(v.r,v.r);f(q,v);o[k]=()=>g.drawImage(c,0,0,v.w,v.h)}return o}   // 바뀌지 않는 배경을 미리 그려 둔다
function resize(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;const r=Math.min(2,window.devicePixelRatio||1);
  cv.width=Math.round(w*r);cv.height=Math.round(h*r);cam=null;view=makeView(w,h,FULL,PITCH[S.view]);view.r=r;view.phi=PITCH[S.view];
  cache=layers(view,cv,g);
  paint();
}
function paint(){if(!due)due=requestAnimationFrame(frame)}
function frame(now){
  due=0;if(!view)return;let d=null,q=0;
  if(cam){const k=Math.min(1,Math.max(0,(now-cam.t0)/420));if(k>=1)resize();else{const r=view.r,e=ease(k),phi=cam.phi+(PITCH[S.view]-cam.phi)*e;view=makeView(view.w,view.h,FULL,phi);view.phi=phi;view.r=r}}
  if(anim){const k=anim.ms?Math.min(1,Math.max(0,(now-anim.t0)/anim.ms)):1;
    d=anim.d;q=anim.f(k);if(k>=1){const e=anim.end;anim=null;d=null;q=0;e&&e();if(!anim&&wait){const w=wait;wait=null;queue=[];w()}else if(!anim&&queue.length&&!won(cells))move(queue.shift());if(anim){d=anim.d;q=anim.f(0)}}}
  const over=won(cells),st={...posed(d,q),bad:P.bad,alert,mark,mom:{wave:0,mood:over?'happy':''}};
  if(over){st.mood='happy';st.hearts=calm()?1:Math.min(1,(now-winAt)/1300);st.mom.wave=calm()?0:Math.sin((now-winAt)/110)*.28*(1-st.hearts)}
  else if(mark&&!mark.ok)st.mood='bump';else if(d&&q>.12)st.mood='roll';
  else if(idle){const k=now-idle.t;if(k<170)st.blink=idle.n%3;if(k>500&&k<670)st.mom.mood='blink';st.mom.wave=Math.sin(k/120)*.3*Math.max(0,1-k/1300);if(k>1300)idle=null}
  if(!anim&&!over&&!cam){st.arrows={};for(const k in DIR)if(free(k))st.arrows[k]=hint===k?'hint':'on';if(hint&&!mark)st.mark={cells:landing(hint),ok:true};st.pulse=calm()?1.57:now/170}
  if(show&&!show.loop&&now-show.t>DEMO)show=null;peek(now);
  if(!anim&&!over&&!cam&&!crossed()){const on=show&&!show.loop&&now>=show.t;
    if(on){st.ghost={...demo(now-show.t),alpha:.92};if(cells.some(p=>p[1]<2&&GATE.includes(p[0]))){st.fade=.25;st.arrows=null;st.mark=null}}else if(fresh())st.ghost={...demo(2000),alpha:.4}}
  g.setTransform(view.r,0,0,view.r,0,0);g.clearRect(0,0,view.w,view.h);drawScene(g,view,st,cam?null:cache);
  if(anim||cam||idle||(show&&!(calm()&&show.loop&&now>=show.t))||(over&&!calm()&&now-winAt<1400)||(hint&&!calm()&&!over))paint();
}
let idleN=0;setInterval(()=>{if(calm()||document.hidden||anim||drag||won(cells)||$('list').open)return;idle={t:performance.now(),n:idleN++};paint()},3600);   // 깜박임과 손 흔들기
const ROLL=360;                                // 한 번 굴러가는 시간(ms). 입력 방법과 속도에 관계없이 같다
const ease=k=>k<.5?2*k*k:1-2*(1-k)*(1-k);
function play(d,from,to,ms,end){anim={d,ms:calm()?0:ms,t0:performance.now(),f:k=>from+(to-from)*(k+ease(k))/2,end};paint()}

function say(k){tipKey=k;const v=t()[k];$('tip').textContent=k==='tip'?(v[S.i]||t().play):v}
function info(){$('count').hidden=!S.s[S.i];$('undo').disabled=!log.length||won(cells);$('reset').disabled=!log.length;$('hint').disabled=won(cells)}
function load(i,replay){
  S.i=i;P=PUZZLES[i];cells=flat(P.cells);M=I3;log='';anim=drag=mark=hint=null;alert={};queue=[];wait=null;show=null;$('win').hidden=true;
  if(replay)for(const d of String(S.m[i]||'')){if(!DIR[d]||!free(d)||won(cells))break;step(d);log+=d}
  if(won(cells)){load(i);return}
  S.m[i]=log;
  $('name').textContent=t().name(levelOf(i)+1,i-START[levelOf(i)]+1);$('prev').disabled=!i;$('next').disabled=i===PUZZLES.length-1;
  if(i===0)hint=solve(cells,P.bad)[0];say('tip');info();save();paint();if(!i&&!log&&fresh())teach(500,true);
}
function move(d){                       // 굴리기 시도. 막히면 조금 기울었다가 돌아온다
  if(anim){if(queue.length<2)queue.push(d);return}
  show=null;if(won(cells))return;const b=blocked(roll(cells,d),P.bad);
  if(b){mark={cells:landing(d),ok:false};if(!b.wall)for(const p of b.cells)alert[[p[0],p[1]]]=1;const gate=b.wall&&d==='U'&&b.cells.some(p=>p[1]===-1&&GATE.includes(p[0]));say(gate?'gate':b.wall?'wall':'badger');sound.bump();queue=[];
    const back=()=>play(d,.3,0,170,()=>{mark=null;alert={};paint();if(gate&&!queue.length)teach(100)});play(d,0,.3,150,back);return}
  mark={cells:landing(d),ok:true};const auto=S.i===0;hint=null;
  play(d,0,Math.PI/2,ROLL,()=>{step(d);log+=d;S.m[S.i]=log;mark=null;sound.roll();if(tipKey!=='tip')say('tip');
    if(won(cells)){queue=[];finish()}else if(auto)hint=solve(cells,P.bad)[0];info();save();paint()});
}
function undo(){if(anim){wait=undo;return}show=null;if(!log||won(cells))return;const d=BACK[log.slice(-1)];hint=null;say('tip');
  play(d,0,Math.PI/2,ROLL,()=>{step(d);log=log.slice(0,-1);S.m[S.i]=log;sound.roll();if(S.i===0)hint=solve(cells,P.bad)[0];info();save();paint()})}
function finish(){winAt=performance.now();
  S.s[S.i]=1;S.m[S.i]='';
  sound.win();$('wt').textContent=t().win;$('wr').textContent=t().done(solved());
  $('go').hidden=S.i===PUZZLES.length-1;$('win').hidden=false;($('go').hidden?$('again'):$('go')).focus({preventScroll:true});save();
}

// 입력: 밀기와 화살표 누르기. 한 번 밀면 한 번만 굴러가고, 손가락 속도는 굴러가는 속도에 영향을 주지 않는다
const local=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
cv.addEventListener('pointerdown',e=>{if(won(cells)||e.button||drag)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}drag={id:e.pointerId,p:local(e),t:performance.now()}});
const swipe=(e,min)=>{const [x,y]=local(e),dx=x-drag.p[0],dy=y-drag.p[1];if(Math.max(Math.abs(dx),Math.abs(dy))<min)return false;drag=null;move(Math.abs(dx)>Math.abs(dy)?(dx>0?'R':'L'):(dy>0?'D':'U'));return true};
cv.addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id)swipe(e,24)});
const drop=e=>{if(!drag||e.pointerId!==drag.id)return;const w=drag,[ex,ey]=local(e);if(e.type==='pointercancel'){drag=null;return}
  if(performance.now()-w.t<260&&swipe(e,12))return;drag=null;if(anim||Math.hypot(ex-w.p[0],ey-w.p[1])>=12)return;
  const [x,y]=w.p,b=pieceBox(view,posed().balls),out={L:b[0]-x,R:x-b[2],U:b[1]-y,D:y-b[3]};const d=Object.keys(out).sort((p,q)=>out[q]-out[p])[0];if(out[d]>0)move(d)};
cv.addEventListener('pointerup',drop);cv.addEventListener('pointercancel',drop);
document.addEventListener('keydown',e=>{if($('list').open)return;const d={ArrowUp:'U',ArrowDown:'D',ArrowLeft:'L',ArrowRight:'R'}[e.key];
  if(d&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();if(!drag)move(d)}else if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'){e.preventDefault();undo()}});
$('undo').onclick=undo;$('reset').onclick=()=>load(S.i);$('again').onclick=()=>load(S.i);
const help=()=>{if(anim){wait=help;return}if(won(cells))return;hint=solve(cells,P.bad)[0];say('hinted');save();paint()};$('hint').onclick=help;
$('go').onclick=$('next').onclick=()=>{if(S.i<PUZZLES.length-1)load(S.i+1,true)};$('prev').onclick=()=>{if(S.i)load(S.i-1,true)};
$('open').onclick=()=>{tab=levelOf(S.i);list();$('list').showModal();const c=$('lv').querySelector('[aria-current]');c&&c.scrollIntoView&&c.scrollIntoView({block:'center'})};
$('shut').onclick=()=>$('list').close();$('list').onclick=e=>{if(e.target===$('list'))$('list').close()};
$('lv').onclick=e=>{const b=e.target.closest('button');if(b){$('list').close();load(+b.dataset.i,true)}};
function look(v){                              // 시점 바꾸기
  if(drag||v===S.view)return;const phi=view.phi;S.view=v;save();words();if(calm())resize();else{cam={phi,t0:performance.now()};paint()}}
const VIEWS=['topview','quarter'];VIEWS.forEach((k,v)=>$(k).onclick=()=>look(v));
$('snd').onclick=()=>{S.snd=S.snd?0:1;save();words();if(S.snd)sound.roll()};$('lang').onclick=()=>{S.lang=S.lang==='ko'?'en':'ko';save();words()};
const solved=()=>Object.keys(S.s).length;
function list(){$('sum').textContent=t().done(solved());
  $('tabs').innerHTML=SIZES.map((_,l)=>`<button type="button" class="b" data-l="${l}" aria-pressed="${l===tab}">${t().level(l+1)}</button>`).join('');
  $('lv').innerHTML=Array.from({length:SIZES[tab]},(_,n)=>{const i=START[tab]+n;return `<button type="button" data-i="${i}"${i===S.i?' aria-current="true"':''}${S.s[i]?' class="ok"':''} aria-label="${t().name(tab+1,n+1)}${S.s[i]?', '+t().solved:''}"><b>${n+1}</b>${S.s[i]?icon('ok'):''}</button>`}).join('')}
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b){tab=+b.dataset.l;list();$('tabs').children[tab].focus()}};

// 그림 설명: 게임과 같은 그리기 코드를 쓴다
const HOW=[
 {film:true},
 {pts:[[.2,1.2,0],[5.9,1.2,0],[.2,4.7,0],[5.900,4.700,0]],pose:()=>flat([[1,2],[2,2],[1,3],[1,4],[2,4]]),arrows:{R:'hint'},mark:{cells:[[2,2],[3,2],[2,4],[3,4]],ok:true},bad:[]},
 {pts:[[.2,1.2,0],[5.9,1.2,0],[.2,4.7,0],[5.900,4.700,0]],pose:()=>[3,4].flatMap(y=>[[1,y,0],[1,y,1],[2,y,1],[3,y,1],[3,y,0]]),bad:[[2,4],[5,3]]}];
function how(){$('how').innerHTML=t().how.map(([h,p],i)=>`<li><canvas id="h${i}" aria-hidden="true"></canvas><p><b>${h}</b>${p}</p></li>`).join('');
  if(eye)eye.disconnect();
  HOW.forEach((o,i)=>{const c=$('h'+i),w=c.clientWidth||104,h=c.clientHeight||72,r=Math.min(3,window.devicePixelRatio||1),q=c.getContext('2d');if(o.film)return reel(c);c.width=w*r;c.height=h*r;const v=makeView(w,h,o.pts);v.r=r;q.scale(r,r);drawScene(q,v,{balls:o.pose().map(c=>({c})),bad:o.bad,arrows:o.arrows,mark:o.mark,pulse:1.57})})}
function sidePic(c){                            // 옆에서 본 목표 동작. 돌려주는 함수는 시작하고 ms가 지난 때를 그린다
  const w=c.clientWidth||126,h=c.clientHeight||88,v=sideView(w,h);v.r=Math.min(3,window.devicePixelRatio||1);c.width=Math.round(w*v.r);c.height=Math.round(h*v.r);const q=c.getContext('2d'),L=layers(v,c,q,SIDE);
  return ms=>{const d=demo(ms);q.setTransform(v.r,0,0,v.r,0,0);q.clearRect(0,0,w,h);drawScene(q,v,{...d,soft:.45,mood:d.out?'happy':'',mom:{at:SIDE_MOM,wave:d.out?Math.sin(ms/110)*.28:0,mood:d.out?'happy':''}},L)}}
let eye=null;function reel(c){                 // 설명의 목표 그림: 화면에 보이는 동안 반복한다
  const draw=sidePic(c);draw(2000);if(calm()||!window.IntersectionObserver)return;
  let on=false,last=0,t0=performance.now();const me=eye=new IntersectionObserver(e=>{const was=on;on=e[e.length-1].isIntersecting;if(on&&!was)requestAnimationFrame(tick)});
  const tick=now=>{if(!on||eye!==me||!c.isConnected)return;if(now-last>30){last=now;draw((now-t0)%(DEMO+500))}requestAnimationFrame(tick)};me.observe(c)}
function words(){const x=t();$('count').innerHTML=icon('ok')+`<span>${x.solved}</span>`;document.documentElement.lang=S.lang;$('title').textContent=x.title;cv.setAttribute('aria-label',x.board);
  for(const [id,ic] of [['undo','undo'],['reset','reset'],['hint','hint'],['open','list']])$(id).innerHTML=icon(ic)+`<span>${x[id==='open'?'list':id]}</span>`;
  $('snd').innerHTML=icon(S.snd?'on':'off');$('snd').setAttribute('aria-label',S.snd?x.on:x.off);$('snd').title=S.snd?x.on:x.off;$('snd').setAttribute('aria-pressed',!!S.snd);
  $('cam').setAttribute('aria-label',x.view);VIEWS.forEach((k,v)=>{$(k).innerHTML=icon(k)+`<span>${x.views[v]}</span>`;$(k).setAttribute('aria-pressed',S.view===v)})
  $('lang').innerHTML=icon('globe')+`<span>${x.lang}</span>`;for(const id of ['prev','next'])$(id).setAttribute('aria-label',x[id]);
  $('go').innerHTML=`<span>${x.next}</span>`+icon('next');$('again').innerHTML=icon('reset')+`<span>${x.again}</span>`;$('lt').textContent=x.list;$('inst').innerHTML=icon('inst')+`<span>${x.inst}</span>`;$('ios').textContent=x.ios;$('shut').setAttribute('aria-label',x.close);
  $('name').textContent=x.name(levelOf(S.i)+1,S.i-START[levelOf(S.i)]+1);say(tipKey);info();how();if($('list').open)list();
  if(!$('win').hidden){$('wt').textContent=x.win;$('wr').textContent=x.done(solved())}
}
load(S.i,true);words();resize();
const ro=new ResizeObserver(resize);ro.observe(cv);art.ready=()=>{paint();how()};if(art.hogs)art.ready();
// 앱 설치와 오프라인 실행. 다른 페이지 안에 들어간 화면에서는 켜지 않는다
const alone=window===top,app=navigator.standalone===true||!!(window.matchMedia&&matchMedia('(display-mode:standalone)').matches);let ask=null;
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;$('inst').hidden=false});addEventListener('appinstalled',()=>{ask=null;$('inst').hidden=true});
if(ios&&!app&&alone)$('inst').hidden=false;
$('inst').onclick=async()=>{if(ask){const a=ask;ask=null;$('inst').hidden=true;a.prompt();await a.userChoice.catch(()=>0)}else if(ios)$('ios').hidden=!$('ios').hidden};
if('serviceWorker' in navigator&&alone)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
