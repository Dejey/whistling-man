// Fire, smoke, explosions, debris, tracers and weather.
import {toss} from './phys.js';import {mesh,THREE,scene,camera,lights,grade,W3,uTime,set,clamp,lerp,mat,rng,fbm} from './world.js';
const J=(c,a,b)=>{const k=a+Math.random()*(b-a);return c.map(v=>v*k)};const N=1500,R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
const att=(n,s)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(N*s),s);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a);return a.array};
const aP=att('iP',4),aA=att('iA',4),aB=att('iB',4),aC=att('iC',3),aD=att('iD',3);
const pm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor,uniforms:{sd:{value:new THREE.Vector3(0,1,0)},sc:{value:new THREE.Color('#fff')},am:{value:new THREE.Color('#888')},fc:{value:new THREE.Color('#888')},fd:{value:.01},ex:{value:1}},
 vertexShader:`attribute vec4 iP,iA,iB;attribute vec3 iC,iD;varying vec2 p;varying vec4 A,B;varying vec3 C;varying float D;varying mat2 M;
 void main(){p=position.xy;A=iA;B=iB;C=iC;vec4 v=viewMatrix*vec4(iP.xyz,1.);float s=iP.w;if(iA.w>.5&&iA.w<1.5||iA.w>3.5&&iA.w<4.5){vec4 e=viewMatrix*vec4(iP.xyz+iD,1.);vec2 d=e.xy-v.xy;float l=length(d);d=l>1e-4?d/l:vec2(1.,0.);v.xy+=d*(p.x*(l*.5+s))+vec2(-d.y,d.x)*p.y*s;v.xyz+=(e.xyz-v.xyz)*0.;}else{float c=cos(iA.x),n=sin(iA.x);M=mat2(c,n,-n,c);v.xy+=M*p*s;}D=-v.z;gl_Position=projectionMatrix*v;}`,
 fragmentShader:`uniform vec3 sd,sc,am,fc;uniform float fd,ex;varying vec2 p;varying vec4 A,B;varying vec3 C;varying float D;varying mat2 M;
 float hh(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}float nn(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 q){return nn(q)*.5+nn(q*2.1+3.)*.27+nn(q*4.3+7.)*.15+nn(q*8.9)*.08;}
 void main(){float ty=A.w,age=A.y,al=A.z,sdv=B.x,heat=B.y;float r=length(p);
  if(ty<.5){if(r>1.)discard;vec2 q=p*1.35+sdv*17.;vec2 wv=vec2(fb(q+age*.8),fb(q+5.2-age*.6))-.5;float n=fb(q*1.25+wv*1.9+vec2(0.,-age*1.3));float dn=(1.-r*r)*1.15+(n-.5)*1.75-.42-age*age*B.z;float a=smoothstep(0.,.42,dn)*al;if(a<.004)discard;
   float n2=fb((p+vec2(.1,.12))*1.35*1.25+sdv*17.+wv*1.9+vec2(0.,-age*1.3));vec3 nm=normalize(vec3(M*(p*.85+vec2(n-n2)*2.6),.75));float li=clamp(dot(nm,sd)*.62+.42,0.,1.);li*=.62+.38*smoothstep(-.1,.7,dn);
   vec3 col=C*(sc*li*.62+am*.62);float f=1.-exp(-D*D*fd*fd);col=mix(col,fc,f*.8);
   float h=heat*(smoothstep(-.05,.75,dn)*.95+(n-.45)*.9);h=max(h,0.);vec3 em=vec3(3.3,2.05,.95)*pow(vec3(h),vec3(1.9,2.75,4.6))*2.1*ex;gl_FragColor=vec4(col*a+em*al*smoothstep(0.,.2,dn),a*(1.-min(.75,h*.6)));}
  else if(ty<1.5){float a=exp(-p.y*p.y*5.)*smoothstep(1.,.2,abs(p.x));a*=mix(.25,1.,p.x*.5+.5);gl_FragColor=vec4(C*a*al*heat,0.);}
  else if(ty<2.5){float a=pow(max(0.,1.-r),2.2);gl_FragColor=vec4(C*a*al*heat,0.);}
  else if(ty<3.5){float a=smoothstep(1.,.75,r*(1.+.35*sin(atan(p.y,p.x)*3.+sdv*6.)))*al;vec3 col=C*(am*.6+sc*.4)+C*heat;gl_FragColor=vec4(col*a,a);}
  // the jet: thin at the barrel, fat in the middle, torn to a point; white hot inside, orange at the edge
  else if(ty<4.5){float u=p.x*.5+.5;float w=smoothstep(-.02,.3,u)*pow(max(0.,1.-u),.75)*1.25+.12*(1.-u);float n=fb(vec2(u*3.6+sdv,p.y*2.4+sdv*3.));w*=.45+1.15*n;float e=w-abs(p.y);float a=smoothstep(0.,.32,e)*smoothstep(0.,.06,u);float hot=smoothstep(.08,.55,e)*(1.-u*.55);vec3 c=mix(vec3(1.,.27,.05),C,smoothstep(0.,.35,e));c=mix(c,vec3(1.,.93,.74),hot);gl_FragColor=vec4(c*a*al*heat*(.35+hot*1.5)*ex,0.);}
  // the star: uneven tongues of fire around the muzzle
  else{float an=atan(p.y,p.x);float t=pow(.5+.5*sin(an*5.+sdv*7.),3.)*(.35+.8*nn(vec2(an*1.3+sdv,sdv)))+.24*fb(p*3.+sdv);float R0=.2+.72*t;float a=smoothstep(R0,R0*.15,r)*step(r,1.);float hot=smoothstep(.34,.0,r);vec3 c=mix(vec3(1.,.3,.06),C,smoothstep(.9,.35,r/R0));c=mix(c,vec3(1.,.93,.74),hot);gl_FragColor=vec4(c*a*al*heat*(.4+hot*1.3)*ex,0.);}}`});
