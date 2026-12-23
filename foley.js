// Sounds built sample by sample: gunshots, bullets, the church bell and the dog. Pure maths, so it runs anywhere.
const TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v;
let sd=1;const rnd=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296},R=(a,b)=>a+rnd()*(b-a),nz=()=>rnd()*2-1;
// value of a curve [[t,v],...] at t, eased between its points
const cv=(c,t)=>{if(t<=c[0][0])return c[0][1];for(let i=1;i<c.length;i++)if(t<=c[i][0]){const u=(t-c[i-1][0])/(c[i][0]-c[i-1][0]),s=u*u*(3-2*u);return c[i-1][1]+(c[i][1]-c[i-1][1])*s}return c[c.length-1][1]};
// two pole resonator and one pole filters whose settings may move
const res=()=>{let a=0,b=0;return(x,f,bw,sr)=>{const r=Math.exp(-Math.PI*bw/sr),c=2*r*Math.cos(TAU*f/sr),y=(1-r)*Math.sqrt(1-2*r*Math.cos(2*TAU*f/sr)+r*r)*x+c*a-r*r*b;b=a;a=y;return y}};
const lp=()=>{let y=0;return(x,f,sr)=>y+=(x-y)*(1-Math.exp(-TAU*Math.min(f,sr*.45)/sr))},hp=()=>{const l=lp();return(x,f,sr)=>x-l(x,f,sr)};
const buf=(s,sr)=>new Float32Array(Math.ceil(s*sr));
function done(b,sr,fade=.02,pk=.95){let m=0,dc=0,px=0;for(let i=0;i<b.length;i++){const x=b[i];dc=.9985*(dc+x-px);px=x;b[i]=dc;m=Math.max(m,Math.abs(dc))}const k=m?pk/m:0,n=fade*sr|0;for(let i=0;i<b.length;i++)b[i]*=k*Math.min(1,(b.length-i)/n);return b}
// ---------- guns ----------
const GUNS={rifle:{t:1.9,cr:1,crD:.0042,th:1,f0:155,f1:42,thD:.075,body:.05,tail:.5,tD:.42,lo:1},mg:{t:1.1,cr:.85,crD:.0036,th:1.05,f0:140,f1:48,thD:.055,body:.04,tail:.34,tD:.26,lo:.9},smg:{t:.75,cr:.7,crD:.003,th:.72,f0:205,f1:70,thD:.036,body:.03,tail:.26,tD:.17,lo:1.25},pistol:{t:.9,cr:.8,crD:.0034,th:.75,f0:215,f1:68,thD:.04,body:.034,tail:.3,tD:.2,lo:1.2}};
function gun(k,sr){const g=GUNS[k],b=buf(g.t,sr),h=hp(),l1=lp(),l2=lp(),l3=lp(),l4=lp(),h2=hp();let ph=0;
 // the blast coming back from the trees and the walls
 const ec=[];for(let t=R(.07,.1),a=.5;t<g.t*.75;t+=R(.05,.13)*(1+t*1.5),a*=R(.66,.86))ec.push([t,a,R(.012,.03)+t*.05]);
 for(let i=0;i<b.length;i++){const t=i/sr,n=nz();const f=g.f1+(g.f0-g.f1)*Math.exp(-t/.022);ph+=TAU*f/sr;
  const nw=t<.0011?1-2*t/.0011:0; // the pressure wave itself: up, then down
  let x=nw*1.5*g.cr+h(n,1900,sr)*g.cr*(1.15*Math.exp(-t/g.crD)+.3*Math.exp(-t/.02));
  x+=Math.sin(ph)*g.th*1.5*(1-Math.exp(-t/.0012))*Math.exp(-t/g.thD);x+=l2(l1(n,1100*g.lo,sr),1500*g.lo,sr)*3.6*Math.exp(-t/g.body)*(1-Math.exp(-t/.0015));
  let e=0;for(const q of ec){const u=t-q[0];if(u>0)e+=q[1]*(1-Math.exp(-u/.006))*Math.exp(-u/q[2])}
  const T=h2(l4(l3(n,2600*Math.exp(-t*2.1)+170,sr),3200*Math.exp(-t*1.6)+260,sr),70,sr);x+=T*g.tail*(e*3.4+1.5*(1-Math.exp(-t/.03))*Math.exp(-t/g.tD));
  b[i]=Math.tanh(x*1.7)}
 return done(b,sr,.12)}
