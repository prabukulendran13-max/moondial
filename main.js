import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import * as W from './world.js';
import * as MD from './models.js';
import * as A from './audio.js';
import {VERSION} from './version.js';
import {SUITS,oldRankXP,TIPS,RANKS,rankXP,UPS,JOBS,RELICS,FINISHES,DAYS,WAKE,HARD} from './data.js';
const $=i=>document.getElementById(i),{clamp,ss,U}=W,V3=THREE.Vector3,lerp=(a,b,t)=>a+(b-a)*t,fmt=n=>'$'+Math.floor(n).toLocaleString('en-US');
const touch=matchMedia('(pointer:coarse)').matches,low=touch,buzz=n=>{try{navigator.vibrate?.(n)}catch{}},calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const GD=touch?2.5:1.85; // how far ahead the broom lands
const LX=0,LZ=58;

/* ---- state and saving ---- */
const KEY='moondial1',fresh=()=>({money:0,xp:0,up:{},st:{},jobs:[],relics:[],day:0,awake:[0,0,0,0,0,0,0],load:0,fin:0,seen:0,tut:0,tips:[],look:1,smooth:0,suit:0,v:2});

// never trust a save: anything missing, broken or out of range falls back to a safe value
function tidy(j){const s=fresh(),num=(v,d,a,b)=>typeof v==='number'&&isFinite(v)?Math.min(b,Math.max(a,v)):d,ints=(a,n)=>Array.isArray(a)?[...new Set(a)].filter(i=>Number.isInteger(i)&&i>=0&&i<n):[];
 s.money=num(j.money,0,0,1e12);s.xp=num(j.xp,0,0,1e9);s.suit=Math.floor(num(j.suit,0,0,SUITS.length-1));
 // saves from before the longer climb keep the rank they had
 if(j.v===undefined&&s.xp>oldRankXP(5)){let r=5;while(r<RANKS.length-1&&s.xp>=oldRankXP(r+1))r++;const f=clamp((s.xp-oldRankXP(r))/(oldRankXP(r+1)-oldRankXP(r)),0,.99);s.xp=Math.round(rankXP(r)+f*(rankXP(r+1)-rankXP(r)))}
s.day=Math.floor(num(j.day,0,0,9999));s.fin=Math.floor(num(j.fin,0,0,FINISHES.length-1));s.seen=j.seen?1:0;s.look=num(j.look,1,.5,2);s.smooth=j.smooth?1:0;s.jobs=ints(j.jobs,JOBS.length);s.relics=ints(j.relics,RELICS.length);
 for(const u of UPS){const v=Math.floor(num(j.up?.[u.id],0,0,u.c.length));if(v)s.up[u.id]=v}for(const k in j.st||{})if(/^[a-z]+$/.test(k))s.st[k]=num(j.st[k],0,0,1e12);if(Array.isArray(j.awake)&&j.awake.length===7)s.awake=j.awake.map(v=>v?1:0);
 s.load=num(j.load,0,0,[40,80,160,320,650,1300,2600][s.up.tank||0]);s.tips=Array.isArray(j.tips)?j.tips.filter(t=>TIPS[t]):[];s.tut=j.tut===undefined?(s.st.woken?6:0):Math.floor(num(j.tut,0,0,6));return s}
let S=fresh(),mask=null;
try{const j=JSON.parse(localStorage.getItem(KEY));if(j&&typeof j==='object'&&!Array.isArray(j)){mask=typeof j.mask==='string'?j.mask:null;S=tidy(j)}}catch{}
const up=k=>S.up[k]||0,st=(k,v)=>{S.st[k]=(S.st[k]||0)+v};
const D=()=>DAYS[S.day%4],grit=()=>up('grit'),cap=()=>[40,80,160,320,650,1300,2600][up('tank')],woken=()=>S.awake.reduce((a,b)=>a+b,0);
const built={};// late-game builds that stand on the rim, by upgrade id
const price=()=>1.5*Math.pow(1.2,up('price'))*(1+.02*S.relics.length)*(1+.15*woken())*(1+.8*S.day)*(1+.1*Object.keys(built).length);
const rankOf=x=>{let r=0;while(r<RANKS.length-1&&x>=rankXP(r+1))r++;return r};
let wiped=false;
function save(){if(wiped||!ready)return;const n=256,b=new Uint8Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){let s=0;for(let y=0;y<4;y++)for(let x=0;x<4;x++)s+=W.dust[(j*4+y)*W.N+i*4+x];b[j*n+i]=s/16}
 let o='';for(let i=0;i<b.length;){let v=b[i]>>4,k=1;while(i+k<b.length&&b[i+k]>>4===v&&k<4095)k++;o+=v.toString(16)+k.toString(36)+'.';i+=k}try{localStorage.setItem(KEY,JSON.stringify({...S,mask:o}))}catch{}}
function restore(o){const n=256,b=new Uint8Array(n*n).fill(255);let p=0;for(const t of o.split('.')){if(!t)continue;const v=parseInt(t[0],16)*17,k=parseInt(t.slice(1),36);if(!(v>=0)||!(k>0)||p+k>b.length)break;b.fill(v,p,p+k);p+=k}
 W.left.fill(0);for(let k=0;k<W.dust.length;k++){const s=W.sect[k];if(s>6)continue;const v=b[(k/W.N>>2)*n+((k%W.N)>>2)];W.dust[k]=v;W.left[s]+=v}W.tex.dust.needsUpdate=true}

/* ---- renderer ---- */
let ready=false,playing=false,time=0;
const rend=new THREE.WebGLRenderer({canvas:$('view'),powerPreference:'high-performance',antialias:false});
rend.shadowMap.enabled=true;rend.shadowMap.type=THREE.PCFSoftShadowMap;rend.toneMapping=THREE.ACESFilmicToneMapping;rend.toneMappingExposure=1.05;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(72,1,.05,4000);cam.rotation.order='YXZ';scene.add(cam);
const comp=new EffectComposer(rend,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:low?2:4}));comp.addPass(new RenderPass(scene,cam));const bloom=new UnrealBloomPass(new THREE.Vector2(4,4),.38,.55,1);comp.addPass(bloom);comp.addPass(new OutputPass());
let pr=Math.min(devicePixelRatio||1,low?1.6:1.75);
// Opened from the Home Screen, an iPhone can report a page that is too short by exactly the height of its status bar. That left a
// dead strip along the bottom. The picture is drawn to the true height; the buttons stay inside the height the phone reported.
let vw=0,vh=0;
function fullH(){const w=innerWidth||1,h=innerHeight||1,a=Math.min(screen.width,screen.height),b=Math.max(screen.width,screen.height),s=w<h?b:a;return navigator.standalone===true&&w===(w<h?a:b)&&s>h&&s-h<120?s:h}
function size(){const w=innerWidth||1,h=fullH(),r=document.documentElement.style;vw=innerWidth;vh=innerHeight;r.setProperty('--full',h+'px');r.setProperty('--page',(innerHeight||1)+'px');rend.setPixelRatio(pr);rend.setSize(w,h,false);comp.setPixelRatio(pr);comp.setSize(w,h);cam.aspect=w/h;cam.fov=w<h?80:touch?64:72;cam.updateProjectionMatrix()}addEventListener('resize',size);size();
const sun=new THREE.DirectionalLight('#fff',10);sun.castShadow=true;sun.shadow.mapSize.setScalar(low?1024:2048);Object.assign(sun.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:1,far:220});sun.shadow.normalBias=.05;sun.shadow.bias=-.0004;scene.add(sun,sun.target);
const earthL=new THREE.DirectionalLight('#9cc4ff',.5);earthL.position.copy(U.uEarthDir.value).multiplyScalar(50);scene.add(earthL);
const lamp=new THREE.SpotLight('#fff1dc',0,38,.62,.7,1.1);lamp.position.set(.1,.3,-1.4);lamp.target.position.set(0,-.6,-6);cam.add(lamp,lamp.target);
const pmrem=new THREE.PMREMGenerator(rend);let env;
function setDay(){const d=D();U.uSun.value.set(...d.sun).normalize();U.uSunI.value=d.i;sun.intensity=d.i;sun.visible=d.i>0;sun.color.set(d.col);earthL.intensity=d.earth;hard();env?.dispose();env=pmrem.fromScene(W.envScene(d),0,.1,100);scene.environment=env.texture;scene.environmentIntensity=d.amb}
const hard=()=>{for(let s=0;s<7;s++)U.uHard.value[s]=W.HARDBASE[s]+Math.min(S.day,2)>grit()?1:0};
const setSuit=()=>MD.M.suit.color.set(SUITS[S.suit][1]);
function setFinish(){setSuit();const c=new THREE.Color(FINISHES[S.fin][1]);U.uInlay.value.copy(c);orr.userData.light.color.copy(c);orr.userData.beam.material.color.copy(c);if(built.halo)built.halo.userData.own.color.copy(c).multiplyScalar(1.5)}

/* ---- things in the world ---- */
let orr,land,rov,tools;const mono=[],drones=[],solids=[],shelf=[];
function place(){land=MD.bake(MD.lander());land.position.set(LX,W.height(LX,LZ),LZ);scene.add(land);solids.push({x:0,z:LZ,r:3.75},{x:0,z:LZ-5.2,r:1.95});for(let i=0;i<4;i++){const a=(i+.5)/4*Math.PI*2;solids.push({x:Math.sin(a)*4.3,z:LZ+Math.cos(a)*4.3,r:.6})}
 orr=MD.bake(MD.orrery());scene.add(orr);solids.push({x:0,z:0,r:3.4});scene.add(MD.curb().parent);
 for(let i=0;i<6;i++){const m=MD.bake(MD.monolith(i)),a=i/6*Math.PI*2;m.position.set(Math.sin(a)*38,-6.4,Math.cos(a)*38);m.rotation.y=a;scene.add(m);mono.push(m)}
 for(let i=0;i<24;i++){const a=(i<12?-1:1)*(.75+(i%12)*.145),r=11,x=Math.sin(a)*r,z=LZ+Math.cos(a)*r,p=new THREE.Group();p.position.set(x,W.height(x,z)-.05,z);p.rotation.y=a+Math.PI;scene.add(p);shelf.push(p);solids.push({x,z,r:.5})}scene.add(MD.plinths(shelf.map(p=>[p.position.x,p.position.y,p.position.z,p.rotation.y])));
 rov=MD.bake(MD.rover());rov.visible=false;scene.add(rov);tools=MD.bake(MD.tools());cam.add(tools);solids.push(...W.rocks);for(const i of S.relics)display(i)}
