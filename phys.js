// Physics: simulated cloth (skirts, coats, flags, washing, ribbons) and tumbling rigid pieces.
import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),cl=(v,a,b)=>v<a?a:v>b?b:v;
export const env={wind:1,t:0,dx:.9,dz:.35,hit:null,top:null,cols:[],cam:null,parent:null};
// gusts that travel over the ground
export function windAt(x,z,o){const t=env.t,g=.45+.55*Math.sin(t*.9+x*.16+z*.1)*Math.sin(t*.37+z*.21+1.3)+.3*Math.sin(t*3.1+x*.7+z*.9),s=env.wind*g;o[0]=env.dx*s;o[1]=.12*s*Math.sin(t*2.3+x);o[2]=env.dz*s+.4*env.wind*Math.sin(t*1.3+x*.5);return o}
const w3=[0,0,0];
// ---------- skirts and coat tails ----------
// A ring of points around the hips, drawn by the vertex shader in people.js
export const SC=14,SR=6;
export class Skirt{
  constructor(P,d){this.P=P;this.d=d;const n=this.n=SC*SR;this.g=new Float32Array(n*3);this.x=new Float32Array(n*3);this.o=new Float32Array(n*3);this.u=Array.from({length:n},()=>V());this.on=false;
    for(let r=0;r<SR;r++)for(let c=0;c<SC;c++){const t=r/(SR-1),a=c/SC*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a),rx=d.rx+d.fl*t,rz=d.rz+d.fl*t*.92,k=1/Math.hypot(ca/rx,sa/rz),i=(r*SC+c)*3;this.g[i]=ca*k;this.g[i+1]=d.h0-(d.h0-d.hem)*t;this.g[i+2]=sa*k-.004}
    const L=(a,b)=>Math.hypot(this.g[a*3]-this.g[b*3],this.g[a*3+1]-this.g[b*3+1],this.g[a*3+2]-this.g[b*3+2]);this.c=[];for(let r=0;r<SR;r++)for(let c=0;c<SC;c++){const i=r*SC+c,j=r*SC+(c+1)%SC;if(r)this.c.push([i,j,L(i,j)*1.04,.42]);if(r<SR-1){this.c.push([i,i+SC,L(i,i+SC),1]);this.c.push([i,j+SC,L(i,j+SC),.35]);this.c.push([j,i+SC,L(j,i+SC),.35])}if(r<SR-2)this.c.push([i,i+2*SC,L(i,i+2*SC),d.stiff])}
    this.T=new Float32Array(n*3);this.pos=V();this.ry=0}
  step(dt){const P=this.P,r=P.root,d=this.d,x=this.x,o=this.o,T=this.T,n=this.n,s=r.scale.x,cy=Math.cos(r.rotation.y),sy=Math.sin(r.rotation.y),px=r.position.x,py=r.position.y,pz=r.position.z,q=P.cq[0],h=P.cp[0],h0=P.rest[0],v=Skirt.v;
    const toW=(X,Y,Z,A,i)=>{X*=s;Z*=s;A[i]=px+X*cy+Z*sy;A[i+1]=py+Y*s;A[i+2]=pz-X*sy+Z*cy};
    for(let i=0;i<n*3;i+=3){v.set(this.g[i]-h0.x,this.g[i+1]-h0.y,this.g[i+2]-h0.z).applyQuaternion(q);toW(v.x+h.x,v.y+h.y,v.z+h.z,T,i)}
    if(!this.on||this.pos.distanceTo(r.position)>1.2){x.set(T);o.set(T);this.on=true}this.pos.copy(r.position);
    const cap=[];const B=P.BI;for(const[a,b,ra,rb]of[['thL','shL',.1,.092],['thR','shR',.1,.092],['shL','ftL',.085,.062],['shR','ftR',.085,.062]]){const c=[0,0,0,0,0,0];const A=P.cp[B[a]],D=P.cp[B[b]];toW(A.x,A.y,A.z,c,0);toW(D.x,D.y,D.z,c,3);cap.push([c,ra*d.f*s,rb*d.f*s])}
    const N=cl(Math.ceil(dt/.011),1,4),k=dt/N;const wd=windAt(px,pz,w3),damp=Math.exp(-k*2.2),w1=env.indoor?0:1;
    for(let i=0;i<SC*3;i++)x[i]=o[i]=T[i];for(let it=0;it<N;it++){for(let i=SC*3;i<n*3;i+=3){const f=(i/3/SC|0)/(SR-1),vx=(x[i]-o[i])*damp,vy=(x[i+1]-o[i+1])*damp,vz=(x[i+2]-o[i+2])*damp;o[i]=x[i];o[i+1]=x[i+1];o[i+2]=x[i+2];const g=.6+.4*Math.sin(env.t*5+i*.7);x[i]+=vx+wd[0]*w1*d.w*f*g*k*k*9;x[i+1]+=vy-9.8*k*k;x[i+2]+=vz+wd[2]*w1*d.w*f*g*k*k*9;const p=d.keep*(1-f*.55);x[i]+=(T[i]-x[i])*p;x[i+1]+=(T[i+1]-x[i+1])*p;x[i+2]+=(T[i+2]-x[i+2])*p}
      for(let m=0;m<3;m++){for(const[a,b,L,w]of this.c){const i=a*3,j=b*3,dx=x[j]-x[i],dy=x[j+1]-x[i+1],dz=x[j+2]-x[i+2],l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6,wa=a<SC?0:b<SC?1:.5,wb=b<SC?0:a<SC?1:.5,e=(l-L*s)/l*w;x[i]+=dx*e*wa;x[i+1]+=dy*e*wa;x[i+2]+=dz*e*wa;x[j]-=dx*e*wb;x[j+1]-=dy*e*wb;x[j+2]-=dz*e*wb}
        for(let i=SC*3;i<n*3;i+=3){for(const[c,ra,rb]of cap){const bx=c[3]-c[0],by=c[4]-c[1],bz=c[5]-c[2],t=cl(((x[i]-c[0])*bx+(x[i+1]-c[1])*by+(x[i+2]-c[2])*bz)/(bx*bx+by*by+bz*bz),0,1),ex=x[i]-c[0]-bx*t,ey=x[i+1]-c[1]-by*t,ez=x[i+2]-c[2]-bz*t,l=Math.hypot(ex,ey,ez)||1e-5,rr=ra+(rb-ra)*t+.012;if(l<rr){const q=(rr-l)/l;x[i]+=ex*q;x[i+1]+=ey*q;x[i+2]+=ez*q}}if(x[i+1]<py+.015){x[i+1]=py+.015;o[i]+=(x[i]-o[i])*.5;o[i+2]+=(x[i+2]-o[i+2])*.5}}}}
    for(let i=0;i<n;i++){const X=(x[i*3]-px)/s,Y=(x[i*3+1]-py)/s,Z=(x[i*3+2]-pz)/s;this.u[i].set(X*cy-Z*sy,Y,X*sy+Z*cy)}}
}
Skirt.v=V();
// ---------- free cloth: a grid of points, some pinned ----------
export class Cloth{
  constructor(w,h,nx,ny,mat,o={}){this.nx=nx;this.ny=ny;const n=this.n=nx*ny,g=this.geo=new THREE.PlaneGeometry(w,h,nx-1,ny-1);this.mesh=new THREE.Mesh(g,mat);this.mesh.frustumCulled=false;this.mesh.castShadow=this.mesh.receiveShadow=true;this.mesh.userData.dyn=1;this.x=new Float32Array(n*3);this.p=new Float32Array(n*3);this.pin=new Uint8Array(n);this.o={w:1,damp:1.2,thick:.05,grav:9.8,it:4,...o};const dx=w/(nx-1),dy=h/(ny-1);this.c=[];const id=(i,j)=>j*nx+i;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){if(i<nx-1)this.c.push([id(i,j),id(i+1,j),dx,1]);if(j<ny-1)this.c.push([id(i,j),id(i,j+1),dy,1]);if(i<nx-1&&j<ny-1){const q=Math.hypot(dx,dy);this.c.push([id(i,j),id(i+1,j+1),q,.3],[id(i+1,j),id(i,j+1),q,.3])}if(i<nx-2)this.c.push([id(i,j),id(i+2,j),dx*2,.12]);if(j<ny-2)this.c.push([id(i,j),id(i,j+2),dy*2,.12])}}
  // f(i,j) gives a start point; pins keep it
  set(f,pin){for(let j=0;j<this.ny;j++)for(let i=0;i<this.nx;i++){const k=j*this.nx+i,a=f(i/(this.nx-1),j/(this.ny-1));this.x.set(a,k*3);this.p.set(a,k*3);this.pin[k]=pin(i,j)?1:0}this.write();return this}
  step(dt){if(env.cam){const d=Math.hypot(this.x[0]-env.cam.x,this.x[2]-env.cam.z);if(d>55)return;if(d>28&&(this.sk=!this.sk))return}const x=this.x,p=this.p,n=this.n,o=this.o,N=dt>.02?2:1,k=Math.min(dt,.034)/N,dm=Math.exp(-k*o.damp),nx=this.nx,wd=windAt(x[0],x[2],w3),nr=this.geo.attributes.normal.array;
    for(let q=0;q<N;q++){for(let i=0;i<n;i++){if(this.pin[i])continue;const a=i*3,vx=(x[a]-p[a])*dm,vy=(x[a+1]-p[a+1])*dm,vz=(x[a+2]-p[a+2])*dm;p[a]=x[a];p[a+1]=x[a+1];p[a+2]=x[a+2];const tb=1+.5*Math.sin(env.t*7.3+x[a]*3.1+x[a+1]*4),rx=wd[0]*tb*9*o.w-vx/k,ry=wd[1]*9*o.w-vy/k,rz=wd[2]*tb*9*o.w-vz/k,f=(rx*nr[a]+ry*nr[a+1]+rz*nr[a+2])*1.5*k*k;x[a]+=vx+nr[a]*f+rx*.12*k*k;x[a+1]+=vy+nr[a+1]*f-o.grav*k*k;x[a+2]+=vz+nr[a+2]*f+rz*.12*k*k}
      for(let m=0;m<o.it;m++)for(const[a,b,L,w]of this.c){const i=a*3,j=b*3,dx=x[j]-x[i],dy=x[j+1]-x[i+1],dz=x[j+2]-x[i+2],l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6,pa=this.pin[a],pb=this.pin[b],e=(l-L)/l*w,wa=pa?0:pb?1:.5,wb=pb?0:pa?1:.5;x[i]+=dx*e*wa;x[i+1]+=dy*e*wa;x[i+2]+=dz*e*wa;x[j]-=dx*e*wb;x[j+1]-=dy*e*wb;x[j+2]-=dz*e*wb}
      if(o.col)for(const c of env.cols){if(Math.abs(c.x-x[0])>5||Math.abs(c.z-x[2])>5)continue;for(let i=0;i<n;i++){if(this.pin[i])continue;const a=i*3,y=x[a+1];if(y>c.y1||y<c.y0)continue;const dx=x[a]-c.x,dz=x[a+2]-c.z,l=Math.hypot(dx,dz)||1e-5;if(l<c.r){const q=(c.r-l)/l;x[a]+=dx*q;x[a+2]+=dz*q}}}}
    this.write()}
  write(){const g=this.geo.attributes.position;g.array.set(this.x);g.needsUpdate=true;this.geo.computeVertexNormals()}
}
// ---------- ribbon ends (armband) ----------
export class Ribbon{
  constructor(P,bone,at,len,w,color,o={}){this.P=P;this.bone=bone;this.at=at;this.len=len;this.w=w;const n=this.n=o.n||7;this.x=new Float32Array(n*3);this.p=new Float32Array(n*3);this.k=o.k||0;this.av=o.av??.2;const g=this.g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*6),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*6),3));const I=[];for(let i=0;i<n-1;i++){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(I);this.mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color,roughness:.9,side:2}));this.mesh.frustumCulled=false;this.mesh.castShadow=true;P.root.add(this.mesh)}
  step(dt,snap){const r=this.P.root,x=this.x,p=this.p,n=this.n,L=this.len/(n-1);r.updateWorldMatrix(false,false);this.bone.updateWorldMatrix(true,false);const a=Ribbon.v.copy(this.at).applyMatrix4(this.bone.matrixWorld);if(snap||!this.on||Math.hypot(a.x-x[0],a.y-x[1],a.z-x[2])>1){for(let i=0;i<n;i++){x[i*3]=p[i*3]=a.x;x[i*3+1]=p[i*3+1]=a.y-i*L;x[i*3+2]=p[i*3+2]=a.z}this.on=1}
    const w=windAt(a.x,a.z,w3),k=Math.min(dt,.034),dm=Math.exp(-k*3.4),bp=Ribbon.b.setFromMatrixPosition(r.matrixWorld);for(let i=1;i<n;i++){const q=i*3,vx=(x[q]-p[q])*dm,vy=(x[q+1]-p[q+1])*dm,vz=(x[q+2]-p[q+2])*dm;p[q]=x[q];p[q+1]=x[q+1];p[q+2]=x[q+2];const f=Math.sin(env.t*9+i*1.3+this.k)*.6;x[q]+=vx+(w[0]*7+f*w[2]*4)*k*k;x[q+1]+=vy+(-9.8+f*2)*k*k;x[q+2]+=vz+(w[2]*7+f*w[0]*4)*k*k}
    x[0]=a.x;x[1]=a.y;x[2]=a.z;for(let m=0;m<6;m++)for(let i=0;i<n-1;i++){const q=i*3,j=q+3,dx=x[j]-x[q],dy=x[j+1]-x[q+1],dz=x[j+2]-x[q+2],l=Math.hypot(dx,dy,dz)||1e-6,e=(l-L)/l;if(i){x[q]+=dx*e*.5;x[q+1]+=dy*e*.5;x[q+2]+=dz*e*.5;x[j]-=dx*e*.5;x[j+1]-=dy*e*.5;x[j+2]-=dz*e*.5}else{x[j]-=dx*e;x[j+1]-=dy*e;x[j+2]-=dz*e}}
    // keep the ends off the body
    for(let i=1;i<n;i++){const q=i*3,dx=x[q]-bp.x,dz=x[q+2]-bp.z,l=Math.hypot(dx,dz)||1e-5;if(l<this.av){x[q]+=dx/l*(this.av-l);x[q+2]+=dz/l*(this.av-l)}}
    const im=Ribbon.m.copy(r.matrixWorld).invert(),P=this.g.attributes.position.array,N=this.g.attributes.normal.array,c=Ribbon.c,d=Ribbon.d,t=Ribbon.t;for(let i=0;i<n;i++){const q=i*3,j=Math.min(n-1,i+1)*3,h=Math.max(0,i-1)*3;t.set(x[j]-x[h],x[j+1]-x[h+1],x[j+2]-x[h+2]).normalize();const tw=Math.sin(i*.9+env.t*2.2+this.k)*.5*i/n;d.set(-t.y*.9+tw,Math.abs(t.x)*.4,t.y*tw+.35).addScaledVector(t,-(-t.y*.9+tw)*t.x-Math.abs(t.x)*.4*t.y-(t.y*tw+.35)*t.z).normalize();const W=this.w*(i===0?.55:1)*.5;for(const s of[-1,1]){c.set(x[q]+d.x*W*s,x[q+1]+d.y*W*s,x[q+2]+d.z*W*s).applyMatrix4(im);const b=(i*2+(s>0?1:0))*3;P[b]=c.x;P[b+1]=c.y;P[b+2]=c.z}t.crossVectors(d,t).transformDirection(im);for(const s of[0,3]){N[i*6+s]=t.x;N[i*6+s+1]=t.y;N[i*6+s+2]=t.z}}
    this.g.attributes.position.needsUpdate=this.g.attributes.normal.needsUpdate=true}
}
for(const k of'vbcdt')Ribbon[k]=V();Ribbon.m=new THREE.Matrix4();
// ---------- tumbling pieces: boxes that land on their corners ----------
let bodies=[];export const clearBodies=()=>{bodies=[]};export const bodyCount=()=>bodies.length;
const q1=new THREE.Quaternion(),a1=V(),a2=V(),a3=V(),a4=V();
export function toss(m,h,v,w,o={}){m.userData.dyn=1;const b={m,h:V(...h),v:V(...v),w:V(...w),c:m.position.clone(),off:V(...(o.off||[0,0,0])),e:o.e??.28,mu:o.mu??.55,st:0,t:0,life:o.life||0,on:o.on,trail:o.trail};b.c.add(a1.copy(b.off).applyQuaternion(m.quaternion));const x=2*h[0],y=2*h[1],z=2*h[2];b.I=V(12/(y*y+z*z+.0006),12/(x*x+z*z+.0006),12/(x*x+y*y+.0006));bodies.push(b);if(bodies.length>46){const k=bodies.findIndex(q=>q.life)??0,d=bodies.splice(Math.max(0,k),1)[0];d.life&&d.m.removeFromParent()}return b}
const inv=(b,v,o)=>o.copy(v).applyQuaternion(q1.copy(b.m.quaternion).invert()).multiply(b.I).applyQuaternion(b.m.quaternion);
export function stepBodies(dt){for(let i=bodies.length-1;i>=0;i--){const b=bodies[i];b.t+=dt;if(b.life&&b.t>b.life){b.m.removeFromParent();bodies.splice(i,1);continue}if(b.st>.35)continue;const N=dt>.02?2:1,k=dt/N;for(let n=0;n<N;n++){b.v.y-=11*k;const px=b.c.x,pz=b.c.z;b.c.addScaledVector(b.v,k);
      if(env.hit&&env.hit(b.c.x,b.c.y,b.c.z)){if(!env.hit(px,b.c.y,pz)){b.c.x=px;b.c.z=pz;b.v.x*=-.35;b.v.z*=-.35;b.w.multiplyScalar(.7)}}
      const l=b.w.length();if(l>1e-4){q1.setFromAxisAngle(a1.copy(b.w).multiplyScalar(1/l),Math.min(l,40)*k);b.m.quaternion.premultiply(q1).normalize()}
      let deep=0,hits=0;for(let c=0;c<8;c++){a1.set(c&1?b.h.x:-b.h.x,c&2?b.h.y:-b.h.y,c&4?b.h.z:-b.h.z).applyQuaternion(b.m.quaternion);const X=b.c.x+a1.x,Y=b.c.y+a1.y,Z=b.c.z+a1.z,g=env.top?env.top(X,b.c.y+.1,Z):0;if(Y>g)continue;deep=Math.max(deep,g-Y);hits++;a2.copy(b.w).cross(a1).add(b.v);const vn=a2.y;if(vn<0){const rn=a3.set(a1.x,a1.y,a1.z).cross(a4.set(0,1,0));inv(b,rn,a4);const den=1+a4.dot(rn),j=-(1+(vn<-1?b.e:0))*vn/den;b.v.y+=j;b.w.addScaledVector(a4,j);const vt=Math.hypot(a2.x,a2.z);if(vt>.01){const f=Math.min(b.mu*j,vt*.4),fx=-a2.x/vt*f,fz=-a2.z/vt*f;b.v.x+=fx;b.v.z+=fz;a3.set(a1.x,a1.y,a1.z).cross(a4.set(fx,0,fz));b.w.add(inv(b,a3,a4))}if(vn<-1.6&&b.on){b.on(b,-vn);}}}
      if(deep>0)b.c.y+=deep*.6;if(hits){b.w.multiplyScalar(Math.exp(-k*3));if(b.v.lengthSq()<.05&&b.w.lengthSq()<.5)b.st+=k;else b.st=0}}
    b.m.position.copy(b.c).sub(a1.copy(b.off).applyQuaternion(b.m.quaternion));if(b.trail&&b.st<=0)b.trail(b,dt)}}