// ---------- bullets ----------
function whiz(sr){const T=R(.24,.34),b=buf(T,sr),r1=res(),r2=res(),h=hp(),f=R(3000,4600),c=T*R(.3,.4),snap=rnd()<.7;let ph=0;for(let i=0;i<b.length;i++){const t=i/sr,n=nz(),u=(t-c)/.05,dop=1/(1+.55*Math.tanh(u)),a=t<c?Math.exp(-((t-c)**2)/(2*.036**2)):Math.exp(-(t-c)/.05);ph+=TAU*620*dop/sr;let x=r1(n,f*dop*.75,420,sr)*7*a+r2(n,f*dop*.36,260,sr)*4*a+(Math.sin(ph)+.6*Math.sin(ph*2.02))*.05*a;if(snap){const s=t-c;if(s>0)x+=h(n,2600,sr)*1.5*Math.exp(-s/.0028)+(s<.0006?1:0)}b[i]=x}return done(b,sr)}
function ric(sr){const T=R(.5,.8),b=buf(T,sr),r1=res(),h=hp(),f0=R(2500,3900),f1=f0*R(.28,.42),fl=R(38,75);let ph=0,ph2=0;for(let i=0;i<b.length;i++){const t=i/sr,k=t/T,n=nz(),f=f1+(f0-f1)*Math.exp(-k*2.3),am=.62+.38*Math.sin(TAU*fl*t*(1-.35*k));ph+=TAU*f*(1+.012*Math.sin(TAU*fl*t))/sr;ph2+=TAU*f*1.51/sr;const a=(1-Math.exp(-t/.012))*Math.exp(-k*3.6);b[i]=(Math.sin(ph)*.5+Math.sin(ph2)*.16)*am*a+r1(n,f,240,sr)*5*a*am+h(n,2200,sr)*Math.exp(-t/.0035)}return done(b,sr,.08)}
const HIT={dirt:{t:.42,lf:420,ld:.03,lo:1.5,cr:.18,gr:16,gf:1500},sand:{t:.34,lf:330,ld:.034,lo:1.6,cr:.08,gr:26,gf:2600},snow:{t:.3,lf:520,ld:.026,lo:1.1,cr:.05,gr:22,gf:3400},cloth:{t:.22,lf:480,ld:.024,lo:1.4,cr:.1,gr:3,gf:1800},body:{t:.3,lf:260,ld:.03,lo:1.9,cr:.22,gr:5,gf:900,wet:1},
 wood:{t:.34,lf:700,ld:.012,lo:.7,cr:.8,gr:9,gf:2600,m:[[290,.034,1],[520,.026,.8],[910,.018,.7],[1480,.011,.5],[2300,.007,.4]]},stone:{t:.36,lf:900,ld:.008,lo:.5,cr:1.2,gr:14,gf:4200,m:[[1700,.006,.6],[3100,.005,.6],[4700,.004,.4]]},metal:{t:.9,lf:800,ld:.006,lo:.4,cr:1,gr:0,gf:0,m:[[610,.16,.5],[1130,.2,.7],[1870,.15,.8],[2760,.11,.7],[3990,.08,.5],[5630,.05,.35]]}};
function hit(k,sr){const q=HIT[k],b=buf(q.t,sr),l=lp(),l2=lp(),h=hp(),r=res(),mk=R(.88,1.14),M=(q.m||[]).map(m=>[m[0]*mk*R(.97,1.03),m[1],m[2],rnd()*TAU]);const G=[];for(let i=0;i<q.gr;i++)G.push([R(.03,q.t*.8),R(.002,.007),R(.1,.4),R(.6,1.4)]);
 for(let i=0;i<b.length;i++){const t=i/sr,n=nz();let x=l2(l(n,q.lf*(1+2*Math.exp(-t/.004)),sr),q.lf*2,sr)*q.lo*4*Math.exp(-t/q.ld)+h(n,2000,sr)*q.cr*Math.exp(-t/.0028);for(const m of M)x+=Math.sin(TAU*m[0]*t+m[3])*m[2]*.6*Math.exp(-t/m[1]);let g=0,gf=1;for(const p of G){const u=t-p[0];if(u>0&&u<p[1]*7){g+=p[2]*Math.exp(-u/p[1]);gf=p[3]}}if(g)x+=r(n,q.gf*gf,q.gf*.5,sr)*g*2.1*Math.exp(-t*4);if(q.wet){const u=t-.028;if(u>0)x+=r(n,700+900*Math.exp(-u/.02),420,sr)*3.2*Math.exp(-u/.035)}b[i]=Math.tanh(x*1.2)}return done(b,sr,.04)}