function display(i){const r=MD.bake(MD.relic(RELICS[i][2],i));r.position.y=.88;r.scale.setScalar(.9);shelf[i].add(r);shelf[i].userData.r=r}
// buried relics for today
let buried=[];
function bury(){buried.forEach(b=>scene.remove(b.g));buried=[];if(S.day>2)return;W.reseed(555+S.day*97);for(let i=S.day*8;i<S.day*8+8;i++){const a=((i%8)*.785+W.rnd()*.6),r=12+W.rnd()*21,x=Math.sin(a)*r,z=Math.cos(a)*r;if(S.relics.includes(i))continue;const g=MD.bake(MD.relic(RELICS[i][2],i));g.position.set(x,.02,z);g.scale.setScalar(1.25);g.visible=false;scene.add(g);buried.push({i,g,x,z,up:0})}}
function addDrone(){const g=MD.bake(MD.drone());g.position.set(LX+3+drones.length,1,LZ-8);scene.add(g);drones.push({g,x:g.position.x,z:g.position.z,t:null,ph:drones.length*1.7})}

/* ---- dust particles: no air, so every grain flies a clean arc ---- */
const PN=low?900:2400,pp=new Float32Array(PN*3),pv=new Float32Array(PN*3),pl=new Float32Array(PN),ps=new Float32Array(PN),pull=new Uint8Array(PN);let pi=0;pp.fill(-99);
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pp,3));pg.setAttribute('a',new THREE.BufferAttribute(ps,1));
const pm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{k:{value:1},h:{value:900}},vertexShader:'attribute float a;varying float o;uniform float h;void main(){vec4 m=modelViewMatrix*vec4(position,1.);o=a;gl_Position=projectionMatrix*m;gl_PointSize=clamp(h*(.012+.03*fract(a*91.7))/max(.4,-m.z),1.,26.);}',fragmentShader:'varying float o;uniform float k;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(vec3(.42,.40,.375)*k*(1.1-gl_PointCoord.y*.6),smoothstep(.5,.1,d)*min(1.,o*2.)*.8);}'});
const pts=new THREE.Points(pg,pm);pts.frustumCulled=false;scene.add(pts);
function puff(x,y,z,vx,vy,vz,sp,life=1.6,pl_=0){const i=pi;pi=(pi+1)%PN;pp[i*3]=x;pp[i*3+1]=y;pp[i*3+2]=z;pv[i*3]=vx+(Math.random()-.5)*sp;pv[i*3+1]=vy+Math.random()*sp*.5;pv[i*3+2]=vz+(Math.random()-.5)*sp;pl[i]=life*(.6+Math.random()*.6);pull[i]=pl_}
const noz=new V3();
function particles(dt){for(let i=0;i<PN;i++){if(pl[i]<=0)continue;pl[i]-=dt;const k=i*3;if(pull[i]){const dx=noz.x-pp[k],dy=noz.y-pp[k+1],dz=noz.z-pp[k+2],d=Math.hypot(dx,dy,dz)+.01;if(d<.3)pl[i]=0;const f=30*dt/d;pv[k]=pv[k]*.94+dx*f;pv[k+1]=pv[k+1]*.94+dy*f;pv[k+2]=pv[k+2]*.94+dz*f}else pv[k+1]-=1.62*dt;
  pp[k]+=pv[k]*dt;pp[k+1]+=pv[k+1]*dt;pp[k+2]+=pv[k+2]*dt;if(!pull[i]&&pp[k+1]<.02)pl[i]=0;ps[i]=Math.max(0,pl[i]);if(pl[i]<=0)pp[k+1]=-99}pg.attributes.position.needsUpdate=pg.attributes.a.needsUpdate=true;pm.uniforms.k.value=S.day%4===3?.3:1;pm.uniforms.h.value=fullH()*pr}
// footprints and wheel tracks
const FN=420,feet=new THREE.InstancedMesh(new THREE.CircleGeometry(1,14).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#000',transparent:true,opacity:.34,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),FN),fo=new THREE.Object3D(),fd=[];let fi=0,fc=0;feet.frustumCulled=false;feet.count=FN;scene.add(feet);fo.scale.setScalar(0);fo.updateMatrix();for(let i=0;i<FN;i++)feet.setMatrixAt(i,fo.matrix);
function print(x,z,yaw,w,l){const c=W.cell(x,z),r=Math.hypot(x,z);if(r<47&&(c<0||W.dust[c]<150))return;fo.position.set(x,W.height(x,z)+.02,z);fo.rotation.set(0,yaw,0);fo.scale.set(w,1,l);fo.updateMatrix();feet.setMatrixAt(fi,fo.matrix);fd[fi]=[x,z,r];fi=(fi+1)%FN;feet.instanceMatrix.needsUpdate=true}
function feetFade(){for(let n=0;n<24;n++){fc=(fc+1)%FN;const f=fd[fc];if(f&&f[2]<46&&W.dust[W.cell(f[0],f[1])]<150){fo.scale.setScalar(0);fo.updateMatrix();feet.setMatrixAt(fc,fo.matrix);fd[fc]=null;feet.instanceMatrix.needsUpdate=true}}}

/* ---- input ---- */
const K={},P={x:3.2,z:41.5,y:1,vx:0,vy:0,vz:0,yaw:.07,pitch:touch?-.16:-.05,ground:true,fuel:1,air:0,bob:0,tool:1,driving:false,lamp:false};let auto=true,use=false,locked=false,drag=false,jx=0,jy=0;
const tv={look:0,walk:0,sold:0,bought:0,shop:0};
const look=(dx,dy,s=.0022)=>{s*=S.look;tv.look+=(Math.abs(dx)+Math.abs(dy))*s;P.yaw-=dx*s;P.pitch=clamp(P.pitch-dy*s,-1.45,1.45)};
const cv=$('view');
addEventListener('keydown',e=>{if(!playing)return;if(e.code==='Tab'||e.code==='Space')e.preventDefault();if(e.repeat)return;if($('shop').open){if(e.code==='KeyB'||e.code==='Tab'){e.preventDefault();closeShop()}return}K[e.code]=1;press(e.code)});
addEventListener('keyup',e=>{K[e.code]=0});const letGo=()=>{for(const k in K)K[k]=0;use=false;dropThumbs()};let dropThumbs=()=>{};addEventListener('blur',letGo);addEventListener('pointerdown',()=>A.wakeUp(),true);
function grab(){try{const p=cv.requestPointerLock?.();p?.catch?.(()=>{})}catch{}}
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===cv;if(!locked)use=false});
cv.addEventListener('mousedown',e=>{if(!playing||touch)return;if(!locked&&!drag)grab();drag=true;if(e.button===0)use=true});
addEventListener('mouseup',()=>{use=false;drag=false});addEventListener('mousemove',e=>{if(playing&&(locked||drag)&&Math.abs(e.movementX)<400)look(e.movementX,e.movementY)});
// iPhone: no magnifier, text selection or callout when a thumb rests on the screen
for(const t of ['touchstart','touchmove'])$('hud').parentElement.addEventListener(t,e=>{if(playing&&!e.target.closest('dialog,button'))e.preventDefault()},{passive:false});for(const t of ['selectstart','contextmenu'])addEventListener(t,e=>{if(!e.target.closest?.('textarea'))e.preventDefault()});
cv.addEventListener('contextmenu',e=>e.preventDefault());addEventListener('wheel',e=>{if(playing&&!$('shop').open)swap()},{passive:true});
// phones: left thumb walks (the stick appears where you press), right thumb looks, sweeping is automatic
if(touch){document.documentElement.classList.add('touch');const s=$('stick'),b=s.firstElementChild,ids=new Map(),home=()=>{jx=jy=0;b.style.transform='';s.style.cssText=''};
 cv.addEventListener('pointerdown',e=>{if(!playing)return;try{cv.setPointerCapture(e.pointerId)}catch{}const left=e.clientX<innerWidth*.48&&e.clientY>innerHeight*.3&&![...ids.values()].some(q=>q.left);ids.set(e.pointerId,{left,x:e.clientX,y:e.clientY,l:clamp(e.clientX-6,18,52)});if(left){const h=$('hud').getBoundingClientRect();s.style.cssText=`left:${e.clientX-h.left-62}px;top:${e.clientY-h.top-62}px;bottom:auto`}});
 cv.addEventListener('pointermove',e=>{const q=ids.get(e.pointerId);if(!q||!playing)return;const dx=e.clientX-q.x,dy=e.clientY-q.y;if(q.left){// a thumb that starts beside the edge of the screen has less room to go left
  const x=dx/(dx<0?q.l:52),y=dy/52,l=Math.max(1,Math.hypot(x,y));jx=x/l;jy=y/l;b.style.transform=`translate(${jx*40}px,${jy*40}px)`}else{look(dx,dy,.0052);q.x=e.clientX;q.y=e.clientY}});
 const end=e=>{const q=ids.get(e.pointerId);ids.delete(e.pointerId);if(q?.left)home()};dropThumbs=()=>{ids.clear();home()};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
 document.querySelectorAll('#acts button').forEach(q=>{const k=q.dataset.k,off=()=>{K[k]=0};q.onpointerdown=e=>{e.preventDefault();if(k==='auto'){auto=!auto;toast(auto?'Sweeping by itself':'Sweeping paused')}else if(k==='swap')swap();else{K[k]=1;press(k)}const u=k==='Space'?'jet':q.dataset.u;if(u!=='jet')newBtn.delete(u);if(tips[0]===u){tips.shift();tipOn=false}};q.onpointerup=q.onpointercancel=q.onpointerleave=off});
 setTimeout(()=>{tapOn($('shopb'),openShop);tapOn($('ctx'),interact)});document.addEventListener('gesturestart',e=>e.preventDefault())}
