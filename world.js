// The crater: dust field, dial floor, terrain, sky.
import * as THREE from 'three';
import {paint,gearSprite} from './floors.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
export const N=1024,SIZE=96,HALF=48,R=46,CELL=SIZE/N,KG=CELL*CELL;
const V=THREE.Vector3;
export const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,ss=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
let seed=7;export const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};export const reseed=s=>{seed=s};
const P=new Uint8Array(512);{const a=[...Array(256).keys()];for(let i=255;i>0;i--){const j=rnd()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}for(let i=0;i<512;i++)P[i]=a[i&255]}
export function noise(x,y,w=256){const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),m=q=>((q%w)+w)%w,h=(a,b)=>P[P[m(a)&255]+(m(b)&255)]/255;
 const a=h(xi,yi),b=h(xi+1,yi),c=h(xi,yi+1),d=h(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
export const fbm=(x,y,o=4)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*noise(x,y);x=x*2.03+17;y=y*2.03+9;a*=.5}return s};
const ridge=(x,y,o=5)=>{let s=0,a=.55;for(let i=0;i<o;i++){s+=a*(1-Math.abs(noise(x,y)*2-1));x=x*2.1+31;y=y*2.1+7;a*=.48}return s};
// crater profile: d = distance / radius
const crat=d=>d>1.7?0:d<1?(d*d-1)*.9+.25*ss(.7,1,d):.25*(1-ss(1,1.7,d));

/* ---- dust. lay(i, st) sets out one stage: which section every spot belongs to, and how deep the dust lies ---- */
export const dust=new Uint8Array(N*N),depth=new Uint8Array(N*N),sect=new Uint8Array(N*N).fill(255);
export const HARDBASE=[0,0,1,2,2,1,3];
export const lists=[],full=[],left=new Float64Array(7);
const SEED=seed,wedge=(x,z)=>{const a=Math.atan2(x,z);return Math.floor(((a+Math.PI/6+Math.PI*2)%(Math.PI*2))/(Math.PI/3))%6};
export const GEAR=30;// how far the six outer gears stand from the centre
export const PLATE=[[0,29],[27,19],[25,-13],[3,-31],[-24,-20],[-29,9],[-2,1]],RING=[42.6,38.9,34.8,30.1,24.6,17.4];
const SEC=[
 (x,z,r)=>r<9?6:wedge(x,z),
 (x,z,r)=>r<17.9?6:wedge(x,z),
 (x,z)=>{const a=x+(noise(x*.11+40,z*.11+9)-.5)*9,b=z+(noise(x*.11+90,z*.11+60)-.5)*9;let s=0,m=1e9;for(let i=0;i<7;i++){const d=Math.hypot(a-PLATE[i][0],b-PLATE[i][1]);if(d<m){m=d;s=i}}return s},
 (x,z,r)=>{if(r<9)return 6;const a=Math.atan2(x,z)-(r-9)*.052;return wedge(Math.sin(a),Math.cos(a))},
 (x,z,r)=>{for(let i=0;i<6;i++)if(r>RING[i])return i;return 6}];
const DEEP=[
 (x,z,r)=>.17+.42*Math.pow(fbm(x*.09+40,z*.09+40),1.5)+.04*fbm(x*.9,z*.9,3)+.12*ss(38,46,r),
 (x,z,r)=>.13+.62*Math.pow(fbm(x*.12+80,z*.12+15),1.7)+.07*fbm(x*1.3,z*1.3,3)+.08*ss(38,46,r),
 (x,z,r)=>.20+.34*fbm(x*.055+12,z*.055+70,3)+.028*Math.sin((x*.85+z*.5)*2.1+fbm(x*.1+3,z*.1+3,3)*14)+.16*ss(36,46,r),
 (x,z,r)=>.12+.26*Math.pow(fbm(x*.07+25,z*.07+95),1.4)+.030*Math.sin(r*2.3+fbm(x*.12+7,z*.12+7,3)*12),
 (x,z,r)=>.20+.40*Math.pow(fbm(x*.10+60,z*.10+33),1.4)+.05*fbm(x*.8,z*.8,3)+.10*Math.sin(r*.72)**2];
