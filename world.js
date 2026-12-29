// The crater: dust field, dial floor, terrain, sky.
import * as THREE from 'three';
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

/* ---- dust ---- */
export const dust=new Uint8Array(N*N),depth=new Uint8Array(N*N),sect=new Uint8Array(N*N).fill(255);
export const HARDBASE=[0,0,1,2,2,1,3];
export const lists=[],full=[],left=new Float64Array(7);
{const holes=[];for(let i=0;i<90;i++){const a=rnd()*6.283,r=Math.sqrt(rnd())*44,s=.5+Math.pow(rnd(),4)*4;holes.push([Math.cos(a)*r,Math.sin(a)*r,s])}
 const cnt=[0,0,0,0,0,0,0],f=new Float32Array(N*N);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)*CELL-HALF,z=(j+.5)*CELL-HALF,r=Math.hypot(x,z),k=j*N+i;
  f[k]=.17+.42*Math.pow(fbm(x*.09+40,z*.09+40),1.5)+.04*fbm(x*.9,z*.9,3)+.12*ss(38,46,r);
  if(r<R&&r>3.3){const s=r<9?6:sector(x,z);sect[k]=s;cnt[s]++}}
 for(const [cx,cz,s] of holes){const q=s*1.7,i0=Math.max(0,(cx-q+HALF)/CELL|0),i1=Math.min(N-1,(cx+q+HALF)/CELL|0),j0=Math.max(0,(cz-q+HALF)/CELL|0),j1=Math.min(N-1,(cz+q+HALF)/CELL|0);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=Math.hypot((i+.5)*CELL-HALF-cx,(j+.5)*CELL-HALF-cz)/s;f[j*N+i]+=crat(d)*Math.min(.24,s*.17)}}
 for(let k=0;k<f.length;k++)depth[k]=clamp(f[k],.05,.8)/.8*255;
 for(let s=0;s<7;s++){lists.push(new Uint32Array(cnt[s]));full.push(cnt[s]*255)}
 const c=[0,0,0,0,0,0,0];for(let k=0;k<sect.length;k++)if(sect[k]<7)lists[sect[k]][c[sect[k]]++]=k}
export function sector(x,z){const a=Math.atan2(x,z);return Math.floor(((a+Math.PI/6+Math.PI*2)%(Math.PI*2))/(Math.PI/3))%6}
export function fill(){for(let k=0;k<dust.length;k++)dust[k]=sect[k]<7?255:0;for(let s=0;s<7;s++)left[s]=full[s];tex.dust.needsUpdate=true}
const dt=a=>{const t=new THREE.DataTexture(a,N,N,THREE.RedFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t};
export const tex={dust:dt(dust),depth:dt(depth)};
export const cell=(x,z)=>{const i=(x+HALF)/CELL|0,j=(z+HALF)/CELL|0;return i<0||j<0||i>=N||j>=N?-1:j*N+i};
export let dirty=false;export const flush=()=>{if(dirty){tex.dust.needsUpdate=true;dirty=false}};
// Removes dust in a disc. Returns kg taken and whether the crust resisted.
export const hit={kg:0,hard:0};
export function clean(x,z,rad,rate,grit,day,max=1e9){hit.kg=0;hit.hard=0;const i0=Math.max(0,(x-rad+HALF)/CELL|0),i1=Math.min(N-1,(x+rad+HALF)/CELL|0),j0=Math.max(0,(z-rad+HALF)/CELL|0),j1=Math.min(N-1,(z+rad+HALF)/CELL|0),r2=rad*rad;let got=0;const lim=max/KG*255;
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*N+i,v=dust[k];if(!v)continue;const s=sect[k];if(s>6)continue;const dx=(i+.5)*CELL-HALF-x,dz=(j+.5)*CELL-HALF-z,q=(dx*dx+dz*dz)/r2;if(q>1)continue;
  const need=HARDBASE[s]+Math.min(day,2);let p=rate*(1-q*q);if(need>grit){hit.hard=Math.max(hit.hard,need);p*=.05}
  let t=p*255*(.6+P[(i*7+j*13)&511]/320);t=t<1?(Math.random()<t?1:0):t|0;if(t>v)t=v;if(got+t>lim)continue;dust[k]=v-t;left[s]-=t;got+=t}
 if(got)dirty=true;hit.kg=got/255*KG;return hit}