function applyGfx(){if(S.smooth){pr=Math.min(devicePixelRatio||1,1);bloom.enabled=false;sun.castShadow=false}else{pr=Math.min(devicePixelRatio||1,low?1.6:1.75);bloom.enabled=true;sun.castShadow=true;slow=0}size()}
const swap=()=>{if(up('vac')){P.tool=3-P.tool;A.tone(520,.06,.05,'triangle')}};
function press(c){if(c==='Digit1')P.tool=1;if(c==='Digit2'&&up('vac'))P.tool=2;if(c==='KeyB'||c==='Tab')openShop();if(c==='KeyL'&&up('lamp'))P.lamp=!P.lamp;if(c==='KeyM')toast(A.mute()?'Sound on':'Sound off');
 if(c==='KeyF')fire();if(c==='KeyQ')thump();if(c==='KeyE')interact()}

/* ---- coach: the tutorial, then one tip for each new thing ---- */
const newBtn=new Map(),tips=[];let tipOn=false,tipT=0;// newBtn: buttons shown in orange, and until when
// Phones send no click for a second finger, so while one thumb walks, buttons must act on the touch itself.
function tapOn(e,fn){e.onclick=fn;e.addEventListener('touchend',v=>{if(!v.cancelable)return;v.preventDefault();const t=v.changedTouches[0],r=e.getBoundingClientRect();if(t.clientX>r.left-12&&t.clientX<r.right+12&&t.clientY>r.top-12&&t.clientY<r.bottom+12)fn(v)},{passive:false})}
const TUT=[{t:'Look around',d:touch?'Put a finger on the right half of the screen and slide it.':'Click the view, then move the mouse.',g:'look',p:()=>tv.look/1.3},
 {t:'Walk',d:touch?'Put a finger on the left half of the screen, slide it up and hold.':'Hold W to walk. A, S and D work too.',g:'walk',p:()=>tv.walk/5},
 {t:'Sweep up dust',d:touch?'Walk over the grey dust. Your broom sweeps by itself and fills your tank.':'Hold the left mouse button and walk over the grey dust until your tank is full.',p:()=>tv.sold?1:S.load/(cap()*.97)},
 {t:'Sell your dust',d:'Your tank is full. Follow the orange arrow to the hopper beside your lander.',flag:1,p:()=>tv.sold?1:0},
 {t:'Buy your first upgrade',d:touch?'Tap the orange Shop button and buy the Wider brush.':'Press B and buy the Wider brush.',flag:1,p:()=>tv.bought||(tv.shop&&!$('shop').open&&(S.st.bought||!shopReady()))?1:0},
 {t:'Now wake the dial',d:'Clear a whole section of the map and it lights up. Start with the light grey ones. Dark ones need harder bristles from the shop.',ok:'Got it'}];
let coachKey='';
function coach(){const h=$('hud'),c=$('coach');let q=null;if(tipOn&&time-tipT>14){tips.shift();tipOn=false}if(S.tut<TUT.length){q=TUT[S.tut];if(q.p&&q.p()>=1){S.tut++;tv.look=tv.walk=0;A.coin();buzz(30);save();q=TUT[S.tut]}}else if(tips.length&&(tipOn||($('big').hidden&&$('toast').hidden&&!$('cards').children.length))&&(tipOn||(tipT=time,tipOn=true)))q=TIPS[tips[0]]&&{t:TIPS[tips[0]][0],d:touch?TIPS[tips[0]][1]:TIPS[tips[0]][2]||TIPS[tips[0]][1],ok:'Got it',tip:1};
 h.dataset.tut=S.tut;h.classList.toggle('coached',!!q);h.classList.toggle('ask',!!q?.ok);c.hidden=!q;const g=q?.g&&touch?q.g:'';if($('ghost').className!==g)$('ghost').className=g;if(!q){coachKey='';return}
 const k=S.tut+q.t;if(k!==coachKey){coachKey=k;$('ct').textContent=q.t;$('cd').textContent=q.d;$('cok').hidden=!q.ok;$('cok').textContent=q.ok||'';$('cskip').hidden=!!q.tip||S.tut>=TUT.length-1;$('cstep').textContent=q.tip?'New':`Step ${S.tut+1} of ${TUT.length}`;}
 $('cbar').parentElement.hidden=!q.p||!!q.flag;if(q.p)$('cbar').style.width=clamp(q.p())*100+'%'}
function learned(id){if(TIPS[id]&&!S.tips.includes(id)){S.tips.push(id);tips.push(id)}if(up(id)===1&&['vac','jet','thump'].includes(id))newBtn.set(id,time+60)}
tapOn($('cok'),()=>{if(S.tut<TUT.length){S.tut=TUT.length;S.money+=50;A.buy();card('Training done','A $50 bonus to get you going')}else{tips.shift();tipOn=false}save();coach()});
tapOn($('cskip'),()=>{S.tut=TUT.length;save();coach()});

/* ---- messages ---- */
let tt,bt,bigT=0;function toast(s,ms=2600){if(S.tut<TUT.length)return;$('toast').textContent=s;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,ms)}
function big(s,ms=5500){$('big').textContent=s;$('big').hidden=false;$('hud').classList.add('loud');bigT=performance.now()+ms;clearTimeout(bt);bt=setTimeout(()=>{$('big').hidden=true;$('hud').classList.remove('loud')},ms)}
// Hides the oldest cards when the stack of messages would cover a button or the tank. Measured, so it holds on every screen.
let fitKey='';
function fit(){if(!touch)return;const c=[...$('cards').children],key=[c.length,c.length&&c[c.length-1].textContent,$('big').hidden||$('big').textContent,$('way').hidden,$('toast').hidden,innerWidth,innerHeight,P.driving].join();if(key===fitKey)return;fitKey=key;
 const low=[...document.querySelectorAll('#acts button,#tankbox,#ctx')].map(e=>e.getBoundingClientRect()).filter(r=>r.width);for(const d of c)d.className='';
 for(const d of c){const over=c.some(e=>{const a=e.getBoundingClientRect();return a.width&&low.some(r=>a.right>r.left&&a.left<r.right&&a.bottom>r.top-4&&a.top<r.bottom)});if(!over)break;d.className='off'}}
function card(a,b){const d=document.createElement('div'),t=document.createElement('b');t.textContent=a;d.append(t,b);$('cards').append(d);while($('cards').children.length>(touch?2:4))$('cards').firstChild.remove();setTimeout(()=>d.remove(),5000)}

/* ---- earning ---- */
function xp(n){const a=rankOf(S.xp);S.xp+=n;const b=rankOf(S.xp);if(b>a){A.buy();const news=[...UPS.filter(u=>u.r===b).map(u=>u.n),...FINISHES.filter(f=>f[2]===b).map(f=>f[0]+' for the dial'),...SUITS.filter(f=>f[2]===b).map(f=>f[0]+' suit')];card('Promoted: '+RANKS[b],news.length?'New in the shop: '+news.join(', '):'Higher upgrade levels unlocked')}}
function earn(kg,src){const m=kg*price();S.money+=m;if(src)st(src+'kg',kg);st('sales',m);return m}
function collect(kg){st('kg',kg);xp(kg*.5)}
// jobs you can do now: not done, and you own what they need
const open=n=>JOBS.map((j,i)=>[j,i]).filter(([j,i])=>!S.jobs.includes(i)&&(!j.u||up(j.u))).slice(0,n);
function jobs(){const mult=1+.5*up('bonus');S.st.relics=S.relics.length;open(5).forEach(([j,i])=>{if((S.st[j.k]||0)>=j.t){S.jobs.push(i);const p=j.pay*mult;S.money+=p;xp(j.pay*.5);A.coin();card('Job done: '+j.n,'Paid '+fmt(p))}})}
let ending=-1,endT=0;
const spare=()=>S.st.woken?.10:.25;
function sections(dt){for(let s=0;s<7;s++)if(!S.awake[s]&&ending<0&&W.left[s]<W.full[s]*spare()){ending=s;endT=0}
 if(ending>=0){endT+=dt;const kg=W.dissolve(ending,Math.max(3,dt*220|0));if(kg){earn(kg);collect(kg)}if(endT>1.3){while(W.left[ending]>0)W.dissolve(ending,255);S.awake[ending]=1;st('woken',1);const b=150*(1+S.day)*woken();S.money+=b;xp(160+40*S.day);A.wake();buzz([40,60,40,60,200]);big(WAKE[Math.min(6,woken()-1)]);card('Section awake','Bonus '+fmt(b)+', dust price up 15%');U.uWave.value.set(0,1.4,0,0);ending=-1;save()}}}
let selling=0;
function sell(dt){const n=Math.hypot(P.x-LX,P.z-(LZ-5.2))<5.6;if(n&&S.load>0&&!P.driving){const k=Math.min(S.load,Math.max(cap()*dt*.9,.3));S.load-=k;if(S.load<.01)S.load=0;selling+=earn(k);const y=land.position.y;for(let i=0;i<3;i++){const t=.9;puff(P.x,P.y-.5,P.z,(LX-P.x)/t,(y+1.6-P.y+.5)/t+.75,(LZ-5.2-P.z)/t,.35,.9)}if(Math.random()<.3)A.tone(700+Math.random()*500,.05,.025,'triangle')}
 else if(selling>0){if(selling>Math.max(1,price()*cap()*.03))toast('Sold for '+fmt(selling));if(selling>1){A.coin();S.st.sold=(S.st.sold||0)+1;tv.sold=1}selling=0}return n}