const HOLES=[90,60,14,70,40];
export let stage=0,ST=null;
export function lay(i,st){stage=i;ST=st;seed=i?5000+i*7919:SEED;for(let s=0;s<7;s++)HARDBASE[s]=st.hard[s];
 const holes=[];for(let n=0;n<HOLES[i];n++){const a=rnd()*6.283,r=Math.sqrt(rnd())*44,s=.5+Math.pow(rnd(),4)*4;holes.push([Math.cos(a)*r,Math.sin(a)*r,s])}
 const cnt=[0,0,0,0,0,0,0],f=new Float32Array(N*N),sec=SEC[i],deep=DEEP[i];sect.fill(255);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)*CELL-HALF,z=(j+.5)*CELL-HALF,r=Math.hypot(x,z),k=j*N+i;if(r>48)continue;
  f[k]=deep(x,z,r);if(r<R&&r>3.3){const s=sec(x,z,r);sect[k]=s;cnt[s]++}}
 for(const [cx,cz,s] of holes){const q=s*1.7,i0=Math.max(0,(cx-q+HALF)/CELL|0),i1=Math.min(N-1,(cx+q+HALF)/CELL|0),j0=Math.max(0,(cz-q+HALF)/CELL|0),j1=Math.min(N-1,(cz+q+HALF)/CELL|0);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=Math.hypot((i+.5)*CELL-HALF-cx,(j+.5)*CELL-HALF-cz)/s;f[j*N+i]+=crat(d)*Math.min(.24,s*.17)}}
 for(let k=0;k<f.length;k++)depth[k]=clamp(f[k],.05,.8)/.8*255;
 lists.length=full.length=0;for(let s=0;s<7;s++){lists.push(new Uint32Array(cnt[s]));full.push(cnt[s]*255)}
 const c=[0,0,0,0,0,0,0];for(let k=0;k<sect.length;k++)if(sect[k]<7)lists[sect[k]][c[sect[k]]++]=k;
 // the shader gets its own coarse copy, filled right to the middle and past the edge
 const H=N/2;for(let j=0;j<H;j++)for(let i=0;i<H;i++){const x=(i+.5)*CELL*2-HALF,z=(j+.5)*CELL*2-HALF;sectS[j*H+i]=sec(x,z,Math.hypot(x,z))*36+18}
 tex.depth.needsUpdate=tex.sect.needsUpdate=true;fill()}
// which section a spot belongs to, -1 outside
export const sector=(x,z)=>{const k=cell(x,z),s=k<0?255:sect[k];return s>6?(Math.hypot(x,z)<5?6:-1):s};
export function fill(){for(let k=0;k<dust.length;k++)dust[k]=sect[k]<7?255:0;for(let s=0;s<7;s++)left[s]=full[s];tex.dust.needsUpdate=true}
const sectS=new Uint8Array(N*N/4),dt=(a,n=N,f=THREE.LinearFilter)=>{const t=new THREE.DataTexture(a,n,n,THREE.RedFormat);t.magFilter=t.minFilter=f;t.needsUpdate=true;return t};
export const tex={dust:dt(dust),depth:dt(depth),sect:dt(sectS,N/2,THREE.NearestFilter)};
export const cell=(x,z)=>{const i=(x+HALF)/CELL|0,j=(z+HALF)/CELL|0;return i<0||j<0||i>=N||j>=N?-1:j*N+i};
export let dirty=false;export const flush=()=>{if(dirty){tex.dust.needsUpdate=true;dirty=false}};
// Removes dust in a disc. Returns kg taken and whether the crust resisted.
export const hit={kg:0,hard:0};
export function clean(x,z,rad,rate,grit,slow=.05,max=1e9){hit.kg=0;hit.hard=0;const i0=Math.max(0,(x-rad+HALF)/CELL|0),i1=Math.min(N-1,(x+rad+HALF)/CELL|0),j0=Math.max(0,(z-rad+HALF)/CELL|0),j1=Math.min(N-1,(z+rad+HALF)/CELL|0),r2=rad*rad;let got=0;const lim=max/KG*255;
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*N+i,v=dust[k];if(!v)continue;const s=sect[k];if(s>6)continue;const dx=(i+.5)*CELL-HALF-x,dz=(j+.5)*CELL-HALF-z,q=(dx*dx+dz*dz)/r2;if(q>1)continue;
  const need=HARDBASE[s];let p=rate*(1-q*q);if(need>grit){hit.hard=Math.max(hit.hard,need);p*=slow}
  let t=p*255*(.6+P[(i*7+j*13)&511]/320);t=t<1?(Math.random()<t?1:0):t|0;if(t>v)t=v;if(got+t>lim)continue;dust[k]=v-t;left[s]-=t;got+=t}
 if(got)dirty=true;hit.kg=got/255*KG;return hit}
export const kgLeft=s=>left[s]/255*KG;
export function dissolve(s,amt){const l=lists[s];let got=0;for(let n=0;n<l.length;n++){const v=dust[l[n]];if(v){const t=Math.min(v,amt);dust[l[n]]=v-t;got+=t}}left[s]-=got;dirty=true;return got/255*KG}