export const kgLeft=s=>left[s]/255*KG;
export function dissolve(s,amt){const l=lists[s];let got=0;for(let n=0;n<l.length;n++){const v=dust[l[n]];if(v){const t=Math.min(v,amt);dust[l[n]]=v-t;got+=t}}left[s]-=got;dirty=true;return got/255*KG}

/* ---- ground height ---- */
export const sunGap={x:-.88,z:-.47};
export function outerH(x,z){const r=Math.hypot(x,z);if(r<46)return .35;const n=fbm(x*.045+5,z*.045+5,5),g=(x*sunGap.x+z*sunGap.z)/r;
 let h=.35+ss(47,62,r)*(n-.42)*4;const lx=x,lz=z-56;h=.35+(h-.35)*ss(6,13,Math.hypot(lx,lz));
 const w=ss(66,108,r);h+=w*(9+22*ridge(x*.013+3,z*.013+8))*(1-.45*ss(.2,.95,g));
 h-=ss(112,260,r)*18;h+=ss(230,900,r)*(150*Math.pow(ridge(x*.0032+9,z*.0032+2),2.2)-20);return h}
export function height(x,z){const r=Math.hypot(x,z);if(r>=46)return outerH(x,z);const fx=(x+HALF)/CELL-.5,fz=(z+HALF)/CELL-.5,i=fx|0,j=fz|0,u=fx-i,v=fz-j,f=k=>dust[k]*depth[k]*.8/65025,k=j*N+i;
 return Math.max(0,(f(k)*(1-u)+f(k+1)*u)*(1-v)+(f(k+N)*(1-u)+f(k+N+1)*u)*v)}