const shots=[];
function fire(){if(!up('cannon')||P.driving)return;if(S.load<1){toast('Tank is empty');A.nope();return}const m=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.3,6,14),MD.M.trim),tx=LX,tz=LZ-5.2,d=Math.hypot(tx-P.x,tz-P.z),T=1.6+d*.035;m.castShadow=true;scene.add(m);const o=new V3(P.x,P.y-.2,P.z);shots.push({m,t:0,T,o,v:new V3((tx-o.x)/T,(land.position.y+1.4-o.y)/T+.81*T,(tz-o.z)/T),kg:S.load});S.load=0;st('shots',1);A.tone(180,.5,.3,'sawtooth',.004,50);kick=.09;for(let i=0;i<30;i++)puff(P.x,P.y-1.2,P.z,0,.6,0,3)}
let kick=0,cool=0,wave=null;
function thump(){if(!up('thump')||P.driving)return;if(cool>0){A.nope();return}cool=7-up('thump');wave={x:P.x,z:P.z,r:.5,R:3.2+up('thump')*1.7};st('thumps',1);A.thump();buzz(60);kick=.16}
function interact(){if(P.driving){P.driving=false;const s=Math.sin(R.yaw),c=Math.cos(R.yaw);// step out on a side that is not blocked: left, right, behind, in front
 const side=[[-c*1.8,s*1.8],[c*1.8,-s*1.8],[s*2.2,c*2.2],[-s*2.2,-c*2.2]],o=side.find(([x,z])=>{const q={x:R.x+x,z:R.z+z};collide(q,.35);return Math.hypot(q.x-R.x-x,q.z-R.z-z)<.01})||side[0];P.x=R.x+o[0];P.z=R.z+o[1];P.y=W.height(P.x,P.z)+1.65;P.yaw=R.yaw;return}if(woken()===7&&Math.hypot(P.x,P.z)<7)return turnDial();if(up('rover')&&Math.hypot(P.x-R.x,P.z-R.z)<3.2){P.driving=true;P.yaw=0;P.pitch=-.05}}
let turning=false;function turnDial(){if(turning)return;turning=true;A.wake();$('fade').style.opacity=1;setTimeout(()=>{S.day++;st('days',1);S.awake=[0,0,0,0,0,0,0];W.fill();setDay();bury();P.x=3;P.z=48.3;P.yaw=.06;P.pitch=-.03;$('fade').style.opacity=0;P.lamp=S.day%4===3&&up('lamp')>0;big(`${D().n}. The dust has come back, and it is worth more now.`+(S.day%4!==3?'':P.lamp?' Your lamp is on.':' You need the helmet lamp from the shop.'),7000);turning=false;save()},1700)}

/* ---- movement ---- */
function collide(o,rad){for(const s of solids){const dx=o.x-s.x,dz=o.z-s.z,d=Math.hypot(dx,dz),m=s.r+rad;if(d<m&&d>.001){o.x=s.x+dx/d*m;o.z=s.z+dz/d*m}}for(let i=0;i<6;i++)if(S.awake[i]){const x=mono[i].position.x,z=mono[i].position.z,dx=o.x-x,dz=o.z-z,d=Math.hypot(dx,dz),m=.7+rad;if(d<m&&d>.001){o.x=x+dx/d*m;o.z=z+dz/d*m}}const r=Math.hypot(o.x,o.z);if(r>74){o.x*=74/r;o.z*=74/r}}
let stepD=0,foot=1,flyHint=0;
function walk(dt){const f=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)-jy,r=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+jx,l=Math.max(1,Math.hypot(f,r)),sp=(3.3+up('boots')*.75)*(K.ShiftLeft||K.ShiftRight?1.45:1),s=Math.sin(P.yaw),c=Math.cos(P.yaw),tx=(-s*f+c*r)/l*sp,tz=(-c*f-s*r)/l*sp,k=1-Math.exp(-dt*(P.ground?9:1.6));
 P.vx=lerp(P.vx,tx,k);P.vz=lerp(P.vz,tz,k);const ox=P.x,oz=P.z;P.x+=P.vx*dt;P.z+=P.vz*dt;if(up('rover')&&P.y-1.65<R.y+1.3){const dx=P.x-R.x,dz=P.z-R.z,d=Math.hypot(dx,dz);if(d<1.6&&d>.001){P.x=R.x+dx/d*1.6;P.z=R.z+dz/d*1.6}}collide(P,.35);const g=W.height(P.x,P.z)+1.65;
 if(P.ground&&K.Space){P.vy=2.35+up('boots')*.22;P.ground=false;P.air=0;for(let i=0;i<14;i++)puff(P.x,g-1.6,P.z,0,.3,0,1.6)}
 if(!P.ground){P.air+=dt;st('air',dt);const jet=up('jet')&&K.Space&&P.air>.28&&P.fuel>0&&P.y-g<32;if(jet){st('fly',dt);if(S.st.fly>.5)newBtn.delete('jet');P.vy=Math.min(P.vy+5.2*dt,4);P.fuel=Math.max(0,P.fuel-dt/(1.8+up('jet')*1.5));if(P.y-g<6)for(let i=0;i<3;i++)puff(P.x,g-1.55,P.z,0,.5,0,5)}A.level('jet',jet?.5:0);P.vy-=1.62*dt;P.y+=P.vy*dt;if(P.y<=g&&P.vy<=0){const v=-P.vy;P.y=g;P.vy=0;P.ground=true;if(up('jet')&&!(S.st.fly>.5)&&flyHint<3&&S.tut>=TUT.length){flyHint++;toast(touch?'Keep holding Jump to fly.':'Keep holding Space to fly.',3200)}kick=Math.min(.12,v*.03);A.step();for(let i=0;i<v*9;i++)puff(P.x,g-1.6,P.z,0,.2,0,2.2)}}
 else{A.level('jet',0);P.y=lerp(P.y,g,1-Math.exp(-dt*14));P.fuel=Math.min(1,P.fuel+dt*.45);const d=Math.hypot(P.x-ox,P.z-oz);stepD+=d;st('walk',d);tv.walk+=d;P.bob+=d*2.2;if(stepD>.85){stepD=0;foot=-foot;print(P.x+c*.13*foot,P.z-s*.13*foot,P.yaw,.075,.16);A.step();const q=W.cell(P.x,P.z);if(q>=0&&W.dust[q]>100)for(let i=0;i<4;i++)puff(P.x+c*.13*foot,g-1.58,P.z-s*.13*foot,P.vx*.35,.35,P.vz*.35,.5)}}
 kick*=Math.exp(-dt*7);const b=calm?0:Math.sin(P.bob)*.022;cam.position.set(P.x,P.y+b-kick,P.z);cam.rotation.set(P.pitch,P.yaw,calm?0:Math.cos(P.bob*.5)*.003)}
const R={x:9,z:50.5,yaw:.3,v:0,y:0,steer:0};const camP=new V3(),q1=new V3();
// where the camera sits behind the rover: closer if something tall is in the way, higher over low posts
function rovCam(a,h){const sn=Math.sin(a),cs=Math.cos(a),hit=d=>{const x=R.x+sn*d,z=R.z+cs*d;return solids.some(s=>s.r>.6&&Math.hypot(x-s.x,z-s.z)<s.r+.5)||mono.some((m,i)=>S.awake[i]&&Math.hypot(x-m.position.x,z-m.position.z)<1.4)};
 let D=6.4;while(D>3.2&&hit(D))D-=.4;const x=R.x+sn*D,z=R.z+cs*D;let up=(6.4-D)*.4;for(const s of solids)if(s.r<=.6)up=Math.max(up,1.4*(1-Math.hypot(x-s.x,z-s.z)/2.6));q1.set(x,Math.max(R.y+h+up,W.height(x,z)+.6+up),z)}
function drive(dt){const f=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)-jy,r=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+jx;if(P.driving){// hard steering slows it down, so it can turn on the spot nearly; pushing straight sideways also gets it going
  const t=Math.min(1,Math.abs(r)),w=f<-.25?Math.max(f,-1)*4:Math.max(Math.min(f,1)*9*(1-.58*t),t*3.2);R.v=lerp(R.v,w,1-Math.exp(-dt*(Math.abs(w)<Math.abs(R.v)?3:1.6)));R.steer=lerp(R.steer,r,1-Math.exp(-dt*6));R.yaw-=R.steer*dt*1.5*clamp(R.v/4,-1,1)}else R.v*=Math.exp(-dt*3);
 const s=Math.sin(R.yaw),c=Math.cos(R.yaw),d=R.v*dt;R.x-=s*d;R.z-=c*d;collide(R,1.2);const hF=W.height(R.x-s*1.2,R.z-c*1.2),hB=W.height(R.x+s*1.2,R.z+c*1.2),hL=W.height(R.x-c*.86,R.z+s*.86),hR=W.height(R.x+c*.86,R.z-s*.86);R.y=lerp(R.y,(hF+hB+hL+hR)/4,1-Math.exp(-dt*10));
 rov.position.set(R.x,R.y,R.z);rov.rotation.set(Math.atan2(hF-hB,2.4),R.yaw,Math.atan2(hR-hL,1.72)-R.steer*R.v*.006,'YXZ');const u=rov.userData;u.wh.forEach((w,i)=>{w.rotation.x-=d/.42});u.l.intensity=S.day%4>1?60:0;
 const lv=up('rover'),half=1.05+lv*.45;u.br.scale.x=half*2;u.hood.scale.y=half*2;if(P.driving&&Math.abs(R.v)>.3){st('drive',Math.abs(d));u.br.rotation.x-=dt*14;const bx=R.x-s*2.05,bz=R.z-c*2.05;let kg=0;for(let i=-lv;i<=lv;i++){const o=i/lv*(half-.55);kg+=W.clean(bx+c*o,bz-s*o,.85,60*dt,grit(),S.day).kg;resist(W.hit)}if(kg){earn(kg,'rov');collect(kg);const n=Math.min(9,kg*40|0)+1;for(let i=0;i<n;i++){const o=(Math.random()*2-1)*half;puff(bx+c*o,.35,bz-s*o,-s*R.v*.9+c*1.5*Math.sign(o),1.3,-c*R.v*.9-s*1.5*Math.sign(o),1.4)}}
  trk+=Math.abs(d);if(trk>.22){trk=0;for(const k of [-.86,.86])print(R.x+c*k+s,R.z-s*k+c,R.yaw,.12,.13)}}
 if(P.driving){A.motor(.10,46+Math.abs(R.v)*7);A.level('brush',Math.abs(R.v)>.3?.05:0);const a=R.yaw+P.yaw,h=2.9-P.pitch*3;rovCam(a,h);camP.lerp(q1,1-Math.exp(-dt*7));cam.position.copy(camP);cam.lookAt(R.x-s*2.5,R.y+1.2,R.z-c*2.5);if(!drag&&!locked)P.yaw*=Math.exp(-dt*1.5);P.x=R.x;P.z=R.z;P.y=R.y+1.65}else{camP.copy(cam.position);A.motor(0,46)}}