const pmesh=new THREE.Mesh(g,pm);pmesh.frustumCulled=false;pmesh.renderOrder=5;scene.add(pmesh);
let P=[],IM=[];export const fires=[];let glows=[];
export const fx={shake:0,flash:0,shock:null,onBoom:null};
export function add(o){if(P.length>=N-60){const i=P.findIndex(p=>p.ty===0&&p.t>p.l*.5);P.splice(i<0?0:i,1)}P.push(Object.assign({x:0,y:0,z:0,vx:0,vy:0,vz:0,s:.3,gs:0,t:0,l:1,r:R(6.28),vr:R(-.5,.5),ty:0,h:0,hk:0,a:1,c:[.3,.28,.26],g:0,dr:1.5,er:1.1,seed:R(9),fi:.12},o));return P[P.length-1]}
export const streak=(x,y,z,dx,dy,dz,w,c,h=6)=>IM.push([x,y,z,w,0,0,1,1,0,h,0,0,...c,dx,dy,dz]);
export const glowAt=(x,y,z,s,c,h=1)=>IM.push([x,y,z,s,0,0,1,2,0,h/Math.max(1,grade.uniforms.uExp.value*.7),0,0,...c,0,0,0]);
export function light(x,y,z,c,i,d,life){glows.push({x,y,z,c,i,d,t:0,l:life})}
// clods of earth and masonry
const CN=170,cg=new THREE.IcosahedronGeometry(1,1);{const p=cg.attributes.position,r=rng(4);const m={};for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join();const s=m[k]||(m[k]=.6+r()*.6);p.setXYZ(i,p.getX(i)*s,p.getY(i)*s,p.getZ(i)*s)}cg.computeVertexNormals()}
const clods=new THREE.InstancedMesh(cg,new THREE.MeshStandardMaterial({color:'#4a3b2b',roughness:1}),CN);clods.castShadow=true;clods.frustumCulled=false;scene.add(clods);const CL=Array.from({length:CN},()=>({l:0,x:0,y:-99,z:0,s:0,rx:0,ry:0}));let ci=0;const M4=new THREE.Matrix4(),Q4=new THREE.Quaternion(),E4=new THREE.Euler(),v1=new THREE.Vector3(),v2=new THREE.Vector3();
export function clod(x,y,z,vx,vy,vz,s,c){const k=CL[ci=(ci+1)%CN];Object.assign(k,{x,y,z,vx,vy,vz,s,l:R(5,8),rx:R(6),ry:R(6),wx:R(-9,9),wy:R(-9,9),rest:0});clods.setColorAt(ci,new THREE.Color(c||'#fff').multiplyScalar(R(.6,1.2)));clods.instanceColor&&(clods.instanceColor.needsUpdate=true)}
let H=()=>0,dirt=[.2,.155,.11],later=[];
export function setFx(S,T){H=S.h||S.gy;P=[];IM=[];fires.length=0;glows=[];later=[];fx.shake=fx.flash=0;fx.shock=null;CL.forEach(c=>{c.l=0;c.y=-99});dirt=T.dirt||[.2,.155,.11];clods.material.color.set(T.clod||'#4a3b2b');clods.material.envMapIntensity=T.env??.8}
// broken timber and brick that bounces on its corners
const PG=[new THREE.BoxGeometry(.62,.035,.12),new THREE.BoxGeometry(.38,.04,.09),new THREE.BoxGeometry(.21,.065,.1)];PG.forEach(g=>g.userData.keep=1);
export function plank(x,y,z,vx,vy,vz,s=1,k=R()<.7?(R()*2)|0:2){const g=PG[k].parameters,m=mesh(PG[k],k===2?mat('stone',{c:'#8f5a44'}):mat('plank',{c:'#6d5540'}),x,y,z,{r:[R(6),R(6),R(6)],s});toss(m,[g.width/2*s,g.height/2*s,g.depth/2*s],[vx,vy,vz],[R(-14,14),R(-9,9),R(-14,14)],{life:R(9,14),mu:.6})}
export function scorch(x,z,r,w=1){W3.scorch[W3.scN++%16].set(x,z,r,w)}
export function explode(x,y,z=0,s=1,o={}){
  const gr=H(x,z),low=y-gr<1.4;light(x,y+1.2*s,z,'#ffb060',420*s,26*s,.55);fx.flash=Math.max(fx.flash,.32*s*(o.near??1));fx.shake=Math.max(fx.shake,(o.shake??1)*s);
  add({x,y:y+.5*s,z:z+.3,s:4.6*s,ty:2,h:5,c:[1,.78,.5],l:.11,gs:12});add({x,y:y+.6*s,z:z+.3,s:2*s,ty:2,h:16,c:[1,.92,.78],l:.07,gs:6});
  // fireball that cools into soot
  for(let i=0;i<20;i++){const a=R(6.28),e=R(-.15,1),q=R(4,11)*s;const hot=R(.75,1.35);add({x:x+Math.cos(a)*.2,y:y+.35*s,z:z+Math.sin(a)*.2,vx:Math.cos(a)*q*Math.sqrt(1-Math.max(0,e)**2),vy:Math.max(0,e)*q*1.15+1.5,vz:Math.sin(a)*q*Math.sqrt(1-Math.max(0,e)**2),dr:5.2,s:R(.5,.95)*s,gs:R(1.1,1.9)*s,l:R(2,4.2),h:hot,hk:R(2.9,5.2),up:R(.7,1.5),c:J([.055,.048,.043],.8,1.7),a:.96,er:1.25,vr:R(-1.2,1.2),fi:.02})}
  // earth fountain
  if(low){for(let i=0;i<26;i++){const a=R(6.28),q=R(1,4.4)*s,k=R(5,14.5)*Math.sqrt(s);add({x:x+R(-.3,.3),y:y+.1,z:z+R(-.25,.25),vx:Math.cos(a)*q,vy:k,vz:Math.sin(a)*q*.7,g:9.5,dr:.75,s:R(.22,.5)*s,gs:R(.7,1.35)*s,l:R(1.1,2.3),c:J(dirt,.55,1.15),a:.95,er:1.2,fi:.03})}
    for(let i=0;i<20;i++){const a=i/20*6.283;add({x:x+Math.cos(a)*.6,y:gr+.25,z:z+Math.sin(a)*.5,vx:Math.cos(a)*R(8,13)*s,vy:R(.2,1),vz:Math.sin(a)*R(5,8)*s,dr:3.4,s:R(.35,.6)*s,gs:R(.9,1.5)*s,l:R(1.4,2.6),c:dirt.map(v=>v*1.5+.05),a:.5,er:1.1,fi:.06})}
    scorch(x,z,2.3*s)}
  for(let i=0;i<46;i++){const a=R(6.28),e=R(.05,1.35),q=R(9,27)*s;add({x,y:y+.3,z,vx:Math.cos(a)*Math.cos(e)*q,vy:Math.sin(e)*q,vz:Math.sin(a)*Math.cos(e)*q,g:11,dr:1.1,ty:1,s:R(.012,.03),l:R(.35,1.3),h:R(5,16),c:[1,R(.4,.62),.16],a:1,gnd:1})}
  for(let i=0;i<(o.clods??30)*s;i++){const a=R(6.28),q=R(1.5,7);clod(x+R(-.3,.3),y+.3,z+R(-.3,.3),Math.cos(a)*q,R(5,14.5),Math.sin(a)*q,R(.025,.1)*(Math.random()<.12?1.8:1),o.cc)}
  if(low&&W3.T&&!o.bare)for(let i=0;i<5*s;i++){const a=R(6.28),q=R(1.5,6);plank(x+Math.cos(a)*.4,y+.4,z+Math.sin(a)*.4,Math.cos(a)*q,R(4,10),Math.sin(a)*q,R(.6,1.1))}
  // slow column left standing afterwards
  for(let i=0;i<10;i++)later.push({t:R(.12,.8)+i*.09,f:()=>add({x:x+R(-.6,.6)*s,y:gr+R(.3,1.6),z:z+R(-.5,.5),vx:R(.1,.5)*W3.wind.value,vy:R(.7,1.7),s:R(.6,1)*s,gs:R(.55,.95),l:R(5,9),dr:.35,c:J([.1,.092,.085],.8,1.8),a:.5,er:1,fi:.15})});
  const sp=v1.set(x,y+.6,z).project(camera);if(sp.z<1)fx.shock={x:sp.x*.5+.5,y:sp.y*.5+.5,t:0,s};fx.onBoom&&fx.onBoom(x,y,z,s)}