/* ---- textures ---- */
function detail(){const S=512,h=new Float32Array(S*S);for(let j=0;j<S;j++)for(let i=0;i<S;i++){let s=0,a=.5,w=8;for(let o=0;o<6;o++){s+=a*noise(i/S*w,j/S*w,w);a*=.56;w*=2}h[j*S+i]=s*1.1}
 for(let n=0;n<260;n++){const cx=rnd()*S,cy=rnd()*S,q=2+Math.pow(rnd(),5)*34,e=Math.ceil(q*1.7);for(let y=-e;y<=e;y++)for(let x=-e;x<=e;x++){const d=Math.hypot(x,y)/q;h[(((cy|0)+y+S)%S)*S+(((cx|0)+x+S)%S)]+=crat(d)*Math.min(.22,q*.018)}}
 const d=new Uint8Array(S*S*4);for(let j=0;j<S;j++)for(let i=0;i<S;i++){const k=j*S+i,a=h[j*S+(i+1)%S]-h[j*S+(i+S-1)%S],b=h[((j+1)%S)*S+i]-h[((j+S-1)%S)*S+i];d[k*4]=clamp(.5-a*3)*255;d[k*4+1]=clamp(.5-b*3)*255;d[k*4+2]=clamp(h[k]*.8)*255;d[k*4+3]=255}
 const t=new THREE.DataTexture(d,S,S);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
function pattern(S){const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d',{willReadFrequently:true}),m=S/SIZE,T=Math.PI*2;g.fillStyle='#000';g.fillRect(0,0,S,S);g.translate(S/2,S/2);g.scale(m,m);g.globalCompositeOperation='lighter';
 const A='#f00',J='#0f0';const ring=(r,w,s=A)=>{g.strokeStyle=s;g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,T);g.stroke()},line=(a,r0,r1,w,s=A)=>{g.strokeStyle=s;g.lineWidth=w;g.beginPath();g.moveTo(Math.sin(a)*r0,Math.cos(a)*r0);g.lineTo(Math.sin(a)*r1,Math.cos(a)*r1);g.stroke()},circ=(x,y,r,w,f)=>{g.beginPath();g.arc(x,y,r,0,T);if(f){g.fillStyle=A;g.fill()}else{g.strokeStyle=A;g.lineWidth=w;g.stroke()}};
 // stone joints
 for(let r=3;r<46;r+=1.9){ring(r,.035,J);const n=Math.max(12,Math.round(r*T/2.6/6)*6);for(let i=0;i<n;i++)line((i+(Math.round(r)%2)*.5)/n*T,r,r+1.9,.035,J)}
 ring(45.3,.5);ring(44.3,.1);ring(40.6,.1);ring(40.1,.22);ring(9,.34);ring(8.3,.1);ring(3.8,.3);ring(31.5,.1);ring(18.5,.1);
 for(let i=0;i<360;i++)line(i/360*T,i%30==0?40.6:i%5==0?42.4:43.4,44.3,i%30==0?.24:i%5==0?.13:.06);
 for(let i=0;i<6;i++){const a=(i+.5)/6*T;line(a-.004,9,40,.07);line(a+.004,9,40,.07)}
 // interlaced arcs round the outer band
 g.save();g.beginPath();g.arc(0,0,39.9,0,T);g.arc(0,0,31.6,0,T,true);g.clip();for(let i=0;i<48;i++){const a=i/48*T;circ(Math.sin(a)*35.7,Math.cos(a)*35.7,4.1,.075)}g.restore();
 for(let i=0;i<48;i++){const a=(i+.5)/48*T;circ(Math.sin(a)*35.7,Math.cos(a)*35.7,.24,0,1)}
 // petals round the centre
 for(let i=0;i<24;i++){const a=i/24*T;g.save();g.rotate(-a);g.strokeStyle=A;g.lineWidth=.09;g.beginPath();g.moveTo(0,9.2);g.quadraticCurveTo(1.7,12.5,0,18.4);g.quadraticCurveTo(-1.7,12.5,0,9.2);g.stroke();if(i%2){g.fillStyle=A;g.beginPath();g.moveTo(0,10.5);g.quadraticCurveTo(.75,12.8,0,16.4);g.quadraticCurveTo(-.75,12.8,0,10.5);g.fill()}g.restore()}
 for(let i=0;i<12;i++){g.save();g.rotate(-i/12*T);g.fillStyle=A;g.beginPath();g.moveTo(-.42,4.1);g.lineTo(0,8);g.lineTo(0,4.1);g.fill();g.restore()}
 // a moon phase and a constellation in every section
 seed=99;for(let s=0;s<6;s++){const a=s/6*T,x=Math.sin(a)*25,y=Math.cos(a)*25;g.save();g.translate(x,y);g.rotate(-a);circ(0,0,4.3,.2);circ(0,0,4.7,.06);const k=Math.cos((s+.5)/6*Math.PI);g.fillStyle=A;g.beginPath();g.arc(0,0,3.9,-Math.PI/2,Math.PI/2);g.ellipse(0,0,Math.abs(k)*3.9,3.9,0,Math.PI/2,-Math.PI/2,k>0);g.fill();for(let i=0;i<32;i++){g.save();g.rotate(i/32*T);g.strokeStyle=A;g.lineWidth=.07;g.beginPath();g.moveTo(0,5);g.lineTo(0,i%4?5.5:6.1);g.stroke();g.restore()}g.restore();
  for(const o of [-.37,.37]){const pts=[];for(let i=0;i<6;i++){const q=a+o+(rnd()-.5)*.17,r=20.2+i*2+rnd()*.8;pts.push([Math.sin(q)*r,Math.cos(q)*r])}g.strokeStyle=A;g.lineWidth=.06;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke();pts.forEach((p,i)=>{g.save();g.translate(...p);g.fillStyle=A;const z=.35+(i%3)*.16;g.beginPath();for(let n=0;n<8;n++){const w=n%2?z*.3:z;g.lineTo(Math.cos(n/8*T)*w,Math.sin(n/8*T)*w)}g.fill();g.restore()})}}
 const t=new THREE.CanvasTexture(c);t.flipY=false;t.anisotropy=8;t.minFilter=THREE.LinearMipmapLinearFilter;return t}