// ---------- a heavy church bell ----------
// partial (against the strike note), how loud, how long it rings; each one is a close pair, which makes the slow beating
const BELL=[[.5,.62,8.5],[1,.5,5.6],[1.19,.72,4.4],[1.5,.3,2.6],[2,1,3.2],[2.51,.34,1.7],[2.66,.3,1.5],[3.01,.44,1.35],[4.17,.36,.9],[5.43,.26,.6],[6.8,.18,.42],[8.2,.12,.3],[9.7,.08,.22]];
function bell(sr){const T=8.5,b=buf(T,sr),f=196;for(const[m,a,d]of BELL)for(const s of[-1,1]){const w=TAU*(f*m+s*(.16+.11*m*R(.7,1.3)))/sr,c=2*Math.cos(w),A=a*(s<0?.6:.4),k=Math.exp(-1/(d*.62*sr)),p=rnd()*.6;let y1=Math.sin(p-w),y2=Math.sin(p-2*w),e=A;for(let i=0,N=Math.min(b.length,d*4.6*sr);i<N;i++){const y=c*y1-y2;y2=y1;y1=y;b[i]+=y*e*Math.min(1,i/(sr*.0018));e*=k}}
 const h=res(),h2=res(),l=lp();for(let i=0;i<sr*.12;i++){const t=i/sr,n=nz();b[i]+=(h(n,2350,300,sr)*7+h2(n,980,160,sr)*5)*Math.exp(-t/.011)+l(n,300,sr)*4*Math.exp(-t/.03)}return done(b,sr,1.2)}
// ---------- the dog: a rough voice, shaped by a mouth that opens and shuts ----------
// f0 and the mouth (0 shut .. 1 wide) are curves over time; ru = roughness, br = breath
function voice(sr,o){const T=o.T,b=buf(T+.03,sr),F=[res(),res(),res(),res(),res()],hh=hp(),L=lp();let ph=0,jit=1,shm=1,pv=0,sub=0,cyc=0;const kz=o.size||1;for(let i=0;i<b.length;i++){const t=i/sr,f=cv(o.f,t)*jit*(1+(o.vib||0)*Math.sin(TAU*(o.vr||7)*t)),m=cv(o.m,t),a=cv(o.a,t),ru=o.ru*(o.rc?cv(o.rc,t):1);ph+=f/sr;if(ph>=1){ph-=1;cyc++;jit=1+nz()*.075*ru;sub=cyc%2?1:-1;shm=1+(nz()*.45+sub*.32)*ru}
  const oq=.62-.18*(o.hard||0),g=ph<oq?.5-.5*Math.cos(TAU*ph/oq):0,dg=(g-pv)*sr/Math.max(60,f)*.16;pv=g;const n=nz();let s=(o.pure?Math.sin(TAU*ph)*.8+Math.sin(2*TAU*ph)*.18+dg*.12:dg)*shm+n*(o.br||.1)*(.25+g);if(o.am)s*=1-.55*(.5+.5*Math.sin(TAU*o.am*t+Math.sin(t*9)));
  const f1=(430+520*m)*kz,f2=(1080+620*m)*kz,f3=(2350+350*m)*kz;let y=F[0](s,f1,110+90*m,sr)*5.2+F[1](s,f2,170,sr)*4.2*(.45+.55*m)+F[2](s,f3,260,sr)*3*(.25+.75*m)+F[3](s,3650*kz,380,sr)*2*m+F[4](s,f*1.02,f*.5,sr)*1.2;y+=hh(n,3000,sr)*.05*m*(o.br||.1)*4;b[i]=Math.tanh(L(y,9000,sr)*(o.dr||2))*a}return done(b,sr,.02)}
