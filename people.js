// Loads the sculpted people, gives them skeletons, palettes and procedural animation.
import * as THREE from 'three';import {Skirt,Ribbon,SC,SR,env} from './phys.js';import {uDt,DETAIL} from './tex.js';
export const BAND_RED='#b3261c';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion();
let META,BIN;const lin=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};
export async function loadPeople(on){
  META=await(await fetch('assets/people.json')).json();const r=await fetch('assets/people.bin');const tot=Object.values(META.parts).reduce((m,p)=>Math.max(m,p.i+p.ni*2),0);
  if(!r.body){BIN=await r.arrayBuffer();return}const rd=r.body.getReader(),ch=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);n+=value.length;on&&on(Math.min(1,n/tot))}
  const u=new Uint8Array(n);let o=0;for(const c of ch){u.set(c,o);o+=c.length}BIN=u.buffer}
// material ids: skin coat leg boot leather metal hair accent white iris lip shirt band sole pupil brass
const ROUGH=[.55,.94,.94,.5,.6,.55,.72,.92,.12,.1,.42,.93,.9,.9,.08,.45,.6],METAL=[0,0,0,0,0,.35,0,0,0,0,0,0,0,0,0,.85,0];
const SKIN={fair:'#b98468',tan:'#a47150',dark:'#5b3826',pale:'#c39a80'};
const pal=(o)=>{const s=SKIN[o.skin||'fair'];return[s,o.coat||'#5a5638',o.leg||'#4a4530',o.boot||'#2a1c13',o.leather||'#4a3220',o.metal||'#46472f',o.hair||'#3a2618',o.accent||'#6d6444','#8f877b',mixc(o.eye||'#4d6a4c','#1c140e',.55),o.lip||mixc(s,'#a8544a',.42),o.shirt||'#b7a98a','#b3261c','#17100c','#050404','#7d6128','#3d1613']};
const mixc=(a,b,t)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),t).getHexString();
const OURS={coat:'#575434',leg:'#4d482f',metal:'#474a2e',accent:'#6b6140'},KARTH={coat:'#4b5a66',leg:'#3d4852',metal:'#36424c',accent:'#55616b',boot:'#15120f',leather:'#231a14'};
export const LOOK={
  teddykid:{pr:1,b:'boy',h:'teddykid',c:{skin:'fair',hair:'#5a3820',shirt:'#c4b48f',leg:'#51402e',boot:'#3b281a',leather:'#4b2f1c'}},
  teddyteen:{b:'civ',h:'teddy',s:.93,c:{skin:'fair',hair:'#5a3820',shirt:'#8d8368',leg:'#4b4031',boot:'#2d1f15'}},
  teddy:{b:'soldier',h:'teddy',hat:'brodie',band:1,c:{...OURS,skin:'fair',hair:'#5a3820'}},
  teddybare:{b:'soldier',h:'teddy',band:1,c:{...OURS,skin:'fair',hair:'#5a3820'}},
  teddyciv:{b:'civ',h:'teddy',c:{skin:'fair',hair:'#5a3820',shirt:'#a89a7a',leg:'#4b4031',boot:'#2d1f15'}},
  hanna:{pr:2,b:'girl',h:'hanna',c:{skin:'fair',hair:'#6a3f22',coat:'#4a7280',accent:'#d8cdb4',boot:'#3b281a',leg:'#c98f6e'}},
  hannaold:{b:'dress',h:'hannaold',c:{skin:'fair',hair:'#6a3f22',coat:'#4d6470',accent:'#cfc3a8',leg:'#3a3531',boot:'#241a14'}},
  mama:{pr:2,b:'mama',h:'mama',c:{skin:'fair',hair:'#5f3a20',coat:'#8a4230',accent:'#d9ccb0',leg:'#3a3531',boot:'#241a14',shirt:'#d9ccb0'}},
  papa:{pr:1,b:'civ',h:'papa',hat:'flat',c:{skin:'tan',hair:'#3a2416',shirt:'#cdbf9d',leg:'#54452f',boot:'#2d1f15',metal:'#5d4a33',eye:'#4d6a4c'}},
  dov:{b:'soldierbig',h:'dov',hat:'brodie',c:{...OURS,skin:'dark',hair:'#120c09',eye:'#2a180e',coat:'#504d30'}},
  biscuit:{b:'soldierbig',h:'biscuit',hat:'brodie',c:{...OURS,skin:'pale',hair:'#9a4a1e',eye:'#4c7a8c',coat:'#5f5c3b'}},
  ines:{scarf:'#8a7f5c',b:'soldierf',h:'ines',hat:'cap',c:{...OURS,skin:'tan',hair:'#17100f',eye:'#33200f',coat:'#54573a'}},
  emil:{b:'soldier',h:'emil',c:{...KARTH,skin:'pale',hair:'#b0884a',eye:'#5a8aa0'}},
  karthA:{b:'soldier',h:'karthA',hat:'crest',c:{...KARTH,skin:'fair',hair:'#2a1d14'}},
  karthB:{b:'soldier',h:'karthB',hat:'crest',c:{...KARTH,skin:'tan',hair:'#3a2a1c',coat:'#45535e'}},
  guard:{b:'coat',h:'karthB',hat:'crest',c:{...KARTH,skin:'fair',coat:'#343f4a',leg:'#2c353e',metal:'#27313a'}},
  officerk:{b:'coat',h:'karthA',hat:'officer',c:{...KARTH,skin:'fair',coat:'#3a4650',accent:'#1d242b'}},
  rusk:{b:'coat',h:'rusk',hat:'officer',c:{skin:'pale',hair:'#2b2220',eye:'#7f949c',coat:'#262c35',leg:'#22272f',boot:'#0c0a09',leather:'#120d0a',accent:'#10141a'}},
  ruskold:{b:'coat',h:'ruskold',c:{skin:'pale',hair:'#8f8982',eye:'#7f949c',coat:'#262c35',leg:'#22272f',boot:'#0c0a09',leather:'#120d0a'}},
  lotte:{pr:2,b:'tot',h:'lotte',c:{skin:'pale',hair:'#33251e',coat:'#7a4a58',accent:'#d8cdb4',leg:'#d3a184',boot:'#201612',eye:'#7f949c'}},
  lotteold:{b:'dress',h:'lotteold',c:{skin:'pale',hair:'#33251e',coat:'#2f2430',accent:'#4b3b46',leg:'#1c1719',boot:'#120d0c',eye:'#7f949c'}},
  folkm:{scarf:'#5c4a3c',b:'civ',h:'papa',hat:'flat',c:{skin:'tan',hair:'#5b5148',shirt:'#6d6150',leg:'#403629',metal:'#3d342a'}},
  folkf:{pr:3,scarf:'#6e3b34',b:'dress',h:'mama',c:{skin:'fair',hair:'#7d756b',coat:'#4d4650',accent:'#8b8070',leg:'#2c2725'}}
};
// what each head is like, for the painted parts of the face (same numbers the sculptor uses): [width, kid, fem, age, squint, brow, long hair, stubble, freckles]
const FACE={teddy:[1,0,0,0,0,0,0,.45,0],karthA:[1,0,0,0,.5,.5,0,.7,0],karthB:[.96,0,0,.5,0,0,0,.6,0],emil:[.96,0,0,0,0,0,0,.15,.3],biscuit:[1.04,0,0,0,0,0,0,.35,1],papa:[1.02,0,0,.4,0,0,0,.6,0],rusk:[.95,0,0,.3,.8,.7,0,.5,0],ruskold:[.95,0,0,1,.7,.3,0,.8,0],dov:[1.07,0,0,.7,0,0,0,.5,0],
 ines:[.94,0,1,0,0,0,1,0,0],mama:[.96,0,1,.15,0,0,1,0,0],hannaold:[.95,0,1,0,0,0,1,0,.35],lotteold:[.92,0,1,0,0,.3,1,0,0],hanna:[.97,.35,.9,0,0,0,1,0,.7],teddykid:[1,1,.5,0,0,0,0,0,.6],lotte:[.98,1,.8,0,0,0,1,0,0]};