export function impact(x,y,z,kind,dx=0){const c={dirt:dirt.map(v=>v*1.1),wood:[.36,.27,.18],stone:[.5,.47,.43],metal:[.3,.3,.3],cloth:[.24,.19,.16],snow:[.8,.84,.9],sand:[.5,.42,.3]}[kind]||dirt;for(let i=0;i<4;i++)add({x,y,z,vx:-dx*R(.3,2)+R(-.8,.8),vy:R(.5,2.4),vz:R(-.8,.8),g:2.5,dr:3,s:R(.04,.09),gs:R(.25,.6),l:R(.35,.9),c:J(c,.8,1.2),a:.75,fi:.04});if(kind==='metal'||kind==='stone')for(let i=0;i<9;i++)add({x,y,z,vx:-dx*R(1,9)+R(-3,3),vy:R(-1,7),vz:R(-3,3),g:12,ty:1,s:.01,l:R(.12,.45),h:9,c:[1,.62,.25],gnd:1});if(kind==='dirt'||kind==='wood'||kind==='snow')for(let i=0;i<3;i++)clod(x,y,z,R(-1.5,1.5),R(1.5,4),R(-1,1.5),R(.012,.03),kind==='snow'?'#cfd8df':kind==='wood'?'#a88':0)}
// ---------- muzzle flash ----------
// a jet of burning gas, a ragged star around the barrel, a glow, a flicker of light on everything near, sparks and drifting smoke
export function muzzle(x,y,z,dx,dy,big=1,dz=0,k='rifle'){const q=big<.5,s=big*R(.82,1.22);
 if(!q){const L=(k==='pistol'||k==='smg'?.34:.62)*s,W=(k==='pistol'||k==='smg'?.1:.15)*s,seed=R(50);light(x+dx*.35,y+.08,z+dz*.35,'#ffb866',44*big,12,.085);
  add({x:x+dx*L*.5,y:y+dy*L*.5,z:z+dz*L*.5,ax:dx*L,ay:dy*L,az:dz*L,s:W*1.15,ty:4,h:1.25,c:[1,.62,.26],l:.052,t:-.034,seed,vr:0,dr:0});
  add({x:x+dx*.05,y:y+dy*.05,z:z+dz*.05,s:(k==='pistol'||k==='smg'?.2:.31)*s,ty:5,h:.95,c:[1,.6,.25],l:.045,t:-.034,seed:seed+9,vr:0});
  // the flash hider of a machine gun lets the gas out at the sides
  if(k==='mg')for(const m of[-1,1]){const ux=-dz*m,uz=dx*m,l=L*.62;add({x:x+(dx*.5+ux*.7)*l*.5,y:y+l*.12,z:z+(dz*.5+uz*.7)*l*.5,ax:(dx*.5+ux*.7)*l,ay:l*.25,az:(dz*.5+uz*.7)*l,s:W*.7,ty:4,h:.9,c:[1,.55,.2],l:.045,t:-.034,seed:seed+m*4,vr:0,dr:0})}
  add({x:x+dx*.1,y:y+dy*.1,z:z+dz*.1,s:.8*s,ty:2,h:.16,c:[1,.55,.22],l:.07,t:-.034,vr:0});
  for(let i=0;i<7;i++)add({x,y,z,vx:dx*R(7,22)+R(-2,2),vy:dy*14+R(-1.6,2.4),vz:dz*R(7,22)+R(-2,2),g:7,dr:3,ty:1,s:R(.004,.009),l:R(.05,.2),h:9,c:[1,.6,.25]})}
 const n=q?2:k==='smg'||k==='mg'?3:5;for(let i=0;i<n;i++){const v=R(.8,4.6);add({x:x+dx*.12*i,y:y+dy*.12*i,z:z+dz*.12*i,vx:dx*v+R(-.35,.35),vy:dy*v+R(0,.45),vz:dz*v+R(-.35,.35),s:R(.05,.1)*big,gs:R(.3,.62)*big,l:R(.5,1.5),dr:4.2,h:i<2&&!q?.9:0,hk:22,c:[.46,.44,.42],a:.34,fi:.012,up:.12})}
 if(!q)for(let i=0;i<2;i++)add({x,y:y+.01,z,vx:dx*.25+R(-.1,.1),vy:R(.25,.55),vz:dz*.25+R(-.1,.1),s:R(.02,.04),gs:R(.12,.22),l:R(.9,1.8),dr:1.6,c:[.5,.49,.47],a:.2,fi:.1})}