const J=(k=.08)=>1+R(-k,k);
const DOG={
 // a bright, bouncy bark
 play(sr){const p=R(455,545),T=R(.15,.19);return voice(sr,{T,f:[[0,p*.62],[.028,p],[T*.45,p*1.06],[T,p*.5]],m:[[0,.05],[.03,.9],[T*.5,1],[T,.1]],a:[[0,0],[.007,.8],[.03,1],[T*.55,.85],[T,0]],ru:.55,hard:.5,br:.16,dr:2.4,size:1.04})},
 // lower and longer, with a little growl running into it
 warn(sr){const p=R(330,385),T=R(.23,.29);return voice(sr,{T,f:[[0,p*.32],[.05,p*.42],[.085,p],[.15,p*1.04],[T,p*.46]],m:[[0,0],[.05,.12],[.095,1],[T*.65,.9],[T,.05]],a:[[0,0],[.02,.24],[.055,.3],[.075,1],[T*.65,.8],[T,0]],ru:.85,hard:.7,br:.2,dr:3,size:.95})},
 // teeth showing: harsh, torn, nearly a roar
 attack(sr){const p=R(300,360),T=R(.24,.32);return voice(sr,{T,f:[[0,p*.35],[.035,p*.6],[.06,p*1.12],[T*.6,p*.95],[T,p*.38]],m:[[0,.15],[.05,1],[T*.7,1],[T,.2]],a:[[0,0],[.012,.55],[.05,1],[T*.7,.9],[T,0]],ru:1.5,hard:1,br:.36,dr:4.4,size:.92})},
 growl(sr){const T=R(1,1.3),p=R(74,88);return voice(sr,{T,f:[[0,p*.85],[T*.4,p*1.15],[T,p*.8]],m:[[0,.05],[T*.5,.32],[T,.05]],a:[[0,0],[.16,.7],[T*.55,1],[T,0]],ru:1.25,hard:.9,br:.3,dr:3,am:R(23,29),size:.9})},
 whine(sr){const T=R(.55,.75),p=R(640,760);return voice(sr,{T,pure:1,f:[[0,p],[T*.35,p*1.42],[T*.6,p*1.3],[T,p*.86]],m:[[0,.05],[T*.4,.25],[T,.02]],a:[[0,0],[.09,.7],[T*.45,1],[T,0]],ru:.12,br:.1,dr:1.2,vib:.02,vr:8})},
 yelp(sr){const p=R(980,1120),T=.3;const a=voice(sr,{T,f:[[0,p*.7],[.03,p*1.5],[.12,p*1.32],[T,p*.55]],m:[[0,.3],[.03,1],[.16,.9],[T,.2]],a:[[0,0],[.005,1],[.13,.9],[T,0]],ru:.7,hard:.7,br:.2,dr:3.2,size:1.05}),out=buf(1.75,sr);out.set(a);let at=.4;for(const g of[.42,.27,.15]){const q=R(.2,.27),w=voice(sr,{T:q,pure:1,f:[[0,p*.78*J()],[q*.3,p*.92],[q,p*.55]],m:[[0,.1],[q*.4,.35],[q,0]],a:[[0,0],[.03,1],[q*.5,.7],[q,0]],ru:.3,br:.16,dr:1.3,vib:.03,vr:11}),o=at*sr|0;for(let i=0;i<w.length&&o+i<out.length;i++)out[o+i]+=w[i]*g;at+=q+R(.1,.18)}return out},
 // breath going out
 breath(sr){const T=R(.75,.95),b=buf(T,sr),r1=res(),r2=res(),l=lp();for(let i=0;i<b.length;i++){const t=i/sr/T,n=nz(),a=Math.sin(Math.PI*Math.pow(t,.55))**2;b[i]=(r1(n,620-160*t,300,sr)*3+r2(n,1500-300*t,600,sr)*1.4+l(n,260,sr))*a}return done(b,sr)}};
export function make(kind,sr,seed=1){sd=(seed*7919+kind.length*104729+kind.charCodeAt(0)*31+kind.charCodeAt(1))>>>0;for(let i=0;i<8;i++)rnd();return GUNS[kind]?gun(kind,sr):HIT[kind]?hit(kind,sr):DOG[kind]?DOG[kind](sr):{whiz,ric,bell}[kind](sr)}
// what is built in advance, and how many versions of each
export const SET=[['rifle',4],['play',4],['whiz',5],['dirt',4],['body',4],['smg',4],['pistol',2],['mg',4],['wood',3],['stone',3],['metal',3],['sand',2],['snow',3],['cloth',2],['ric',5],['bell',1],['warn',4],['attack',5],['growl',2],['whine',3],['yelp',1],['breath',3]];