let trk=0,hardT=0;const told={};// said at once the first time, then only now and then: you cross the same crust many times on the way somewhere
function resist(h){if(h.hard&&hardT<=0&&!(told[h.hard]?.t>time)){const n=(told[h.hard]?.n||0)+1;told[h.hard]={n,t:time+(n<3?60:240)};hardT=6;toast(`${HARD[h.hard]} here. It comes off slowly until you have Harder bristles level ${h.hard}.`,3800);A.nope()}}

/* ---- tools ---- */
const dir=new V3();
// Where the broom touches the floor: GD metres ahead, or closer when you look down, so dust at your feet can be swept too.
let reach=GD,eye=1.65,dug=-9;// eye: how far below your eyes it lands, less when it meets the kerb (0.46 high), rising ground, or dust it is not clearing
function landing(s,c){const h=W.height(P.x,P.z);let top=0;for(const f of [-.2,.2])for(const o of [-.75,0,.75]){const x=P.x-s*(reach+f)+c*o,z=P.z-c*(reach+f)-s*o,r=Math.hypot(x,z);top=Math.max(top,r<45.7?(time-dug<.3?0:W.height(x,z)):r<46.95?.47:W.height(x,z))}return clamp(1.65-Math.max(0,top-h),.8,1.65)}
function dustAhead(s,c){cam.getWorldDirection(dir);let t=reach,dx=-s,dz=-c;if(P.tool===2){t=dir.y<-.02?Math.min((P.y-.1)/-dir.y,4+up('vac')*1.4):99;if(t>90||P.y+dir.y*t>1.2)return false;dx=dir.x;dz=dir.z}else if(P.y-W.height(P.x,P.z)>2.2)return false;const x=P.x+dx*t,z=P.z+dz*t;for(let i=-2;i<=2;i++)for(let j=-1;j<2;j++){const k=W.cell(x+c*i*.28+s*j*.3,z-s*i*.28+c*j*.3);if(k>=0&&W.dust[k]>12)return true}return false}
function toolwork(dt){const u=tools.userData;reach=lerp(reach,clamp(1.65/Math.tan(clamp(-P.pitch,.05,1.5)),1,GD),1-Math.exp(-dt*12));lamp.position.z=-1.4+(GD-reach)*.95;/* keeps the lamp off the broom when it comes close */tools.visible=!P.driving;u.brush.visible=P.tool===1;u.vac.visible=P.tool===2;const s=Math.sin(P.yaw),c=Math.cos(P.yaw);eye=lerp(eye,landing(s,c),1-Math.exp(-dt*14));let act=use&&playing&&!P.driving;if(touch&&auto&&S.tut>1&&playing&&!P.driving&&!act&&cap()-S.load>.01)act=dustAhead(s,c);if(touch&&auto&&cap()-S.load<=.01&&hardT<=0&&dustAhead(s,c)){hardT=9;if(up('cannon')||(S.st.sold||0)<4)toast(up('cannon')?'Tank full. Tap Fire to send it home.':'Tank full. Follow the arrow to your lander.',3500)}let busy=false;
 cam.getWorldDirection(dir);const sway=act?Math.sin(time*5.5)*.13:0;
 if(P.tool===1){const flat=-(Math.atan(eye/reach)-.486+P.pitch),want=act?flat:Math.max(.16-P.pitch*.25,flat+.07);u.brush.rotation.x=lerp(u.brush.rotation.x,clamp(want,-1.1,1.1),1-Math.exp(-dt*12));u.brush.rotation.y=lerp(u.brush.rotation.y,sway,1-Math.exp(-dt*14));u.brush.scale.setScalar(Math.hypot(eye,reach)/1.99);u.brush.position.y=Math.sin(P.bob)*.008+(act?Math.sin(time*46)*.003:0);u.head.scale.x=1.05+up('width')*.12}
 else{u.vac.position.set((cam.aspect<1?-.15:0)+(act?(Math.random()-.5)*.004:0),Math.sin(P.bob)*.008,act?.02:0);u.fan.rotation.z+=dt*(act?30:3)}
 let room=cap()-S.load;if(room<.5){S.load=cap();room=0}
 if(act){if(room<=.01){if(hardT<=0){hardT=5;A.nope();toast(up('cannon')?'Tank full. Press F to fire it home, or walk to the lander.':'Tank full. Sell it at the lander.')}}
  else if(P.tool===1&&P.y-W.height(P.x,P.z)<2.3){const a=P.yaw+sway,x=P.x-Math.sin(a)*reach,z=P.z-Math.cos(a)*reach,rad=.72+up('width')*.2,h=W.clean(x,z,rad,(20+up('power')*8)*dt,grit(),S.day,room);resist(h);busy=true;if(h.kg&&!h.hard)dug=time;if(h.kg){S.load+=h.kg;collect(h.kg);const n=Math.min(8,1+h.kg*70|0);for(let i=0;i<n;i++){const o=(Math.random()*2-1)*rad*.8;puff(x+c*o,.12,z-s*o,-s*1.5+c*(sway>0?-1:1),.9,-c*1.5-s*(sway>0?-1:1),1.5)}}}
  else if(P.tool===2){const reach=4+up('vac')*1.4,t=dir.y<-.02?Math.min((P.y-.1)/-dir.y,reach):reach,x=P.x+dir.x*t,z=P.z+dir.z*t,rad=1.05+up('width')*.12+up('vac')*.18,near=P.y+dir.y*t<1.2;noz.set(.24,-.27,-1.0).applyMatrix4(cam.matrixWorld);busy=true;if(near){const h=W.clean(x,z,rad,(20+up('power')*8)*dt,grit(),S.day,room);resist(h);if(h.kg){S.load+=h.kg;st('vackg',h.kg);collect(h.kg);for(let i=0;i<Math.min(10,2+h.kg*70);i++){const a=Math.random()*7,q=Math.sqrt(Math.random())*rad;puff(x+Math.cos(a)*q,.1,z+Math.sin(a)*q,0,.6,0,1,1.4,1)}}}}}
 if(up('feet')&&!P.driving&&P.ground&&room>.01&&S.tut>1){const h=W.clean(P.x,P.z,.55+up('feet')*.3,(24+up('power')*8)*dt,grit(),S.day,cap()-S.load);if(h.kg){S.load+=h.kg;collect(h.kg);if(Math.random()<.5)puff(P.x,.15,P.z,0,.8,0,1.6)}}
 if(up('autof')&&up('cannon')&&!P.driving&&S.load>=cap()*.995)fire();
 if(!P.driving)A.level('brush',busy&&P.tool===1?.16:0);A.level('vac',busy&&P.tool===2?.5:0);
 if(wave){const o=wave.r;wave.r+=dt*(wave.R+4);const room2=cap()-S.load;for(let i=0;i<26;i++){const a=i/26*6.283,x=wave.x+Math.sin(a)*wave.r,z=wave.z+Math.cos(a)*wave.r;if(room2>0){const h=W.clean(x,z,.9,30,grit()+(up('thump')>2?1:0),S.day,cap()-S.load);S.load+=h.kg;if(h.kg){collect(h.kg);puff(x,.1,z,Math.sin(a)*2.5,1.6,Math.cos(a)*2.5,1.2);puff(x,.1,z,Math.sin(a)*1.5,2.4,Math.cos(a)*1.5,1.2)}}}if(wave.r>wave.R)wave=null}
 cool=Math.max(0,cool-dt);hardT-=dt;
 for(let i=shots.length;i--;){const b=shots[i];b.t+=dt;b.m.position.copy(b.o).addScaledVector(b.v,b.t);b.m.position.y-=.81*b.t*b.t;b.m.rotation.x+=dt*4;b.m.rotation.z+=dt*2;if(b.t>=b.T){scene.remove(b.m);shots.splice(i,1);const m=earn(b.kg);S.st.sold=(S.st.sold||0)+1;toast('Cargo landed: '+fmt(m));A.coin();for(let k=0;k<30;k++)puff(LX,2.2,LZ-5.2,0,1.5,0,2.5)}}}
/* Drones work as a crew: one section at a time, side by side in lanes that follow the rings of the dial, from the rim inward. */
const LANE=1.05,canCut=s=>!S.awake[s]&&W.left[s]>0&&W.HARDBASE[s]+Math.min(S.day,2)<=grit(),laneR=(s,n)=>(s===6?8.5:45.5)-n*LANE;let crew=-1,waitTold=false;
function dirty(s,r,a){const x=Math.sin(a),z=Math.cos(a);for(let o=-1;o<2;o++){const k=W.cell((r+o*.36)*x,(r+o*.36)*z);if(k>=0&&W.sect[k]===s&&W.dust[k]>60)return true}return false}
function lane(d,s){const a0=s===6?0:s*Math.PI/3-Math.PI/6,a1=a0+(s===6?6.283:Math.PI/3);for(let n=0;n<(s===6?5:35);n++){if(drones.some(q=>q!==d&&q.j&&q.j.s===s&&q.j.n===n))continue;const r=laneR(s,n),st=.35/r;let lo=9,hi=-9,c=0;for(let a=a0+st/2;a<a1;a+=st)if(dirty(s,r,a)){c++;if(a<lo)lo=a;if(a>hi)hi=a}if(c<2)continue;
  const far=a=>Math.hypot(Math.sin(a)*r-d.x,Math.cos(a)*r-d.z),up=far(lo)<=far(hi);return{s,n,r,a:up?lo:hi,end:up?hi:lo,dir:up?1:-1,on:0}}return null}