export function dust(x,y,z,n=1,s=1){for(let i=0;i<n;i++)add({x:x+R(-.1,.1),y:y+.05,z:z+R(-.1,.1),vx:R(-.4,.4),vy:R(.1,.5),s:R(.06,.12)*s,gs:R(.2,.5)*s,l:R(.5,1.1),c:dirt.map(v=>v*1.35+.04),a:.32,fi:.06})}
export function fire(x,y,z,s=1,o={}){const f={x,y,z,s,a:0,sm:o.smoke??1,li:o.light??1,w:o.w||.35,seed:R(9),fg:o.fg};fires.push(f);return f}
// weather, entirely on the GPU: particles wrap around the camera
const WN=2600,wg=new THREE.BufferGeometry();{const p=new Float32Array(WN*2*3),k=new Float32Array(WN*2*2);for(let i=0;i<WN;i++){const a=[R(),R(),R()],q=R();for(let j=0;j<2;j++){p.set(a,(i*2+j)*3);k[(i*2+j)*2]=j;k[(i*2+j)*2+1]=q}}wg.setAttribute('position',new THREE.BufferAttribute(p,3));wg.setAttribute('k',new THREE.BufferAttribute(k,2))}
const wU={uT:uTime,cam:{value:new THREE.Vector3()},vel:{value:new THREE.Vector3()},col:{value:new THREE.Color()},sz:{value:1},sw:{value:0},al:{value:1},st:{value:0},em:{value:0}};
const wv=`attribute vec2 k;uniform float uT,sz,sw,st;uniform vec3 cam,vel;varying float q;varying float D;void main(){q=k.y;vec3 B=vec3(34.,17.,34.);vec3 p=position*B+vel*uT*(.7+.6*k.y);p.x+=sin(uT*(.8+k.y)+k.y*40.)*sw;p.z+=cos(uT*(.7+k.y)+k.y*70.)*sw;p=mod(p-cam,B)-B*.5+cam;p+=vel*st*k.x;vec4 v=viewMatrix*vec4(p,1.);D=-v.z;gl_Position=projectionMatrix*v;gl_PointSize=clamp(sz*(.5+k.y)*900./max(D,1.),1.,26.);}`;
const wp=new THREE.Points(wg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:wU,vertexShader:wv,fragmentShader:'uniform vec3 col;uniform float al,em,uT;varying float q,D;void main(){vec2 p=gl_PointCoord*2.-1.;float a=q*40.+uT*(1.+q*3.);p=mat2(cos(a),sin(a),-sin(a),cos(a))*p;p.y*=1.+em*0.+step(.001,-em)*1.1;float d=1.-smoothstep(.45,1.,length(p));if(D<2.5||d<.02)discard;vec3 c=col*(.7+.6*q);if(em>0.)c*=em*(.5+.5*sin(uT*8.+q*90.));gl_FragColor=vec4(c,d*al);}'}));
const wl=new THREE.LineSegments(wg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:wU,vertexShader:wv,fragmentShader:'uniform vec3 col;uniform float al;varying float q,D;void main(){if(D<2.)discard;gl_FragColor=vec4(col,al*(.4+q*.6));}'}));
wp.frustumCulled=wl.frustumCulled=false;wp.renderOrder=wl.renderOrder=6;scene.add(wp,wl);
export const WEA={none:null,snow:{v:[-1,-1.5,0],c:'#eef4fa',sz:.05,sw:.5,al:.85,n:1500},blizzard:{v:[-6,-2.4,0],c:'#dfe9f2',sz:.045,sw:.6,al:.8,n:2600},rain:{line:1,v:[-1.5,-15,0],c:'#c8d8e4',al:.24,st:.035,n:1500},storm:{line:1,v:[-5,-19,0],c:'#a9bccb',al:.3,st:.035,n:2600},ash:{v:[-.7,-.45,.1],c:'#4a4643',sz:.035,sw:.6,al:.7,n:420},embers:{v:[.8,1.1,0],c:'#ff7a2a',sz:.02,sw:.9,al:1,em:3.5,n:260},petals:{v:[-1,-.6,.1],c:'#f0dcd0',sz:.045,sw:.8,al:.9,em:-1,n:110},leaves:{v:[-1.6,-.9,.1],c:'#b0672a',sz:.075,sw:1,al:.95,em:-1,n:120},dust:{v:[-.4,.05,0],c:'#ffe3ae',sz:.014,sw:.6,al:.5,n:300}};
export function setWeather(k){const w=WEA[k];wp.visible=!!w&&!w.line;wl.visible=!!w&&!!w.line;if(!w)return;wU.vel.value.set(...w.v);wU.col.value.set(w.c);wU.sz.value=w.sz||1;wU.sw.value=w.sw||0;wU.al.value=w.al;wU.st.value=w.st||0;wU.em.value=w.em||0;wg.setDrawRange(0,w.n*2)}
export function updateFx(dt,cx){
  for(let i=later.length-1;i>=0;i--){const q=later[i];q.t-=dt;if(q.t<=0){later.splice(i,1);q.f()}}
  const near=[];
  const cp=camera.position,fw=W3.fw,cz=W3.cz;for(const f of fires){const D=Math.hypot(f.x-cp.x,f.z-cp.z);if(!f.far&&(D>85||D>16&&(f.x-cp.x)*fw.x+(f.z-cp.z)*fw.z<0))continue;f.a+=dt*(9+f.s*3)*(f.fg?.6:1)*clamp(1.5-D/38,.22,1);while(f.a>1){f.a--;const s=f.s;add({x:f.x+R(-f.w,f.w)*s,y:f.y+R(0,.15),z:f.z+R(-.25,.25)*s,vx:R(-.2,.3),vy:R(1.3,2.7)*Math.sqrt(s),s:R(.2,.38)*s,gs:R(-.12,.12)*s,l:R(.45,.85),h:R(.95,1.35),hk:.9,c:[.08,.05,.03],a:.75,er:1.5,dr:.4,fi:.12});if(R()<.34*f.sm)add({x:f.x+R(-.3,.3)*s,y:f.y+1.1*s,z:f.z+R(-.2,.1),vx:R(.1,.6),vy:R(1.1,2),s:R(.3,.5)*s,gs:R(.5,.85)*s,l:R(2.6,5),h:.35,hk:2.5,c:J([.05,.045,.042],.8,2),a:.55,er:1,dr:.2,fi:.25});if(R()<.28)add({x:f.x+R(-.3,.3)*s,y:f.y+.6*s,z:f.z,vx:R(-.6,.9),vy:R(2,4.5),vz:R(-.5,.5),g:-.3,dr:.5,ty:1,s:.012,l:R(.7,1.8),h:7,c:[1,.45,.12]})}
    const fl=.75+.25*Math.sin(uTime.value*13+f.seed*5)+.15*Math.sin(uTime.value*31+f.seed);near.push({x:f.x,y:f.y+.9*f.s,z:f.z+(f.z<-1?.7:0),c:'#ff8436',i:26*f.s*fl*f.li,d:13*f.s,p:26*f.s*f.li/(1+Math.hypot(f.x-cx,f.z-cz)*.15)})}
  for(let i=glows.length-1;i>=0;i--){const q=glows[i];q.t+=dt;if(q.t>q.l){glows.splice(i,1);continue}const k=(1-q.t/q.l);near.push({x:q.x,y:q.y,z:q.z,c:q.c,i:q.i*k*k,d:q.d,p:q.i*k*k*(q.l>5?.5:3)})}
  for(const q of W3.lamps||[])near.push({...q,p:q.i/(1+Math.hypot(q.x-cx,q.z-cz)*.12)});
  near.sort((a,b)=>b.p-a.p);lights.forEach((l,i)=>{const q=near[i];if(!q){l.intensity=0;return}l.position.set(q.x,q.y,q.z);l.color.set(q.c);l.intensity=q.i;l.distance=q.d});
  let w=0;for(const p of P){p.t+=dt;if(p.t>=p.l)continue;const d=Math.exp(-dt*p.dr);p.vx*=d;p.vz*=d;p.vy=p.vy*(p.g?Math.exp(-dt*p.dr*.5):d)-p.g*dt+(p.up?p.up*dt*1.6:0);p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.s=Math.max(.001,p.s+p.gs*dt*(p.ty===0?Math.exp(-p.t*.9):1));p.r+=p.vr*dt;if(p.hk)p.h*=Math.exp(-dt*p.hk);if(p.gnd){const y=H(p.x,p.z);if(p.y<y){p.y=y;p.vy*=-.35;p.vx*=.6}}P[w++]=p}P.length=w;
  for(let i=0;i<CN;i++){const c=CL[i];if(c.l>0){c.l-=dt;if(!c.rest){c.vy-=13*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;c.rx+=c.wx*dt;c.ry+=c.wy*dt;const y=H(c.x,c.z)+c.s*.4;if(c.y<y){c.y=y;if(Math.abs(c.vy)<1.6)c.rest=1;else{if(c.s>.05)dust(c.x,c.y,c.z,1,.8);c.vy*=-.28;c.vx*=.5;c.vz*=.5;c.wx*=.5}}}const s=c.s*Math.min(1,c.l);M4.compose(v1.set(c.x,c.y,c.z),Q4.setFromEuler(E4.set(c.rx,c.ry,0)),v2.set(s,s,s));clods.setMatrixAt(i,M4)}else{M4.makeScale(0,0,0);clods.setMatrixAt(i,M4)}}clods.instanceMatrix.needsUpdate=true;
  fx.shake*=Math.exp(-dt*4.2);fx.flash*=Math.exp(-dt*13);const u=grade.uniforms;u.uFlash.value=fx.flash;if(fx.shock){fx.shock.t+=dt;const k=fx.shock.t/.45;if(k>=1){fx.shock=null;u.uShock.value.w=0}else u.uShock.value.set(fx.shock.x,fx.shock.y,k*.55,(1-k)*fx.shock.s)}}
