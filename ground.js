// The bed: a round plate with an animal on it, under a thick blanket of dust.
// The dust lives in a grid on the processor. The graphics chip turns it into heights, slopes and shadows, and only where something changed.
import * as C from 'three';
import {U,LOOK,noiseTex,clamp} from './look.js';
const RES=1024,H=C.DataUtils.toHalfFloat;
const tri=new C.BufferGeometry();tri.setAttribute('position',new C.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
const fsq=(u,f)=>{const m=new C.Mesh(tri,new C.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:f}));m.frustumCulled=false;const s=new C.Scene();s.add(m);return s};
const rt=()=>new C.WebGLRenderTarget(RES,RES,{type:C.HalfFloatType,format:C.RGBAFormat,minFilter:C.LinearFilter,magFilter:C.LinearFilter,depthBuffer:false});
const A=rt(),B=rt(),cam=new C.OrthographicCamera();
const u={uB:{value:null},uD:{value:null},uP:{value:null},uC:{value:null},uL:{value:null},uA:{value:A.texture},uQ:{value:B.texture},uW:{value:30},uR:{value:15},uE:{value:1/512},uDone:{value:new Float32Array(32)},uPop:{value:new C.Vector2(-1,0)},uRing:{value:new C.Vector4(0,0,0,0)},uTr:{value:Array.from({length:9},()=>new C.Vector4())},uDark:{value:0},uBare:{value:0},uC0:{value:null},...U};
// heights: r height, g how much dust colour, b how awake the part below is
const pa=fsq(u,`varying vec2 vU;uniform sampler2D uB,uD,uP,uN;uniform float uE,uW,uR,uBare,uDone[32];uniform vec2 uPop;
void main(){vec2 t=vU,p=(t-.5)*uW;vec4 n=texture2D(uN,p*.045),m=texture2D(uN,p*.013);float e=uE*1.1,f=uE*2.1,d=(texture2D(uD,t).r*2.+texture2D(uD,t+vec2(e,0.)).r+texture2D(uD,t-vec2(e,0.)).r+texture2D(uD,t+vec2(0.,e)).r+texture2D(uD,t-vec2(0.,e)).r)/6.,dw=(d*6.+texture2D(uD,t+vec2(f,f)).r+texture2D(uD,t+vec2(-f,f)).r+texture2D(uD,t+vec2(f,-f)).r+texture2D(uD,t-vec2(f,f)).r+texture2D(uD,t+vec2(f*1.4,0.)).r+texture2D(uD,t-vec2(f*1.4,0.)).r+texture2D(uD,t+vec2(0.,f*1.4)).r+texture2D(uD,t-vec2(0.,f*1.4)).r)/14.;
 /* walls a little less steep than the mesh is fine, or they get teeth */float k=.21/uW;vec2 b=texture2D(uB,t).rg;b.r=(b.r*2.+texture2D(uB,t+vec2(k,0.)).r+texture2D(uB,t-vec2(k,0.)).r+texture2D(uB,t+vec2(0.,k)).r+texture2D(uB,t-vec2(0.,k)).r+texture2D(uB,t+vec2(k,k)*.7).r+texture2D(uB,t-vec2(k,k)*.7).r+texture2D(uB,t+vec2(k,-k)*.7).r+texture2D(uB,t+vec2(-k,k)*.7).r)*.1;b*=1.-uBare;float c=smoothstep(.34,.60,d+((n.g-.5)*.12+(m.g-.5)*.16)*step(.01,d)),w=smoothstep(.10,.90,dw+((n.g-.5)*.05+(m.g-.5)*.16)*step(.01,d));float id=floor(texture2D(uP,t).r*255.+.5),a=0.;if(id<32.){a=uDone[int(id)];if(id==uPop.x)a+=uPop.y;}
 gl_FragColor=vec4(mix(b.r,b.g+(n.g-.5)*.16+(m.r-.5)*.3*smoothstep(.15,.9,b.g),w),c,a*(1.-c),1.);}`);