/* ---- ground height ---- */
// off: where in the noise it is cut from, roll: height of the hills, wall: crater wall, far: mountains, gap: the low side of the wall, where the sun comes in
const LAND=[{off:0,roll:4,wall:1,far:1},{off:31,roll:5.5,wall:1.25,far:1.3},{off:57,roll:3,wall:.62,far:1.6},{off:83,roll:2.4,wall:.30,far:.35},{off:119,roll:5,wall:2.3,far:.2}],gap={x:-.88,z:-.47};
export function outerH(x,z){const r=Math.hypot(x,z);if(r<46)return .35;const L=LAND[stage],o=L.off,n=fbm(x*.045+5+o,z*.045+5,5),g=(x*gap.x+z*gap.z)/r;
 let h=.35+ss(47,62,r)*(n-.42)*L.roll;h=.35+(h-.35)*ss(12.5,19,Math.hypot(x,z-58));
 const w=ss(66,108,r);h+=w*(9+22*ridge(x*.013+3+o,z*.013+8))*(1-.45*ss(.2,.95,g))*L.wall;
 h-=ss(112,260,r)*18*Math.min(1.6,L.wall);h+=ss(230,900,r)*(150*Math.pow(ridge(x*.0032+9+o,z*.0032+2),2.2)-20)*L.far;return h}
export function height(x,z){const r=Math.hypot(x,z);if(r>=46)return outerH(x,z);const fx=(x+HALF)/CELL-.5,fz=(z+HALF)/CELL-.5,i=fx|0,j=fz|0,u=fx-i,v=fz-j,f=k=>dust[k]*depth[k]*.8/65025,k=j*N+i;
 return Math.max(0,(f(k)*(1-u)+f(k+1)*u)*(1-v)+(f(k+N)*(1-u)+f(k+N+1)*u)*v)}