function stars(){const W=4096,H=2048,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),s=document.createElement('canvas');s.width=768;s.height=384;const q=s.getContext('2d'),im=q.createImageData(768,384);
 const pole=new V(.55,.45,.7).normalize(),d=new V(),band=(u,v)=>{const t=v*Math.PI,p=u*Math.PI*2;d.set(Math.sin(t)*Math.cos(p),Math.cos(t),Math.sin(t)*Math.sin(p));return d.dot(pole)};
 for(let j=0;j<384;j++)for(let i=0;i<768;i++){const b=band(i/768,j/384),n=fbm(d.x*5+20,d.y*5+d.z*4+20,5),n2=fbm(d.x*9+50,d.z*9+d.y*7+50,5);let m=Math.exp(-b*b*26)*(.25+n*1.1);m*=1-.85*ss(.42,.62,n2)*Math.exp(-b*b*160);const k=(j*768+i)*4;im.data[k]=m*66;im.data[k+1]=m*62;im.data[k+2]=m*72+1;im.data[k+3]=255}
 q.putImageData(im,0,0);g.imageSmoothingQuality='high';g.drawImage(s,0,0,W,H);g.globalCompositeOperation='lighter';seed=4242;
 for(let i=0;i<15000;i++){let u=rnd(),v=Math.acos(rnd()*2-1)/Math.PI;if(i>5000){let t=0;while(Math.abs(band(u,v))>rnd()*.34&&t++<8){u=rnd();v=Math.acos(rnd()*2-1)/Math.PI}}const b=Math.pow(rnd(),7),r=.42+b*1.25,t=rnd();g.fillStyle=t<.2?'#ffd9b8':t<.45?'#b9d2ff':'#fff';g.globalAlpha=.3+.7*Math.pow(rnd(),2)+b*.3;g.beginPath();g.ellipse(u*W,v*H,r/Math.max(.25,Math.sin(v*Math.PI)),r,0,0,7);g.fill()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;return t}

/* ---- shared sky, also mirrored in the polished floor ---- */
export const U={uStars:{value:null},uEarth:{value:null},uCloud:{value:null},uNight:{value:null},uEarthDir:{value:new V(.30,.42,-.86).normalize()},uSun:{value:new V()},uSunI:{value:1},uT:{value:0},
 uDust:{value:tex.dust},uDepth:{value:tex.depth},uDet:{value:null},uPat:{value:null},uAwake:{value:new Float32Array(7)},uInlay:{value:new THREE.Color('#ffb454')},uHard:{value:new Float32Array(7)},uWave:{value:new THREE.Vector4(0,0,-9,0)}};
const SKY=`uniform sampler2D uStars,uEarth,uCloud,uNight;uniform vec3 uEarthDir,uSun;uniform float uT,uSunI;
vec3 skyCol(vec3 d,float sharp){vec2 suv=vec2(atan(d.z,d.x)/6.28318+.5,acos(clamp(d.y,-1.,1.))/3.14159);vec3 c=pow(textureLod(uStars,suv,0.).rgb,vec3(1.15))*1.5;
 const float S=.150;vec3 e=uEarthDir,rt=normalize(cross(e,vec3(0,1,0))),up=cross(rt,e);float f=dot(d,e);vec2 q=vec2(dot(d,rt),dot(d,up))/S;float r=length(q);vec3 es=normalize(rt*-.62+up*.35-e*.72);
 if(f>0.&&r<1.6){float edge=smoothstep(1.004,.99,r);vec3 l=vec3(q/max(1.,r),sqrt(max(0.,1.-r*r)));vec3 n=rt*l.x+up*l.y-e*l.z;float li=dot(n,es);float ct=cos(.41),st=sin(.41);vec3 g=vec3(ct*l.x+st*l.y,-st*l.x+ct*l.y,l.z);
  float lon=atan(g.x,g.z)/6.28318+uT*.0012,lat=.5+asin(clamp(g.y,-1.,1.))/3.14159;vec2 uv=vec2(lon+.45,lat);vec3 day=textureLod(uEarth,uv,0.).rgb;float cl=textureLod(uCloud,vec2(uv.x+uT*.0004,uv.y),0.).r;vec3 ni=textureLod(uNight,uv,0.).rgb;
  float lit=smoothstep(-.08,.35,li)*max(li,.0)+.0;vec3 col=mix(day*1.5,vec3(1.05),smoothstep(.12,.85,cl))*lit*1.25;float sea=smoothstep(.02,.1,day.b-day.r);vec3 h=normalize(es-e);col+=sea*(1.-cl)*pow(max(0.,dot(n,h)),60.)*vec3(1.,.9,.7)*.9;col+=ni*ni*smoothstep(.1,-.15,li)*1.6*vec3(1.,.8,.5);
  float fr=pow(1.-l.z,2.6);col+=vec3(.25,.55,1.)*fr*1.1*smoothstep(-.2,.5,li);c=mix(c*smoothstep(.99,1.01,r)+vec3(.2,.5,1.)*exp(-max(r-1.,0.)*16.)*.8*smoothstep(-.6,.8,dot(normalize(rt*q.x+up*q.y),es)),col,edge);}
 float s=dot(d,uSun);if(uSunI>0.){c+=vec3(1.,.96,.88)*(smoothstep(.99985,.99993,s)*20.*sharp+pow(max(s,0.),900.)*1.6+pow(max(s,0.),60.)*.10);}
 return c;}`;