function pick(d){const done=s=>Math.floor((1-W.left[s]/W.full[s])*4),order=[0,1,2,3,4,5,6].filter(canCut).sort((a,b)=>(b===crew)-(a===crew)||done(b)-done(a)||(a-crew+6)%7-(b-crew+6)%7);for(const s of order){const j=lane(d,s);if(j){crew=s;return j}}
 if(!order.length&&ending<0&&woken()<7&&!waitTold){waitTold=true;toast('Your drones are waiting. The dust that is left needs Harder bristles.',4500)}return null}
function droneWork(dt){while(drones.length<up('drone'))addDrone();const lv=up('dspeed'),sp=2.2+lv*1.1;drones.forEach((d,i)=>{if(d.j&&!canCut(d.j.s))d.j=null;if(!d.j&&(d.w=(d.w||0)-dt)<=0){d.j=pick(d);if(!d.j)d.w=1}
 const j=d.j,ox=d.x,oz=d.z;let lift=0;if(j&&j.on){const clean=!dirty(j.s,j.r,j.a)&&!dirty(j.s,j.r,j.a+j.dir*.6/j.r);j.a+=j.dir*sp*(clean?2.4:1)*dt/j.r;d.x=Math.sin(j.a)*j.r;d.z=Math.cos(j.a)*j.r;if((j.end-j.a)*j.dir<-.2/j.r)d.j=null}
 else{const x=j?Math.sin(j.a)*j.r:LX+3+i,z=j?Math.cos(j.a)*j.r:LZ-8,dx=x-d.x,dz=z-d.z,q=Math.hypot(dx,dz),m=Math.min(q,sp*2.4*dt);if(q>.01){d.x+=dx/q*m;d.z+=dz/q*m}if(j&&q-m<.05)j.on=1;lift=q>2.5?.8:0;const r=Math.hypot(d.x,d.z);if(r<3.9){const a=Math.atan2(d.x,d.z)+(r<3.6?dt*2:0);d.x=Math.sin(a)*3.9;d.z=Math.cos(a)*3.9}}
 if(j&&!lift){const o=W.clean(d.x,d.z,.72,(12+lv*6)*dt,grit(),S.day);if(o.kg){earn(o.kg,'drone');collect(o.kg);if(Math.random()<.5)puff(d.x,.2,d.z,0,.8,0,2)}}
 const mx=d.x-ox,mz=d.z-oz;if(Math.hypot(mx,mz)>dt*.2){const t=Math.atan2(-mx,-mz)-d.g.rotation.y;d.g.rotation.y+=Math.atan2(Math.sin(t),Math.cos(t))*(1-Math.exp(-dt*7))}d.g.position.set(d.x,lerp(d.g.position.y,W.height(d.x,d.z)+.38+lift+Math.sin(time*2+d.ph)*.03,1-Math.exp(-dt*5)),d.z);d.g.userData.br.rotation.y+=dt*9})}
function relics(dt){for(let i=buried.length;i--;){const b=buried[i];if(!b.g.visible){const c=W.cell(b.x,b.z);if(W.dust[c]<100){b.g.visible=true;b.up=0;A.tone(990,1.2,.1);A.tone(1485,1.6,.06);toast('Something was buried here')}}else{b.up=Math.min(1,b.up+dt);b.g.position.y=.25+Math.sin(time*1.8)*.05;b.g.rotation.y+=dt*1.1;b.g.scale.setScalar(1.3*ss(0,1,b.up));if(b.up>.8&&Math.hypot(P.x-b.x,P.z-b.z)<(P.driving?3:1.7)){scene.remove(b.g);buried.splice(i,1);S.relics.push(b.i);xp(70);S.money+=40*(1+S.day);display(b.i);A.buy();card('Relic found: '+RELICS[b.i][0],RELICS[b.i][1]);save()}}}
 for(const p of shelf)if(p.userData.r)p.userData.r.rotation.y+=dt*.4}
const col=new THREE.Color(),dull=new THREE.Color('#4c4a48');
let sight=null;const news=[];// builds waiting to be shown, one at a time
// put up everything on the rim that has been bought; tell says it out loud and points at it
function rim(tell){for(const u of UPS){if(!u.rim||!up(u.id)||built[u.id])continue;const g=built[u.id]=MD.bake(MD[u.rim](W.height));
  if(u.at){const [a0,r,size]=u.at;let best=null;for(let i=0;i<25;i++){const a=a0+(i%2?1:-1)*Math.ceil(i/2)*.03,x=Math.sin(a)*r,z=Math.cos(a)*r,hit=W.rocks.reduce((n,k)=>n+Math.max(0,size+k.r-Math.hypot(k.x-x,k.z-z)),0);if(!best||hit<best.hit-.01)best={x,z,hit}}
   let y=9e9;for(let i=0;i<12;i++)y=Math.min(y,W.height(best.x+Math.sin(i)*size*.8,best.z+Math.cos(i)*size*.8));g.position.set(best.x,y+.25,best.z);g.rotation.y=Math.atan2(best.x,best.z);solids.push({x:best.x,z:best.z,r:size})}
  scene.add(g);if(tell)news.push(u)}setFinish()}
// the arrow is needed for something more pressing: turning the dial, or a full tank that has to be carried home
const errand=()=>woken()===7||(!P.driving&&!up('cannon')&&S.load>=cap()*.97);
function rimMove(dt){if(built.scope)built.scope.userData.top.rotation.y=Math.sin(time*.03)*2.4;if(built.house)built.house.userData.spin.rotation.y+=dt*.35;if(built.halo)built.halo.userData.spin.rotation.y+=dt*.02;
 if(built.rail){const {cars,y,R:r}=built.rail.userData;cars.forEach((c,i)=>{const a=time*.1-i*.052;c.position.set(Math.sin(a)*r,y,Math.cos(a)*r);c.rotation.y=a})}if(sight&&(time>sight.t||Math.hypot(P.x-sight.x,P.z-sight.z)<16))sight=null;
 if(news.length&&!sight&&!errand()&&$('big').hidden){const u=news.shift(),g=built[u.id].position;big(u.where,7000);A.wake();if(u.at)sight={n:u.n,x:g.x,z:g.z,t:time+45}}}
function machine(dt){rimMove(dt);const u=orr.userData,n=woken(),fin=U.uInlay.value;u.rings.forEach((r,i)=>{r.on=lerp(r.on,i<n?1:0,1-Math.exp(-dt*.7));const o=r.on;r.p.position.y=lerp(-2.6+i*.12,0,o);r.p.rotation.set(r.rest[0]*(1-o)+o*Math.sin(time*.11+i)*.9,time*.12*(i%2?1:-1)*o*(1+i*.1)+r.rest[1],r.rest[2]*(1-o)+o*(i*.52));r.q.rotation.z+=dt*.25*o*(i%2?-1:1);r.m.color.copy(dull).lerp(fin,o);r.m.metalness=.4+.6*o;r.m.roughness=.8-.55*o;r.m.emissive.copy(fin).multiplyScalar(o*.16)});
 const k=n/7;u.core.material.emissive.copy(fin).multiplyScalar(k*k*2.2);u.core.rotation.y+=dt*.2;u.light.intensity=k*70;u.beam.material.opacity=lerp(u.beam.material.opacity,n===7?.34:0,dt);
 for(let i=0;i<7;i++){const a=U.uAwake.value;a[i]=lerp(a[i],S.awake[i],1-Math.exp(-dt*.9));if(i<6){mono[i].position.y=lerp(mono[i].position.y,S.awake[i]?-.1:-6.4,1-Math.exp(-dt*.55));mono[i].visible=mono[i].position.y>-6.3;mono[i].userData.m.emissive.copy(fin).multiplyScalar(a[i]*1.5)}}
 const w=U.uWave.value;w.x+=dt*14;w.y*=Math.exp(-dt*.45);land.userData.beacon.visible=time%1.6<.15}

/* ---- HUD ---- */
// When a section is nearly clean, the arrow points at the biggest patch left in it, so nobody has to hunt for scraps.
let crumb=null,crumbT=0;
function lastDust(rr){const s=rr<9?6:rr<46?W.sector(P.x,P.z):-1;if(P.driving||s<0||S.awake[s]||ending>=0||W.HARDBASE[s]+Math.min(S.day,2)>grit()||1-W.left[s]/W.full[s]<(1-spare())*.85)return crumb=null;
 if(!crumb||crumb.s!==s||time>crumbT){crumbT=time+.6;const n=32,a=new Float32Array(n*n*3),q=W.N/n;for(let j=0;j<W.N;j+=4)for(let i=0;i<W.N;i+=4){const k=j*W.N+i;if(W.sect[k]!==s||W.dust[k]<40)continue;const b=((j/q|0)*n+(i/q|0))*3,v=W.dust[k];a[b]+=v;a[b+1]+=v*i;a[b+2]+=v*j}
  let best=0,c=null;for(let b=0;b<a.length;b+=3){if(a[b]<900)continue;const x=(a[b+1]/a[b]+.5)*W.CELL-W.HALF,z=(a[b+2]/a[b]+.5)*W.CELL-W.HALF,d=Math.hypot(x-P.x,z-P.z),v=a[b]/(d+5)*(crumb&&Math.hypot(x-crumb.x,z-crumb.z)<1.5?1.5:1);if(v>best){best=v;c={x,z,d,s}}}crumb=c}
 return crumb&&Math.hypot(crumb.x-P.x,crumb.z-P.z)>3?['Last dust',crumb.x,crumb.z]:null}