/* ---- textures ---- */
function detail(){const S=512,h=new Float32Array(S*S);for(let j=0;j<S;j++)for(let i=0;i<S;i++){let s=0,a=.5,w=8;for(let o=0;o<6;o++){s+=a*noise(i/S*w,j/S*w,w);a*=.56;w*=2}h[j*S+i]=s*1.1}
 for(let n=0;n<260;n++){const cx=rnd()*S,cy=rnd()*S,q=2+Math.pow(rnd(),5)*34,e=Math.ceil(q*1.7);for(let y=-e;y<=e;y++)for(let x=-e;x<=e;x++){const d=Math.hypot(x,y)/q;h[(((cy|0)+y+S)%S)*S+(((cx|0)+x+S)%S)]+=crat(d)*Math.min(.22,q*.018)}}
 const d=new Uint8Array(S*S*4);for(let j=0;j<S;j++)for(let i=0;i<S;i++){const k=j*S+i,a=h[j*S+(i+1)%S]-h[j*S+(i+S-1)%S],b=h[((j+1)%S)*S+i]-h[((j+S-1)%S)*S+i];d[k*4]=clamp(.5-a*3)*255;d[k*4+1]=clamp(.5-b*3)*255;d[k*4+2]=clamp(h[k]*.8)*255;d[k*4+3]=255}
 const t=new THREE.DataTexture(d,S,S);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
const pattern=S=>canvasTex(paint(stage,S));
const canvasTex=c=>{const t=new THREE.CanvasTexture(c);t.flipY=false;t.anisotropy=8;t.minFilter=THREE.LinearMipmapLinearFilter;return t};
function stars(){const W=4096,H=2048,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),s=document.createElement('canvas');s.width=768;s.height=384;const q=s.getContext('2d'),im=q.createImageData(768,384);
 const pole=new V(.55,.45,.7).normalize(),d=new V(),band=(u,v)=>{const t=v*Math.PI,p=u*Math.PI*2;d.set(Math.sin(t)*Math.cos(p),Math.cos(t),Math.sin(t)*Math.sin(p));return d.dot(pole)};
 for(let j=0;j<384;j++)for(let i=0;i<768;i++){const b=band(i/768,j/384),n=fbm(d.x*5+20,d.y*5+d.z*4+20,5),n2=fbm(d.x*9+50,d.z*9+d.y*7+50,5);let m=Math.exp(-b*b*26)*(.25+n*1.1);m*=1-.85*ss(.42,.62,n2)*Math.exp(-b*b*160);const k=(j*768+i)*4;im.data[k]=m*66;im.data[k+1]=m*62;im.data[k+2]=m*72+1;im.data[k+3]=255}
 q.putImageData(im,0,0);g.imageSmoothingQuality='high';g.drawImage(s,0,0,W,H);g.globalCompositeOperation='lighter';seed=4242;
 for(let i=0;i<15000;i++){let u=rnd(),v=Math.acos(rnd()*2-1)/Math.PI;if(i>5000){let t=0;while(Math.abs(band(u,v))>rnd()*.34&&t++<8){u=rnd();v=Math.acos(rnd()*2-1)/Math.PI}}const b=Math.pow(rnd(),7),r=.42+b*1.25,t=rnd();g.fillStyle=t<.2?'#ffd9b8':t<.45?'#b9d2ff':'#fff';g.globalAlpha=.3+.7*Math.pow(rnd(),2)+b*.3;g.beginPath();g.ellipse(u*W,v*H,r/Math.max(.25,Math.sin(v*Math.PI)),r,0,0,7);g.fill()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;return t}

/* ---- shared sky, also mirrored in the polished floor ---- */
export const U={uStars:{value:null},uEarth:{value:null},uCloud:{value:null},uNight:{value:null},uEarthDir:{value:new V(.30,.42,-.86).normalize()},uSun:{value:new V()},uSunI:{value:1},uT:{value:0},
 uDust:{value:tex.dust},uDepth:{value:tex.depth},uDet:{value:null},uPat:{value:null},uAwake:{value:new Float32Array(7)},uInlay:{value:new THREE.Color('#ffb454')},uHard:{value:new Float32Array(7)},uWave:{value:new THREE.Vector4(0,0,0,0)},// ring of light: radius, strength, centre x and z
 uSect:{value:tex.sect},uSpin:{value:new Float32Array(7)},uGear:{value:null},uWhaleT:{value:null},uWhale:{value:[new THREE.Vector4(8,30,0,5.2),new THREE.Vector4(-20,-8,2,8),new THREE.Vector4(5,-25,4,6.5)]},uTint:{value:new V(1,1,1)},uWall:{value:1},uSa:{value:new V()},uSb:{value:new V()},uLife:{value:1}};
const SKY=()=>`#define STAGE ${stage}
uniform sampler2D uStars,uEarth,uCloud,uNight;uniform vec3 uEarthDir,uSun;uniform float uT,uSunI,uLife;vec3 skyO=vec3(0.);
#if STAGE==4
// the underside of the Dial, seen from the cave below it: rings, hour marks and a hole in the middle where the light falls in
vec3 skyCol(vec3 d,float sharp){float y=max(d.y,.012);vec2 h=skyO.xz+d.xz/y*(62.-skyO.y);float r=length(h),far=exp(-r*.011);float a=atan(h.x,h.y)+uT*.012,w=.35+r*.004;
 float g=0.;g+=smoothstep(w+.4,w,abs(r-44.))+smoothstep(w+.3,w,abs(r-40.))*.7+smoothstep(w+.3,w,abs(r-31.5))*.5+smoothstep(w+.3,w,abs(r-18.5))*.6+smoothstep(w+.4,w,abs(r-11.));
 float t=abs(fract(a*9.5493)-.5);g+=smoothstep(.40,.44,t)*step(34.,r)*step(r,44.)*.8;t=abs(fract(a*1.9099)-.5);g+=smoothstep(.485,.492,t)*step(11.,r)*step(r,40.);
 vec3 c=vec3(.055,.020,.013)*far+vec3(1.,.42,.14)*g*far*.34*(.7+.3*sin(uT*1.1+r*.1));c+=vec3(1.,.80,.52)*(smoothstep(11.,8.,r)*1.5+exp(-max(r-9.,0.)*.12)*.30);return c*smoothstep(-.02,.06,d.y);}
#else
vec3 skyCol(vec3 d,float sharp){vec2 suv=vec2(atan(d.z,d.x)/6.28318+.5,acos(clamp(d.y,-1.,1.))/3.14159);vec3 c=pow(textureLod(uStars,suv,0.).rgb,vec3(1.15))*1.5;
 const float S=.150;vec3 e=uEarthDir,rt=normalize(cross(e,vec3(0,1,0))),up=cross(rt,e);float f=dot(d,e);vec2 q=vec2(dot(d,rt),dot(d,up))/S;float r=length(q);vec3 es=normalize(rt*-.62+up*.35-e*.72);
 if(f>0.&&r<1.6){float edge=smoothstep(1.004,.99,r);vec3 l=vec3(q/max(1.,r),sqrt(max(0.,1.-r*r)));vec3 n=rt*l.x+up*l.y-e*l.z;float li=dot(n,es);float ct=cos(.41),st=sin(.41);vec3 g=vec3(ct*l.x+st*l.y,-st*l.x+ct*l.y,l.z);
  float lon=atan(g.x,g.z)/6.28318+uT*.0012,lat=.5+asin(clamp(g.y,-1.,1.))/3.14159;vec2 uv=vec2(lon+.45,lat);vec3 day=textureLod(uEarth,uv,0.).rgb;float cl=textureLod(uCloud,vec2(uv.x+uT*.0004,uv.y),0.).r;vec3 ni=textureLod(uNight,uv,0.).rgb;
  float lit=smoothstep(-.08,.35,li)*max(li,.0)+.0;vec3 col=mix(day*1.5,vec3(1.05),smoothstep(.12,.85,cl))*lit*1.25;float sea=smoothstep(.02,.1,day.b-day.r);vec3 h=normalize(es-e);col+=sea*(1.-cl)*pow(max(0.,dot(n,h)),60.)*vec3(1.,.9,.7)*.9;col+=ni*ni*smoothstep(.1,-.15,li)*1.6*vec3(1.,.8,.5);
  float fr=pow(1.-l.z,2.6);col+=vec3(.25,.55,1.)*fr*1.1*smoothstep(-.2,.5,li);col=mix(vec3(dot(col,vec3(.34)))*vec3(.92,.86,.80),col,.12+.88*uLife);c=mix(c*smoothstep(.99,1.01,r)+vec3(.2,.5,1.)*exp(-max(r-1.,0.)*16.)*.8*smoothstep(-.6,.8,dot(normalize(rt*q.x+up*q.y),es)),col,edge);}
 float s=dot(d,uSun);if(uSunI>0.){c+=vec3(1.,.96,.88)*(smoothstep(.99985,.99993,s)*20.*sharp+pow(max(s,0.),900.)*1.6+pow(max(s,0.),60.)*.10);}
 return c;}
#endif
`;
const surface=(mat,floor)=>{mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
 s.vertexShader='varying vec3 vW;uniform sampler2D uDust,uDepth;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;${floor?'vec2 du=(position.xz+48.)/96.;float bl=texture2D(uDust,du).r*.2;for(int i=0;i<8;i++){float a=float(i)*.785398;bl+=texture2D(uDust,du+vec2(cos(a),sin(a))*.0026).r*.1;}transformed.y=bl*texture2D(uDepth,du).r*.8;':''}vW=transformed;`);
 s.fragmentShader=`varying vec3 vW;uniform sampler2D uDust,uDepth,uDet,uPat;uniform float uAwake[7];uniform float uHard[7];uniform vec3 uInlay;uniform vec4 uWave;uniform sampler2D uSect,uGear,uWhaleT;uniform float uSpin[7];uniform vec4 uWhale[3];uniform vec3 uTint,uSa,uSb;uniform float uWall;\n${SKY()}
vec2 turn(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
 float hD(vec2 p){vec2 u=(p+48.)/96.;return texture2D(uDust,u).r*texture2D(uDepth,u).r*.8;}\n`+s.fragmentShader.replace('#include <emissivemap_fragment>',`
 vec2 p=vW.xz;float rr=length(p),cd=length(vW-cameraPosition);
 vec4 d1=texture2D(uDet,p*.31),d2=texture2D(uDet,p*.057+.3),d3=texture2D(uDet,p*.011+.7);
 vec2 dn=(d1.xy-.5)*1.1*exp(-cd*.05)+(d2.xy-.5)*1.3+(d3.xy-.5)*${floor?'.3':'1.5'};
 float alb=.29+.16*(d2.z-.5)+.12*(d1.z-.5)+.16*(d3.z-.5);vec3 dustC=vec3(1.,.965,.92)*alb*uTint;
 ${floor?`
 if(rr>46.6)discard;
 float fr=texture2D(uDust,(p+48.)/96.).r;float amt=smoothstep(.10,.34,fr+(d1.z-.5)*.32*step(.004,fr));
 float e=.10;vec2 g=vec2(hD(p+vec2(e,0))-hD(p-vec2(e,0)),hD(p+vec2(0,e))-hD(p-vec2(0,e)))/(2.*e);
 vec3 nD=normalize(vec3(-g.x+dn.x,1.,-g.y+dn.y));vec3 nF=normalize(vec3(dn.x*.012,1.,dn.y*.012));
 vec4 pt=texture2D(uPat,(p+48.)/96.);float pit=0.;vec3 vd=normalize(vW-cameraPosition);
#if STAGE==1
 {vec2 gx=dFdx(p),gy=dFdy(p);float k=mod(floor(atan(p.x,p.y)/1.0471976+.5)+6.,6.),ka=k*1.0471976;vec2 gc=vec2(sin(ka),cos(ka))*30.,q=p-gc;float sp=0.;for(int i=0;i<6;i++)if(i==int(k+.5))sp=uSpin[i];
 vec4 mid=vec4(0.),ge=vec4(0.);if(rr<17.9)mid=textureGrad(uPat,(turn(p,uSpin[6])+48.)/96.,gx/96.,gy/96.);if(length(q)<13.4)ge=textureGrad(uGear,(turn(q,sp)+13.8)/27.6,gx/27.6,gy/27.6);
 if(rr<17.9||length(q)<13.4){pt=mid.b>.5?mid:ge.b>.5?ge:max(mid,ge);pit=1.-smoothstep(.3,.6,pt.b);}
 }
#endif
float w=max(fwidth(pt.r),.02);float inl=smoothstep(.5-w,.5+w,pt.r)*exp(-cd*.004)+pt.r*(1.-exp(-cd*.004));float jo=pt.g*(1.-inl);
 float ang=mod(atan(p.x,p.y)+.5235988+6.2831853,6.2831853)/1.0471976;int si=int(texture2D(uSect,(p+(d1.xy-.5)*.5+48.)/96.).r*7.0833);float aw=0.,hd=0.;for(int i=0;i<7;i++)if(i==si){aw=uAwake[i];hd=uHard[i];}dustC*=mix(vec3(1.),vec3(.60,.56,.55)*(.85+.4*d2.z),hd);
 float tile=fract(sin(dot(floor(vec2(rr/1.9,ang*rr*.4)),vec2(12.99,78.2)))*43758.5);
 
#if STAGE>0
 tile=.4;
#endif
vec3 stone=mix(uSa,uSb,d2.z*.8+tile*.35),under=vec3(0.);float shine=1.;stone+=uSb*1.2*smoothstep(.62,.66,d2.z+.2*(d1.z-.5))*smoothstep(.72,.66,d2.z+.2*(d1.z-.5));
#if STAGE==0
stone*=1.-jo*.7;stone=mix(stone,stone*.6+uInlay*.020,pt.b);under+=uInlay*pt.b*(1.-inl)*aw*(.07+.05*sin(uT*1.3-rr*.35));
#elif STAGE==1
 // bronze plates with a little rust left in the pores, and more wheels turning in the dark below the windows
 stone=mix(stone*(1.-jo*.7),mix(vec3(.17,.105,.062),vec3(.10,.050,.030),smoothstep(.46,.66,d2.z+.25*(d1.z-.5)))*(1.-jo*.5),pt.b);
 if(pit>.01){float dp=1.5/max(.18,-vd.y);vec2 lp=p+vd.xz*dp,c2=(floor(lp/19.)+.5)*19.;vec4 lo=textureLod(uGear,(turn((lp-c2)*1.32,uT*.10*aw*(mod(c2.x+c2.y,38.)<19.?1.:-1.))+13.8)/27.6,1.5);vec3 dk=vec3(.010,.007,.006)+vec3(.060,.034,.020)*lo.b+uInlay*lo.r*(.03+.10*aw);dk*=smoothstep(.9,.2,dp*.12);stone=mix(stone,dk*.4,pit);under+=dk*pit*.55;shine=1.-pit;}
#elif STAGE==2
 // looking down through ice: light on the water, then whales, each at its own depth
 {vec3 rd=refract(vd,vec3(0.,1.,0.),.763);vec2 st=rd.xz/max(.3,-rd.y);vec2 w1=p+st*2.6,w2=p+st*7.;float c1=texture2D(uDet,w1*.043+uT*vec2(.006,.003)).z,c2=texture2D(uDet,w1*.051-uT*vec2(.004,.007)+.4).z,ca=pow(clamp(1.-abs(c1-c2)*4.5,0.,1.),5.);
 float dk=texture2D(uDet,w2*.012+uT*.001).z;under=mix(vec3(.001,.010,.018),vec3(.004,.085,.115),dk)+vec3(.05,.42,.46)*ca*.42;
 for(int i=0;i<3;i++){vec4 wh=uWhale[i];vec2 q=turn(p+st*(2.4+float(i)*1.8)-wh.xy,wh.z)/wh.w;if(abs(q.y)<.5&&abs(q.x)<.25){float tl=smoothstep(.1,-.5,q.y);q.x+=sin(uT*1.5+float(i)*2.+q.y*3.)*.035*tl;float a=textureLod(uWhaleT,vec2(q.x*2.+.5,q.y+.5),0.).r;under=mix(under,vec3(.0005,.006,.011),a*.94)+vec3(.20,.95,1.)*a*(1.-a)*.5;}}
 under*=(.30+1.05*aw)*(1.-inl);under+=vec3(.16,.30,.34)*jo*(.10+.16*aw);stone=mix(stone,vec3(.42,.55,.60),jo*.55+.10*smoothstep(.55,.75,d2.z));}
#elif STAGE==3
 stone*=1.-jo*.3;{vec2 np=p+vd.xz*3./max(.2,-vd.y);float n1=texture2D(uDet,np*.012+uT*.0006).z,n2=texture2D(uDet,np*.031-uT*.001+.3).z;under=(mix(vec3(.10,.03,.20),vec3(.02,.12,.24),smoothstep(.35,.65,n1))*pow(n2,2.2)+vec3(.5,.55,.8)*smoothstep(.80,.86,texture2D(uDet,np*.21).z)*.5)*(.12+.88*aw)*.75*(1.-inl);}
#else
 stone*=1.-jo*.6;
#endif

 vec3 clr=mix(stone,pow(uInlay,vec3(1.4))*.62+vec3(.05),inl);float film=smoothstep(0.,.12,fr);
 diffuseColor.rgb=mix(clr,dustC,max(amt,film*.35));
 roughnessFactor=mix(mix(.22,.30,inl)+jo*.4,.97,max(amt,film*.6));metalnessFactor=mix(inl*.9,0.,amt);
 vec3 nW=normalize(mix(nF,nD,amt));normal=normalize((viewMatrix*vec4(nW,0.)).xyz);
 skyO=vW;vec3 rf=reflect(vd,normalize(mix(nF,vec3(0,1,0),.4)));float fz=.16+.84*pow(1.-max(0.,dot(-vd,nF)),4.);
 vec3 sk=vec3(0.);if(amt<.98)sk=min(skyCol(rf,0.),vec3(1.05));sk=mix(vec3(.05,.048,.045)*min(1.,uSunI*.12+.12),sk,smoothstep(.13,.2,rf.y+.05*(d3.z-.5)));
 totalEmissiveRadiance+=sk*fz*shine*(1.-max(amt,film*.8))*(1.-jo*.6)*mix(vec3(1.),uInlay*1.2,inl);
 float pulse=.75+.25*sin(uT*1.3-rr*.35);float wv=exp(-abs(length(p-uWave.zw)-uWave.x)*.7)*uWave.y;
#if STAGE==3
 pulse=1.5+.9*sin(uT*2.3+fract(sin(dot(floor(p*.8),vec2(12.9,78.2)))*437.)*6.28);
#elif STAGE==4
 {float b=fract(uT*.62-rr*.012);float bt=exp(-b*9.)+.6*exp(-abs(b-.26)*14.);pulse=.35+1.5*bt;under+=uInlay*pt.b*aw*(.05+.30*bt)+uInlay*pt.b*.012;}
#endif
totalEmissiveRadiance+=under*(1.-max(amt,film*.7));
 totalEmissiveRadiance+=pow(uInlay,vec3(1.35))*inl*(1.-amt)*(.05+aw*1.25*pulse+wv*3.);totalEmissiveRadiance+=uInlay*wv*.10*(1.-amt);
 `:`diffuseColor.rgb=dustC*uWall;roughnessFactor=.98;metalnessFactor=0.;vec3 gn=inverseTransformDirection(normal,viewMatrix);normal=normalize((viewMatrix*vec4(normalize(gn+vec3(dn.x,0.,dn.y)*.9),0.)).xyz);`}
 #include <emissivemap_fragment>`).replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+(floor?'reflectedLight.directSpecular=min(reflectedLight.directSpecular*.07,vec3(.32));reflectedLight.indirectSpecular=min(reflectedLight.indirectSpecular*.6,vec3(.5));':'')+'float mxl=max(reflectedLight.directDiffuse.r,.0001);reflectedLight.directDiffuse*=min(1.,(.85+.15*(1.-exp(-max(mxl-.85,0.))))/mxl);')};mat.customProgramCacheKey=()=>'moon'+floor+stage;return mat};

