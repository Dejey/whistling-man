// Close-up surface detail, made in code: one stack of tiling textures shared by people, guns, vehicles and props.
// Each layer: RG = slope of the surface, B = lighter/darker (.5 = no change), A = rougher/smoother (.5 = no change).
import * as THREE from 'three';
import {gen} from './texgen.js';
export const DL={skin:0,wool:1,linen:2,leather:3,hair:4,paint:5,steel:6,wood:7,grit:8};
const N=512,L=9;let T=null,D=null;
// ask a worker for the pixels; if the browser will not allow one, they are made here on first use instead
export const prepDetail=()=>new Promise(r=>{let w,k=0;const end=d=>{if(k)return;k=1;D=d||null;w&&w.terminate();r()};try{w=new Worker(new URL('./texgen.js',import.meta.url),{type:'module'});w.onmessage=e=>end(e.data);w.onerror=e=>{e.preventDefault();end()};setTimeout(end,15000)}catch(e){end()}});
export function detailTex(){if(T)return T;D=D||gen();
 T=new THREE.DataArrayTexture(D,N,N,L);T.format=THREE.RGBAFormat;T.type=THREE.UnsignedByteType;T.wrapS=T.wrapT=THREE.RepeatWrapping;T.magFilter=THREE.LinearFilter;T.minFilter=THREE.LinearMipmapLinearFilter;T.generateMipmaps=true;T.anisotropy=4;T.needsUpdate=true;D=null;return T}
export const uDt={get value(){return detailTex()}};
// Shared shader code. dS collects the slope across the screen, dA the shade, dR the roughness.
export const DETAIL=`uniform highp sampler2DArray uDt;vec2 dS;float dA,dR;
void dTap(vec2 u,vec2 ux,vec2 uy,float L,float s,float amp,float w){vec4 t=textureGrad(uDt,vec3(u*s,L),ux*s,uy*s);vec2 g=(t.xy-.5)*2.*amp*w;dS+=vec2(dot(g,ux),dot(g,uy));dA+=(t.z-.5)*w;dR+=(t.w-.5)*w;}
void dTri(vec3 p,vec3 X,vec3 Y,vec3 n,float L,float s,float amp,float w){vec3 b=abs(n);b*=b;b*=b;b/=b.x+b.y+b.z;
 if(b.z>.04)dTap(p.xy,X.xy,Y.xy,L,s,amp,w*b.z);if(b.x>.04)dTap(p.zy,X.zy,Y.zy,L,s,amp,w*b.x);if(b.y>.04)dTap(p.xz,X.xz,Y.xz,L,s,amp,w*b.y);}
vec3 dBend(vec3 N,vec3 P,vec2 h){vec3 a=dFdx(P),b=dFdy(P),r1=cross(b,N),r2=cross(N,a);float d=dot(a,r1);return normalize(abs(d)*N-sign(d)*(h.x*r1+h.y*r2));}
`;
