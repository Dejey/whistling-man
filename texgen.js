// Works out the close-up detail textures. Runs in a background worker while the game loads (see tex.js).
const N=512,PI2=Math.PI*2,hs=(x,y)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
// noise that repeats every p cells across and q cells down
function ns(x,y,p,q){const X=Math.floor(x),Y=Math.floor(y);let a=x-X,b=y-Y;a=a*a*(3-2*a);b=b*b*(3-2*b);const x0=X%p,x1=(X+1)%p,y0=Y%q,y1=(Y+1)%q;return lerp(lerp(hs(x0,y0),hs(x1,y0),a),lerp(hs(x0,y1),hs(x1,y1),a),b)}
const nz=(u,v,p,q=p,s=0)=>ns(u*p,v*q,p,q+0*s),fb=(u,v,p,o=3)=>{let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*ns(u*p,v*p,p,p);t+=a;p*=2;a*=.5}return s/t};
function cell(u,v,n){let b=9,c=9,id=0;const X=Math.floor(u*n),Y=Math.floor(v*n);for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const cx=(X+i+n)%n,cy=(Y+j+n)%n,d=Math.hypot(u*n-(X+i+.12+.76*hs(cx,cy+91)),v*n-(Y+j+.12+.76*hs(cx+57,cy)));if(d<b){c=b;b=d;id=hs(cx+7,cy+3)}else if(d<c)c=d}return[b,c,id]}
const scr=(n,sd,len)=>{const L=[];for(let i=0;i<n;i++){const a=hs(i,sd)*PI2;L.push([hs(i,sd+1),hs(i,sd+2),Math.cos(a),Math.sin(a),len*(.3+hs(i,sd+3)),.0012+.0016*hs(i,sd+4)])}return(u,v)=>{let m=0;for(const[x,y,c,s,l,w]of L){let a=u-x,b=v-y;a-=Math.round(a);b-=Math.round(b);const t=a*c+b*s;if(t<-l||t>l)continue;const d=Math.abs(a*s-b*c);if(d<w)m=Math.max(m,(1-d/w)*(1-Math.abs(t)/l))}return m}};
const S1=scr(46,11,.16),S2=scr(60,71,.1);
// [height, shade, rough, slope strength]
const LAYER=[
 (u,v)=>{const a=cell(u,v,46),b=cell(u+.37,v+.11,21),f=fb(u,v,9,3),po=ss(.36,.05,a[0])*(.4+.6*a[2]),cr=ss(.13,0,b[1]-b[0]);return[-po*.55-cr*.5+f*.5,.5+(f-.5)*.34-po*.1-cr*.05,.5+(f-.5)*.5+po*.12]},
 (u,v)=>{const w=nz(u,v,16)*.35,r=Math.sin(PI2*(44*u+44*v)+w),t=Math.sin(PI2*(66*u-22*v)+r),f=fb(u,v,64,3),g=nz(u,v,180,40)*.5+nz(u,v,40,180)*.5;return[r*.34+t*.13+(f-.5)*.9+(g-.5)*.7,.5+r*.085+(f-.5)*.3+(g-.5)*.36,.5+(f-.5)*.2]},
 (u,v)=>{const n=44,X=u*n,Y=v*n,i=Math.floor(X),j=Math.floor(Y),x=X-i-.5,y=Y-j-.5,o=(i+j)%2,a=1-4*x*x,b=1-4*y*y,h=o?a*(.55+.45*b):b*(.55+.45*a),k=o?hs(i,3):hs(j,9),f=fb(u,v,70,2);return[h*.8+(f-.5)*.4,.5+(h-.55)*.16+(k-.5)*.14+(f-.5)*.16,.5]},
 (u,v)=>{const a=cell(u,v,40),b=cell(u+.2,v+.6,15),e=ss(.26,0,a[1]-a[0]),g=ss(.1,0,b[1]-b[0]),f=fb(u,v,6,4),s=S2(u,v),w=ss(.56,.74,f);return[-e*.6-g*.55+a[2]*.1-s*.4,.5-e*.09-g*.14+(f-.5)*.34+w*.14+s*.12,.5+(f-.5)*.5+e*.16+w*.14]},
 (u,v)=>{const c=nz(u,v,13,2),w=c*.02,q=((u+w)%1+1)%1,a=nz(q,v,64,3),b=nz(q,v,150,4),d=nz(q,v,30,2);const h=a*.45+b*.35+d*.5;return[h*1.1,cl(.5+(a-.5)*.42+(b-.5)*.5+(d-.5)*.5+(c-.5)*.2,.05,1),.5+(b-.5)*.4]},
 (u,v)=>{const f=fb(u,v,80,2),g=fb(u,v,6,4),s=S1(u,v),d=ss(.64,.7,nz(u,v,52)*.55+g*.6);return[(f-.5)*.5-s*.45-d*.35,.5+(g-.5)*.34+(f-.5)*.08+s*.22+d*.08,.5+(g-.5)*.55-s*.2]},
 (u,v)=>{const a=nz(u,v,230,5),b=nz(u,v,90,3),g=fb(u,v,7,4),p=ss(.8,.88,nz(u,v,120)),s=S1(v,u);return[(a-.5)*.4+(b-.5)*.2-p*.5-s*.3,.5+(a-.5)*.14+(g-.5)*.4+s*.35-p*.12,.5+(g-.5)*.6+(a-.5)*.15-s*.15]},
 (u,v)=>{const w=nz(u,v,3,7)*.05,q=((v+w)%1+1)%1,a=nz(u,q,4,90),b=nz(u,q,9,220),d=nz(u,q,3,24),p=ss(.7,.8,nz(u,q,26,200));return[(a-.5)*.6+(b-.5)*.5-p*.7,.5+(a-.5)*.3+(b-.5)*.22+(d-.5)*.24-p*.2,.5+(d-.5)*.3+p*.2]},
 (u,v)=>{const a=cell(u,v,60),f=fb(u,v,40,3),g=fb(u,v,5,4),p=ss(.3,.12,a[0])*(a[2]>.72?1:0),q=ss(.3,.12,a[0])*(a[2]<.2?1:0);return[(f-.5)*1.1+q*.5-p*.7+(g-.5)*.4,.5+(f-.5)*.34+(g-.5)*.22-p*.2+q*.1,.5+(f-.5)*.2]}];
const AMP=[1.5,1.5,1.7,1.6,1.7,1.2,1.0,1.4,1.5];
export function gen(){const L=LAYER.length,D=new Uint8Array(N*N*4*L),H=new Float32Array(N*N);
 for(let l=0;l<L;l++){const f=LAYER[l],o=l*N*N*4;let m=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const q=f(x/N,y/N),i=y*N+x;H[i]=q[0];m+=q[1];D[o+i*4+2]=cl(q[1],0,1)*255;D[o+i*4+3]=cl(q[2],0,1)*255}
  const sh=127.5-m/(N*N)*255,k=AMP[l];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,dx=(H[y*N+(x+1)%N]-H[y*N+(x+N-1)%N])*k,dy=(H[((y+1)%N)*N+x]-H[((y+N-1)%N)*N+x])*k;D[o+i*4]=cl(.5+dx*.5,0,1)*255;D[o+i*4+1]=cl(.5+dy*.5,0,1)*255;D[o+i*4+2]=cl(D[o+i*4+2]+sh,0,255)}}
 return D}
if(typeof document==='undefined'&&typeof WorkerGlobalScope!=='undefined'&&typeof postMessage==='function'){const d=gen();postMessage(d,[d.buffer])}