// slopes, shade and shelter
const pb=fsq(u,`varying vec2 vU;uniform sampler2D uA;uniform float uW;uniform vec3 uSun;
void main(){float x=1./${RES}.;vec2 t=vU;float h=texture2D(uA,t).r,m=uW*x;float hx=texture2D(uA,t+vec2(x,0.)).r-texture2D(uA,t-vec2(x,0.)).r,hz=texture2D(uA,t+vec2(0.,x)).r-texture2D(uA,t-vec2(0.,x)).r;vec3 n=normalize(vec3(-hx,2.*m,-hz));
 float sh=1.,s=.10;vec3 q=vec3(t*uW,h+.03);for(int i=0;i<16;i++){q+=vec3(uSun.xz,uSun.y)*s;s*=1.16;float d=q.z-texture2D(uA,q.xy/uW).r;sh=min(sh,.55+d*2.6/(s*3.));}
 float o=0.;for(int i=0;i<8;i++){float a=float(i)*.785;vec2 v=vec2(cos(a),sin(a));o+=max(0.,texture2D(uA,t+v*.35/uW).r-h)*.8+max(0.,texture2D(uA,t+v*.95/uW).r-h)*.42;}
 gl_FragColor=vec4(n.x,n.z,smoothstep(0.,1.,clamp(sh,0.,1.)),clamp(1.-o*.17,.25,1.));}`);
