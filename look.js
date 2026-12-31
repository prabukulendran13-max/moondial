// What everything in the game is made of: one sun, one sky, dust, enamel. All materials share this light, so all things belong together.
import * as C from 'three';
export const T=Math.PI*2,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
// seamless noise: r soft hills, g lumps, b grain, a one random value per pixel
export const noiseTex=(()=>{const n=256,d=new Uint8Array(n*n*4),rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})(),grid=p=>{const v=Float32Array.from({length:p*p},rnd);return(x,y)=>{x=x*p/n;y=y*p/n;const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),w=g*g*(3-2*g),a=v[(j%p)*p+i%p],b=v[(j%p)*p+(i+1)%p],c=v[((j+1)%p)*p+i%p],e=v[((j+1)%p)*p+(i+1)%p];return a+(b-a)*u+(c-a)*w+(a-b-c+e)*u*w}},f=[8,16,32,64,128].map(grid);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=(y*n+x)*4,v=f.map(q=>q(x,y));d[k]=255*(v[0]*.6+v[1]*.28+v[2]*.12);d[k+1]=255*(v[2]*.6+v[3]*.4);d[k+2]=255*(v[3]*.45+v[4]*.55);d[k+3]=255*rnd()}
 const t=new C.DataTexture(d,n,n);t.wrapS=t.wrapT=C.RepeatWrapping;t.minFilter=C.LinearMipmapLinearFilter;t.magFilter=C.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();
export const SN=16;// things that throw a shadow: x, y, z, radius
export const U={uN:{value:noiseTex},uT:{value:0},uSun:{value:new C.Vector3(-.66,.62,-.30).normalize()},uSunC:{value:new C.Color(1.9,1.55,1.12)},uAmA:{value:new C.Color('#6a5fb0')},uAmB:{value:new C.Color('#a9a0e0')},uDust:{value:new C.Color('#f3e6cf')},uSkA:{value:new C.Color('#7d5aa8')},uSkB:{value:new C.Color('#141338')},uGlow:{value:0},uPt:{value:new C.Vector4(0,0,0,0)},uPtC:{value:new C.Color(1.5,1.12,.62)},uPtR:{value:1},uS:{value:Array.from({length:SN},()=>new C.Vector4(0,-99,0,0))}};
export const LOOK=`uniform sampler2D uN;uniform float uT,uGlow;uniform vec3 uSun,uSunC,uAmA,uAmB,uDust,uSkA,uSkB;uniform vec4 uS[${SN}],uPt;uniform vec3 uPtC;uniform float uPtR;
// a lamp that the keeper carries in the dark
vec3 pool(vec3 p,vec3 n){if(uPt.w<=0.)return vec3(0.);vec3 d=uPt.xyz-p;float q=dot(d,d)*uPtR;return uPtC*uPt.w*(.35+.65*max(0.,dot(n,d/sqrt(q+.01))))/(1.+q*.035+q*q*.0006);}
vec3 sky(vec3 r){vec3 c=mix(uSkA,uSkB,pow(clamp(r.y,0.,1.),.55));float s=max(0.,dot(r,uSun));c+=vec3(1.,.72,.42)*(pow(s,6.)*.30+pow(s,260.)*7.);float e=dot(r,normalize(vec3(.25,.62,-.74)));c+=vec3(.30,.62,1.)*smoothstep(.90,.985,e)*.8;return c;}
vec3 amb(vec3 n){return mix(uAmA,uAmB,n.y*.5+.5);}
float balls(vec3 p){float s=1.;for(int i=0;i<${SN};i++){vec4 b=uS[i];if(b.w<=0.)continue;vec3 o=b.xyz-p;float t=dot(o,uSun);if(t>-b.w){float d=length(o-uSun*t);s=min(s,smoothstep(b.w*.72,b.w*1.12+max(0.,t)*.10,d));}}return s;}
vec3 dustCol(vec3 p,vec3 n,vec3 V,float sh,float ao,float grain){float nl=max(0.,dot(n,uSun)),wr=max(0.,(dot(n,uSun)+.4)/1.4);vec3 c=uDust*(.90+.16*grain);return c*(uSunC*mix(nl,wr,.55)*mix(.06,1.,sh)*.62+amb(n)*ao*.72+pool(p,n)*.8);}
vec3 enamel(vec3 c,vec3 n,vec3 V,float sh,float ao,float gold){float nl=max(0.,dot(n,uSun));vec3 r=reflect(-V,n);float fr=.045+.955*pow(1.-max(0.,dot(n,V)),5.),sp=max(0.,dot(r,uSun));vec3 lit=uSunC*nl*mix(.05,1.,sh);float fl=smoothstep(.95,.995,n.y);vec3 sk=min(sky(r),vec3(mix(9.,.75,fl)));/* flat floor never mirrors the sun: a white patch looks like dust */
 vec3 e=c*(lit*.72+amb(n)*ao*.95)+sk*fr*mix(.55,1.,sh)*ao+vec3(1.,.9,.7)*(pow(sp,70.)*1.1+pow(sp,700.)*3.)*sh*(1.-.96*fl);
 vec3 g=vec3(1.,.55,.10)*(sky(r)*1.1*ao+lit*.42+amb(n)*.45*ao)+vec3(1.,.74,.36)*pow(sp,34.)*sh*1.1;return mix(e,g,gold);}
`;
const V=`varying vec3 vW,vN,vC;varying float vG;`;
// toys: plain shiny things with a colour per corner. gold: colour attribute alpha below .5
export function toyMat(o={}){return new C.ShaderMaterial({uniforms:{...U,uF:{value:o.flash||0},uWarn:{value:0}},side:o.side??C.FrontSide,vertexShader:`attribute vec4 tint;${V}
void main(){vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
vec4 w=modelMatrix*p;vW=w.xyz;vN=mat3(modelMatrix)*n;vC=tint.rgb;vG=1.-tint.a;
#ifdef USE_INSTANCING_COLOR
vC*=instanceColor;
#endif
gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:LOOK+`uniform float uF,uWarn;${V}
void main(){vec3 vCC=mix(vC,vec3(1.,.13,.10),uWarn);vec3 n=normalize(vN),v=normalize(cameraPosition-vW);if(!gl_FrontFacing)n=-n;vec3 c=enamel(vCC,n,v,1.,.55+.45*clamp(n.y*.5+.75,0.,1.),step(.5,vG));c+=vCC*(uF+uWarn*.45+pool(vW,n)*.8);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})}
const cc=new C.Color();
// paints a geometry in one colour, so many pieces can become one mesh
export function paint(g,col,gold=0,m){if(m)g.applyMatrix4(m);cc.set(col);const n=g.attributes.position.count,a=new Float32Array(n*4);for(let i=0;i<n;i++)a.set([cc.r,cc.g,cc.b,gold?0:1],i*4);g.setAttribute('tint',new C.BufferAttribute(a,4));g.deleteAttribute('uv');return g}
export function merge(l){l=l.map(g=>g.index?g.toNonIndexed():g);const o=new C.BufferGeometry();for(const k of ['position','normal','tint']){const s=l[0].attributes[k].itemSize,a=new Float32Array(l.reduce((t,g)=>t+g.attributes[k].count*s,0));let i=0;for(const g of l){a.set(g.attributes[k].array,i);i+=g.attributes[k].array.length}o.setAttribute(k,new C.BufferAttribute(a,s))}return o}
export const at=(x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>new C.Matrix4().compose(new C.Vector3(x,y,z),new C.Quaternion().setFromEuler(new C.Euler(rx,ry,rz)),new C.Vector3(sx,sy,sz));