const mc=$('map').getContext('2d'),mi=document.createElement('canvas');mi.width=mi.height=128;const mg=mi.getContext('2d'),md=mg.createImageData(128,128);let hudT=0,mapT=0;
function map(){const c=mc,s=292/104,X=x=>146+x*s;if(mapT--<=0){mapT=8;const f=U.uInlay.value;for(let j=0;j<128;j++)for(let i=0;i<128;i++){const k=j*8*W.N+i*8+4,q=(j*128+i)*4,s=W.sect[k];if(s>6){md.data[q+3]=0;continue}const v=W.dust[k]/255,a=S.awake[s];const hh=U.uHard.value[s]?.5:1;md.data[q]=lerp(a?f.r*255:34,176*hh,v);md.data[q+1]=lerp(a?f.g*255:52,172*hh,v);md.data[q+2]=lerp(a?f.b*255:104,166*hh,v);md.data[q+3]=215}mg.putImageData(md,0,0)}
 c.clearRect(0,0,292,292);c.drawImage(mi,X(-48),X(-48),96*s,96*s);c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=2;c.beginPath();c.arc(146,146,46*s,0,7);c.stroke();c.strokeStyle='rgba(10,12,18,.75)';c.beginPath();c.arc(146,146,9*s,0,7);for(let i=0;i<6;i++){const a=(i+.5)*Math.PI/3;c.moveTo(146+Math.sin(a)*9*s,146+Math.cos(a)*9*s);c.lineTo(146+Math.sin(a)*46*s,146+Math.cos(a)*46*s)}c.stroke();const dot=(x,z,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(X(x),X(z),r,0,7);c.fill()};dot(LX,49,7,'#ff7a3c');if(up('rover'))dot(R.x,R.z,5,'#fff');for(const d of drones)dot(d.x,d.z,3.5,'#7cf');for(const b of buried)if(b.g.visible||(up('scan')&&Math.hypot(P.x-b.x,P.z-b.z)<(up('scan')>1?99:16)))dot(b.x,b.z,4+Math.sin(time*5)*1.5,'#ffe27a');
 c.save();c.translate(X(P.x),X(P.z));c.rotate(-(P.driving?R.yaw:P.yaw));c.fillStyle='#fff';c.strokeStyle='#000';c.lineWidth=2;c.beginPath();c.moveTo(0,-12);c.lineTo(8,8);c.lineTo(0,4);c.lineTo(-8,8);c.closePath();c.fill();c.stroke();c.restore()}
const moved={};
const esc=s=>s.replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
function hud(near){const r=rankOf(S.xp);$('cash').textContent=fmt(S.money);$('rank').textContent=RANKS[r];const a=rankXP(r),b=rankXP(r+1);$('xp').style.width=clamp((S.xp-a)/(b-a))*100+'%';
 $('load').textContent=`${Math.floor(S.load)} / ${cap()} kg`;$('tank').style.width=S.load/cap()*100+'%';$('tank').className=S.load>cap()*.98?'full':'';$('fuelbox').hidden=!up('jet');$('fuel').style.width=P.fuel*100+'%';
 $('tools').innerHTML=[['1','Brush',P.tool===1&&!P.driving,1],['2','Vacuum',P.tool===2&&!P.driving,up('vac')],['Q',cool>0?`Dust blaster ${Math.ceil(cool)}`:'Dust blaster',0,up('thump')],['F','Cannon',0,up('cannon')],['L','Lamp',P.lamp,up('lamp')]].filter(t=>t[3]).map(t=>`<span class="${t[2]?'on':''}"><b>${t[0]}</b>${t[1]}</span>`).join('');
 const part=j=>Math.min(1,(S.st[j.k]||0)/j.t),list=open(touch?5:3);for(const [j,i] of list){const v=part(j),m=moved[i];if(!m||m.v!==v)moved[i]={v,t:m?time:-99}}// phones have room for one: the furthest along of those that moved lately
 const live=i=>time-moved[i].t<25?1:0;if(touch)list.sort(([a,i],[b,k])=>live(k)-live(i)||part(b)-part(a));
 $('jobs').innerHTML=list.map(([j])=>{const v=Math.min(j.t,S.st[j.k]||0);return`<section><div><span>${j.n}</span><em>${fmt(j.pay*(1+.5*up('bonus')))}</em></div><i class="bar"><b style="width:${v/j.t*100}%"></b></i></section>`}).join('');
 const rr=Math.hypot(P.x,P.z);let w=D().n;if(rr<46){const s=rr<9?6:W.sector(P.x,P.z),p=100*(1-W.left[s]/W.full[s]);w=S.awake[s]?'Section awake':`${HARD[W.HARDBASE[s]+Math.min(S.day,2)]}, ${Math.floor(Math.min(99,p/(1-spare())))}% clean`}$('where').textContent=w;
 let t='';if(P.driving)t=!touch&&Math.abs(R.v)<.4?'W A S D to drive, E to get out':'';else if(woken()===7&&rr<7)t=touch?'':'Press E to turn the dial';else if(up('rover')&&Math.hypot(P.x-R.x,P.z-R.z)<3.2)t=touch?'':'Press E to drive';else if(near&&S.load<=0)t=touch?(shopReady()?'You can afford an upgrade. Tap Shop.':''):shopReady()?'Press B: you can afford an upgrade':'Press B to see upgrades';;if(touch&&!auto&&!P.driving&&S.load<cap()&&dustAhead(Math.sin(P.yaw),Math.cos(P.yaw)))t='Sweeping is off. Tap Sweep to turn it on.';coach();if(performance.now()<bigT||!$('toast').hidden||!$('coach').hidden)t='';$('tankbox').hidden=P.driving;
 {const w=sight&&!errand()?[sight.n,sight.x,sight.z]:P.driving?(woken()===7&&Math.hypot(R.x,R.z)>8?['Centre of the dial',0,0]:null):S.load>=cap()*.97&&!near?['Lander',LX,LZ-5.2]:woken()===7&&rr>7?['Centre of the dial',0,0]:up('rover')&&!S.st.drive&&Math.hypot(P.x-R.x,P.z-R.z)>3.2?['Rover',R.x,R.z]:lastDust(rr);if(S.tut!==3&&$('hud').classList.contains('coached')&&w)$('way').hidden=true;else $('way').hidden=!w;$('hud').classList.toggle('full',!!w);fit();if(w){const o=P.driving?R:P,dx=w[1]-o.x,dz=w[2]-o.z;$('arrow').style.transform=`rotate(${-(Math.atan2(-dx,-dz)-o.yaw)}rad)`;$('dist').textContent=`${w[0]} ${Math.round(Math.hypot(dx,dz))} m`}}
 $('tip').textContent=t;if(touch){document.querySelectorAll('#acts button').forEach(b=>{const u=b.dataset.u,k=b.dataset.k;b.hidden=(u&&!up(u))||(P.driving&&k!=='KeyL');b.className=((k==='auto'&&auto)||(k==='KeyL'&&P.lamp)?'on':'')+((k==='KeyF'?S.load>=cap()*.97:newBtn.get(k==='Space'?'jet':u)>time)?' new':'');if(k==='KeyQ')b.textContent=cool>0?Math.ceil(cool):'Blast'});$('shopb').className=shopReady()?'go':'';const a=P.driving?'Get out':woken()===7&&rr<7?'Turn the dial':up('rover')&&Math.hypot(P.x-R.x,P.z-R.z)<3.2?'Drive':'';$('ctx').hidden=!a;if($('ctx').textContent!==a)$('ctx').textContent=a}}
const need=u=>u.r+up(u.id),can=u=>up(u.id)<u.c.length&&S.money>=u.c[up(u.id)]&&rankOf(S.xp)>=need(u)&&(u.id!=='autof'||up('cannon')>0),shopReady=()=>UPS.some(can);