const seg=340,g=new C.PlaneGeometry(2,2,seg,seg);g.rotateX(-Math.PI/2);
const mat=new C.ShaderMaterial({uniforms:u,vertexShader:`uniform sampler2D uA;uniform float uW,uT,uR,uBare;varying vec3 vW;varying float vA;
void main(){vec3 w=position*uR*1.002;float l=length(w.xz);if(l>uR)w.xz*=uR/l;vec4 a=texture2D(uA,w.xz/uW+.5);w.y=a.r*(1.+(.022*sin(uT*1.05)+a.b*.075*sin(uT*2.6+w.z*.22+w.x*.13))*(1.-uBare))+max(0.,a.b-1.)*(.35+a.r*.35);w.y*=smoothstep(uR,uR-.35,length(w.xz));vW=w;vA=a.b;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
fragmentShader:LOOK+`uniform sampler2D uA,uQ,uC,uL,uC0;uniform float uW,uR,uDark,uBare;uniform vec4 uRing,uTr[9];varying vec3 vW;varying float vA;
void main(){vec2 p=vW.xz,t=p/uW+.5;float l=length(p);vec4 q=texture2D(uQ,t),a=texture2D(uA,t);float c=a.g*step(l,uR-.05);vec3 n=vec3(q.x,0.,q.y);n.y=sqrt(max(.02,1.-dot(n,n)));/* on a wall the grain lies on the wall, or it turns into fur */vec3 tw=pow(abs(n),vec3(3.));tw/=tw.x+tw.y+tw.z;vec4 gr=texture2D(uN,p*.21)*tw.y+texture2D(uN,vec2(p.y,vW.y)*.21)*tw.x+texture2D(uN,vec2(p.x,vW.y)*.21)*tw.z;vec3 V=normalize(cameraPosition-vW);
 float bs=balls(vW),sh=q.z*bs,ao=q.w;vec3 nd=normalize(n+vec3(gr.b-.5,0.,gr.g-.5)*.34);vec3 dust=dustCol(vW,nd,V,sh,ao,gr.b);
 float sp=step(.988,texture2D(uN,p*.5).a);dust+=sp*sh*vec3(1.,.9,.7)*pow(max(0.,sin(uT*.7+gr.r*90.+dot(V,vec3(9.)))),12.)*.9;
 vec3 ec=mix(texture2D(uC,t),texture2D(uC0,t),uBare).rgb;float ln=texture2D(uL,t).r*max(1.-uBare,step(uR-1.4,l));vec3 en=enamel(ec,n,V,sh,ao,ln);float aw=clamp(vA,0.,1.);en+=ec*(pool(vW,n)*.7+aw*.10+uDark*(.42+.75*aw+.10*sin(uT*1.3+p.x*.25+p.y*.2)))+max(0.,vA-1.)*ec*.55;
 float tr=0.;for(int i=0;i<9;i++){vec2 d=p-uTr[i].xy;tr=max(tr,uTr[i].w*exp(-dot(d,d)/(uTr[i].z*uTr[i].z)));}en+=tr*(ln*vec3(1.6,1.0,.34)+ec*.42);
 vec3 col=mix(en,dust,c);float ed=c*(1.-c)*4.;col*=1.-ed*.22;float w=length(p-uRing.xy)-uRing.z;col=mix(col,vec3(1.,.60,.10)*1.5,min(.95,uRing.w*exp(-w*w*2.2)));
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`});
export const mesh=new C.Mesh(g,mat);mesh.frustumCulled=false;export const uni=u;
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},ns=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),a=hash(i,j),b=hash(i+1,j),c=hash(i,j+1),d=hash(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v},fbm=(x,y)=>ns(x,y)*.6+ns(x*2.1+7,y*2.1+3)*.4;
// S: the sculpted animal, R: radius of the bed, thick: how deep the dust lies, bumps: [x,z,r,h] things the dust must cover. Wide and soft, so two eyes make one low mound
export function makeBed(S,R,{thick=1,bumps=[]}={}){const {N,size,cell}=S,half=size/2,dust=new Uint8Array(N*N),top=new Float32Array(N*N),K=S.names.length;let bl=Float32Array.from(S.height);
 for(let p=0;p<3;p++)for(const [a,b] of [[1,N],[N,1]]){const o=new Float32Array(N*N),r=Math.round(.5/cell);for(let j=0;j<N;j++){let s=0;for(let i=-r;i<N;i++){if(i+r<N)s+=bl[j*b+(i+r)*a];if(i-r-1>=0)s-=bl[j*b+(i-r-1)*a];if(i>=0)o[j*b+i*a]=s/(2*r+1)}}bl=o}
 const data=new Uint16Array(N*N*2),left=new Array(K+1).fill(0);let total=0;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,x=(i+.5)*cell-half,z=(j+.5)*cell-half,e=R-.25-Math.hypot(x,z);let h=S.height[k],t=0;if(e>0){t=Math.max(h+.14,bl[k]*.94+(.34+fbm(x*.36+3,z*.36)*.62)*thick);let m=0;for(const b of bumps){const d=((x-b[0])**2+(z-b[1])**2)/(b[2]*b[2]);if(d<9)m+=b[3]*Math.exp(-d)}if(m)t=Math.max(t,m)+.35*Math.min(t,m)*Math.exp(-Math.abs(t-m)*1.6);{const q=Math.min(1,e/1.7+.08);t=h+(t-h)*q*q*(3-2*q)}dust[k]=255;total++;left[S.part[k]===255?K:S.part[k]]++}else t=h;top[k]=t;data[k*2]=H(h);data[k*2+1]=H(t)}
 const tb=new C.DataTexture(data,N,N,C.RGFormat,C.HalfFloatType),td=new C.DataTexture(dust,N,N,C.RedFormat),tp=new C.DataTexture(S.part,N,N,C.RedFormat),tc=new C.CanvasTexture(S.colour),tl=new C.CanvasTexture(S.lines),t0=new C.CanvasTexture(S.plate);for(const t of [tb,td]){t.minFilter=t.magFilter=C.LinearFilter}for(const t of [td,tp])t.unpackAlignment=1;for(const t of [tb,td,tp])t.needsUpdate=true;for(const t of [tc,tl,t0]){t.flipY=false;t.anisotropy=8;t.minFilter=C.LinearMipmapLinearFilter}tc.colorSpace=t0.colorSpace=C.SRGBColorSpace;
 for(const [k,t] of Object.entries({uB:tb,uD:td,uP:tp,uC:tc,uL:tl,uC0:t0})){u[k].value?.dispose();u[k].value=t}u.uW.value=size;u.uR.value=R;u.uE.value=1/N;u.uDone.value.fill(0);u.uPop.value.set(-1,0);
 const full=left.slice();let box=null,all=true;const ix=v=>Math.floor((v+half)/cell),mark=(x,z,r)=>{if(!box)box=[x-r,z-r,x+r,z+r];else box=[Math.min(box[0],x-r),Math.min(box[1],z-r),Math.max(box[2],x+r),Math.max(box[3],z+r)]};
 const G={R,dust,left,full,total,K,clean:0,gone:0,
  body(x,z){const i=ix(x),j=ix(z);return i<0||j<0||i>=N||j>=N?0:S.height[j*N+i]},
  height(x,z){const i=ix(x),j=ix(z);if(i<0||j<0||i>=N||j>=N)return 0;const k=j*N+i;return S.height[k]+(top[k]-S.height[k])*dust[k]/255},
  part(x,z){const i=ix(x),j=ix(z);return i<0||j<0||i>=N||j>=N?255:S.part[j*N+i]},
  dusty(x,z){const i=ix(x),j=ix(z);return i>=0&&j>=0&&i<N&&j<N&&dust[j*N+i]>90},
  // takes dust away in a circle; answers how many cubic metres that was
  sweep(x,z,r,rate=255){let vol=0,n=0;const i0=Math.max(0,ix(x-r)),i1=Math.min(N-1,ix(x+r)+1),j0=Math.max(0,ix(z-r)),j1=Math.min(N-1,ix(z+r)+1),q=1/(r*r);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*N+i,v=dust[k];if(!v)continue;const dx=(i+.5)*cell-half-x,dz=(j+.5)*cell-half-z,d=(dx*dx+dz*dz)*q;if(d>1)continue;let w=v-rate*Math.min(1,(1-d)*5+.15);if(w<30)w=0;dust[k]=w;vol+=(v-w)/255*(top[k]-S.height[k]);if(!w){n++;left[S.part[k]===255?K:S.part[k]]--}}
   if(vol>0){G.clean+=n;mark(x,z,r+.3)}return vol*cell*cell},
  // where the nearest dust is, for the pointer
  rest(){let v=0;for(let k=0;k<N*N;k++)if(dust[k])v+=dust[k]/255*(top[k]-S.height[k]);return v*cell*cell},
  near(x,z){let b=null,m=1e9;for(let j=4;j<N;j+=8)for(let i=4;i<N;i+=8)if(dust[j*N+i]>90){const a=(i+.5)*cell-half,c=(j+.5)*cell-half,d=(a-x)**2+(c-z)**2;if(d<m){m=d;b=[a,c]}}return b&&[...b,Math.sqrt(m)]},
  spots(n,p){const o=[];for(let t=0;t<4000&&o.length<n;t++){const k=Math.random()*N*N|0;if(dust[k]>90&&(p===undefined||S.part[k]===p))o.push([(k%N+.5)*cell-half,(Math.floor(k/N)+.5)*cell-half,top[k]])}return o},
  fade(p,by){let n=0;for(let k=0;k<N*N;k++)if(dust[k]&&(p===undefined||(S.part[k]===255?K:S.part[k])===p)){const w=Math.max(0,dust[k]-by*(.4+hash(k%N,k)*1.2));dust[k]=w<30?0:w;if(!dust[k]){G.clean++;left[S.part[k]===255?K:S.part[k]]--}else n++}all=true;return n},
  all(){all=true},
  render(r){if(!all&&!box)return;const old=r.getRenderTarget(),sc=[];td.needsUpdate=true;const px=RES/size,up=2.6,b=all||!box?[0,0,RES,RES]:[box[0]-up,box[1]-up,box[2]+up,box[3]+up].map(v=>(v+half)*px),x=clamp(Math.floor(b[0]),0,RES),y=clamp(Math.floor(b[1]),0,RES),w=clamp(Math.ceil(b[2]),0,RES)-x,h=clamp(Math.ceil(b[3]),0,RES)-y;if(w>0&&h>0){for(const [t,s] of [[A,pa],[B,pb]]){t.scissorTest=true;t.scissor.set(x,y,w,h);r.setRenderTarget(t);r.autoClear=false;r.render(s,cam);r.autoClear=true}r.setRenderTarget(old)}box=null;all=false}};
 return G}