// surface of each material id: [detail layer, tiles per metre, bump, shade in creases, cloth part]
const SURF={0:[0,25,.3,.4,0],1:[1,21,.5,.42,1],2:[1,21,.5,.42,-1],3:[3,17,.55,.4,0],4:[3,19,.5,.4,0],5:[5,8,.5,.46,0],6:[4,1,.5,.36,0],7:[2,30,.6,.44,0],8:[0,25,0,.4,0],9:[0,25,0,.4,0],10:[0,25,.3,.78,0],11:[2,33,.5,.46,1],12:[1,21,.5,.4,0],13:[3,12,.6,.4,0],14:[0,25,0,.4,0],15:[6,10,.4,.5,0],16:[0,25,0,.4,0]};
const HEADIDS=[0,6,10,16,8,9,14,7];
function dress(m,ids,look,wool){const cs=pal(look.c),u=m.userData;if(look.b==='girl'||look.b==='tot')cs[2]=cs[0];ids.forEach((q,i)=>{const f=SURF[q],cap=q===5&&look.hat==='flat',ln=q===1&&!wool,g=cap?SURF[1]:ln?SURF[11]:f;u.pc[i].set(...lin(cs[q]));u.pm[i].set(cap?.94:ROUGH[q],cap?0:METAL[q],q===1||q===2||q===7||q===11||q===12||cap?1:q===3||q===4||q===5?.55:0,cap?0:f[4]);u.pn[i].set(g[0],g[1],g[2],g[3])})}
// shared cloth/skin material. Woven bump + grime from rest-pose position, roughness per vertex.
export const uGlobal={uWet:{value:0}};
export function mkMat(kind='b'){const m=new THREE.MeshStandardMaterial({roughness:1,metalness:1,envMapIntensity:(W3env.v??1)*1.05});m.userData.bl=Array.from({length:10},()=>new THREE.Vector4(0,0,0,0));m.userData.cl={uK:{value:0},uPr:{value:0},uCut:{value:9},uD1:{value:new THREE.Vector4(1,1,1,1)},uD2:{value:new THREE.Vector4(1,1,1,1)},uLe:{value:new THREE.Color()},uBr:{value:new THREE.Color()},uAc:{value:new THREE.Color()},uSk:{value:NOSK},uSd:{value:new THREE.Vector4()},uSh:{value:new THREE.Vector4()}};m.userData.kind=kind;for(const k of['pc','pm','pn'])m.userData[k]=Array.from({length:8},()=>k==='pc'?new THREE.Vector3():new THREE.Vector4());m.userData.hd=[new THREE.Vector4(),new THREE.Vector4(),new THREE.Vector4()];if(kind==='h')m.defines={FACE:1,...m.defines};m.onBeforeCompile=hook;return m}
const NOSK=Array.from({length:SC*SR},()=>new THREE.Vector3());
export const W3env={v:1};
// skirt: the simulated ring (phys.js) replaces skinning below the hips
const SKV=`uniform vec3 uSk[${SC*SR}];uniform vec4 uSd,uSh;
#ifdef USE_SKINNING
vec3 sg(float a,float t){float ca=cos(a),sa=sin(a),rx=uSd.x+uSd.z*t,rz=uSd.y+uSd.z*t*.92,k=1./length(vec2(ca/rx,sa/rz));return vec3(ca*k,mix(uSh.x,uSh.y,t),sa*k-.004);}
void crw(float f,out vec4 w,out vec4 d){float f2=f*f,f3=f2*f;w=vec4(-.5*f3+f2-.5*f,1.5*f3-2.5*f2+1.,-1.5*f3+2.*f2+.5*f,.5*f3-.5*f2);d=vec4(-1.5*f2+2.*f-.5,4.5*f2-5.*f,-4.5*f2+4.*f+.5,1.5*f2-f);}
void skirt(vec3 p,vec3 n,out vec3 P,out vec3 N,out float w){float a=atan(p.z+.004,p.x),t=(uSh.x-p.y)/(uSh.x-uSh.y);w=smoothstep(0.,.3,t);t=clamp(t,0.,1.);
 float c=mod(a/6.2831853*${SC}.+${SC}.,${SC}.),q=min(t*${SR-1}.,${SR-1}.-.001);int ci=int(floor(c)),ri=int(floor(q));vec4 wc,dc,wr,dr;crw(fract(c),wc,dc);crw(fract(q),wr,dr);vec3 u=vec3(0.),ua=vec3(0.),ut=vec3(0.);
 for(int j=0;j<4;j++){int R=clamp(ri+j-1,0,${SR-1});for(int i=0;i<4;i++){int C=ci+i-1;C=C<0?C+${SC}:C>=${SC}?C-${SC}:C;vec3 v=uSk[R*${SC}+C];u+=v*wc[i]*wr[j];ua+=v*dc[i]*wr[j];ut+=v*wc[i]*dr[j];}}
 mat3 H=mat3(bindMatrixInverse*getBoneMatrix(0.)*bindMatrix);vec3 g=sg(a,t),ga=H*(sg(a+.05,t)-sg(a-.05,t)),gt=H*(sg(a,t+.05)-sg(a,t-.05));
 vec3 x1=normalize(ga),z1=normalize(cross(ga,gt)),x2=normalize(ua),z2=normalize(cross(ua,ut));mat3 M=mat3(x2,cross(z2,x2),z2)*transpose(mat3(x1,cross(z1,x1),z1));P=u+M*(H*(p-g));N=normalize(M*(H*n));}
#endif
`;
// shadow of a simulated skirt
function skirtDepth(cl){const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});m.customProgramCacheKey=()=>'skd';m.onBeforeCompile=s=>{s.uniforms.uSk=cl.uSk;s.uniforms.uSd=cl.uSd;s.uniforms.uSh=cl.uSh;s.vertexShader=s.vertexShader.replace('void main() {','attribute vec4 aRM;'+SKV+'void main() {').replace('#include <skinning_vertex>','#include <skinning_vertex>\n#ifdef USE_SKINNING\nif(aRM.w>.5&&uSd.w>0.&&position.y<uSh.x&&abs(position.x)<.4){vec3 sP,sN;float sW;skirt(position,vec3(0.,1.,0.),sP,sN,sW);transformed=mix(transformed,sP,sW);}\n#endif')};return m}
// Everything sewn, buckled or buttoned is drawn from the rest pose, so edges stay sharp at any distance.
const CLOTH=`uniform float uK,uPr,uCut;uniform vec4 uD1,uD2;uniform vec3 uLe,uBr,uAc;float gP,gRg,gMt,gX,gArm;
float ln(float d,float w){return 1.-smoothstep(max(0.,w-gX),w+gX,abs(d));}float ins(float d){return 1.-smoothstep(-gX,gX,d);}float bx2(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float dash(float u){return smoothstep(.12,.3,abs(fract(u*170.)-.5))*smoothstep(.0022,.0008,gX);}
void seam(inout vec3 c,float d,float m){float l=ln(d,.0009)*m;c*=1.-.5*l;gP-=l*1.6;gP+=exp(-d*d*28000.)*m*.9;}
void stitch(inout vec3 c,float d,float u,float m,vec3 t){float l=ln(d,.0007)*dash(u)*m;c=mix(c,t,l*.75);gP+=l*.6;}
void metalB(inout vec3 c,vec2 d,float r,vec3 k){float l=length(d),m=ins(l-r);c*=1.-.55*ins(l-r-.0022)*(1.-m);if(m>0.){float h=sqrt(max(0.,1.-l*l/(r*r)));c=mix(c,k*(.72+.5*h),m);gP+=m*h*3.2;gRg=mix(gRg,.34,m);gMt=max(gMt,m*.85);}}
void bone2(inout vec3 c,vec2 d,float r){float l=length(d),m=ins(l-r);c*=1.-.45*ins(l-r-.0018)*(1.-m);if(m>0.){c=mix(c,vec3(.62,.55,.42),m);c*=1.-.6*m*(ins(length(vec2(abs(d.x)-r*.3,d.y))-r*.16)+ln(l-r*.72,.0004)*.5);gP+=m*1.8;gRg=mix(gRg,.4,m);}}
void cloth(vec3 p,inout vec3 c){gP=0.;gRg=-1.;gMt=0.;gArm=0.;if(uK<.5)return;gX=clamp(length(fwidth(p))*.6,.00012,.02);if(RM.w<.5&&abs(p.x)<.3&&p.y>uCut&&p.y<uD1.y+.03)discard;float ax=abs(p.x),y=p.y,f=uD1.x,wa=uD1.z,ch=uD1.w,nk=uD2.x,sh=uD2.y,hem=uD2.z,sw=uD2.w,T=(ch-wa)/.2,up=step(.5,RM.w),lg=step(RM.w,-.5),fr=step(0.,p.z),near=smoothstep(.0016,.0004,gX);
 float arm=step(-.07*f,(ax-sw)-(sh-y)*.79)*step(y,sh+.03),perp=(ax-sw)*.785+(y-sh)*.62,alo=(ax-sw)*.62-(y-sh)*.785;gArm=arm*step(.5,RM.w);vec3 c0=c,lt=c*1.7+.03;
 if(up+lg>.5){vec2 wv=2.*vec2(n3(p*vec3(15.,23.,15.)+3.),n3(p*vec3(31.,44.,31.)+9.))-1.;wv=1.-sqrt(wv*wv+.035);float w1=wv.x,w2=wv.y;gP+=(w1*w1*w1*2.6+w2*w2*w2*1.1)*(uK<2.5?1.:.8);}
 if(lg>.5){seam(c,p.z+.004,step(uD2.w*.6,ax));if(uK>2.5&&uK<4.5){float d=y-(wa-.018),m=ins(abs(d)-.0165);vec3 L=uLe*(.8+.45*n3(p*vec3(90.,60.,90.)));c=mix(c,L,m);gP+=m*1.6;gRg=mix(gRg,.55,m);float b=bx2(vec2(p.x,d),vec2(.02,.0165),.004),bi=bx2(vec2(p.x,d),vec2(.0135,.0105),.002);float bk=ins(b)*(1.-ins(bi))*fr+ln(d,.0016)*step(abs(p.x),.016)*fr;bk=min(bk,1.);c=mix(c,uBr,bk);gP+=bk*2.;gRg=mix(gRg,.35,bk);gMt=max(gMt,bk*.85);}return;}
 if(up<.5)return;
 // cut of the garment
 seam(c,ax-(sw-.03*f-(sh+.05-y)*.1),step(ch+.01,y)*step(y,sh+.07));seam(c,p.z+.008,step(.09*f,ax)*(1.-arm)*step(y,ch+.03));seam(c,perp+.03*f,arm*step(p.z,0.)*0.);
 if(uK<2.5){float by=wa-.012;bool gc=uK>1.5;seam(c,p.x,(1.-fr)*step(wa,y));float fx=p.x-.034;seam(c,fx,fr*step(y,nk-.03));stitch(c,fx+.005,y,fr*step(y,nk-.03),lt);stitch(c,y-hem-.014,p.x*.8+p.z,step(y,hem+.05)*(1.-arm),lt);stitch(c,alo-.505*sh/1.42,perp,arm,lt);
  if(!gc){vec2 pc=vec2(.076*f,ch+.05*T);float d=bx2(vec2(ax,y)-pc,vec2(.036,.043),.007),d2=bx2(vec2(ax,y)-pc-vec2(0.,.031),vec2(.038,.015),.005),d3=bx2(vec2(ax,y)-vec2(.088*f,wa-.115),vec2(.045,.055),.007),d4=bx2(vec2(ax,y)-vec2(.088*f,wa-.075),vec2(.047,.017),.005),b=fr*step(.03,p.z);float ot=1.-ins(d2+.001),o4=1.-ins(d4+.001);
   seam(c,d,b*ot);stitch(c,d+.004,ax+y,b*ot*step(d,0.),lt);seam(c,d2,b);c*=1.-.3*b*ins(d2-.004)*ot;stitch(c,d2+.004,ax+y,b,lt);seam(c,ax-pc.x,b*.6*ins(d)*ot);seam(c,d3,b*o4);stitch(c,d3+.004,ax+y,b*o4,lt);seam(c,d4,b);c*=1.-.3*b*ins(d4-.004)*o4;stitch(c,d4+.004,ax+y,b,lt);
   metalB(c,vec2(ax-pc.x,y-pc.y-.022),.0058,uBr);if(fr>.5){metalB(c,vec2(ax-.088*f,y-wa+.084),.0058,uBr);float k=clamp(floor((y-(wa+.05))/.075+.5),0.,3.);metalB(c,vec2(p.x-.012,y-wa-.05-k*.075),.0085,uBr);metalB(c,vec2(p.x-.012,y-wa+.085),.0085,uBr);}
  }else{seam(c,y-(wa-.05),(1.-fr)*0.);float b=fr*step(.03,p.z),hp=uD1.y,d=bx2(vec2(ax-.098*f,y-hp),vec2(.05,.022),.006);seam(c,d,b);stitch(c,d+.004,ax+y,b,lt);if(fr>.5){float k=clamp(floor((y-(wa+.05))/.09+.5),0.,2.);metalB(c,vec2(ax-.05,y-wa-.05-k*.09),.0098,uBr);float j=clamp(floor((wa-.1-y)/.1+.5),0.,1.);metalB(c,vec2(ax-.05,y-wa+.1+j*.1),.0098,uBr);}float v=.006+max(0.,y-ch+.01)*.4+.06+max(0.,y-ch)*.06;seam(c,ax-v,b*step(ch-.03,y)*step(y,nk-.02));stitch(c,ax-v+.005,y,b*step(ch-.03,y)*step(y,nk-.02),lt);}
  if(fr>.5)metalB(c,vec2(ax-.043,y-nk+.014),.0068,uBr);
  // belt and cross strap
  vec3 L=uLe*(.75+.5*n3(p*vec3(80.,50.,80.)));float st=abs((p.x+.02)*.8+(y-(ch+.05))*.55),sm=ins(st-.0175)*step(by,y)*step(y,sh+.075)*step(ax,.175);c*=1.-.3*ins(st-.021)*step(by,y)*step(y,sh+.075)*step(ax,.175)*(1.-sm);c=mix(c,L,sm);gP+=sm*1.4;gRg=mix(gRg,.52,sm);stitch(c,st-.0135,y,sm,L*2.2);
  float d=y-by,m=ins(abs(d)-.0235)*(1.-arm);c*=1.-.35*ins(abs(d)-.028)*(1.-m)*(1.-arm);c=mix(c,L,m);gP+=m*1.4;gRg=mix(gRg,.5,m);stitch(c,abs(d)-.019,p.x+p.z*.7,m,L*2.2);
  if(fr>.5){float b=bx2(vec2(p.x,d),vec2(.03,.0265),.006),bi=bx2(vec2(p.x,d),vec2(.021,.018),.003),bk=min(1.,ins(b)*(1.-ins(bi))+ln(d,.0022)*step(abs(p.x),.025));c*=1.-.5*ins(b-.003)*(1.-ins(b));c=mix(c,uBr,bk);gP+=bk*2.6;gRg=mix(gRg,.32,bk);gMt=max(gMt,bk*.85);for(int i=0;i<3;i++){float h=ins(length(vec2(p.x+.045+float(i)*.016,d))-.0022);c*=1.-.8*h;gP-=h;}}
 }else if(uK<4.5){float tu=(1.5708-atan(p.z*1.45,ax))*10.504,tf=p.z>0.?ax*62.:33.-ax*62.,u=arm>.5?atan(p.z+.012,perp)*2.8648:sign(p.x)*mix(tu,tf,smoothstep(ch+.03,sh-.01,y));if(uPr>.5&&uPr<1.5)c=mix(c,c*vec3(.62,.6,.62),ln(fract(u)-.5,.075+gX*20.)*smoothstep(.006,.002,gX)*.8);
  float pk=fr*step(wa,y)*step(y,nk-.02);seam(c,abs(p.x)-.0165,pk);stitch(c,abs(p.x)-.0135,y,pk,lt);seam(c,y-sh-.005,(1.-fr)*(1.-arm)*step(ax,sw-.03));if(fr>.5){float k=clamp(floor((y-(wa+.04))/(.07*T)+.5),0.,4.);bone2(c,vec2(p.x,y-wa-.04-k*.07*T),.0055);}
  float sx=ax-(.075-.02*smoothstep(ch,wa,y))*f,m=ins(abs(sx)-.0125)*step(wa-.03,y)*(1.-arm*step(y,sh-.02));vec3 L=uLe*(.85+.3*n3(p*vec3(300.,60.,300.)));c*=1.-.3*ins(abs(sx)-.016)*step(wa-.03,y)*(1.-m);c=mix(c,L,m);gP+=m*1.2;gRg=mix(gRg,.75,m);stitch(c,abs(sx)-.009,y,m,L*2.4);float q=ins(bx2(vec2(sx,y-wa-.035),vec2(.0155,.011),.002))*(1.-ins(bx2(vec2(sx,y-wa-.035),vec2(.0105,.006),.001)))*fr*(1.-arm);c=mix(c,uBr,q);gP+=q*1.6;gRg=mix(gRg,.35,q);gMt=max(gMt,q*.8);
 }else{float an=atan(p.z+.004,p.x)*.17;vec2 q=arm>.5?vec2(atan(p.z+.012,perp)*.046*f,alo):y<wa?vec2(an,y):vec2(p.x+p.z*.3,y);
  if(uPr>1.5&&uPr<2.5){vec2 g=q/.03+vec2(0.,step(1.,mod(floor(q.x/.03),2.))*.5),id=floor(g),z=fract(g)-.5;z+=(vec2(h3(vec3(id,1.)),h3(vec3(id,2.)))-.5)*.3;float a=atan(z.y,z.x)+h3(vec3(id,3.))*6.,l=length(z),pe=.17+.07*cos(a*5.),e=gX*33.;float m=(1.-smoothstep(pe-e,pe+e,l));c=mix(c,uAc*.95,m*.8);c=mix(c,vec3(.45,.28,.05),(1.-smoothstep(.055-e,.055+e,l))*.8);}
  if(uPr>2.5){vec2 g=abs(fract(q*34.)-.5);c*=1.-.28*(smoothstep(.27,.23,g.x)+smoothstep(.27,.23,g.y))*smoothstep(.012,.004,gX);}
  seam(c,y-wa-.02,(1.-arm)*step(uK,6.5));if(y<wa&&arm<.5){float d=y-hem-.035*f;stitch(c,d-.012*f,an,1.,lt);float m=ins(abs(d)-.0045*f)*step(uK,6.5);c=mix(c,uAc*.9,m*.85);gP+=m*.6;}
  float pk=fr*step(wa+.02,y)*step(y,nk-.03)*(1.-arm);bool ap=uK>6.5;float e=max(max(hem+.07-y,y-(ch+.08)),max(-p.z,ax-(y<wa?.15:.085))),am=ap?ins(e)*(1.-arm):0.;if(!ap){seam(c,ax-.012,pk);if(fr>.5&&y>wa+.03&&y<nk-.03){float k=floor((y-wa-.05)/(.045*T)+.5);bone2(c,vec2(p.x,y-wa-.05-k*.045*T),.0048);}
   float m=ins(abs(y-wa)-.0135)*(1.-arm);vec3 L=uLe*(.8+.4*n3(p*90.));c=mix(c,L,m);gP+=m*1.2;gRg=mix(gRg,.55,m);stitch(c,abs(y-wa)-.0105,p.x+p.z,m,L*2.);float b=ins(bx2(vec2(p.x,y-wa),vec2(.016,.0145),.003))*(1.-ins(bx2(vec2(p.x,y-wa),vec2(.0105,.009),.002)))*fr;c=mix(c,uBr,b);gP+=b*1.6;gMt=max(gMt,b*.8);gRg=mix(gRg,.35,b);
  }else{c*=1.-.3*ins(e-.004)*(1.-am)*(1.-arm);vec3 A=uAc*(.9+.14*n3(p*vec3(500.,800.,500.)));A*=1.-.12*step(.5,fract(q.x*90.))*near;c=mix(c,A,am);gP+=am;stitch(c,e+.006,p.x+y,am,A*.55);vec2 k=vec2(p.x,y-(wa-.2));float b=bx2(k,vec2(.075,.06),.012);seam(c,b,am);stitch(c,b+.005,p.x+y,am,A*.55);c*=1.-.25*am*ln(k.y-.062,.003)*step(ax,.072);float m=ins(abs(y-wa)-.0175)*(1.-arm);c=mix(c,A*.93,m);gP+=m*1.2*(1.-am*.4);seam(c,abs(y-wa)-.018,1.-arm);stitch(c,abs(y-wa)-.013,p.x+p.z,m,A*.5);}
 }}`;