/* ---- shop ---- */
let tab='Upgrades';const TABS=['Upgrades','Jobs','Relics','Finishes','Controls'];
let ready2=[];// what you could afford when you opened the shop. It keeps its place while you buy, so a second tap never lands on something else
function openShop(){if($('shop').open)return;ready2=UPS.filter(can).sort((a,b)=>a.c[up(a.id)]-b.c[up(b.id)]).map(u=>u.id);document.exitPointerLock?.();letGo();$('shop').showModal();$('shop').focus({preventScroll:true});tv.shop=1;draw();$('page').scrollTop=0}function closeShop(){$('shop').close();if(!touch)grab()}
$('close').onclick=closeShop;$('shop').addEventListener('close',()=>rim(true));$('tabs').onclick=e=>{const t=e.target.dataset.t;if(t){tab=t;draw();$('page').scrollTop=0}};
let sure=false;
function draw(){$('cash2').textContent=fmt(S.money);$('tabs').innerHTML=TABS.map(t=>`<button data-t="${t}" class="${t===tab?'on':''}">${t}</button>`).join('');const r=rankOf(S.xp);let h='';
 const tile=u=>{const l=up(u.id),max=l>=u.c.length,lk=!max&&r<need(u);return`<div class="item ${lk&&!l?'lock':''}"><b>${u.n}</b><p>${touch?u.d.replace(/Press \w\. /,'').replace('Hold Space','Hold Jump'):u.d}</p><div class="row"><span class="pips">${u.c.map((_,i)=>`<i class="${i<l?'y':''}"></i>`).join('')}</span>${max?'<span>Complete</span>':lk?`<span>Rank: ${RANKS[Math.min(need(u),14)]}</span>`:`<button data-buy="${u.id}" ${can(u)?'':'disabled'}>${fmt(u.c[l])}</button>`}</div></div>`};
 if(tab==='Upgrades'){const next=UPS.filter(u=>up(u.id)<u.c.length&&r>=need(u)&&(u.id!=='autof'||up('cannon'))).sort((a,b)=>a.c[up(a.id)]-b.c[up(b.id)])[0];
  if(ready2.length)h+=`<h3>Ready to buy</h3><div class="grid">${ready2.map(i=>tile(UPS.find(u=>u.id===i))).join('')}</div>`;
  else if(next)h+=`<p class="next">Next: ${next.n}. You need ${fmt(next.c[up(next.id)]-S.money)} more.</p>`;
  for(const g of ['Brush','Suit','Machines','Business','The rim']){const l=UPS.filter(u=>u.g===g&&!ready2.includes(u.id));if(l.length)h+=`<h3>${g}</h3>${g==='The rim'?'<p>Big builds you can see from the whole crater. Each one raises your dust price by 10%.</p>':''}<div class="grid">${l.map(tile).join('')}</div>`}}
 if(tab==='Jobs')h='<div class="grid">'+JOBS.map((j,i)=>[j,i]).sort(([,a],[,b])=>S.jobs.includes(a)-S.jobs.includes(b)).map(([j,i])=>{const d=S.jobs.includes(i),v=Math.min(j.t,S.st[j.k]||0);return`<div class="item ${d?'lock':''}"><b>${j.n}</b><p>${d?'Done':j.u&&!up(j.u)?`Needs the ${UPS.find(u=>u.id===j.u).n.toLowerCase()}`:`${Math.floor(v).toLocaleString('en-US')} of ${j.t.toLocaleString('en-US')}`}</p><i class="bar"><b style="width:${d?100:v/j.t*100}%"></b></i><span>${fmt(j.pay*(1+.5*up('bonus')))}</span></div>`}).join('')+'</div>';
 if(tab==='Relics')h=`<h3>${S.relics.length} of 24 found. Each one raises your dust price by 2%.</h3><div class="grid">`+RELICS.map((q,i)=>S.relics.includes(i)?`<div class="item"><b>${q[0]}</b><p>${esc(q[1])}</p></div>`:`<div class="item lock"><b>Still buried</b><p>Under the ${['morning','noon','dusk'][i/8|0]} dust</p></div>`).join('')+'</div>';
 if(tab==='Finishes')h='<h3>Choose the metal set into the dial</h3><div class="grid">'+FINISHES.map((f,i)=>`<div class="item ${r<f[2]?'lock':''}"><div class="sw" style="background:${f[1]}"></div><b>${f[0]}</b>${r<f[2]?`<p>Rank: ${RANKS[f[2]]}</p>`:`<button data-fin="${i}" ${S.fin===i?'disabled':''}>${S.fin===i?'In use':'Use'}</button>`}</div>`).join('')+'</div><h3>Choose your suit</h3><div class="grid">'+SUITS.map((f,i)=>`<div class="item ${r<f[2]?'lock':''}"><div class="sw" style="background:${f[1]}"></div><b>${f[0]}</b>${r<f[2]?`<p>Rank: ${RANKS[f[2]]}</p>`:`<button data-suit="${i}" ${S.suit===i?'disabled':''}>${S.suit===i?'Wearing':'Wear'}</button>`}</div>`).join('')+'</div>';
 if(tab==='Controls')h='<div class="keys">'+(touch?[['Left half','Slide and hold to walk or drive'],['Right half','Slide to look around'],['Sweep','Automatic sweeping on or off'],['Jump','Keep holding to fly with the jetpack'],['Lamp','Light on or off'],['Tool','Swap broom and vacuum'],['Fire','Shoot a load of dust to the lander, sold at once'],['Blast','Clear all the dust around you in one go']]:[['W A S D','Walk or drive'],['Mouse','Look'],['Left button','Clean'],['Shift','Run'],['Space','Jump, hold for jetpack'],['1, 2 or wheel','Brush, vacuum'],['Q','Dust blaster'],['F','Cargo cannon'],['E','Rover, dial'],['L','Lamp'],['B','Shop'],['M','Sound'],['Esc','Free the mouse']]).map(k=>`<b>${k[0]}</b><span>${k[1]}</span>`).join('')+`</div><h3>Settings</h3><div class="set"><button data-mute="1">Sound on or off</button><button data-lk="1">Look speed: ${S.look<1?'slow':S.look>1?'fast':'normal'}</button><button data-gfx="1">Graphics: ${S.smooth?'smoother':'best'}</button><button data-again="1">Replay the tutorial</button></div><h3>Your progress</h3><p>Your game is saved only on this phone. If you delete the Moondial icon, iPhone deletes the save with it. Copy a backup code first and you can get everything back.</p><div class="set"><button data-copy="1">Copy backup code</button><button data-paste="1">Restore a backup</button></div><textarea id="code" rows="3" placeholder="Paste a backup code here, then tap Restore" hidden></textarea><p id="codemsg" role="status"></p><button data-wipe="1">${sure?'Yes, erase everything':'Start over'}</button><p>${touch?'No sound? Check that your phone is not on silent.<br>':''}Version ${VERSION}, screen ${innerWidth} x ${fullH()}${fullH()===innerHeight?'':` (phone says ${innerHeight})`}</p>`;
 $('page').innerHTML=h}
$('page').onclick=e=>{const d=e.target.dataset;if(d.buy){const u=UPS.find(q=>q.id===d.buy);if(can(u)){S.money-=u.c[up(u.id)];S.up[u.id]=up(u.id)+1;st('bought',1);tv.bought=1;A.buy();learned(u.id);hard();if(u.id==='rover'&&up('rover')===1)rov.visible=true;if(u.id==='lamp')P.lamp=S.day%4===3;save();draw()}}else if(d.suit){S.suit=+d.suit;setSuit();A.coin();save();draw()}else if(d.fin){S.fin=+d.fin;setFinish();A.coin();draw()}else if(d.lk){S.look=S.look===1?1.5:S.look>1?.65:1;save();draw()}else if(d.gfx){S.smooth=S.smooth?0:1;applyGfx();save();draw()}else if(d.again){S.tut=0;for(const k in tv)tv[k]=0;tips.length=0;closeShop()}
 else if(d.copy){const {tips:t,...rest}=S,code='MD1.'+btoa(JSON.stringify(rest)),say=m=>{const e=$('codemsg');if(e)e.textContent=m};(navigator.clipboard?.writeText(code)||Promise.reject()).then(()=>say('Copied. Paste it somewhere safe, like Notes.'),()=>{$('code').hidden=false;$('code').value=code;$('code').select();say('Select the code above and copy it.')})}
 else if(d.paste){const t=$('code'),say=m=>$('codemsg').textContent=m;if(t.hidden){t.hidden=false;t.value='';t.focus();return}try{const m=t.value.trim().match(/MD1\.([A-Za-z0-9+/=]+)/),j=JSON.parse(atob(m[1]));if(typeof j.money!=='number')throw 0;wiped=true;localStorage.setItem(KEY,JSON.stringify(tidy(j)));location.reload()}catch{wiped=false;say('That code does not look right. Copy the whole thing, starting with MD1.')}}
 else if(d.mute){toast(A.mute()?'Sound on':'Sound off')}else if(d.wipe){if(!sure){sure=true;draw();setTimeout(()=>{sure=false},4000)}else{wiped=true;try{localStorage.removeItem(KEY)}catch{}location.reload()}}};
$('shop').addEventListener('close',()=>{sure=false});

/* ---- loop ---- */
let odd=false,last=0,slow=0,nfr=0,acc=0,intro=0;
function tick(dt){time+=dt;U.uT.value=time;let near=false;if(playing){if(!$('shop').open){if(P.driving){drive(dt)}else{walk(dt);cam.updateMatrixWorld();if(up('rover'))drive(dt)}toolwork(dt);near=sell(dt);sections(dt);jobs();relics(dt)}droneWork(dt)}
 else{intro+=dt;const a=.32+Math.sin(intro*.05)*.18;cam.position.set(Math.sin(a)*24,3.1,Math.cos(a)*24+6);cam.lookAt(6,7.2,-20);tools.visible=false}
 machine(dt);particles(dt);feetFade();if(!low||(odd=!odd))W.flush();lamp.intensity=P.lamp&&playing&&!P.driving?16:0;
 const f=playing?P:{x:0,z:6};sun.target.position.set(Math.round(f.x*2)/2,0,Math.round(f.z*2)/2);sun.position.copy(sun.target.position).addScaledVector(U.uSun.value,110);
 hudT-=dt;if(playing&&hudT<=0){hudT=.09;if(innerHeight!==vh||innerWidth!==vw)size();hud(near);map()}}
function frame(t){requestAnimationFrame(frame);const raw=Math.max(0,(t-last)/1000);last=t;if(!ready||document.hidden)return;tick(Math.min(raw,.05));comp.render();
 if(raw<.5){acc+=raw;if(++nfr>=50){const m=acc/nfr;if(!dbg.hold&&!S.smooth&&m>.027&&slow<6){slow++;if(slow===3)bloom.enabled=false;else{pr*=.82;size()}}nfr=0;acc=0}}}
const dbg=window.moondial={built,price,updated:()=>card('Update ready','Close the game and open it again to get it'),get auto(){return auto},get S(){return S},P,R,K,W,tick,render:()=>comp.render(),turnDial,cam,hold:false,use:v=>use=v,sync:()=>{rov.visible=up('rover')>0;setFinish();setDay()}};
setInterval(()=>{if(playing)save()},10000);document.addEventListener('visibilitychange',()=>{A.sleep(document.hidden);if(document.hidden){letGo();if(playing)save()}});cv.addEventListener('webglcontextlost',e=>{e.preventDefault();save();ready=false;big('The phone ran out of graphics memory. Reload to continue where you left off.',99999)});addEventListener('pagehide',()=>{if(playing)save()});
$('start').onclick=()=>{A.start();playing=true;$('hud').hidden=false;hud(false);map();applyGfx();$('title').style.opacity=0;$('title').style.pointerEvents='none';setTimeout(()=>$('title').hidden=true,900);if(!touch)grab();else $('touch').hidden=false;S.seen=1;if(S.tut>=TUT.length)big('Welcome back. '+D().n+'.',3000)};
if(touch)$('hint').textContent='Best with headphones. Turn your phone sideways for the wide view.';
try{await W.build(scene,low,s=>$('start').textContent=s);await document.fonts?.ready;W.fill();if(mask)restore(mask);place();setDay();setFinish();bury();rim();rov.visible=up('rover')>0;P.lamp=S.day%4===3&&up('lamp')>0;P.y=W.height(P.x,P.z)+1.65;camP.copy(cam.position);ready=true;$('start').disabled=false;$('start').textContent=S.seen?'Continue':'Start sweeping'}
catch(e){console.error(e);$('start').textContent='This browser could not start 3D graphics'}
requestAnimationFrame(frame);
