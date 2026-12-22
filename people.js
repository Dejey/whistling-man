// Loads the sculpted people, gives them skeletons, palettes and procedural animation.
import * as THREE from 'three';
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
  teddykid:{b:'boy',h:'teddykid',c:{skin:'fair',hair:'#5a3820',shirt:'#c4b48f',leg:'#51402e',boot:'#3b281a',leather:'#4b2f1c'}},
  teddyteen:{b:'civ',h:'teddy',s:.93,c:{skin:'fair',hair:'#5a3820',shirt:'#8d8368',leg:'#4b4031',boot:'#2d1f15'}},
  teddy:{b:'soldier',h:'teddy',hat:'brodie',band:1,c:{...OURS,skin:'fair',hair:'#5a3820'}},
  teddybare:{b:'soldier',h:'teddy',band:1,c:{...OURS,skin:'fair',hair:'#5a3820'}},
  teddyciv:{b:'civ',h:'teddy',c:{skin:'fair',hair:'#5a3820',shirt:'#a89a7a',leg:'#4b4031',boot:'#2d1f15'}},
  hanna:{b:'girl',h:'hanna',c:{skin:'fair',hair:'#6a3f22',coat:'#4a7280',accent:'#d8cdb4',boot:'#3b281a',leg:'#c98f6e'}},
  hannaold:{b:'dress',h:'hannaold',c:{skin:'fair',hair:'#6a3f22',coat:'#4d6470',accent:'#cfc3a8',leg:'#3a3531',boot:'#241a14'}},
  mama:{b:'mama',h:'mama',c:{skin:'fair',hair:'#5f3a20',coat:'#8a4230',accent:'#d9ccb0',leg:'#3a3531',boot:'#241a14',shirt:'#d9ccb0'}},
  papa:{b:'civ',h:'papa',hat:'flat',c:{skin:'tan',hair:'#3a2416',shirt:'#cdbf9d',leg:'#54452f',boot:'#2d1f15',metal:'#5d4a33',eye:'#4d6a4c'}},
  dov:{b:'soldierbig',h:'dov',hat:'brodie',c:{...OURS,skin:'dark',hair:'#120c09',eye:'#2a180e',coat:'#504d30'}},
  biscuit:{b:'soldierbig',h:'biscuit',hat:'brodie',c:{...OURS,skin:'pale',hair:'#9a4a1e',eye:'#4c7a8c',coat:'#5f5c3b'}},
  ines:{b:'soldierf',h:'ines',hat:'cap',c:{...OURS,skin:'tan',hair:'#17100f',eye:'#33200f',coat:'#54573a'}},
  emil:{b:'soldier',h:'emil',c:{...KARTH,skin:'pale',hair:'#b0884a',eye:'#5a8aa0'}},
  karthA:{b:'soldier',h:'karthA',hat:'crest',c:{...KARTH,skin:'fair',hair:'#2a1d14'}},
  karthB:{b:'soldier',h:'karthB',hat:'crest',c:{...KARTH,skin:'tan',hair:'#3a2a1c',coat:'#45535e'}},
  guard:{b:'coat',h:'karthB',hat:'crest',c:{...KARTH,skin:'fair',coat:'#343f4a',leg:'#2c353e',metal:'#27313a'}},
  officerk:{b:'coat',h:'karthA',hat:'officer',c:{...KARTH,skin:'fair',coat:'#3a4650',accent:'#1d242b'}},
  rusk:{b:'coat',h:'rusk',hat:'officer',c:{skin:'pale',hair:'#2b2220',eye:'#7f949c',coat:'#262c35',leg:'#22272f',boot:'#0c0a09',leather:'#120d0a',accent:'#10141a'}},
  ruskold:{b:'coat',h:'ruskold',c:{skin:'pale',hair:'#8f8982',eye:'#7f949c',coat:'#262c35',leg:'#22272f',boot:'#0c0a09',leather:'#120d0a'}},
  lotte:{b:'tot',h:'lotte',c:{skin:'pale',hair:'#33251e',coat:'#7a4a58',accent:'#d8cdb4',leg:'#d3a184',boot:'#201612',eye:'#7f949c'}},
  lotteold:{b:'dress',h:'lotteold',c:{skin:'pale',hair:'#33251e',coat:'#2f2430',accent:'#4b3b46',leg:'#1c1719',boot:'#120d0c',eye:'#7f949c'}},
  folkm:{b:'civ',h:'papa',hat:'flat',c:{skin:'tan',hair:'#5b5148',shirt:'#6d6150',leg:'#403629',metal:'#3d342a'}},
  folkf:{b:'dress',h:'mama',c:{skin:'fair',hair:'#7d756b',coat:'#4d4650',accent:'#8b8070',leg:'#2c2725'}}
};
// shared cloth/skin material. Woven bump + grime from rest-pose position, roughness per vertex.
export const uGlobal={uWet:{value:0}};
export function mkMat(){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,envMapIntensity:(W3env.v??1)*1.05});m.userData.bl=Array.from({length:10},()=>new THREE.Vector4(0,0,0,0));m.onBeforeCompile=hook;return m}
export const W3env={v:1};
const hook=function(s){s.uniforms.uWet=uGlobal.uWet;s.uniforms.uBl={value:this.userData.bl};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aRM;varying vec3 vRM;varying vec3 vRest;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;vRM=aRM;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vRM;varying vec3 vRest;uniform float uWet;uniform vec4 uBl[10];float gB;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float bumpH(vec3 p){float w=vRM.z;return mix(n3(p*260.)*.25,(sin(p.x*1500.+p.y*900.)*sin(p.y*1500.-p.x*900.+p.z*900.))*.35+n3(p*70.)*1.6+n3(p*180.)*.8,w);}`)
  .replace('#include <color_fragment>',`#include <color_fragment>
{float g=n3(vRest*9.)*.6+n3(vRest*31.)*.4;float cl=vRM.z;diffuseColor.rgb*=mix(1.,.72+.5*g,cl);float mud=cl*smoothstep(.62,.0,vRest.y+g*.28)*.75;gB=0.;for(int i=0;i<10;i++){vec4 b=uBl[i];if(b.w==0.)continue;vec3 q=vRest-b.xyz;q.y*=q.y<0.?.42:1.;float d=length(q)/abs(b.w)+(n3(vRest*34.)-.5)*.75+(n3(vRest*120.)-.5)*.3;gB=max(gB,smoothstep(1.05,.55,d));}diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.052,.034),mud);diffuseColor.rgb*=mix(1.,.93+.14*n3(vRest*120.),1.-cl);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.13,.006,.005),vec3(.045,.002,.002),gB*gB),gB*.94);}`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(clamp(vRM.x*(1.-uWet*.45*vRM.z),.05,1.),.24,gB*.85);').replace('#include <metalnessmap_fragment>','float metalnessFactor=vRM.y*(1.-gB);')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float H=bumpH(vRest),fw=length(fwidth(vRest))*400.;float hx=dFdx(H),hy=dFdy(H);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float det=dot(dx,r1);vec3 g=sign(det)*(hx*r1+hy*r2);normal=normalize(abs(det)*normal-g*.0009/(1.+fw*7.));}`)
  // skin: soft red scatter at the terminator
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
{float sk=(1.-vRM.z)*step(vRM.y,.01)*step(.5,vRM.x)*step(vRM.x,.6);reflectedLight.directDiffuse+=sk*diffuseColor.rgb*vec3(.10,.03,.015);}`)};
export const peopleMat=mkMat();
export const LOD={hi:true};
// cluster vertices on a grid to get a light index list that reuses the same vertices
function decimate(P,ix,cell){const n=P.length/3,rep=new Uint32Array(n),mp=new Map();for(let i=0;i<n;i++){const k=(Math.round(P[i*3]/cell)+512)*4194304+(Math.round(P[i*3+1]/cell)+512)*2048+(Math.round(P[i*3+2]/cell)+512);const r=mp.get(k);if(r===undefined){mp.set(k,i);rep[i]=i}else rep[i]=r}const o=[];for(let i=0;i<ix.length;i+=3){const a=rep[ix[i]],b=rep[ix[i+1]],c=rep[ix[i+2]];if(a!==b&&b!==c&&a!==c)o.push(a,b,c)}return o}
const geoC={};const STM=new THREE.MeshStandardMaterial({color:'#3a0605',roughness:.22}),BNM=new THREE.MeshStandardMaterial({color:'#cdbfa4',roughness:.5});
function geo(part,look){const key=part+'|'+look;if(geoC[key])return geoC[key];const e=META.parts[part],g=new THREE.BufferGeometry(),n=e.nv,P=new Uint16Array(BIN,e.p,n*3);const bk='$'+part;let base=geoC[bk];
  if(!base){const f=new Float32Array(n*3);for(let i=0;i<n*3;i++)f[i]=e.mn[i%3]+P[i]/65535*(e.mx[i%3]-e.mn[i%3]);base=geoC[bk]={p:new THREE.BufferAttribute(f,3),n:new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Int8Array(BIN,e.n,n*4),4),3,0,true),i:null};{const full=n<65536?new Uint16Array(BIN,e.i,e.ni):new Uint32Array(BIN,e.i,e.ni),hd=part[0]==='h',mid=decimate(f,full,hd?.0085:.0135),lo=decimate(f,full,hd?.022:.03);const al=new(n<65536?Uint16Array:Uint32Array)(full.length+mid.length+lo.length);al.set(full);al.set(mid,full.length);al.set(lo,full.length+mid.length);base.i=new THREE.BufferAttribute(al,1);base.r=[[0,full.length],[full.length,mid.length],[full.length+mid.length,lo.length]]}
    if('si'in e){base.si=new THREE.BufferAttribute(new Uint8Array(BIN,e.si,n*4),4);base.sw=new THREE.BufferAttribute(new Uint8Array(BIN,e.sw,n*4),4,true)}
    const m=new Uint8Array(BIN,e.m,n),rm=new Float32Array(n*3);for(let i=0;i<n;i++){const q=m[i];rm[i*3]=ROUGH[q];rm[i*3+1]=METAL[q];rm[i*3+2]=(q===1||q===2||q===7||q===11||q===12)?1:q===3||q===4||q===5?.55:0}base.rm=new THREE.BufferAttribute(rm,3)}
  g.setAttribute('position',base.p);g.setAttribute('normal',base.n);g.setIndex(base.i);g.setAttribute('aRM',base.rm);if(base.si){g.setAttribute('skinIndex',base.si);g.setAttribute('skinWeight',base.sw)}
  const cs=pal(LOOK[look].c).map(lin),m=new Uint8Array(BIN,e.m,n),a=new Uint8Array(BIN,e.a,n),col=new Uint16Array(n*3);if(LOOK[look].b==='girl'||LOOK[look].b==='tot')cs[2]=cs[0];
  for(let i=0;i<n;i++){const c=cs[m[i]],q0=m[i]===10?.78:m[i]===0||m[i]===16?.32:.46,q=q0+(1-q0)*Math.pow(a[i]/255,.8);for(let k=0;k<3;k++)col[i*3+k]=Math.min(1,c[k]*q)*65535}if(part[0]==='b'){const I=base.i.array,e1=base.r[0][1],ac=new Float32Array(n*4);for(let i=0;i<e1;i+=3)for(let k=0;k<3;k++){const a=I[i+k],b=I[i+(k+1)%3];if(m[a]!==m[b]&&m[a]!==0&&m[b]!==0){ac[a*4]+=col[b*3];ac[a*4+1]+=col[b*3+1];ac[a*4+2]+=col[b*3+2];ac[a*4+3]++}}for(let i=0;i<n;i++){const w=ac[i*4+3];if(w)for(let k=0;k<3;k++)col[i*3+k]=col[i*3+k]*.55+ac[i*4+k]/w*.45}}g.setAttribute('color',new THREE.BufferAttribute(col,3,true));g.userData.r=base.r;g.setDrawRange(...base.r[0]);g.boundingSphere=new THREE.Sphere(V(0,.9,0),2.2);return geoC[key]=g}
// ---------------- rig ----------------
const lodR=(m,p)=>{const r=m.geometry.userData.r;m.onBeforeShadow=()=>m.geometry.setDrawRange(...r[2]);m.onAfterShadow=m.onBeforeRender=()=>m.geometry.setDrawRange(...r[LOD.hi||p.close?0:1])};
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),t1=V(),t2=V(),t3=V(),m1=new THREE.Matrix4();
function basis(d,p,out){t1.copy(d).normalize();t2.copy(p).addScaledVector(t1,-p.dot(t1)).normalize();t3.crossVectors(t1,t2);m1.makeBasis(t1,t2,t3);return out.setFromRotationMatrix(m1)}
const BI={};
export class Person{
  constructor(look){this.mat=mkMat();this.wn=0;this.lk=look;const L=this.L=LOOK[look],e=META.parts['b_'+L.b];this.root=new THREE.Group();this.sk=META.skel[e.sk];
    this.bones=META.bones.map((n,i)=>{const b=new THREE.Bone();b.name=n;BI[n]=i;return b});this.rest=META.bones.map(n=>V(...this.sk[n]));
    META.parents.forEach((p,i)=>{if(p<0)this.root.add(this.bones[i]);else this.bones[p].add(this.bones[i]);this.bones[i].position.copy(this.rest[i]);if(p>=0)this.bones[i].position.sub(this.rest[p])});
    this.root.updateMatrixWorld(true);const sk=this.skel=new THREE.Skeleton(this.bones,this.rest.map(r=>new THREE.Matrix4().makeTranslation(-r.x,-r.y,-r.z)));
    for(const part of['b_'+L.b,'h_'+L.h]){const m=new THREE.SkinnedMesh(geo(part,look),this.mat);lodR(m,this);m.bind(sk,new THREE.Matrix4());m.castShadow=m.receiveShadow=true;m.frustumCulled=false;this.root.add(m)}
    if(L.hat)this.setHat(L.hat);
    if(L.band){const g=new THREE.CylinderGeometry(.071,.066,.075,20,3,true);const q=g.attributes.position;for(let i=0;i<q.count;i++){const a=Math.atan2(q.getZ(i),q.getX(i)),k=1+.05*Math.sin(a*5+q.getY(i)*60);q.setX(i,q.getX(i)*k);q.setZ(i,q.getZ(i)*k)}g.computeVertexNormals();this.bandMat=new THREE.MeshStandardMaterial({color:BAND_RED,roughness:.85,side:2});const b=new THREE.Mesh(g,this.bandMat);b.castShadow=true;
      const u=this.rest[BI.faL].clone().sub(this.rest[BI.uaL]);b.position.copy(u).multiplyScalar(.5);b.quaternion.setFromUnitVectors(Y,u.clone().normalize());this.bones[BI.uaL].add(b);const b2=b.clone();const u2=this.rest[BI.faR].clone().sub(this.rest[BI.uaR]);b2.position.copy(u2).multiplyScalar(.5);b2.quaternion.setFromUnitVectors(Y,u2.clone().normalize());this.bones[BI.uaR].add(b2);this.bandR=b2;b.visible=false}
    this.root.scale.setScalar(L.s||1);this.cq=META.bones.map(Q);this.cp=META.bones.map(()=>V());
    // pre-computed rest bases
    this.rb={};for(const s of['L','R']){for(const[a,b,p]of[['ua','fa',-1],['fa','hd',-1],['th','sh',1],['sh','ft',1]]){const d=this.rest[BI[b+s]].clone().sub(this.rest[BI[a+s]]);this.rb[a+s]={q:basis(d,V(0,0,p),Q()).invert(),l:d.length()}}}
    this.H=this.rest[BI.hips].y;this.scl=this.H/.95;this.c={};this.ph=Math.random()*6;this.t=Math.random()*10;this.gun=null;this.v={}}
  setHat(h){if(this.hat){this.hat.removeFromParent();this.hat=null}if(!h)return;const e=META.parts['h_'+this.L.h];this.hat=new THREE.Mesh(geo('hat_'+h,this.lk),mkMat());lodR(this.hat,this);this.hat.scale.setScalar(e.sc*1.045);this.hat.position.y=.011;this.hat.castShadow=true;this.hat.receiveShadow=true;this.bones[BI.head].add(this.hat)}
  setGun(o){if(this.gun)this.root.remove(this.gun);this.gun=o;if(o)this.root.add(o)}
  // a: {speed (m/s, signed along facing), crouch, aim (pitch rad) , armed, low, pose, air, dead(0..1), ddir, look, recoil}
  update(dt,a){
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
    const str=(.36+.3*run)*mv*(1-.3*cr),lift=(.11+.16*run)*mv;const leg=(f,o)=>{const u=ph+o,s=Math.sin(u),cc=Math.cos(u);f.z=lerp(f.z,s*str+hz*.5,mv);const sw=Math.max(0,cc);f.y+=sw*lift;return(cc>0?(.9*sw*(s<0?1:.15)-.35*Math.max(0,s))*mv*(1+run*.6):(s<0?.55*-s:-.22*s)*mv*.8)};
    pL+=leg(fL,0);pR+=leg(fR,Math.PI);hy+=(Math.abs(Math.cos(ph))*.035-.02)*mv*(1+run);twist=Math.sin(ph)*.16*mv*(1+run*.5);roll=Math.cos(ph)*.03*mv;
    if(a.air){const u=a.vy>0?1:.6;fL.set(.1,.34*u,.2);fR.set(-.1,.14*u,-.22);pL=.2;pR=.9;hy=.96;lean+=.08}
    hy=to('hy',hy);lean=to('lean',lean+(a.lean||0));hz=to('hz',hz);
    const br=Math.sin(t*1.7)*.008;
    // dying: buckle then fall
    let pitch=0,dy=0;if(dead>0){const b=smo(dead/.35),f=smo((dead-.18)/.6),dd=a.ddir||-1;hy=lerp(hy,.5,b);hy=lerp(hy,.13,f);pitch=dd*f*1.5;fL.z=lerp(fL.z,dd<0?.45:-.5,f);fR.z=lerp(fR.z,dd<0?.2:-.65,f);fL.y=lerp(fL.y,.03,f);fR.y=lerp(fR.y,.03,f);lean*=1-f;headP=lerp(headP,dd*-.1,f);roll=.35*f*(this.t0||(this.t0=Math.random()-.5))}
    if(dn){hy=.13;pitch=-1.5;fL.set(.11,.02,.85);fR.set(-.1,.02,.82);lean=.05;headP=.15}
    // --- torso chain in character space
    const cq=this.cq,cp=this.cp,B=this.rest;const setQ=(n,x,y,z)=>cq[BI[n]].setFromEuler(eu.set(x,y,z,'YXZ'));
    cp[0].set(0,hy*this.H/.95,hz*S);setQ('hips',pitch+lean*.25,twist,roll);
    const fol=(n,p)=>cp[BI[n]].copy(B[BI[n]]).sub(B[BI[p]]).applyQuaternion(cq[BI[p]]).add(cp[BI[p]]);
    const arm=a.armed&&!P&&dead<.1;const ap=to('ap',arm&&!a.low?a.aim||0:0,1-Math.exp(-dt*22)),ty=arm?-.55:0;const tw=to('tw',ty);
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
      if(dead>.15||dn){const f=dn?1:smo((dead-.15)/.6),w=(a.dir||1);hL.lerp(cs(V(),.42,.12,.02),f);hR.lerp(cs(V(),-.45,-.25,.05),f);if(dn){cs(hL,.1,-.3,.14);cs(hR,-.1,-.26,.14)}}
      hL.copy(to3(c,'hL',hL,first?1:mv>.5&&!P?1-Math.exp(-dt*24):k));hR.copy(to3(c,'hR',hR,first?1:mv>.5&&!P?1-Math.exp(-dt*24):k))}else{to3(c,'hL',hL,1);to3(c,'hR',hR,1)}
    pole.set(.55,-.7,-.55);if(P==='handsup'||P==='reach'||P==='wave')pole.set(1,-.6,-.1);this.ik('uaL','faL',BI.uaL,BI.faL,BI.hdL,hL,pole,1);pole.set(arm?-.75:-.55,-.7,-.45);if(P==='handsup'||P==='reach'||P==='wave'||P==='salute')pole.set(-1,-.5,-.1);this.ik('uaR','faR',BI.uaR,BI.faR,BI.hdR,hR,pole,1);
    cq[BI.hdL].copy(cq[BI.faL]);cq[BI.hdR].copy(cq[BI.faR]);
    // write bones
    this.face(dt,a);this.bones[0].position.copy(cp[0]);for(let i=0;i<17;i++){const p=META.parents[i];if(p<0)this.bones[i].quaternion.copy(cq[i]);else this.bones[i].quaternion.copy(q1.copy(cq[p]).invert()).multiply(cq[i])}
    if(this.bandR){const m=this.bandR;m.visible=true}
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