const DOME=()=>SKY()+'varying vec3 vD;void main(){skyO=cameraPosition;gl_FragColor=vec4(skyCol(normalize(vD),1.),1.);}';
export let groundMat;
// a whale seen from above, soft at the edges: white on black
function whale(){const c=document.createElement('canvas');c.width=128;c.height=256;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,128,256);g.filter='blur(2px)';g.fillStyle='#fff';g.translate(64,0);g.beginPath();g.moveTo(0,246);g.bezierCurveTo(24,244,27,205,25,168);g.bezierCurveTo(23,120,12,80,6,48);g.lineTo(-6,48);g.bezierCurveTo(-12,80,-23,120,-25,168);g.bezierCurveTo(-27,205,-24,244,0,246);g.fill();
 for(const s of [-1,1]){g.beginPath();g.moveTo(s*20,186);g.bezierCurveTo(s*44,172,s*58,140,s*60,112);g.bezierCurveTo(s*44,128,s*30,140,s*22,152);g.fill();g.beginPath();g.moveTo(0,54);g.bezierCurveTo(s*10,40,s*34,38,s*44,14);g.bezierCurveTo(s*24,18,s*8,20,0,30);g.fill()}
 const t=new THREE.CanvasTexture(c);t.flipY=false;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;return t}
let outer,dome,floor,boulders=[],rockMat;const nap=()=>new Promise(r=>setTimeout(r,20));
export async function build(scene,low,progress){
 const tl=new THREE.TextureLoader(),load=(f,srgb)=>new Promise(r=>tl.load(f,t=>{if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;r(t)},undefined,()=>r(new THREE.DataTexture(new Uint8Array([40,70,130,255]),1,1))));
 progress('Painting the Earth');[U.uEarth.value,U.uCloud.value,U.uNight.value]=await Promise.all([load('earth.jpg',1),load('clouds.jpg',0),load('night.jpg',1)]);
 progress('Placing 15,000 stars');await nap();U.uStars.value=stars();
 const seg=low?320:400,fg=new THREE.PlaneGeometry(SIZE,SIZE,seg,seg);fg.rotateX(-Math.PI/2);floor=new THREE.Mesh(fg,surface(new THREE.MeshStandardMaterial(),true));floor.frustumCulled=false;floor.receiveShadow=true;scene.add(floor);
 dome=new THREE.Mesh(new THREE.SphereGeometry(2500,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:U,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:DOME()}));dome.frustumCulled=false;dome.renderOrder=-10;scene.add(dome);
 groundMat=surface(new THREE.MeshStandardMaterial(),false);rockMat=new THREE.MeshStandardMaterial({roughness:.95});
 await dress(scene,low,progress)}