// Which material each spot is made of is decided per pixel from smoothed weights, so the edges between skin, hair and cloth are clean lines.
const FACEGL=`uniform vec4 uHd,uF1,uF2;float gE,gFx;vec3 gEc;
float gs(vec2 d,float r){return exp(-dot(d,d)/(r*r));}
vec3 qX,qY;vec2 hairUV(vec3 q,out vec2 X,out vec2 Y){vec3 d=q-vec3(0.,.1,-.012);bool L=uF2.x>.5;d=L?vec3(d.x,-d.z,d.y):d;vec3 dx=qX,dy=qY;dx=L?vec3(dx.x,-dx.z,dx.y):dx;dy=L?vec3(dy.x,-dy.z,dy.y):dy;float r=dot(d.xz,d.xz)+2e-5,h=sqrt(r),t=atan(h,d.y),i=.9/(r+d.y*d.y);
 X=vec2((d.z*dx.x-d.x*dx.z)/r*1.9099,(d.y*dot(d.xz,dx.xz)/h-h*dx.y)*i);Y=vec2((d.z*dy.x-d.x*dy.z)/r*1.9099,(d.y*dot(d.xz,dy.xz)/h-h*dy.y)*i);return vec2(atan(d.x,d.z)*1.9099,t*.9);}
void face1(vec3 q,inout float W[8]){float ax=abs(q.x),kid=uF1.x,fem=uF1.y;gFx=clamp(length(fwidth(q))*.6,.00008,.01);
 if(q.y>.07){W[0]+=W[4]+W[5]+W[6];W[4]=W[5]=W[6]=0.;}
 // brows are painted on hair by hair; their relief stays
 if(q.y>.107&&q.y<.1243&&ax<.0515&&q.z>.045){W[0]+=W[1];W[1]=0.;}
 // lips: the sculpted outline, without the steps
 if(q.z>.05&&ax<.035){float mw=.0245-kid*.004,u=min(1.6,ax*ax/(mw*mw)),my=.0335+kid*.005+.0055*u,gp=.011*max(0.,1.-u),e=max(abs(q.y-my)-(gp*.5+.0094-max(0.,ax-.005)*.3),ax-mw-.001);float m=1.-smoothstep(-gFx-.0005,gFx+.0005,e),t=(W[0]+W[2]);W[0]=t*(1.-m);W[2]=t*m;}
 if(W[1]>.03&&W[1]<.97){vec2 X,Y,u=hairUV(q,X,Y);W[1]+=(textureGrad(uDt,vec3(u,4.),X,Y).z-.5)*.75;}}
vec3 faceSkin(vec3 q,vec3 c){float ax=abs(q.x),kid=uF1.x,fem=uF1.y,fr=smoothstep(.0,.05,q.z);vec2 a=vec2(ax,q.y);
 float bl=gs(a-vec2(.044,.064),.019)*(.75+.35*kid+.2*fem)+gs(a-vec2(0.,.067),.012)*.7+smoothstep(.069,.077,ax)*1.1*step(q.y,.125);c*=mix(vec3(1.),vec3(1.08,.84,.8),clamp(bl,0.,1.)*mix(1.,fr,step(ax,.066)));
 c*=mix(vec3(1.),vec3(.86,.77,.8),fr*gs(a-vec2(.031,.0855),.0105)*(.22+.5*uF1.w)*(1.-.6*kid));c*=1.+.07*fr*gs(a-vec2(0.,.145),.03);
 float b=uF2.y;if(b>0.){float lim=mix(.05,.092,smoothstep(.04,.066,ax)),m=smoothstep(lim+.016,lim-.014,q.y)*smoothstep(-.032,-.004,q.y)*smoothstep(-.02,.012,q.z)*(1.-.75*gs(a-vec2(.034,.05),.011));float d=smoothstep(.45,.8,n3(q*820.));c=mix(c,c*vec3(.5,.53,.6),m*b*(.42+.6*d*smoothstep(.0011,.0004,gFx)));}
 if(uF2.z>0.){float d=smoothstep(.7,.8,n3(q*330.+7.)*.75+n3(q*150.)*.25);c=mix(c,c*vec3(.66,.47,.36),d*uF2.z*.8*fr*clamp(gs(a-vec2(.03,.072),.026)+gs(a-vec2(0.,.08),.02),0.,1.));}
 // brows
 float t=clamp((ax-.013)/.034,0.,1.),yb=.1175+(.5-abs(t-.55))*.006-uF2.w*(1.-t)*.005,hw=(.0037-fem*.0013)*(1.12-t*.62);vec2 sd=normalize(vec2(.95-.25*(1.-t),.35-.55*t+.7*(1.-t)));float st=n3(vec3((ax*sd.y-q.y*sd.x)*1500.,(ax*sd.x+q.y*sd.y)*170.,step(0.,q.x)*9.));float e=max(abs(q.y-yb)-hw,abs(ax-.031)-.0185)+(st-.5)*.0032;
 float bm=(1.-smoothstep(-.0011-gFx,.0009+gFx,e))*step(.05,q.z);c=mix(c,uPc[1]*(.45+.5*st),bm*.92);return c;}
void eye(vec3 q,inout vec3 c){gE=0.;float kid=uF1.x,fem=uF1.y;if(q.y<.08||q.y>.116||q.z<.05)return;vec2 d=vec2(abs(q.x)-.0305*uHd.w,q.y-.0985);if(abs(d.x)>.02)return;float op=.0064+kid*.0014-uEs*.0013,arc=d.x*d.x*(43.-kid*7.),up=d.y-(op*.86-arc),lo=-(d.y+op*.8-arc*.8),cut=max(up,lo);
 // crease of the lid, lashes, wet rim
 c*=1.-.3*(1.-smoothstep(.0004,.0013+gFx,abs(up-.0031)))*step(-.0125,-abs(d.x));
 gE=1.-smoothstep(-gFx-.0002,gFx+.0002,cut);float r=length(d),an=atan(d.y,d.x);
 vec3 w=vec3(.47,.435,.4);w=mix(w,vec3(.5,.2,.16),.55*smoothstep(.006,.0125,abs(d.x))+.18*smoothstep(.62,.8,n3(vec3(d*900.,q.x*30.))));
 float fb=n3(vec3(an*9.,r*260.,3.))*.6+n3(vec3(an*23.,r*120.,8.))*.4;vec3 ir=uPc[5]*(.5+1.05*fb);ir=mix(ir,uPc[5]*vec3(1.9,1.5,.9)+vec3(.03,.018,.004),(1.-smoothstep(.0024,.0044,r))*.5);ir*=1.-.72*smoothstep(.0046,.0061,r);ir*=1.+.5*smoothstep(.001,-.004,d.y);
 float ai=gFx+.00025;w=mix(w,ir,1.-smoothstep(.0061-ai,.0061+ai,r));w=mix(w,vec3(.004),1.-smoothstep(.0025-ai,.0025+ai,r));
 w*=mix(.34,1.,smoothstep(.0,-.0034,up));w=mix(w,vec3(1.5),(1.-smoothstep(.0007,.0011+gFx,length(vec2(q.x-sign(q.x)*.0305*uHd.w,d.y)-vec2(-.0019,.0021))))*.85);
 c=mix(c,w,gE);float ls=(1.-smoothstep(.0002,.00085+fem*.0005+gFx,abs(up-.0002)))*step(lo,.0004);c=mix(c,vec3(.018,.011,.008),ls*.9);c=mix(c,vec3(.2,.08,.06),(1.-smoothstep(.0001,.0007+gFx,abs(lo)))*step(up,0.)*.5);gE*=1.-ls;}
`;
const hook=function(s){const D=this.userData;s.uniforms.uWet=uGlobal.uWet;s.uniforms.uBl={value:D.bl};Object.assign(s.uniforms,D.cl);s.uniforms.uDt=uDt;s.uniforms.uPc={value:D.pc};s.uniforms.uPm={value:D.pm};s.uniforms.uPn={value:D.pn};s.uniforms.uGr=D.gr||(D.gr={value:0});if(D.kind==='h'){s.uniforms.uHd={value:D.hd[0]};s.uniforms.uF1={value:D.hd[1]};s.uniforms.uF2={value:D.hd[2]};s.uniforms.uEs=D.es||(D.es={value:0})}
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aRM,aW0,aW1;varying vec4 vW0,vW1;varying vec3 vRest,vRN;varying float vAO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;vRN=normal;vAO=aRM.x;vW0=aW0;vW1=aW1;').replace('void main() {',SKV+'void main() {float sW=0.;vec3 sP=vec3(0.),sN;').replace('#include <skinnormal_vertex>','#include <skinnormal_vertex>\n#ifdef USE_SKINNING\nif(aRM.w>.5&&uSd.w>0.&&position.y<uSh.x&&abs(position.x)<.4){skirt(position,normal,sP,sN,sW);objectNormal=normalize(mix(objectNormal,sN,sW));}\n#endif').replace('#include <skinning_vertex>','#include <skinning_vertex>\ntransformed=mix(transformed,sP,sW);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',()=>`#include <common>
varying vec4 vW0,vW1;varying vec3 vRest,vRN;varying float vAO;uniform float uWet,uGr;uniform vec4 uBl[10];uniform vec3 uPc[8];uniform vec4 uPm[8],uPn[8];float gB,gSk;vec4 RM,PN;${DETAIL}
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
${D.kind==='h'?'uniform float uEs;'+FACEGL:''}${CLOTH}
float bumpH(vec3 p){return (RM.z>.8?n3(p*70.)*.8:0.)+gP;}`)
  .replace('#include <color_fragment>',()=>`#include <color_fragment>
{dS=vec2(0.);dA=dR=0.;float W[8];W[0]=vW0.x;W[1]=vW0.y;W[2]=vW0.z;W[3]=vW0.w;W[4]=vW1.x;W[5]=vW1.y;W[6]=vW1.z;W[7]=vW1.w;vec4 fa=fwidth(vW0),fb=fwidth(vW1);float ew=max(.05,1.2*max(max(max(fa.x,fa.y),max(fa.z,fa.w)),max(max(fb.x,fb.y),max(fb.z,fb.w))));
#ifdef FACE
vec3 q=(vRest-vec3(0.,uHd.xy))/uHd.z;qX=dFdx(vRest)/uHd.z;qY=dFdy(vRest)/uHd.z;face1(q,W);
#endif
float mx=0.,su=0.,bk=0.;for(int i=0;i<8;i++)mx=max(mx,W[i]);vec3 C=vec3(0.);RM=vec4(0.);float q0=0.;PN=uPn[0];gSk=0.;for(int i=0;i<8;i++){float k=smoothstep(mx-ew,mx,W[i]);if(k<=0.)continue;vec3 c=uPc[i];if(i==0){
#ifdef FACE
c=faceSkin(q,c);
#endif
gSk=k;}C+=c*k;RM+=uPm[i]*k;q0+=uPn[i].w*k;su+=k;if(k>bk){bk=k;PN=uPn[i];}}C/=su;RM/=su;q0/=su;gSk/=su;gSk*=step(uPm[0].z,.01);
float av=vAO;
#ifdef FACE
av=mix(av,.7,smoothstep(.0,-.05,q.y));
#else
if(uK>.5&&gSk>.5&&abs(vRest.x)<.1&&vRest.y>uD2.x-.13)av=.7;
#endif
float ao=q0+(1.-q0)*pow(av,.8);C*=mix(vec3(ao),pow(vec3(ao),vec3(.86,1.02,1.06)),gSk);diffuseColor.rgb=C;}
cloth(vRest,diffuseColor.rgb);
{vec3 p=vRest,n=vRN,dX=dFdx(vRest),dY=dFdy(vRest);float L=PN.x,sc=PN.y,am=PN.z;if(gRg>=0.){L=gMt>.4?6.:3.;sc=gMt>.4?14.:19.;am=.45;}
if(L>3.5&&L<4.5){
#ifdef FACE
vec2 X,Y;vec3 q=(vRest-vec3(0.,uHd.xy))/uHd.z;vec2 u=hairUV(q,X,Y);dTap(u,X,Y,4.,1.,.03,1.);diffuseColor.rgb*=clamp(1.+dA*2.1,.2,2.2);
#endif
}else{if(gArm>.5){float s=p.x<0.?-1.:1.;p=vec3((p.x*s*.785+p.y*.62)*s,p.y*.785-p.x*s*.62,p.z);mat3 m=mat3(.785,-s*.62,0.,s*.62,.785,0.,0.,0.,1.);n=m*n;dX=m*dX;dY=m*dY;}
dTri(p,dX,dY,n,L,sc,am,1.);diffuseColor.rgb*=1.+dA*(gSk>.5?1.15:1.5);
if(L>4.5&&L<5.5){float c=n3(vRest*62.)*.55+n3(vRest*170.)*.45,k=smoothstep(.72,.76,c+.16*(vAO-.7));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.13,.11),k*.85);RM.y=mix(RM.y,.75,k);dR-=k*.25;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.125,.085),.34*smoothstep(.45,.75,n3(vRest*21.)*.7+n3(vRest*55.)*.3));}}}
{float g=n3(vRest*9.)*.6+n3(vRest*31.)*.4;float cl=RM.z;diffuseColor.rgb*=mix(1.,.72+.5*g,cl);float mud=cl*smoothstep(.62,.0,vRest.y+g*.28)*.75;gB=0.;for(int i=0;i<10;i++){vec4 b=uBl[i];if(b.w==0.)continue;vec3 q=vRest-b.xyz;q.y*=q.y<0.?.42:1.;float d=length(q)/abs(b.w)+(n3(vRest*34.)-.5)*.75+(n3(vRest*120.)-.5)*.3;gB=max(gB,smoothstep(1.05,.55,d));}diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.052,.034),mud);
if(uGr>0.&&gSk>.3)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.06,.042),uGr*gSk*smoothstep(.5,.78,n3(vRest*36.)*.6+n3(vRest*95.)*.4));
#ifdef FACE
eye((vRest-vec3(0.,uHd.xy))/uHd.z,diffuseColor.rgb);
#endif
diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.13,.006,.005),vec3(.045,.002,.002),gB*gB),gB*.94);}`)
  .replace('#include <roughnessmap_fragment>',`float roughnessFactor=mix(clamp((gRg<0.?RM.x-gSk*.06:gRg)*(1.-uWet*.45*RM.z)+dR*.55,.05,1.),.24,gB*.85);