function surface(mat,floor){mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
 s.vertexShader='varying vec3 vW;uniform sampler2D uDust,uDepth;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;${floor?'vec2 du=(position.xz+48.)/96.;float bl=texture2D(uDust,du).r*.2;for(int i=0;i<8;i++){float a=float(i)*.785398;bl+=texture2D(uDust,du+vec2(cos(a),sin(a))*.0026).r*.1;}transformed.y=bl*texture2D(uDepth,du).r*.8;':''}vW=transformed;`);
 s.fragmentShader=`varying vec3 vW;uniform sampler2D uDust,uDepth,uDet,uPat;uniform float uAwake[7];uniform float uHard[7];uniform vec3 uInlay;uniform vec4 uWave;\n${SKY}
 float hD(vec2 p){vec2 u=(p+48.)/96.;return texture2D(uDust,u).r*texture2D(uDepth,u).r*.8;}\n`+s.fragmentShader.replace('#include <emissivemap_fragment>',`
 vec2 p=vW.xz;float rr=length(p),cd=length(vW-cameraPosition);
 vec4 d1=texture2D(uDet,p*.31),d2=texture2D(uDet,p*.057+.3),d3=texture2D(uDet,p*.011+.7);
 vec2 dn=(d1.xy-.5)*1.1*exp(-cd*.05)+(d2.xy-.5)*1.3+(d3.xy-.5)*${floor?'.3':'1.5'};
 float alb=.29+.16*(d2.z-.5)+.12*(d1.z-.5)+.16*(d3.z-.5);vec3 dustC=vec3(1.,.965,.92)*alb;
 ${floor?`
 if(rr>46.6)discard;
 float fr=texture2D(uDust,(p+48.)/96.).r;float amt=smoothstep(.10,.34,fr+(d1.z-.5)*.32*step(.004,fr));
 float e=.10;vec2 g=vec2(hD(p+vec2(e,0))-hD(p-vec2(e,0)),hD(p+vec2(0,e))-hD(p-vec2(0,e)))/(2.*e);
 vec3 nD=normalize(vec3(-g.x+dn.x,1.,-g.y+dn.y));vec3 nF=normalize(vec3(dn.x*.012,1.,dn.y*.012));
 vec4 pt=texture2D(uPat,(p+48.)/96.);float w=max(fwidth(pt.r),.02);float inl=smoothstep(.5-w,.5+w,pt.r)*exp(-cd*.004)+pt.r*(1.-exp(-cd*.004));float jo=pt.g*(1.-inl);
 float ang=mod(atan(p.x,p.y)+.5235988+6.2831853,6.2831853)/1.0471976;int si=rr<9.?6:int(min(ang,5.));float aw=0.,hd=0.;for(int i=0;i<7;i++)if(i==si){aw=uAwake[i];hd=uHard[i];}dustC*=mix(vec3(1.),vec3(.60,.56,.55)*(.85+.4*d2.z),hd);
 float tile=fract(sin(dot(floor(vec2(rr/1.9,ang*rr*.4)),vec2(12.99,78.2)))*43758.5);
 vec3 stone=mix(vec3(.020,.026,.046),vec3(.040,.050,.078),d2.z*.8+tile*.35);stone+=vec3(.05,.06,.09)*smoothstep(.62,.66,d2.z+.2*(d1.z-.5))*smoothstep(.72,.66,d2.z+.2*(d1.z-.5));stone*=1.-jo*.7;
 vec3 clr=mix(stone,pow(uInlay,vec3(1.4))*.62+vec3(.05),inl);float film=smoothstep(0.,.12,fr);
 diffuseColor.rgb=mix(clr,dustC,max(amt,film*.35));
 roughnessFactor=mix(mix(.22,.30,inl)+jo*.4,.97,max(amt,film*.6));metalnessFactor=mix(inl*.9,0.,amt);
 vec3 nW=normalize(mix(nF,nD,amt));normal=normalize((viewMatrix*vec4(nW,0.)).xyz);
 vec3 vd=normalize(vW-cameraPosition),rf=reflect(vd,normalize(mix(nF,vec3(0,1,0),.4)));float fz=.16+.84*pow(1.-max(0.,dot(-vd,nF)),4.);
 vec3 sk=vec3(0.);if(amt<.98)sk=min(skyCol(rf,0.),vec3(1.05));sk=mix(vec3(.05,.048,.045)*min(1.,uSunI*.12+.12),sk,smoothstep(.13,.2,rf.y+.05*(d3.z-.5)));
 totalEmissiveRadiance+=sk*fz*(1.-max(amt,film*.8))*(1.-jo*.6)*mix(vec3(1.),uInlay*1.2,inl);
 float pulse=.75+.25*sin(uT*1.3-rr*.35);float wv=exp(-abs(rr-uWave.x)*.7)*uWave.y;
 totalEmissiveRadiance+=pow(uInlay,vec3(1.35))*inl*(1.-amt)*(.05+aw*1.25*pulse+wv*3.);totalEmissiveRadiance+=uInlay*wv*.10*(1.-amt);
 `:`diffuseColor.rgb=dustC;roughnessFactor=.98;metalnessFactor=0.;vec3 gn=inverseTransformDirection(normal,viewMatrix);normal=normalize((viewMatrix*vec4(normalize(gn+vec3(dn.x,0.,dn.y)*.9),0.)).xyz);`}
 #include <emissivemap_fragment>`).replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+(floor?'reflectedLight.directSpecular=min(reflectedLight.directSpecular*.07,vec3(.32));reflectedLight.indirectSpecular=min(reflectedLight.indirectSpecular*.6,vec3(.5));':'')+'float mxl=max(reflectedLight.directDiffuse.r,.0001);reflectedLight.directDiffuse*=min(1.,(.85+.15*(1.-exp(-max(mxl-.85,0.))))/mxl);')};mat.customProgramCacheKey=()=>'moon'+floor;return mat}

