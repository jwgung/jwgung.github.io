// 고슴도치 3D 렌더러(거리 함수 레이마칭). 사용: hog 출력.rgba 크기 표정 톤 기울기x 기울기y 엄마 손각도
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef struct{float x,y,z;}V;
static inline V v(float x,float y,float z){V a={x,y,z};return a;}
static inline V ad(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);} static inline V su(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V mu(V a,float k){return v(a.x*k,a.y*k,a.z*k);} static inline V mm(V a,V b){return v(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline float dt(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline float ln(V a){return sqrtf(dt(a,a));} static inline V nm(V a){return mu(a,1/ln(a));}
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;} static inline float ss(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static inline V mx(V a,V b,float t){return ad(mu(a,1-t),mu(b,t));}
static inline float sm(float a,float b,float k){float h=fmaxf(k-fabsf(a-b),0)/k;return fminf(a,b)-h*h*k*.25f;}
static float ell(V p,V c,V r){p=su(p,c);V q=v(p.x/r.x,p.y/r.y,p.z/r.z),s=v(q.x/r.x,q.y/r.y,q.z/r.z);float a=ln(q),b=ln(s);return b<1e-6f?-r.y:a*(a-1)/b;}
static float cap(V p,V a,V b,float r,float*t){V pa=su(p,a),ba=su(b,a);float h=cl(dt(pa,ba)/dt(ba,ba),0,1);if(t)*t=h;return ln(su(pa,mu(ba,h)))-r;}
typedef struct{V a,b;float r,s;}Q; static Q q[600];static int nq;
static int mood,mum;static float wave;
enum{SKIN,EAR,NOSE,EYE,ARM,FOOT,SPINE,SCARF,PETAL,YOLK};
static float body(V p){float d=sm(ell(p,v(0,-.2f,0),v(.74f,.74f,.68f)),ell(p,v(0,.3f,.02f),v(.6f,.54f,.56f)),.3f);return sm(d,ell(p,v(0,.13f,.54f),v(.23f,.16f,.17f)),.16f);}
static float spines(V p,int*id,float*tt,float lim){float d=lim;for(int i=0;i<nq;i++){V c=mu(ad(q[i].a,q[i].b),.5f),e=su(p,c);if(dt(e,e)>(d+.3f)*(d+.3f))continue;float t,x=cap(p,q[i].a,q[i].b,q[i].r,&t);if(x<d){d=x;if(id){*id=i;*tt=t;}}}return d;}
static float armd(V p,int s){V a=v(s*.56f,-.08f,.36f),b=v(s*.25f,-.24f,.68f);if(mum&&s>0){a=v(.62f,.0f,.3f);b=ad(a,v(.42f*sinf(.75f+wave),.42f*cosf(.75f+wave),.12f));}return cap(p,a,b,.105f,0);}
static float map(V p,int*m,int*id,float*tt){
  float d=body(p),x;int M=SKIN;
  for(int s=-1;s<=1;s+=2){
    x=armd(p,s);if(x<d+.02f)M=x<d?ARM:M;d=sm(d,x,.05f);
  }
  #define PUT(e,k) x=e;if(x<d){d=x;M=k;}
  for(int s=-1;s<=1;s+=2){
    V c=v(s*.53f,.62f,.3f);float o=ell(p,c,v(.215f,.215f,.13f)),in=ell(p,ad(c,v(-s*.01f,-.01f,.14f)),v(.145f,.145f,.11f));x=-sm(-o,in,.05f);if(x<d){d=x;M=EAR;}
    PUT(ell(p,v(s*.26f,-.9f,.26f),v(.2f,.11f,.26f)),FOOT)
    if(mood==0||mood==3){PUT(ell(p,v(s*.27f,.33f,.535f),v(.088f,.097f,.065f)),EYE)}
  }
  PUT(ell(p,v(0,.21f,.725f),v(.118f,.085f,.08f)),NOSE)
  if(mum){V c=v(0,-.03f,.0f);V e=su(p,c);e.y+=.12f*e.z;float rr=sqrtf(e.x*e.x+e.z*e.z*1.12f)-.7f;x=sqrtf(rr*rr+e.y*e.y*.8f)-.105f;PUT(x,SCARF)PUT(cap(p,v(-.3f,-.12f,.7f),v(-.36f,-.5f,.74f),.1f,0),SCARF)PUT(ell(p,v(-.3f,-.12f,.72f),v(.14f,.12f,.1f)),SCARF)
    V f=v(.44f,.93f,.6f);for(int i=0;i<5;i++){float a=i*1.2566f;PUT(ell(p,ad(f,v(.135f*cosf(a),.135f*sinf(a),0)),v(.098f,.098f,.055f)),PETAL)}PUT(ell(p,ad(f,v(0,0,.05f)),v(.085f,.085f,.055f)),YOLK)}
  int k=0;float t=0;x=spines(p,m?&k:0,&t,d);if(x<d){d=x;M=SPINE;if(id){*id=k;*tt=t;}}
  if(m)*m=M;return d;}
static V rx(V p,float a){float c=cosf(a),s=sinf(a);return v(p.x,p.y*c-p.z*s,p.y*s+p.z*c);} static V ry(V p,float a){float c=cosf(a),s=sinf(a);return v(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}
static float rnd(int i){float x=sinf(i*127.1f+3.7f)*43758.547f;return x-floorf(x);}
static void grow(void){                         // 정수리와 등에 가시를 심는다
  int N=400;for(int i=0;i<N;i++){float y=1-(2*i+1.f)/N,r=sqrtf(1-y*y),a=i*2.39996f;V d=v(r*cosf(a),y,r*sinf(a));
    float hair=y>.62f?.62f:y>.25f?-.02f+(y-.25f)*.9f:-.1f;if(d.z>hair)continue;if(y<-.86f)continue;
    V o=v(0,.05f,0);float t=0;for(int k=0;k<40;k++)t+=body(ad(o,mu(d,t+.0f)))*-1<0?0:0;t=0;{float lo=0,hi=2;for(int k=0;k<24;k++){float m=(lo+hi)/2;if(body(ad(o,mu(d,m)))<0)lo=m;else hi=m;}t=lo;}
    V b=ad(o,mu(d,t-.03f));{V e1=su(b,v(.53f,.62f,.3f)),e2=su(b,v(-.53f,.62f,.3f));if(ln(e1)<.21f||ln(e2)<.21f)continue;}V n=nm(ad(d,ad(v(0,y>0?.38f:.12f,-.12f),mu(v(rnd(i)-.5f,rnd(i+900)-.5f,rnd(i+1800)-.5f),.32f))));float L=.32f+.1f*rnd(i+77);if(y<-.5f)L*=.8f;
    Q z={b,ad(b,mu(n,L)),.066f+.012f*rnd(i+5),rnd(i+333)};q[nq++]=z;}}
static const V TB[3]={{.27f,.125f,.075f},{.42f,.185f,.07f},{.3f,.19f,.135f}},TT[3]={{.52f,.29f,.18f},{.7f,.37f,.16f},{.54f,.38f,.27f}};
int main(int c,char**a){
  int S=atoi(a[2]);mood=atoi(a[3]);int tone=atoi(a[4]);float tx=atof(a[5]),ty=atof(a[6]);mum=c>7?atoi(a[7]):0;wave=c>8?atof(a[8]):0;grow();
  int A=3;unsigned char*o=malloc(S*S*4);float yaw=-.3f,H=1.34f;V L=nm(v(-.5f,.85f,.75f)),V0=v(0,0,1);
  #define MOD(p) ry(rx(ry(p,-tx),-ty),-yaw)
  for(int j=0;j<S;j++)for(int i=0;i<S;i++){V C=v(0,0,0);float al=0;
    for(int k=0;k<A*A;k++){float X=((i+(k%A+.5f)/A)/S*2-1)*H,Y=(1-(j+(k/A+.5f)/A)/S*2)*H+.12f;V ro=MOD(v(X,Y,3)),rd=MOD(v(0,0,-1)),l=MOD(L);float t=1.4f;int hit=0,m=0,id=0;float tt=0;
      for(int n=0;n<90&&t<4.6f;n++){float d=map(ad(ro,mu(rd,t)),0,0,0);if(d<.0012f){hit=1;break;}t+=d*.9f;}
      if(!hit)continue;al+=1;V p=ad(ro,mu(rd,t));map(p,&m,&id,&tt);float e=.002f;
      V n=nm(v(map(v(p.x+e,p.y,p.z),0,0,0)-map(v(p.x-e,p.y,p.z),0,0,0),map(v(p.x,p.y+e,p.z),0,0,0)-map(v(p.x,p.y-e,p.z),0,0,0),map(v(p.x,p.y,p.z+e),0,0,0)-map(v(p.x,p.y,p.z-e),0,0,0)));
      V col=v(.93f,.76f,.52f);float gl=.10f,sh=14,sss=.5f;
      if(m==SKIN||m==ARM){V cream=v(.97f,.79f,.52f),pk=v(.95f,.36f,.25f);float ch=0;for(int s=-1;s<=1;s+=2){V q0=su(p,v(s*.44f,.12f,.44f));ch+=expf(-dt(q0,q0)/.021f);}col=mx(cream,pk,cl(ch*1.0f,0,.8f));
        for(int s=-1;s<=1;s+=2)if(armd(p,s)<.035f){V tip=mum&&s>0?ad(v(.62f,0,.3f),v(.42f*sinf(.75f+wave),.42f*cosf(.75f+wave),.12f)):v(s*.25f,-.24f,.68f);float g=ss(.42f,.03f,ln(su(p,tip)));col=mx(col,v(.62f,.31f,.2f),g*.75f);}
        if(p.z>.3f){float w=.026f,ink=0;
          if(mood==1)for(int s=-1;s<=1;s+=2){float x=p.x-s*.27f,y=p.y-.35f;if(y<.01f)ink=fmaxf(ink,ss(w+.008f,w-.004f,fabsf(sqrtf(x*x+y*y)-.075f)));}
          if(mood==2)for(int s=-1;s<=1;s+=2){float x=p.x-s*.27f,y=p.y-.3f;if(y>-.01f)ink=fmaxf(ink,ss(w+.01f,w-.002f,fabsf(sqrtf(x*x+y*y)-.08f)));}
          V ik=v(.06f,.035f,.03f);
          if(mood<2){float x=p.x,y=p.y-.085f;if(y<0)ink=fmaxf(ink,.8f*ss(.019f,.007f,fabsf(sqrtf(x*x+y*y)-.055f)));}
          if(mood==2){float x=p.x,y=p.y-.09f;if(y<0){float g=ss(.1f,.088f,sqrtf(x*x+y*y*.8f));col=mx(col,v(.55f,.12f,.09f),g);}}
          if(mood==3){float x=p.x,y=p.y-.04f;float g=ss(.058f,.046f,sqrtf(x*x+y*y*.7f));col=mx(col,v(.5f,.12f,.09f),g);}
          col=mx(col,ik,ink);}}
      else if(m==EAR){V cc=v((p.x<0?-1:1)*.525f,.61f,p.z);float g=ss(.17f,.1f,ln(su(p,cc)));col=mx(v(.9f,.5f,.33f),v(.74f,.27f,.17f),p.z>.3f?g:0);}
      else if(m==NOSE||m==EYE){col=v(.035f,.026f,.028f);gl=m==EYE?.75f:.42f;sh=m==EYE?90:32;sss=0;}
      else if(m==FOOT){col=v(.4f,.21f,.14f);sss=.3f;}
      else if(m==SCARF){col=v(.8f,.13f,.07f);sss=.3f;}
      else if(m==PETAL)col=v(.95f,.9f,.84f);else if(m==YOLK)col=v(.95f,.55f,.08f);
      else if(m==SPINE){float g=q[id].s;V b=mx(TB[tone],TT[tone],.25f+.35f*g);col=mx(b,mx(TT[tone],v(.84f,.57f,.33f),g>.72f?.55f:.12f),ss(.45f,1.f,tt)*.8f);sss=.25f;gl=.12f;}
      float ao=0,w=1;for(int k2=1;k2<=5;k2++){float h=.045f*k2;ao+=(h-map(ad(p,mu(n,h)),0,0,0))*w;w*=.72f;}ao=cl(1-2.1f*ao,0.12f,1);
      float sd=1,s0=.03f;for(int k2=0;k2<26&&s0<1.4f;k2++){float h=map(ad(p,mu(l,s0)),0,0,0);sd=fminf(sd,.5f+.5f*h/(.16f*s0));if(sd<0)break;s0+=cl(h,.02f,.12f);}sd=cl(sd,0,1);sd=sd*sd*(3-2*sd);
      float nl=dt(n,l),dif=cl((nl+.35f)/1.35f,0,1)*(.45f+.55f*sd);V up=MOD(v(0,1,0)),vw=mu(rd,-1),hf=nm(ad(l,vw));float sky=.5f+.5f*dt(n,up),fr=powf(1-cl(dt(n,vw),0,1),3);
      V li=ad(ad(mu(v(1.f,.93f,.82f),1.28f*dif),mu(v(.62f,.6f,.66f),.42f*sky*ao)),mu(v(.62f,.42f,.3f),.3f*ao));
      V sc=mu(v(.35f,.12f,.05f),sss*(1-dif)*.55f);V r=mm(col,ad(li,sc));float sp=powf(cl(dt(n,hf),0,1),sh)*gl*(.3f+.7f*sd);r=ad(r,mu(v(1,.97f,.92f),sp+fr*.12f*ao*(m==EYE||m==NOSE?1.4f:1)));
      {r=mu(r,1.02f);float lm=dt(r,v(.3f,.59f,.11f)),q2=(1-expf(-lm*1.35f))/fmaxf(lm,1e-4f);V u=mu(r,q2),w2=v(1-expf(-r.x*1.35f),1-expf(-r.y*1.35f),1-expf(-r.z*1.35f));u=mx(w2,u,.55f);C=ad(C,v(powf(cl(u.x,0,1),.4545f),powf(cl(u.y,0,1),.4545f),powf(cl(u.z,0,1),.4545f)));}}
    unsigned char*z=o+(j*S+i)*4;if(al>0){C=mu(C,1/al);z[0]=cl(C.x,0,1)*255+.5f;z[1]=cl(C.y,0,1)*255+.5f;z[2]=cl(C.z,0,1)*255+.5f;}else z[0]=z[1]=z[2]=0;z[3]=al*255/(A*A)+.5f;}
  FILE*f=fopen(a[1],"wb");fwrite(o,1,S*S*4,f);fclose(f);fprintf(stderr,"spines %d\n",nq);}