#ifdef FACE
roughnessFactor=mix(roughnessFactor,.07,gE*(1.-gB));
#endif
`).replace('#include <metalnessmap_fragment>','float metalnessFactor=max(RM.y,gMt)*(1.-gB);')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float H=bumpH(vRest),fw=length(fwidth(vRest))*400.;float hx=dFdx(H),hy=dFdy(H);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float det=dot(dx,r1);vec2 h=vec2(hx,hy)*.0009/(1.+fw*7.);
#ifdef FACE
dS*=1.-gE;
#endif
normal=normalize(abs(det)*normal-sign(det)*((h.x+dS.x)*r1+(h.y+dS.y)*r2));}`)
  // skin: soft red scatter at the terminator
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
{reflectedLight.directDiffuse+=gSk*diffuseColor.rgb*vec3(.10,.03,.015);}`);
  };
export const peopleMat=mkMat();
export const LOD={hi:true};
// cluster vertices on a grid to get a light index list that reuses the same vertices
function decimate(P,ix,cell){const n=P.length/3,rep=new Uint32Array(n),mp=new Map();for(let i=0;i<n;i++){const k=(Math.round(P[i*3]/cell)+512)*4194304+(Math.round(P[i*3+1]/cell)+512)*2048+(Math.round(P[i*3+2]/cell)+512);const r=mp.get(k);if(r===undefined){mp.set(k,i);rep[i]=i}else rep[i]=r}const o=[];for(let i=0;i<ix.length;i+=3){const a=rep[ix[i]],b=rep[ix[i+1]],c=rep[ix[i+2]];if(a!==b&&b!==c&&a!==c)o.push(a,b,c)}return o}
const geoC={};const STM=new THREE.MeshStandardMaterial({color:'#3a0605',roughness:.22}),BNM=new THREE.MeshStandardMaterial({color:'#cdbfa4',roughness:.5});
function geo(part){if(geoC[part])return geoC[part];const e=META.parts[part],g=new THREE.BufferGeometry(),n=e.nv,P=new Uint16Array(BIN,e.p,n*3),f=new Float32Array(n*3);for(let i=0;i<n*3;i++)f[i]=e.mn[i%3]+P[i]/65535*(e.mx[i%3]-e.mn[i%3]);
  const kd=part[0]==='h'&&part[1]==='_'?'h':part[0]==='b'?'b':part[0]==='h'?'t':'r',full=n<65536?new Uint16Array(BIN,e.i,e.ni):new Uint32Array(BIN,e.i,e.ni),hd=kd!=='b',c=kd==='r'?[.007,.016]:hd?[.0085,.022]:[.0135,.03],mid=decimate(f,full,c[0]),lo=decimate(f,full,c[1]),fn=hd?mid:decimate(f,full,.0085);const al=new(n<65536?Uint16Array:Uint32Array)(full.length+mid.length+lo.length+(hd?0:fn.length));if(!hd)al.set(fn,full.length+mid.length+lo.length);al.set(full);al.set(mid,full.length);al.set(lo,full.length+mid.length);
  const r=[[0,full.length],[full.length,mid.length],[full.length+mid.length,lo.length]];r.push(hd?r[0]:[full.length+mid.length+lo.length,fn.length]);
  const m=new Uint8Array(BIN,e.m,n),ids=kd==='h'?HEADIDS:[...new Set(m)].sort((a,b)=>a-b);if(ids.length>8)console.warn(part,'uses too many materials',ids);const sl=new Uint8Array(17);ids.forEach((q,i)=>sl[q]=i);
  let W=new Float32Array(n*8),A=new Float32Array(n),N=new Float32Array(n*3);{const a=new Uint8Array(BIN,e.a,n),q=new Int8Array(BIN,e.n,n*4);for(let i=0;i<n;i++){W[i*8+sl[m[i]]]=1;A[i]=a[i]/255;for(let k=0;k<3;k++)N[i*3+k]=q[i*4+k]/127}}
  const deg=new Float32Array(n);for(let i=0;i<full.length;i++)deg[full[i]]+=2;const blur=(S,w)=>{const O=new Float32Array(S.length);for(let i=0;i<full.length;i+=3){const a=full[i]*w,b=full[i+1]*w,c=full[i+2]*w;for(let k=0;k<w;k++){const x=S[a+k],y=S[b+k],z=S[c+k];O[a+k]+=y+z;O[b+k]+=x+z;O[c+k]+=x+y}}for(let i=0;i<n;i++)if(deg[i])for(let k=0;k<w;k++)O[i*w+k]/=deg[i];return O};
  for(let t=0;t<(ids.length>1?2:0);t++){const O=blur(W,8);for(let i=0;i<W.length;i++)W[i]=W[i]*.45+O[i]*.55}
  const sharp=new Uint8Array(n);{let O=blur(A,1);for(let i=0;i<n;i++)A[i]=A[i]*.5+O[i]*.5;O=blur(N,3);for(let i=0;i<n;i++){const x=O[i*3],y=O[i*3+1],z=O[i*3+2],l=Math.hypot(x,y,z),t=l<.93?.75:.25;if(l<.93)sharp[i]=1;for(let k=0;k<3;k++)N[i*3+k]=N[i*3+k]*(1-t)+O[i*3+k]*t;const q=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;for(let k=0;k<3;k++)N[i*3+k]/=q}}
  if(kd==='b')for(let t=0;t<2;t++){const O=blur(f,3);for(let i=0;i<n;i++)if(sharp[i])for(let k=0;k<3;k++)f[i*3+k]=f[i*3+k]*.5+O[i*3+k]*.5}
  const w0=new Uint8Array(n*4),w1=new Uint8Array(n*4),rm=new Float32Array(n*4),nn=new Int8Array(n*4);for(let i=0;i<n;i++){for(let k=0;k<4;k++){w0[i*4+k]=W[i*8+k]*255;w1[i*4+k]=W[i*8+4+k]*255}for(let k=0;k<3;k++)nn[i*4+k]=N[i*3+k]*127;const q=m[i];rm[i*4]=A[i];rm[i*4+3]=q===1||q===11?1:q===2?-1:0}
  g.setAttribute('position',new THREE.BufferAttribute(f,3));g.setAttribute('normal',new THREE.BufferAttribute(nn,4,true));g.setIndex(new THREE.BufferAttribute(al,1));g.setAttribute('aRM',new THREE.BufferAttribute(rm,4));g.setAttribute('aW0',new THREE.BufferAttribute(w0,4,true));g.setAttribute('aW1',new THREE.BufferAttribute(w1,4,true));
  if('si'in e){g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(BIN,e.si,n*4),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(new Uint8Array(BIN,e.sw,n*4),4,true))}
  g.userData={r,ids};g.setDrawRange(...r[0]);g.boundingSphere=new THREE.Sphere(V(0,.9,0),2.2);return geoC[part]=g}
// ---------------- rig ----------------
const lodR=(m,p)=>{m.onBeforeShadow=()=>m.geometry.setDrawRange(...m.geometry.userData.r[2]);m.onAfterShadow=m.onBeforeRender=()=>{const r=m.geometry.userData.r;m.geometry.setDrawRange(...r[p.close?LOD.hi||!r[3]?0:p.dist>2.1?1:3:p.dist>(LOD.hi?26:13)?2:LOD.hi?0:1])}};
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),t1=V(),t2=V(),t3=V(),m1=new THREE.Matrix4();
function basis(d,p,out){t1.copy(d).normalize();t2.copy(p).addScaledVector(t1,-p.dot(t1)).normalize();t3.crossVectors(t1,t2);m1.makeBasis(t1,t2,t3);return out.setFromRotationMatrix(m1)}
const BI={};const KIND={soldier:1,soldierbig:1,soldierf:1,coat:2,civ:3,boy:4,dress:5,mama:7,girl:6,tot:6},FIT={man:[1,0],big:[1.08,0],lean:[.95,0],woman:[.88,.018],mama:[.9,.022],girl:[.74,0],boy:[.68,0],tot:[.66,0]};
export class Person{
  constructor(look){this.mat=mkMat();this.wn=0;this.lk=look;const L=this.L=LOOK[look],e=META.parts['b_'+L.b];this.root=new THREE.Group();this.sk=META.skel[e.sk];
    this.bones=META.bones.map((n,i)=>{const b=new THREE.Bone();b.name=n;BI[n]=i;return b});this.rest=META.bones.map(n=>V(...this.sk[n]));
    META.parents.forEach((p,i)=>{if(p<0)this.root.add(this.bones[i]);else this.bones[p].add(this.bones[i]);this.bones[i].position.copy(this.rest[i]);if(p>=0)this.bones[i].position.sub(this.rest[p])});
    this.BI=BI;this.root.updateMatrixWorld(true);const sk=this.skel=new THREE.Skeleton(this.bones,this.rest.map(r=>new THREE.Matrix4().makeTranslation(-r.x,-r.y,-r.z)));
    const wool=(KIND[L.b]||0)<3,gr={value:L.gr??(wool?.55:0)};for(const part of['b_'+L.b,'h_'+L.h,'r_'+e.sk]){const G=geo(part),k=part[0],M=k==='b'?this.mat:mkMat(k);M.userData.gr=gr;if(k!=='b'){M.userData.bl=this.mat.userData.bl}dress(M,G.userData.ids,L,wool);if(k==='h'){const F=FACE[L.h],p=META.parts[part],h=M.userData.hd,j=this.sk.head;h[0].set(j[1],j[2],p.sc,F[0]);h[1].set(F[1],F[2],0,F[3]);h[2].set(F[6],F[7],F[8],F[5]);M.userData.es={value:F[4]}}const m=new THREE.SkinnedMesh(G,M);if(k==='r'){this.hand=m;this.hG=[G,geo('g_'+e.sk)]}lodR(m,this);m.bind(sk,new THREE.Matrix4());m.castShadow=m.receiveShadow=true;m.frustumCulled=false;this.root.add(m);if(part[0]==='b')this.body=m}
    const kn=KIND[L.b],[f,hw]=FIT[e.sk],Rj=this.rest,hip=Rj[0].y-.02,wa=Rj[1].y,ch=Rj[2].y,nk=Rj[3].y,sh=Rj[5].y,sw=Rj[5].x,knee=Rj[BI.shL].y,ank=Rj[BI.ftL].y,hem=kn===1?hip-.13:kn===2?knee-.12:kn===6?knee-.02:kn===5||kn===7?ank+.11:wa-.03,cu=this.cl=this.mat.userData.cl,pc=pal(L.c);
    cu.uK.value=kn;cu.uPr.value=L.pr||0;cu.uD1.value.set(f,hip,wa,ch);cu.uD2.value.set(nk,sh,hem,sw);cu.uLe.value.set(L.c.leather||'#4a3220');cu.uBr.value.set(L.c.brass||'#a8843a');cu.uAc.value.set(pc[7]);
    if(kn===2||kn>4){cu.uCut.value=Math.max(hem+.1*f,kn===2?0:knee+.03);this.sim=new Skirt(this,{rx:(.158+hw)*f,rz:.122*f,fl:kn===6?.105:kn===2?.075:.13,h0:hip+.06,hem,f,w:kn===2?.42:.62,keep:kn===2?.045:.022,stiff:kn===2?.25:.12});cu.uSk.value=this.sim.u;cu.uSd.value.set((.158+hw)*f,.122*f,this.sim.d.fl,0);cu.uSh.value.set(hip+.06,hem,0,0);this.body.customDepthMaterial=skirtDepth(cu)}
    if(L.hat)this.setHat(L.hat);
    if(L.band){const g=new THREE.CylinderGeometry(.071,.066,.075,20,3,true);const q=g.attributes.position;for(let i=0;i<q.count;i++){const a=Math.atan2(q.getZ(i),q.getX(i)),k=1+.05*Math.sin(a*5+q.getY(i)*60);q.setX(i,q.getX(i)*k);q.setZ(i,q.getZ(i)*k)}g.computeVertexNormals();this.bandMat=new THREE.MeshStandardMaterial({color:BAND_RED,roughness:.85,side:2});const b=new THREE.Mesh(g,this.bandMat);b.castShadow=true;
      const u=this.rest[BI.faL].clone().sub(this.rest[BI.uaL]);b.position.copy(u).multiplyScalar(.5);b.quaternion.setFromUnitVectors(Y,u.clone().normalize());this.bones[BI.uaL].add(b);const b2=b.clone();const u2=this.rest[BI.faR].clone().sub(this.rest[BI.uaR]);b2.position.copy(u2).multiplyScalar(.5);b2.quaternion.setFromUnitVectors(Y,u2.clone().normalize());this.bones[BI.uaR].add(b2);this.bandR=b2;b.visible=false}
    this.rib=[];if(L.band){for(const k of[0,2.1])this.rib.push(new Ribbon(this,this.bandR,V(0,-.02+k*.012,-.074),k?.17:.21,.034,BAND_RED,{k}))}if(L.scarf)this.scarf(L.scarf);this.root.scale.setScalar(L.s||1);this.cq=META.bones.map(Q);this.cp=META.bones.map(()=>V());
    // pre-computed rest bases
    this.rb={};for(const s of['L','R']){for(const[a,b,p]of[['ua','fa',-1],['fa','hd',-1],['th','sh',1],['sh','ft',1]]){const d=this.rest[BI[b+s]].clone().sub(this.rest[BI[a+s]]);this.rb[a+s]={q:basis(d,V(0,0,p),Q()).invert(),l:d.length()}}}
    this.H=this.rest[BI.hips].y;this.scl=this.H/.95;this.c={};this.ph=Math.random()*6;this.t=Math.random()*10;this.gun=null;this.v={}}
  scarf(c){const m=new THREE.MeshStandardMaterial({color:c,roughness:.95,side:2}),g=new THREE.TorusGeometry(.066,.026,12,40),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(y,x),k=1+.09*Math.sin(a*7+z*90)+.05*Math.sin(a*17);p.setXYZ(i,x*(1+(k-1)*.6),z*1.5*k-.012*Math.sin(a),y*(1+(k-1)*.6)+.004)}g.computeVertexNormals();const q=new THREE.Mesh(g,m);q.castShadow=q.receiveShadow=true;q.position.y=.018;this.bones[BI.neck].add(q);for(const k of[.4,2.6])this.rib.push(new Ribbon(this,q,V(k<1?.03:.05,-.01,-.085),k<1?.4:.31,.068,c,{k,n:9}))}
  // cloth that hangs on this person
  soft(dt,snap){const cd=env.cam?env.cam.distanceTo(this.root.position):0,near=cd<24&&this.root.visible;if(this.sim){this.cl.uSd.value.w=near?1:0;if(near){if(snap)this.sim.on=false;if(!(cd>12&&(this.sk2=!this.sk2)&&this.sim.on))this.sim.step(cd>12?dt*2:dt)}else this.sim.on=false}for(const r of this.rib){r.mesh.visible=near;if(near)r.step(dt,snap);else r.on=0}}
  // hand the body over to the ragdoll in phys.js
  fromRag(){const L=this.rag.l,cq=this.cq,cp=this.cp,B=this.rest,A=V(),C=V(),x=V(),y=V(),z=V(),m=new THREE.Matrix4();const bas=(o,xx,yy)=>{y.copy(yy).normalize();x.copy(xx).addScaledVector(y,-xx.dot(y)).normalize();z.crossVectors(x,y);return o.setFromRotationMatrix(m.makeBasis(x,y,z))};A.addVectors(L[0],L[1]).multiplyScalar(.5);C.addVectors(L[2],L[3]).multiplyScalar(.5);const up=C.clone().sub(A);
    bas(cq[0],L[0].clone().sub(L[1]),up);bas(cq[2],L[2].clone().sub(L[3]),up);cq[1].copy(cq[0]).slerp(cq[2],.5);bas(cq[4],L[2].clone().sub(L[3]),L[5].clone().sub(L[4]));cq[3].copy(cq[2]).slerp(cq[4],.5);const off=B[0].clone().sub(V(0,B[BI.thL].y,B[BI.thL].z)).applyQuaternion(cq[0]);cp[0].copy(A).add(off);const fol=(n,p)=>cp[BI[n]].copy(B[BI[n]]).sub(B[BI[p]]).applyQuaternion(cq[BI[p]]).add(cp[BI[p]]);
    fol('spine','hips');fol('chest','spine');fol('neck','chest');fol('head','neck');for(const[s,i]of[['L',0],['R',1]]){fol('th'+s,'hips');fol('ua'+s,'chest');this.ik('th'+s,'sh'+s,BI['th'+s],BI['sh'+s],BI['ft'+s],L[12+i],v4.clone().subVectors(L[10+i],cp[BI['th'+s]]));this.ik('ua'+s,'fa'+s,BI['ua'+s],BI['fa'+s],BI['hd'+s],L[8+i],v4.clone().subVectors(L[6+i],cp[BI['ua'+s]]),1);cq[BI['ft'+s]].copy(cq[BI['sh'+s]]).multiply(q1.setFromAxisAngle(X,.55));cq[BI['hd'+s]].copy(cq[BI['fa'+s]])}}
  write(){const cq=this.cq;this.bones[0].position.copy(this.cp[0]);for(let i=0;i<17;i++){const p=META.parents[i];if(p<0)this.bones[i].quaternion.copy(cq[i]);else this.bones[i].quaternion.copy(q1.copy(cq[p]).invert()).multiply(cq[i])}}
  setHat(h){if(this.hat){this.hat.removeFromParent();this.hat=null}if(!h)return;const e=META.parts['h_'+this.L.h];{const G=geo('hat_'+h),M=mkMat('t');dress(M,G.userData.ids,{...this.L,hat:h},h!=='flat');this.hat=new THREE.Mesh(G,M)}lodR(this.hat,this);this.hat.scale.setScalar(e.sc*1.045);this.hat.position.y=.011;this.hat.castShadow=true;this.hat.receiveShadow=true;this.bones[BI.head].add(this.hat)}
  setGun(o){if(this.gun)this.root.remove(this.gun);this.gun=o;if(o)this.root.add(o)}
  // a: {speed (m/s, signed along facing), crouch, aim (pitch rad) , armed, low, pose, air, dead(0..1), ddir, look, recoil}
  update(dt,a){
    if(this.rag){if(this.rag.zz){if(this.sim||this.rib.length)this.soft(dt);return}this.rag.step(dt);this.fromRag();this.face(dt,{dead:1});this.write();this.soft(dt);return}
    const c=this.c,S=this.scl,k=1-Math.exp(-dt*(a.snap?60:11)),first=c.hy===undefined;const to=(n,v,kk=k)=>c[n]=first||c[n]===undefined?v:c[n]+(v-c[n])*kk;this.t+=dt;const t=this.t;
    const sp=Math.abs(a.speed||0)/S,run=Math.min(1,Math.max(0,(sp-1.7)/1.8)),mv=to('mv',Math.min(1,sp/1.1));this.ph+=dt*(a.speed||0)/S*(2.35-run*.75)*(1+.35*(a.crouch||0));const ph=this.ph;
    const cr=to('cr',a.pose==='cower'?1:a.crouch||0),P=a.pose,dead=a.dead||0;
    let hy=.945-.34*cr-.05*run*mv-.012*mv,lean=.05+.42*cr+.17*run*mv+.05*mv,hz=-.1*cr,twist=0,headP=-lean*.72,headY=a.look||0,roll=0,dn=0;
    let fL=V(.1,0,.02),fR=V(-.1,0,-.02),pL=0,pR=0;
    if(cr>.01){fL.z+=.2*cr;fR.z-=.2*cr;pR+=.7*cr;fR.y+=.0*cr}
    if(P==='kneel'){hy=.52;fL.set(.12,0,.3);fR.set(-.1,.02,-.38);pR=1.35;lean=.12}
    if(P==='sit'){hy=.13;fL.set(.12,0,.62);fR.set(-.12,0,.55);lean=.28;hz=-.1;headP=.25}
    if(P==='lie'){dn=1}
    if(P==='cower'){hy=.42;lean=.75;headP=.35;fL.set(.1,0,.2);fR.set(-.1,0,.05);pR=.3}
    // gait
    const lng=this.sim?this.cl.uK.value===6?.74:this.cl.uK.value===2?.86:.62:1,str=lng*(.36+.3*run)*mv*(1-.3*cr),lift=(.11+.16*run*lng)*mv;const sa=to('sa',a.sa||0,1-Math.exp(-dt*9)),cs0=Math.cos(sa),sn0=Math.sin(sa);const leg=(f,o)=>{const u=ph+o,s=Math.sin(u),cc=Math.cos(u);f.z=lerp(f.z,s*str*cs0+hz*.5,mv);f.x+=s*str*sn0*mv*.8;const sw=Math.max(0,cc);f.y+=sw*lift;return(cc>0?(.9*sw*(s<0?1:.15)-.35*Math.max(0,s))*mv*(1+run*.6):(s<0?.55*-s:-.22*s)*mv*.8)};
    pL+=leg(fL,0);pR+=leg(fR,Math.PI);hy+=(Math.abs(Math.cos(ph))*.035-.02)*mv*(1+run);twist=Math.sin(ph)*.16*mv*(1+run*.5);roll=Math.cos(ph)*.03*mv;
    if(a.air){const u=a.vy>0?1:.6;fL.set(.1,.34*u,.2);fR.set(-.1,.14*u,-.22);pL=.2;pR=.9;hy=.96;lean+=.08}
    hy=to('hy',hy);lean=to('lean',lean+(a.lean||0));hz=to('hz',hz);
    const br=Math.sin(t*1.7)*.008;
    // dying: buckle then fall
    let pitch=0,dy=0;if(dead>0){const b=smo(dead/.35),f=smo((dead-.18)/.6),dd=a.ddir||-1;hy=lerp(hy,.5,b);hy=lerp(hy,.13,f);pitch=dd*f*1.5;fL.z=lerp(fL.z,dd<0?.45:-.5,f);fR.z=lerp(fR.z,dd<0?.2:-.65,f);fL.y=lerp(fL.y,.03,f);fR.y=lerp(fR.y,.03,f);lean*=1-f;headP=lerp(headP,dd*-.1,f);roll=.35*f*(this.t0||(this.t0=Math.random()-.5))}
    if(dn){hy=.13;pitch=-1.5;fL.set(.11,.02,.85);fR.set(-.1,.02,.82);lean=.05;headP=.15}
    // --- torso chain in character space
    const cq=this.cq,cp=this.cp,B=this.rest;const setQ=(n,x,y,z)=>cq[BI[n]].setFromEuler(eu.set(x,y,z,'YXZ'));
    cp[0].set(0,hy*this.H/.95,hz*S);setQ('hips',pitch+lean*.25,twist+sa*.35*mv,roll);
    const fol=(n,p)=>cp[BI[n]].copy(B[BI[n]]).sub(B[BI[p]]).applyQuaternion(cq[BI[p]]).add(cp[BI[p]]);
    const arm=a.armed&&!!this.gun&&!P&&dead<.1;this.hand.geometry=this.hG[arm||P==='kite'||P==='smoke'||P==='hold'||a.xr?1:0];const ap=to('ap',arm&&!a.low?a.aim||0:0,1-Math.exp(-dt*22)),ty=arm?-.55:0;const tw=to('tw',ty);
    fol('spine','hips');setQ('spine',pitch+lean*.65-ap*.12,-twist*.4+tw*.4,-roll);fol('chest','spine');setQ('chest',pitch+lean+br-ap*.3,-twist+tw,-roll*1.5);
    fol('neck','chest');setQ('neck',pitch+lean+headP*.5-ap*.4,tw*.35+headY*.4,0);fol('head','neck');setQ('head',pitch+lean+headP+(a.nod||0)-ap*.6+(P==='cower'?.4:0),headY,arm?-.08:0);
    // --- legs
    for(const s of['L','R']){const th=BI['th'+s],sh=BI['sh'+s],ft=BI['ft'+s];fol('th'+s,'hips');const f=s==='L'?fL:fR,pt=s==='L'?pL:pR;const fx=to('fx'+s,f.x),fy=to('fy'+s,f.y,mv>.3?1:k),fz=to('fz'+s,f.z,mv>.3?1:k),fp=to('fp'+s,pt,mv>.3?1:k);
      const ank=B[ft].y;tgt.set(fx*S,fy*S+ank+Math.max(0,Math.sin(fp))*.13*S,(fz-.03*Math.sin(fp))*S);pole.set(s==='L'?.12:-.12,.0,1);if(dead>.2||dn)pole.set(s==='L'?.5:-.5,1,dn?0:.6);this.ik('th'+s,'sh'+s,th,sh,ft,tgt,pole);
      cq[ft].setFromEuler(eu.set(fp+(dead>.4||dn?(a.ddir>0?1.2:-1.1):0),s==='L'?.14:-.14,0,'YXZ'))}
    // --- arms
    fol('uaL','chest');fol('uaR','chest');const hL=V(),hR=V();let poleY=-.6;const sh=V().addVectors(cp[BI.uaL],cp[BI.uaR]).multiplyScalar(.5);
    if(this.gun){const g=this.gun,G=g.userData;if(arm){const pi=G.pistol;const d=V(0,Math.sin(ap),Math.cos(ap));if(a.low)d.set(.45,-.55,.7).normalize();const up=V(0,1,0);const rc=(a.recoil||0);
        const o=V(pi?0:-.075*S,(pi?.03:-.03)*S,(pi?.46:.2)*S-rc*.07);if(a.low)o.set(-.12*S,-.26*S,.17*S);const right=V().crossVectors(up,d).normalize(),u2=V().crossVectors(d,right);const pos=sh.clone().addScaledVector(right,o.x*-1*-1).addScaledVector(u2,o.y).addScaledVector(d,o.z);
        if(first||c.gp===undefined){c.gp=pos.clone();c.gq=Q()}m1.makeBasis(right,u2,d);const gq=Q().setFromRotationMatrix(m1);if(rc)gq.multiply(Q().setFromAxisAngle(X,-rc*.06));const kk=1-Math.exp(-dt*26);c.gp.lerp(pos,first?1:kk);c.gq.slerp(gq,first?1:kk);
        if(a.reload){c.gq.multiply(Q().setFromAxisAngle(Z,.35*Math.sin(a.reload*Math.PI)))}
        g.visible=true;g.position.copy(c.gp);g.quaternion.copy(c.gq);hR.copy(G.grip).applyQuaternion(c.gq).add(c.gp);hL.copy(G.fore).applyQuaternion(c.gq).add(c.gp);if(a.reload){const w=Math.sin(a.reload*Math.PI);hL.lerp(cp[0].clone().add(V(.13*S,.08*S,.17*S)),w*.8)}}
      else{g.visible=dead>0;if(dead>0&&!g.userData.drop){g.userData.drop=1}if(dead>0){g.position.lerp(V(.35,.05,.3*(a.dir||1)),.12);g.quaternion.slerp(Q().setFromEuler(eu.set(0,1.1,1.57)),.12)}}}
    if(!arm){const sw=Math.sin(ph)*mv*(.3+.12*run),be=.12+.72*run*mv;const base=(s,q)=>V(s*(.25-.03*run*mv),hy-.055+be*.38+Math.abs(q)*run*.35*(q>0?1:.2),hz+.05+q*(1-.25*run)+lean*.26+.1*run*mv);hL.copy(base(1,-sw)).multiplyScalar(S);hR.copy(base(-1,sw)).multiplyScalar(S);
      const cs=(o,x,y,z)=>o.set(x,y,z).multiplyScalar(S).applyQuaternion(cq[BI.chest]).add(sh);
      if(P==='handsup'){cs(hL,.27,.4,.1);cs(hR,-.27,.38,.1)}else if(P==='cower'){cs(hL,.1,.2,.12);cs(hR,-.1,.22,.1)}else if(P==='reach'){cs(hR,-.12,.42,.3)}else if(P==='hug'){cs(hL,.12,-.05,.36);cs(hR,-.1,-.16,.36)}
      else if(P==='wave'){cs(hR,-.3+Math.sin(t*8)*.09,.4,.12)}else if(P==='point'){cs(hR,-.16,.0,.52)}else if(P==='salute'){cs(hR,-.12,.19,.13)}else if(P==='kneel'){cs(hL,.1,-.36,.36);cs(hR,-.12,-.3,.3)}else if(P==='sit'){cs(hL,.13,-.3,.34);cs(hR,-.13,-.32,.32)}
      else if(P==='hold'){cs(hL,.13,-.24,.32);cs(hR,-.13,-.24,.32)}else if(P==='behind'){cs(hL,.05,-.42,-.17);cs(hR,-.05,-.42,-.17)}else if(P==='kite'){cs(hR,-.12,.12,.36);cs(hL,.1,-.02,.32)}else if(P==='smoke'){cs(hR,-.03,.11,.2)}
      if(a.xr)hR.set(...a.xr).multiplyScalar(S);if(a.xl)hL.set(...a.xl).multiplyScalar(S);
      if(dead>.15||dn){const f=dn?1:smo((dead-.15)/.6),w=(a.dir||1);hL.lerp(cs(V(),.42,.12,.02),f);hR.lerp(cs(V(),-.45,-.25,.05),f);if(dn){cs(hL,.1,-.3,.14);cs(hR,-.1,-.26,.14)}}
      const kh=x=>first?1:x?1-Math.exp(-dt*40):mv>.5&&!P?1-Math.exp(-dt*24):k;hL.copy(to3(c,'hL',hL,kh(a.xl)));hR.copy(to3(c,'hR',hR,kh(a.xr)))}else{to3(c,'hL',hL,1);to3(c,'hR',hR,1)}
    pole.set(.55,-.7,-.55);if(P==='handsup'||P==='reach'||P==='wave')pole.set(1,-.6,-.1);this.ik('uaL','faL',BI.uaL,BI.faL,BI.hdL,hL,pole,1);pole.set(arm?-.75:-.55,-.7,-.45);if(P==='handsup'||P==='reach'||P==='wave'||P==='salute')pole.set(-1,-.5,-.1);this.ik('uaR','faR',BI.uaR,BI.faR,BI.hdR,hR,pole,1);
    cq[BI.hdL].copy(cq[BI.faL]);cq[BI.hdR].copy(cq[BI.faR]);
    // write bones
    this.face(dt,a);this.write();
    if(this.bandR){const m=this.bandR;m.visible=true}
    this.soft(dt,a.snap||first);
  }
  // a.talk: 0..1 loudness while speaking. Jaw follows syllables; blinks, brows and small nods follow on their own clocks.
  face(dt,a){const f=this.f||(this.f={o:0,to:0,n:0,bl:0,nb:R(1,4),br:0,tb:0,sy:0,nx:0,nd:0});const S=this.L.s||1;f.n-=dt;if(a.talk){if(f.n<=0){f.sy^=1;f.n=f.sy?R(.06,.13):R(.035,.09);f.to=f.sy?R(.35,1):R(0,.18);if(Math.random()<.09){f.to=0;f.n=R(.12,.26)}if(Math.random()<.13){f.tb=R(-.35,1);f.nx=R(-.05,.07)}}}else{f.to=a.pant?.25+.2*Math.sin(this.t*7):0;f.tb=0;f.nx=0}
    f.o+=(f.to-f.o)*(1-Math.exp(-dt*26));f.br+=(f.tb+(a.brow||0)-f.br)*(1-Math.exp(-dt*9));f.nd+=(f.nx-f.nd)*(1-Math.exp(-dt*7));f.nb-=dt;if(f.nb<0){f.nb=R(1.8,5);f.bl=1}f.bl=Math.max(0,f.bl-dt*5.5);const bl=a.dead>.4||a.shut?1:Math.sin(Math.min(1,f.bl)*Math.PI);
    this.bones[17].position.set(0,.0112*(1-f.o)-.004*Math.max(0,f.o-.6),-.0015*f.o);this.bones[18].position.set(0,-.0108*bl,.0012*bl);this.bones[19].position.set(0,.0052*f.br,0);this.cq[BI.head].multiply(q1.setFromEuler(eu.set(f.nd,f.nd*.5,0)))}
  ik(a,b,ia,ib,ic,target,pole,hand){const A=this.cp[ia],l1=this.rb[a].l,l2=this.rb[b].l;v1.subVectors(target,A);let d=v1.length();const mx=(l1+l2)*.998;if(d>mx){v1.multiplyScalar(mx/d);d=mx}const mn=Math.abs(l1-l2)+.02;if(d<mn){if(d<1e-4)v1.set(0,-1,0);v1.setLength(mn);d=mn}
    v2.copy(v1).multiplyScalar(1/d);v3.copy(pole).addScaledVector(v2,-pole.dot(v2)).normalize();const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));const E=this.cp[ib].copy(A).addScaledVector(v2,x).addScaledVector(v3,h);this.cp[ic].copy(A).add(v1);
    v4.subVectors(E,A);basis(v4,v3,this.cq[ia]).multiply(this.rb[a].q);v4.subVectors(this.cp[ic],E);basis(v4,v3,this.cq[ib]).multiply(this.rb[b].q)}
  wound(x,y,z,r){const b=this.mat.userData.bl;b[this.wn++%b.length].set(x,y,z,r);if(y>this.H*1.6&&this.hat)this.hat.material.userData.bl[this.wn%4].set(x,.12,z,r*.8)}
  boneAt(n){return this.gone?.[n]?null:this.bones[BI[n]].getWorldPosition(V())}
  sever(n){(this.gone||(this.gone={}))[n]=1;const b=this.bones[BI[n]],up=b.parent,leg=n[0]==='s';b.scale.setScalar(.001);const c=new THREE.Mesh(new THREE.SphereGeometry(leg?.064:.045,12,9),STM);c.position.copy(b.position).multiplyScalar(.97);c.castShadow=true;up.add(c);const q=new THREE.Mesh(new THREE.CylinderGeometry(.014,.016,.05,8),BNM);q.position.copy(b.position).multiplyScalar(1.12);q.quaternion.setFromUnitVectors(Y,b.position.clone().normalize());up.add(q);const p=this.rest[BI[n]];this.wound(p.x,p.y,p.z,.15)}
  headPos(o){return this.bones[BI.head].getWorldPosition(o||V()).add(V(0,.1,0))}
}
const R=(a,b)=>a+Math.random()*(b-a);
const v1=V(),v2=V(),v3=V(),v4=V(),tgt=V(),pole=V(),q1=Q(),eu=new THREE.Euler();const lerp=(a,b,t)=>a+(b-a)*t,smo=t=>{t=t<0?0:t>1?1:t;return t*t*(3-2*t)};
function to3(c,n,v,k){if(!c[n])c[n]=v.clone();else c[n].lerp(v,k);return c[n]}