export function drawFx(){pm.uniforms.ex.value=1.5/Math.max(1,grade.uniforms.uExp.value);
  const T=W3.T,un=pm.uniforms;if(T){un.sd.value.copy(W3.key).transformDirection(camera.matrixWorldInverse);un.sc.value.set(T.sunC).multiplyScalar(T.sunI*.42);un.am.value.set(T.hor).multiplyScalar(T.amb??.8);un.fc.value.set(T.fog);un.fd.value=T.fogD}
  wU.cam.value.copy(camera.position).addScaledVector(camera.getWorldDirection(v1),9);const cp=camera.position;const fw=camera.getWorldDirection(v1);for(const p of P)p.dz=(p.x-cp.x)*fw.x+(p.y-cp.y)*fw.y+(p.z-cp.z)*fw.z;P.sort((a,b)=>b.dz-a.dz);let n=0;const put=(x,y,z,s,r,age,al,ty,sd,h,er,cx,cy,cz,dx,dy,dz)=>{if(n>=N)return;const a=n*4,b=n*3;aP[a]=x;aP[a+1]=y;aP[a+2]=z;aP[a+3]=s;aA[a]=r;aA[a+1]=age;aA[a+2]=al;aA[a+3]=ty;aB[a]=sd;aB[a+1]=h;aB[a+2]=er;aC[b]=cx;aC[b+1]=cy;aC[b+2]=cz;aD[b]=dx;aD[b+1]=dy;aD[b+2]=dz;n++};
  for(const p of P){if(p.dz<.3)continue;const k=Math.max(0,p.t/p.l),al=p.a*(p.ty===0?Math.min(1,p.t/p.fi)*Math.min(1,(1-k)*2.2):p.ty>3.5?1-k*.7:Math.min(1,Math.max(p.t,p.ty===2?.12:0)/p.fi)*(1-k));put(p.x,p.y,p.z,p.s,p.r,k,al*Math.min(1,p.dz*.5),p.ty,p.seed,p.h,p.er,p.c[0],p.c[1],p.c[2],p.ax??-p.vx*.028,p.ay??-p.vy*.028,p.az??-p.vz*.028)}
  for(const q of IM)put(q[0],q[1],q[2],q[3],q[4],q[5],q[6],q[7],q[8],q[9],q[10],q[12],q[13],q[14],q[15],q[16],q[17]);IM.length=0;
  g.instanceCount=n;for(const k of['iP','iA','iB','iC','iD']){const a=g.attributes[k];a.clearUpdateRanges&&a.clearUpdateRanges();a.needsUpdate=true}return n}
