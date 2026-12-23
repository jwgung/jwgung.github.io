const fs=require('fs'),{JSDOM}=require('jsdom'),{createCanvas}=require('@napi-rs/canvas');const D=__dirname+"/../";let Img;const ROOT=D;
// 테스트용 Image: 실제 webp를 미리 읽어 두고 src를 지정하면 바로 onload를 부른다
const {loadImage}=require('@napi-rs/canvas');
const art=async D=>{const I={};for(const k of ['hogs','mom']){const m=await loadImage(D+k+'.webp'),c=createCanvas(m.width,m.height);c.getContext('2d').drawImage(m,0,0);I[k]=c}
  return function(){return {onload:null,set src(v){this._c=I[v.match(/(\w+)\.webp/)[1]];this.onload()}}}};

function boot({w=374,h=400,store={},lang='ko-KR'}={}){
  const errs=[];const html=fs.readFileSync(D+'index.html','utf8').replace(/<script src[^]*?<\/script>/g,'').replace(/<link[^>]*>/g,'');
  const dom=new JSDOM(html,{url:'https://example.test/',runScripts:'outside-only',pretendToBeVisual:false});const W=dom.window;
  let now=1000,raf=[];W.requestAnimationFrame=f=>raf.push(f);W.performance.now=()=>now;Object.defineProperty(W.navigator,'language',{value:lang});
  for(const k in store)if(k!=='at')W.localStorage.setItem(k,store[k]);if(store.at){const src=fs.readFileSync(D+'puzzles.js','utf8').match(/^  .*'$|^  .*',$/gm).join('').match(/'[^']+'/g).map(q=>q.slice(1,-1)),m=x=>Object.fromEntries(Object.entries(x||{}).map(([k,v])=>[src[k],v]));W.localStorage.setItem('rolling-hedgehogs-3',JSON.stringify({snd:1,lang:'',i:src[store.at.i||0],m:m(store.at.m),s:m(store.at.s)}))}
  W.HTMLCanvasElement.prototype.getContext=function(){this._c=this._c||createCanvas(this.width,this.height);if(this._c.width!==this.width||this._c.height!==this.height)this._c=createCanvas(this.width,this.height);const g=this._c.getContext('2d');if(!g._w){g._w=1;const o=g.drawImage.bind(g);g.drawImage=(s,...a)=>o(s._c||s,...a)}return g};
  const size=function(k){return function(){return this.id==='cv'?k?h:w:this.id==='peek'?k?146:292:k?78:112}};Object.defineProperty(W.HTMLCanvasElement.prototype,'clientWidth',{get:size(0)});Object.defineProperty(W.HTMLCanvasElement.prototype,'clientHeight',{get:size(1)});
  W.devicePixelRatio=2;W.ResizeObserver=class{constructor(f){this.f=f}observe(){}};W.HTMLDialogElement.prototype.showModal=function(){this.open=true};W.HTMLDialogElement.prototype.close=function(){this.open=false};
  W.HTMLCanvasElement.prototype.setPointerCapture=()=>{};W.setInterval=()=>0;
  // 크기를 먼저 정한 캔버스에 문맥을 붙이기 위해 width 변경 시 새 캔버스를 만든다
  W.addEventListener('error',e=>errs.push(e.message));
  const src=['engine','puzzles','draw','game'].map(f=>fs.readFileSync(D+f+'.js','utf8')).join('\n;\n').replace("const cv=$('cv'),g=cv.getContext('2d');","const cv=$('cv');let g=new Proxy({},{get:(_,k)=>{const c=cv.getContext('2d'),v=c[k];return typeof v==='function'?v.bind(c):v},set:(_,k,v)=>{cv.getContext('2d')[k]=v;return true}});");
  W.setInterval=()=>0;W.Image=Img;W.eval(src+';window.T={PUZZLES,solve,flat,roll,makeView,FULL,pieceBox,blocked,OLD300,OLD60,SIZES,PITCH,full}');
  const run=(ms,dt=30)=>{const end=now+ms;while(now<end){now+=dt;const q=raf;raf=[];q.forEach(f=>f(now))}};
  const $=i=>W.document.getElementById(i);
  return {W,$,run,errs,key:(k,o={})=>W.document.dispatchEvent(new W.KeyboardEvent('keydown',{key:k,bubbles:true,...o})),
    ptr:(t,x,y,b=0)=>{const e=new W.MouseEvent(t,{clientX:x,clientY:y,button:b,bubbles:true});Object.defineProperty(e,'pointerId',{value:1});$('cv').dispatchEvent(e)},
    S:()=>{const o=JSON.parse(W.localStorage.getItem('rolling-hedgehogs-3')),n=k=>W.T.PUZZLES.findIndex(p=>p.id===k),f=m=>new Proxy(Object.fromEntries(Object.entries(m).map(([k,v])=>[n(k),v])),{get:(t,k)=>t[k]??''});return {...o,i:n(o.i),m:f(o.m),s:f(o.s)}},shot:n=>fs.writeFileSync(n+'.png',$('cv')._c.toBuffer('image/png')),w,h};
}
const loadArt=async()=>{Img=await art(D)};module.exports={boot,load:loadArt};
if(require.main===module)(async()=>{await loadArt();
 let pass=0,fail=0;const ok=(n,c)=>{c?pass++:(fail++,console.log('FAIL',n))};const K={U:'ArrowUp',D:'ArrowDown',L:'ArrowLeft',R:'ArrowRight'};
 let g=boot();g.run(100);g.shot('p1');ok('first tip',/밀어서/.test(g.$('tip').textContent));ok('undo disabled',g.$('undo').disabled);
 // 전체 문제를 방향키로 끝까지 푼다. 인자로 나눠 병렬 실행: node play.js 시작 끝
 const T=g.W.T,HD=T.PUZZLES.findIndex((p,i)=>{const c=T.flat(p.cells),f=d=>!T.blocked(T.roll(c,d),p.bad);return i>9&&f('U')&&!f('D')}),lv=i=>{let l=0;while(i>=T.SIZES[l])i-=T.SIZES[l++];return [l+1,i+1]},A=+process.argv[2]||0,Z=+process.argv[3]||T.PUZZLES.length;g=boot({w:120,h:130,store:{at:{i:A}}});g.run(40);
 T.PUZZLES.forEach((P,i)=>{if(i<A||i>=Z)return;const s=T.solve(T.flat(P.cells),P.bad);ok('best '+i,s.length===P.best);ok('name '+i,g.$('name').textContent===`${lv(i)[0]}단계 ${lv(i)[1]}번`);
   for(const d of s){g.key(K[d]);g.run(400,400)}ok('win '+i,!g.$('win').hidden&&g.S().s[i]===1);if(i<Z-1){g.$('go').click();g.run(30)}});
 if(A){console.log('pass',pass,'fail',fail);return}
 g=boot({store:{at:{i:49,s:Object.fromEntries(T.PUZZLES.map((_,i)=>[i,1]).slice(0,49))}}});g.run(40);for(const d of T.solve(T.flat(T.PUZZLES[49].cells),T.PUZZLES[49].bad)){g.key(K[d]);g.run(400,400)}
 ok('last: no next',g.$('go').hidden&&g.$('next').disabled);g.$('open').click();ok('list',g.$('tabs').children.length===5&&g.$('lv').querySelectorAll('.ok').length===10&&/50 \/ 50/.test(g.$('sum').textContent));
 g.$('tabs').children[1].click();g.$('lv').querySelectorAll('button')[4].click();g.run(50);ok('jump',g.$('name').textContent==='2단계 5번'&&!g.$('list').open);
 // 막힘, 되돌리기, 처음부터
 const P=T.PUZZLES[14];let c=T.flat(P.cells);const bad=Object.keys(K).find(d=>{const b=T.blocked(T.roll(c,d),P.bad);return b&&!b.wall}),good=Object.keys(K).find(d=>!T.blocked(T.roll(c,d),P.bad));
 console.log('2-2 badger-blocked dir',bad,'free',good);{const f=T.PUZZLES.findIndex((p,i)=>i>14&&Object.keys(K).some(d=>{const b=T.blocked(T.roll(T.flat(p.cells),d),p.bad);return b&&!b.wall})),p=T.PUZZLES[f],e=Object.keys(K).find(d=>{const b=T.blocked(T.roll(T.flat(p.cells),d),p.bad);return b&&!b.wall});
  const q=boot({store:{at:{i:f}}});q.run(40);q.key(K[e]);q.run(150);q.shot('blocked');ok('badger msg',/오소리/.test(q.$('tip').textContent));q.run(400);ok('blocked roll not kept',q.S().m[f]==='')}
 g.key(K[good]);g.run(450);ok('counted',g.S().m[14]===good);g.key('z',{ctrlKey:true});g.run(450);ok('undo',g.S().m[14]==='');g.key(K[good]);g.run(450);g.$('undo').click();g.run(450);ok('undo btn',g.S().m[14]==='');
 g.key(K[good]);g.run(450);g.$('reset').click();g.run(50);ok('reset',g.S().m[14]===''&&g.$('undo').disabled);
 // 힌트만 따라 풀기: 별 2개 제한
 for(let i=0;i<60&&g.$('win').hidden;i++){g.$('hint').click();g.run(30);if(i===2)g.shot('hint');const d=T.solve;const st=g.S().m[14];let q=T.flat(P.cells);for(const m of st)q=T.roll(q,m);g.key(K[T.solve(q,P.bad)[0]]);g.run(450)}
 ok('hint win',!g.$('win').hidden&&/푼 문제/.test(g.$('wr').textContent));ok('keeps best 3',!g.$('count').hidden);g.$('again').click();g.run(30);ok('again',g.$('win').hidden);
 // 터치: 밀기, 화살표 누르기, 짧게 밀었다 놓기, 오른쪽 버튼 무시
 g=boot();g.run(50);const s=T.solve(T.flat(T.PUZZLES[0].cells),[]);const V=T.makeView(g.w,g.h,T.FULL,T.PITCH[0]),D={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]}[s[0]];
 const push=(k,n=8)=>{g.ptr('pointerdown',180,250);for(let i=1;i<=n;i++){g.run(40);g.ptr('pointermove',180+D[0]*k*i/n,250+D[1]*k*i/n)}};
push(18);g.ptr('pointerup',180+D[0]*18,250+D[1]*18);g.run(500);ok('slow short push ignored',!g.S().m[0]);
 // 속도: 빠르게 밀든 천천히 밀든, 방향키든 굴러가는 시간이 같다. 한 번 밀면 한 번만 굴러간다
 {const took=f=>{const q=boot();q.run(50);f(q);let n=0;while(!q.S().m[0]&&n<100){q.run(10,10);n++}return [n*10,q]},at=(q,t,k)=>q.ptr(t,180+D[0]*k,250+D[1]*k);
  const [k1]=took(q=>q.key(K[s[0]])),[k2,q2]=took(q=>{at(q,'pointerdown',0);at(q,'pointermove',160);at(q,'pointerup',160)}),[k3,q3]=took(q=>{at(q,'pointerdown',0);for(let i=1;i<=24;i++){q.run(40);at(q,'pointermove',i)}});
  console.log('roll ms key/fast/slow',k1,k2,k3);ok('same speed',k1===k2&&k1===k3&&k1>=340&&k1<=380);for(let i=25;i<200;i+=5)at(q3,'pointermove',i);at(q3,'pointerup',200);q3.run(900);q2.run(900);ok('one push, one roll',q2.S().m[0]===s[0]&&q3.S().m[0]===s[0]);
  const f=boot();f.run(50);at(f,'pointerdown',0);f.run(60);at(f,'pointerup',16);f.run(450);ok('short quick flick rolls',f.S().m[0]===s[0])}
 push(70,2);g.run(60);g.shot('drag');g.ptr('pointerup',180+D[0]*70,250+D[1]*70);g.run(450);ok('push rolls',g.S().m[0]===s[0]);
 let q=T.flat(T.PUZZLES[0].cells);q=T.roll(q,s[0]);const b=T.pieceBox(V,q.map(c=>({c}))),cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2;g.ptr('pointerdown',cx,cy);g.ptr('pointerup',cx,cy);g.run(450);ok('tap on piece ignored',g.S().m[0].length===1);
 const tap={U:[cx,b[1]-18],D:[cx,b[3]+18],L:[b[0]-18,cy],R:[b[2]+18,cy]}[s[1]];g.ptr('pointerdown',...tap,2);g.ptr('pointerup',...tap,2);g.run(450);ok('right button ignored',g.S().m[0].length===1);g.ptr('pointerdown',...tap);g.ptr('pointerup',...tap);g.run(450);ok('tap arrow',g.S().m[0]===s.slice(0,2));
 g.ptr('pointerdown',180,250);g.ptr('pointermove',180,234);g.ptr('pointercancel',180,234);g.run(450);ok('cancel',g.S().m[0].length===2);
 // 새로고침 복원, 손상된 저장값, 영어, 소리
 const saved=g.W.localStorage.getItem('rolling-hedgehogs-3');let r=boot({store:{'rolling-hedgehogs-3':saved}});r.run(50);ok('restore',!r.$('undo').disabled&&r.S().m[0].length===2);r=boot({store:{'rolling-hedgehogs-1':'{"i":13,"m":{},"s":{"0":3,"13":2,"59":1},"snd":0,"lang":"en"}'}});r.run(50);{const F=r.W.T.OLD60;ok('old save moved',r.S().i===Math.max(0,F[13])&&!!r.S().s[0]&&Object.keys(r.S().s).length===[0,13,59].filter(i=>F[i]>=0).length&&r.S().lang==='en');
  const O=r.W.T.OLD300,kept=O.filter(j=>j>=0),at=O.findIndex(j=>j>20);r=boot({store:{'rolling-hedgehogs-2':JSON.stringify({i:at,m:{},s:Object.fromEntries(O.map((_,i)=>[i,1])),snd:1,lang:'ko'})}});r.run(50);const k=Object.keys(r.S().s).map(Number);ok('300 save: kept puzzles solved',k.length===kept.length&&kept.every(j=>k.includes(j))&&r.S().i===O[at]);
  // 380문제 판 기록: 남은 문제는 표시하고, 뺀 문제의 기록도 저장소에 남긴다
  const ids=require(ROOT+'tools/puzzles380.js').PUZZLES.map(p=>p.id),raw=()=>JSON.parse(r.W.localStorage.getItem('rolling-hedgehogs-3'));r=boot({store:{'rolling-hedgehogs-3':JSON.stringify({i:ids[200],m:{},s:Object.fromEntries(ids.map(k=>[k,1])),snd:1,lang:'ko'})}});r.run(50);r.$('open').click();r.$('tabs').children[2].click();
  ok('380 save list',r.$('lv').children.length===10&&r.$('lv').querySelectorAll('.ok').length===10&&/50 \/ 50/.test(r.$('sum').textContent));r.$('shut').click();r.key('ArrowUp');r.run(400);ok('380 save not lost',Object.keys(raw().s).length===380&&!r.errs.length)}r=boot({store:{'rolling-hedgehogs-2':'{"i":999,"m":{"0":"XYZ"}}'}});r.run(50);ok('bad save',/1단계 1번/.test(r.$('name').textContent));r=boot({store:{'rolling-hedgehogs-2':'nope'}});r.run(50);ok('broken json',r.errs.length===0);
 r=boot({store:{at:{i:HD}}});r.run(40);r.key('ArrowDown');r.run(60);r.$('hint').click();r.run(600);ok('hint during animation',/노란/.test(r.$('tip').textContent));r.key('ArrowUp');r.run(600);r.key('ArrowUp');r.run(60);r.$('reset').click();r.run(600);ok('reset during animation',r.S().m[HD]===''&&r.$('undo').disabled);
 r=boot();r.run(40);{const m={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]};const sw=d=>{r.ptr('pointerdown',180,250);r.ptr('pointermove',180+m[d][0]*30,250+m[d][1]*30);r.ptr('pointermove',180+m[d][0]*70,250+m[d][1]*70);r.ptr('pointerup',180+m[d][0]*70,250+m[d][1]*70)};r.key(K[s[0]]);r.run(60);sw(s[1]);r.run(700);ok('swipe during roll',r.S().m[0]===s.slice(0,2));sw(s[2]);r.run(700);ok('swipe win',!r.$('win').hidden)}
 r=boot({store:{at:{i:HD}}});r.run(40);r.key('ArrowDown');r.run(60);r.key('ArrowUp');r.run(900);ok('key during bump',r.S().m[HD]==='U');
 r=boot({lang:'en-US'});r.run(50);ok('english',r.$('title').textContent==='Rolling Hedgehogs'&&!/[가-힣]/.test(r.W.document.querySelector('main').textContent.replace('한국어','')));r.$('lang').click();ok('to korean',r.$('title').textContent==='데굴데굴 고슴도치');r.$('snd').click();ok('sound off',r.S().snd===0);
 // 시점: 두 버튼, 저장, 복원, 바뀐 시점에서 조작, 굴리는 중 전환, 예전 저장값
 r=boot();r.run(50);const VB=['topview','quarter'],on=v=>VB.every((k,i)=>r.$(k).getAttribute('aria-pressed')===String(i===v));ok('two views',on(0)&&r.$('cam').children.length===2&&r.$('quarter').textContent==='쿼터뷰'&&r.$('topview').textContent==='탑뷰');
 for(const v of [1,0]){r.$(VB[v]).click();r.run(600);r.shot('view'+v);ok('view '+v,r.S().view===v&&on(v))}
 for(const v of [0,1])for(let n=0;n<4;n++){const Q=T.PUZZLES[20+n*7+v],a=T.solve(T.flat(Q.cells),Q.bad);r=boot();r.run(50);r.$(VB[v]).click();r.run(600);const w=JSON.parse(r.W.localStorage.getItem('rolling-hedgehogs-3')||'{}');r=boot({store:{'rolling-hedgehogs-3':JSON.stringify({...w,i:Q.id,view:v,m:{},s:{}})}});r.run(50);ok('view kept',r.S().view===v&&on(v));
  r.key(K[a[0]]);r.run(450);ok('key '+v+n,r.S().m[r.S().i]===a[0]);
  let q=T.roll(T.flat(Q.cells),a[0]);const b=T.pieceBox(T.makeView(r.w,r.h,T.FULL,T.PITCH[v]),q.map(c=>({c}))),x=(b[0]+b[2])/2,z=(b[1]+b[3])/2,p={U:[x,b[1]-12],D:[x,b[3]+12],L:[b[0]-12,z],R:[b[2]+12,z]}[a[1]];r.ptr('pointerdown',...p);r.ptr('pointerup',...p);r.run(450);ok('arrow '+v+n,r.S().m[r.S().i]===a.slice(0,2));
  const d={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]}[a[2]];r.ptr('pointerdown',180,200);r.ptr('pointermove',180+d[0]*40,200+d[1]*40);r.ptr('pointermove',180+d[0]*80,200+d[1]*80);r.ptr('pointerup',180+d[0]*80,200+d[1]*80);r.run(400);ok('push '+v+n,r.S().m[r.S().i]===a.slice(0,3));
  r.key(K[a[3]]);r.run(60);r.$(VB[1-v]).click();r.run(900);ok('view during roll',r.S().m[r.S().i]===a.slice(0,4)&&r.S().view===1-v);
  for(const d of a.slice(4)){r.key(K[d]);r.run(400,400)}ok('win '+v+n,!r.$('win').hidden&&!r.errs.length);r.run(1500);r.shot('won'+v)}
 for(const o of ['{"v":2,"y":3}','{"v":0}','{"view":9}']){r=boot({store:{'rolling-hedgehogs-3':o}});r.run(50);ok('old view save',on(0)&&r.S().view===0&&!['v','y'].some(k=>k in JSON.parse(r.W.localStorage.getItem('rolling-hedgehogs-3')))&&!r.errs.length)}
 // 목표 동작 안내: 처음 하는 사람에게는 조작할 때까지, 낮은 울타리에 잘못 부딪히면 한 번 보여 준다
 r=boot();ok('peek waits',r.$('peek').hidden);r.run(900);ok('peek for new player',!r.$('peek').hidden);r.run(9000);ok('peek loops',!r.$('peek').hidden);r.key(K[s[0]]);r.run(60);ok('peek ends on move',r.$('peek').hidden);r.run(6000);ok('peek stays off',r.$('peek').hidden&&!r.errs.length);
 r=boot({store:{at:{i:0,s:{0:1,1:1,2:1}}}});r.run(1500);ok('no peek after 3 solved',r.$('peek').hidden);
 {let gates=0,walls=0;for(const [k,p] of T.PUZZLES.entries()){if(gates&&walls)break;for(const d of 'UDLR'){const c=T.flat(p.cells),b=T.blocked(T.roll(c,d),p.bad);if(!b||!b.wall)continue;const gate=d==='U'&&b.cells.some(q=>q[1]===-1&&(q[0]===3||q[0]===4));if(gate?gates:walls)continue;gate?gates++:walls++;
   r=boot({store:{at:{i:k,s:{0:1,1:1,2:1,3:1,4:1}}}});r.run(50);r.key(K[d]);r.run(1200);ok('bump '+k+d+gate,r.$('peek').hidden===!gate&&(gate?/다리 사이/:/높은 울타리/).test(r.$('tip').textContent)&&r.S().m[k]==='');if(gate){r.run(4500);ok('gate peek once',r.$('peek').hidden&&!r.errs.length)}}}ok('bump cases',gates&&walls)}
 // 앱 설치 버튼: 브라우저가 설치를 허용할 때만 보이고, 누르면 설치 창을 한 번 연다
 r=boot();r.run(50);ok('install hidden',r.$('inst').hidden&&r.$('ios').hidden);{let n=0;const e=new r.W.Event('beforeinstallprompt',{cancelable:true});e.prompt=()=>n++;e.userChoice=Promise.resolve();r.W.dispatchEvent(e);ok('install shown',e.defaultPrevented&&!r.$('inst').hidden&&r.$('inst').textContent==='앱 설치');r.$('inst').click();r.$('inst').click();ok('install once',n===1&&r.$('inst').hidden&&!r.errs.length)}
 r=boot({lang:'en-US'});r.run(50);ok('english views',r.$('quarter').textContent==='Angled'&&r.$('topview').textContent==='Top');
 // 빠른 연속 입력
 r=boot();r.run(50);for(const d of s){r.key(K[d])}r.run(1500);ok('queued keys',!r.$('win').hidden||s.length>3);ok('no errors',!g.errs.length&&!r.errs.length);
 console.log('pass',pass,'fail',fail);
})();