export let groundMat;
export async function build(scene,low,progress){
 const tl=new THREE.TextureLoader(),load=(f,srgb)=>new Promise(r=>tl.load(f,t=>{if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;r(t)},undefined,()=>r(new THREE.DataTexture(new Uint8Array([40,70,130,255]),1,1))));
 progress('Painting the Earth');[U.uEarth.value,U.uCloud.value,U.uNight.value]=await Promise.all([load('earth.jpg',1),load('clouds.jpg',0),load('night.jpg',1)]);
 progress('Placing 15,000 stars');await new Promise(r=>setTimeout(r,20));U.uStars.value=stars();
 progress('Laying the dial');await new Promise(r=>setTimeout(r,20));U.uPat.value=pattern(low?2048:4096);U.uDet.value=detail();
 progress('Raising the crater wall');await new Promise(r=>setTimeout(r,20));
 const seg=low?320:400,fg=new THREE.PlaneGeometry(SIZE,SIZE,seg,seg);fg.rotateX(-Math.PI/2);const floor=new THREE.Mesh(fg,surface(new THREE.MeshStandardMaterial(),true));floor.frustumCulled=false;floor.receiveShadow=true;scene.add(floor);
 const A=low?200:360,rs=[];for(let r=46;r<1500;r*=r<115?1.0105:r<260?1.03:1.05)rs.push(r);const pos=[],ix=[];rs.forEach((r,j)=>{for(let i=0;i<=A;i++){const a=i/A*Math.PI*2,x=Math.sin(a)*r,z=Math.cos(a)*r;pos.push(x,outerH(x,z),z);if(j&&i<A){const a0=(j-1)*(A+1)+i,b0=j*(A+1)+i;ix.push(a0,b0,a0+1,b0,b0+1,a0+1)}}});
 const og=new THREE.BufferGeometry();og.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));og.setIndex(ix);og.computeVertexNormals();const outer=new THREE.Mesh(og,groundMat=surface(new THREE.MeshStandardMaterial(),false));outer.receiveShadow=true;scene.add(outer);
 const dome=new THREE.Mesh(new THREE.SphereGeometry(2500,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:U,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SKY+'varying vec3 vD;void main(){gl_FragColor=vec4(skyCol(normalize(vD),1.),1.);}'}));dome.frustumCulled=false;dome.renderOrder=-10;scene.add(dome);
 // boulders
 progress('Scattering boulders');await new Promise(r=>setTimeout(r,20));reseed(31);const rm=new THREE.MeshStandardMaterial({color:'#6b6660',roughness:.95,flatShading:false,normalMap:null});
 for(let k=0;k<4;k++){let g=new THREE.IcosahedronGeometry(1,low?5:9);g.deleteAttribute('uv');g.deleteAttribute('normal');g=mergeVertices(g,1e-3);const p=g.attributes.position,v=new V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();const a=1+.55*(fbm(v.x*1.6+k*9+20,v.y*1.6+v.z*1.3+20,2)-.45)+.16*(ridge(v.x*3.3+k*5+30,v.z*3.3+v.y*2.7+30,4)-.6);v.multiplyScalar(a);v.y*=.72;p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();const n=60,m=new THREE.InstancedMesh(g,rm,n),o=new THREE.Object3D();
  for(let i=0;i<n;i++){let a,r,x,z;do{a=rnd()*6.283;r=49+Math.pow(rnd(),1.4)*55;x=Math.sin(a)*r;z=Math.cos(a)*r}while(Math.hypot(x,z-58)<14);const s=.15+Math.pow(rnd(),4)*(r>62?4.5:1.6);o.position.set(x,outerH(x,z)-s*.15,z);o.rotation.set(rnd()*.5,rnd()*6,rnd()*.5);o.scale.set(s*(1+rnd()*.5),s,s*(1+rnd()*.4));o.updateMatrix();m.setMatrixAt(i,o.matrix);if(s>.7)rocks.push({x,z,r:s*1.15})}m.castShadow=m.receiveShadow=true;m.frustumCulled=false;scene.add(m)}
 return{floor,outer,dome}}
export const rocks=[];
// small lighting scene baked into a reflection map
export function envScene(day){const s=new THREE.Scene();s.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{sun:{value:U.uSun.value},e:{value:U.uEarthDir.value},k:{value:day.i}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;uniform vec3 sun,e;uniform float k;void main(){vec3 d=normalize(v);float g=smoothstep(.12,-.06,d.y);vec3 c=mix(vec3(.012,.014,.022),vec3(.30,.285,.27)*min(1.,.12+k*.09),g);c+=vec3(.25,.5,1.)*smoothstep(.982,.99,dot(d,e))*2.;c+=vec3(1.,.95,.85)*smoothstep(.985,.995,dot(d,sun))*min(k,1.)*14.;gl_FragColor=vec4(c,1.);}'})));return s}