// ---------- ragdoll: fourteen joints falling under their own weight ----------
const RN=['thL','thR','uaL','uaR','head',null,'faL','faR','hdL','hdR','shL','shR','ftL','ftR'],RAD=[.1,.1,.1,.1,.08,.09,.05,.05,.045,.045,.065,.065,.06,.06];
export class Ragdoll{
  constructor(P,v=[0,0,0],push=[0,0,0],at=1.2){this.P=P;const r=P.root,s=this.s=r.scale.x;this.cy=Math.cos(r.rotation.y);this.sy=Math.sin(r.rotation.y);this.o=r.position.clone();this.x=RN.map((n,i)=>{const a=n?P.cp[P.BI[n]].clone():V(0,.17,.01).applyQuaternion(P.cq[4]).add(P.cp[4]);return this.w(a)});this.l=this.x.map(()=>V());
    const rest=i=>RN[i]?P.rest[P.BI[RN[i]]]:P.rest[4].clone().add(V(0,.17,.01)),D=(a,b)=>rest(a).distanceTo(rest(b))*s;this.c=[];for(let a=0;a<5;a++)for(let b=a+1;b<5;b++)this.c.push([a,b,D(a,b),1,0]);this.c.push([4,5,D(4,5),1,0],[2,5,D(2,5),.25,0],[3,5,D(3,5),.25,0]);for(const[a,b]of[[2,6],[6,8],[3,7],[7,9],[0,10],[10,12],[1,11],[11,13]])this.c.push([a,b,D(a,b),1,0]);
    const m=s;for(const[a,b,l]of[[2,8,.2],[3,9,.2],[0,12,.36],[1,13,.36],[10,11,.13],[12,13,.13],[2,10,.42],[3,11,.42],[2,11,.42],[3,10,.42],[8,9,.1]])this.c.push([a,b,l*m,.6,1]);
    const k=.016;this.p=this.x.map((x,i)=>{const h=(x.y-this.o.y)/s,q=Math.exp(-((h-at)**2)*5)*1.25+.12,j=.35;return x.clone().sub(V(v[0]+push[0]*q+R(-j,j),v[1]+push[1]*q,v[2]+push[2]*q+R(-j,j)).multiplyScalar(k))});this.t=0;this.q=0;this.zz=false;this.step(.001);P.fromRag&&0}
  w(a){const s=this.s,X=a.x*s,Z=a.z*s;return V(this.o.x+X*this.cy+Z*this.sy,this.o.y+a.y*s,this.o.z-X*this.sy+Z*this.cy)}
  kick(cx,cy,cz,f){this.zz=false;this.q=0;for(let i=0;i<14;i++){const d=this.x[i].clone().sub(a1.set(cx,cy-.5,cz)),l=d.length()||1;this.p[i].addScaledVector(d,-f*R(.75,1.25)/l*.016)}}
  step(dt){this.t+=dt;this.ac=(this.ac||0)+Math.min(dt,.05);const k=.016;let n=0,mv=0;while(this.ac>=k&&n++<3){this.ac-=k;mv=this.sub(k)}if(n){if(mv<.0011)this.q+=n*k;else this.q=0;if(this.q>.5||this.t>9)this.zz=true}
    for(let i=0;i<14;i++){const dx=(this.x[i].x-this.o.x)/this.s,dy=(this.x[i].y-this.o.y)/this.s,dz=(this.x[i].z-this.o.z)/this.s;this.l[i].set(dx*this.cy-dz*this.sy,dy,dx*this.sy+dz*this.cy)}}
  sub(k){const x=this.x,p=this.p;let mv=0;const dm=Math.exp(-k*.9);for(let i=0;i<14;i++){const a=x[i],b=p[i],vx=cl((a.x-b.x)*dm,-.3,.3),vy=cl((a.y-b.y)*dm,-.4,.3),vz=cl((a.z-b.z)*dm,-.3,.3);b.copy(a);a.x+=vx;a.y+=vy-11*k*k;a.z+=vz}
    // knees fold forwards, elbows backwards
    const f=a2.subVectors(x[0],x[1]).cross(a3.addVectors(x[2],x[3]).sub(x[0]).sub(x[1])).normalize();for(const[a,m,b,s]of[[0,10,12,1],[1,11,13,1],[2,6,8,-1],[3,7,9,-1]]){a1.addVectors(x[a],x[b]).multiplyScalar(.5);const d=a4.subVectors(x[m],a1).dot(f)*s;if(d<.015){const e=(.015-d)*.35*s;x[m].addScaledVector(f,e);x[a].addScaledVector(f,-e*.3);x[b].addScaledVector(f,-e*.5)}}
    for(let m=0;m<9;m++){for(const[a,b,L,w,mn]of this.c){const A=x[a],B=x[b];a1.subVectors(B,A);const l=a1.length()||1e-5;if(mn&&l>=L)continue;const e=(l-L)/l*.5*w;A.addScaledVector(a1,e);B.addScaledVector(a1,-e)}
      if(m%3===2)for(let i=0;i<14;i++){const a=x[i],b=p[i];if(env.hit&&env.hit(a.x,a.y,a.z)){if(!env.hit(b.x,a.y,b.z)){a.x=b.x;a.z=b.z}}const g=(env.top?env.top(a.x,a.y+.12,a.z):0)+RAD[i]*this.s;if(a.y<g){a.y=g;const fr=.32;b.x+=(a.x-b.x)*fr;b.z+=(a.z-b.z)*fr;if(b.y<g)b.y=g-(a.y-b.y)*0;b.y=Math.max(b.y,g-.001)}}}
    for(let i=0;i<14;i++)mv=Math.max(mv,x[i].distanceTo(p[i]));return mv}
}
export const cloths=[];
export function stepCloth(dt){env.t+=dt;for(const c of cloths)c.step(dt);stepBodies(dt)}