// everything that differs from stage to stage. Call lay() first
export async function dress(scene,low,progress){
 progress('Laying the floor');await nap();U.uPat.value?.dispose();U.uPat.value=pattern(low?2048:4096);if(!U.uDet.value){reseed(98);U.uDet.value=detail()}
 U.uGear.value?.dispose();U.uGear.value=stage===1?canvasTex(gearSprite(1024)):null;if(stage===2&&!U.uWhaleT.value)U.uWhaleT.value=whale();
 U.uTint.value.set(...ST.tint);U.uWall.value=ST.wall||1;U.uSa.value.set(...ST.sa);U.uSb.value.set(...ST.sb);U.uEarthDir.value.set(...ST.eye).normalize();U.uSpin.value.fill(0);dome.material.fragmentShader=DOME();for(const m of [dome.material,floor.material,groundMat])m.needsUpdate=true;
 progress('Raising the crater wall');await nap();if(outer){scene.remove(outer);outer.geometry.dispose()}
 const A=low?200:360,rs=[];for(let r=46;r<1500;r*=r<115?1.0105:r<260?1.03:1.05)rs.push(r);const pos=[],ix=[];rs.forEach((r,j)=>{for(let i=0;i<=A;i++){const a=i/A*Math.PI*2,x=Math.sin(a)*r,z=Math.cos(a)*r;pos.push(x,outerH(x,z),z);if(j&&i<A){const a0=(j-1)*(A+1)+i,b0=j*(A+1)+i;ix.push(a0,b0,a0+1,b0,b0+1,a0+1)}}});
 const og=new THREE.BufferGeometry();og.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));og.setIndex(ix);og.computeVertexNormals();outer=new THREE.Mesh(og,groundMat);outer.receiveShadow=true;scene.add(outer);
 progress('Scattering boulders');await nap();for(const m of boulders){scene.remove(m);m.geometry.dispose();m.dispose()}boulders=[];rocks.length=0;reseed(31+stage*211);const t=ST.tint;const wl=ST.wall||1;rockMat.color.setRGB(.145*t[0]*wl,.133*t[1]*wl,.117*t[2]*wl);
 for(let k=0;k<4;k++){let g=new THREE.IcosahedronGeometry(1,low?5:9);g.deleteAttribute('uv');g.deleteAttribute('normal');g=mergeVertices(g,1e-3);const p=g.attributes.position,v=new V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();const a=1+.55*(fbm(v.x*1.6+k*9+20,v.y*1.6+v.z*1.3+20,2)-.45)+.16*(ridge(v.x*3.3+k*5+30,v.z*3.3+v.y*2.7+30,4)-.6);v.multiplyScalar(a);v.y*=.72;p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();const n=60,m=new THREE.InstancedMesh(g,rockMat,n),o=new THREE.Object3D();
  for(let i=0;i<n;i++){let a,r,x,z;do{a=rnd()*6.283;r=49+Math.pow(rnd(),1.4)*55;x=Math.sin(a)*r;z=Math.cos(a)*r}while(Math.hypot(x,z-58)<14);const s=.15+Math.pow(rnd(),4)*(r>62?4.5:1.6);o.position.set(x,outerH(x,z)-s*.15,z);o.rotation.set(rnd()*.5,rnd()*6,rnd()*.5);o.scale.set(s*(1+rnd()*.5),s,s*(1+rnd()*.4));o.updateMatrix();m.setMatrixAt(i,o.matrix);if(s>.7)rocks.push({x,z,r:s*1.15})}m.castShadow=m.receiveShadow=true;m.frustumCulled=false;scene.add(m);boulders.push(m)}
 progress('Almost there')}
export const rocks=[];
// small lighting scene baked into a reflection map
export function envScene(day){const s=new THREE.Scene();s.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{sun:{value:U.uSun.value},e:{value:U.uEarthDir.value},k:{value:day.i},cave:{value:day.roof?1:0}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;uniform vec3 sun,e;uniform float k,cave;void main(){vec3 d=normalize(v);float g=smoothstep(.12,-.06,d.y);vec3 c=mix(vec3(.012,.014,.022),vec3(.30,.285,.27)*min(1.,.12+k*.09),g);c=mix(c,vec3(.16,.07,.03)+vec3(.5,.28,.12)*smoothstep(.2,1.,d.y),cave);c+=vec3(.25,.5,1.)*(1.-cave)*smoothstep(.982,.99,dot(d,e))*2.;c+=vec3(1.,.95,.85)*smoothstep(.985,.995,dot(d,sun))*min(k,1.)*14.;gl_FragColor=vec4(c,1.);}'})));return s}
