// Every object in the game is built here from primitive shapes. No model files.
import * as THREE from 'three';
import {noise,rnd} from './world.js';
const T=Math.PI*2,C=THREE;
function foil(){const S=256,h=new Float32Array(S*S);for(let j=0;j<S;j++)for(let i=0;i<S;i++)h[j*S+i]=Math.abs(noise(i/S*12,j/S*12,12)-.5)*2+Math.abs(noise(i/S*28+9,j/S*28,28)-.5);const d=new Uint8Array(S*S*4);for(let j=0;j<S;j++)for(let i=0;i<S;i++){const k=(j*S+i)*4,a=h[j*S+(i+1)%S]-h[j*S+i],b=h[((j+1)%S)*S+i]-h[j*S+i];d[k]=128-a*420;d[k+1]=128-b*420;d[k+2]=235;d[k+3]=255}const t=new C.DataTexture(d,S,S);t.wrapS=t.wrapT=C.RepeatWrapping;t.magFilter=C.LinearFilter;t.minFilter=C.LinearMipmapLinearFilter;t.generateMipmaps=true;t.repeat.set(2,2);t.needsUpdate=true;return t}
const fo=foil();const std=(c,r,m,o)=>new C.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
export const M={gold:std('#e0a040',.32,1,{normalMap:fo,normalScale:new C.Vector2(1.1,1.1)}),silver:std('#c8ccd2',.35,1,{normalMap:fo}),white:std('#a9a8a4',.55,.05),grey:std('#8b8f94',.5,.6),dark:std('#1b1d21',.6,.4),black:std('#090a0c',.85,.1),red:std('#c8372c',.5,.1),steel:std('#a9b0b8',.28,1),bristle:std('#d9b26a',.9,0),suit:std('#8d8c89',.85,0,{normalMap:fo,normalScale:new C.Vector2(.35,.35)}),stone:std('#3a3f4a',.8,.1),glass:std('#0b1a2a',.08,.9),
 glow:new C.MeshBasicMaterial({color:new C.Color(1.6,1.35,.9)}),cyan:new C.MeshBasicMaterial({color:new C.Color(.4,1.5,2.2)}),trim:std('#ff7a3c',.45,.2)};
const add=(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0,s)=>{const o=new C.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);if(s)o.scale.set(...s);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const box=(a,b,c)=>new C.BoxGeometry(a,b,c),cyl=(a,b,h,n=24,o=false)=>new C.CylinderGeometry(a,b,h,n,1,o),sph=(r,n=24)=>new C.SphereGeometry(r,n,n*.6|0),tor=(r,t,n=48,a=T)=>new C.TorusGeometry(r,t,12,n,a),cap=(r,h)=>new C.CapsuleGeometry(r,h,6,14),lathe=(p,n=32)=>(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0)<0&&(p=[...p].reverse()),0)||new C.LatheGeometry(p.map(q=>new C.Vector2(...q)),n);
const strut=(p,m,a,b,r)=>{const A=new C.Vector3(...a),B=new C.Vector3(...b),o=add(p,cyl(r,r,A.distanceTo(B),10),m);o.position.copy(A).lerp(B,.5);o.quaternion.setFromUnitVectors(new C.Vector3(0,1,0),B.clone().sub(A).normalize());return o};
function label(txt,w,h,bg,fg,font='600 64px Chivo,sans-serif'){const c=document.createElement('canvas');c.width=512;c.height=512*h/w;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,c.height);g.fillStyle=fg;g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,256,c.height/2,480);const t=new C.CanvasTexture(c);t.colorSpace=C.SRGBColorSpace;return new C.Mesh(new C.PlaneGeometry(w,h),new C.MeshStandardMaterial({map:t,roughness:.6}))}

export function lander(){const g=new C.Group();
 add(g,cyl(2.5,2.5,1.5,8),M.gold,0,2.3,0,0,T/16);add(g,cyl(2.56,2.56,.1,8),M.dark,0,3.06,0,0,T/16);add(g,cyl(2.56,2.4,.12,8),M.dark,0,1.54,0,0,T/16);
 for(let i=0;i<8;i++){const a=(i+.5)/8*T;if(i%2)add(g,box(1.05,.9,.06),M.silver,Math.sin(a)*2.33,2.35,Math.cos(a)*2.33,0,a)}
 add(g,lathe([[.35,0],[.42,-.25],[.7,-.7],[1.0,-1.05],[.96,-1.05],[.62,-.65],[.3,-.2]]),M.dark,0,1.6,0);
 // ascent cabin
 add(g,cyl(1.45,1.65,1.9,10),M.white,0,4.1,0,0,T/20);add(g,cyl(.9,1.45,.55,10),M.silver,0,5.32,0,0,T/20);add(g,cyl(.55,.55,.5,20),M.grey,0,5.8,0);add(g,tor(.55,.06),M.steel,0,6.05,0,T/4);
 add(g,box(1.9,1.1,.9),M.white,0,4.0,1.35);add(g,box(1.2,.12,.5),M.dark,0,4.62,1.5);
 for(const s of [-1,1]){add(g,new C.CircleGeometry(.36,3),M.glass,s*.52,4.2,1.812,0,0,s>0?Math.PI:0);add(g,new C.CircleGeometry(.2,3),M.glow,s*.52,4.17,1.816,0,0,s>0?Math.PI:0);
  add(g,sph(.62),M.gold,s*1.75,4.0,-.2);add(g,box(.35,.35,.35),M.grey,s*1.75,4.95,.4);for(const q of [[0,.3,0,0],[0,-.3,0,Math.PI],[.3*s,0,0,-s*T/4]])add(g,cyl(.05,.12,.2,12),M.dark,s*1.75+q[0],4.95+q[1],.4,0,0,q[3])}
 // legs
 for(let i=0;i<4;i++){const a=(i+.5)/4*T,s=Math.sin(a),c=Math.cos(a),f=[s*4.3,.12,c*4.3];strut(g,M.gold,[s*2.3,2.9,c*2.3],f,.12);strut(g,M.steel,[s*3.5,1.2,c*3.5],f,.07);const px=Math.cos(a)*.9,pz=-Math.sin(a)*.9;for(const q of [-1,1])strut(g,M.gold,[s*2.2+px*q,1.6,c*2.2+pz*q],[s*3.5,1.25,c*3.5],.06);add(g,lathe([[0,.1],[.35,.09],[.55,.0],[.5,-.06],[0,-.08]]),M.gold,f[0],f[1],f[2])}
 // dish and mast
 const d=new C.Group();d.position.set(-1.1,6.2,-.5);g.add(d);strut(d,M.steel,[0,-1,0],[0,.6,0],.04);const dish=add(d,lathe([[0,0],[.3,.04],[.6,.16],[.85,.36]]),M.white,0,.6,0,.9,.6);dish.material=M.white.clone();dish.material.side=C.DoubleSide;strut(dish,M.steel,[0,0,0],[0,.55,0],.02);add(dish,sph(.06),M.red,0,.56,0);
 strut(g,M.steel,[1,5.5,-.6],[1,8.2,-.6],.025);const beacon=add(g,sph(.08),new C.MeshBasicMaterial({color:'#ff3322'}),1,8.25,-.6);
 // dust hopper, facing the dial (-z)
 const h=new C.Group();h.position.set(0,0,-5.2);g.add(h);add(h,cyl(1.5,.75,1.0,4,true),M.trim,0,1.25,0,0,T/8).material=Object.assign(M.trim.clone(),{side:C.DoubleSide});add(h,tor(1.48,.07,4),M.dark,0,1.75,0,T/4,0,T/8);add(h,box(1.2,.8,1.2),M.dark,0,.45,0);for(const x of [-1,1])for(const z of [-1,1])strut(h,M.steel,[x*.95,1.6,z*.95],[x*1.15,-.3,z*1.15],.05);
 const pipe=new C.TubeGeometry(new C.CatmullRomCurve3([[0,.5,.5],[0,.5,1.8],[0,1.6,2.4],[0,2.2,3]].map(q=>new C.Vector3(...q))),24,.2,12);add(h,pipe,M.grey);
 const hole=add(h,new C.CircleGeometry(.95,4),new C.MeshBasicMaterial({color:new C.Color(.5,1.5,2.0)}),0,1.32,0,-T/4,0,T/8);const l=label('Sell dust',1.7,.42,'#e4e2dc','#1b1d21');l.position.set(0,2.25,0);l.rotation.y=Math.PI;h.add(l);strut(h,M.steel,[-.8,1.7,.02],[-.8,2.45,.02],.03);strut(h,M.steel,[.8,1.7,.02],[.8,2.45,.02],.03);
 const n=label('MOONDIAL',1.5,.34,'#e4e2dc','#c8372c','700 84px Forum,serif');n.position.set(0,3.6,1.805);g.add(n);
 // ladder
 for(const s of [-.25,.25])strut(g,M.steel,[s,3,-2.5],[s,.2,-3.1],.03);for(let i=0;i<8;i++)strut(g,M.steel,[-.25,.4+i*.35,-3.06+i*.075],[.25,.4+i*.35,-3.06+i*.075],.022);
 // solar wings
 for(const s of [-1,1]){strut(g,M.steel,[s*1.5,4.6,-.8],[s*3,4.9,-.8],.05);for(let i=0;i<3;i++){const p=add(g,box(1.25,.04,2.0),M.glass,s*(3.6+i*1.32),5+.12*(i%2),-.8,.35,0,s*(i%2?.12:-.12));for(let k=-2;k<3;k++)add(p,box(.015,.045,2),M.steel,k*.25,0,0);for(let k=-3;k<4;k++)add(p,box(1.25,.045,.015),M.steel,0,0,k*.28)}}
 g.userData={beacon,hole};return g}

export function orrery(){const g=new C.Group(),rings=[];
 for(let i=0;i<4;i++)add(g,cyl(3.2-i*.45,3.3-i*.45,.28,48),M.stone,0,.14+i*.28,0);add(g,lathe([[1.4,1.1],[1.1,1.25],[.6,1.7],[.45,2.4],[.7,2.9],[1.0,3.1],[0,3.15]],40),M.stone);
 const hub=new C.Group();hub.position.y=6.6;g.add(hub);
 for(let i=0;i<6;i++){const r=1.7+i*.42,m=std('#4c4a48',.75,.5,{emissive:new C.Color('#000')}),p=new C.Group(),q=new C.Group();p.add(q);add(q,new C.TorusGeometry(r,.10,4,120),m,0,0,0,0,0,0,[1,1,1.6]);add(q,new C.TorusGeometry(r-.1,.035,6,120),m);for(let k=0;k<36;k++){const a=k/36*T;add(q,box(.05,k%6?.13:.28,.2),m,Math.cos(a)*(r+.12),Math.sin(a)*(r+.12),0,0,0,a-T/4)}add(q,sph(.17+.045*i,20),m,r,0,0);hub.add(p);rings.push({p,q,m,r,on:0,rest:[(rnd()-.5)*1.2,rnd()*3,(rnd()-.5)]})}
 const core=add(hub,sph(.85,48),std('#807a72',.9,0,{emissive:new C.Color('#000')}));strut(g,M.stone,[0,3,0],[0,5.8,0],.13);
 const beam=new C.Mesh(new C.CylinderGeometry(.55,.55,400,24,1,true),new C.MeshBasicMaterial({color:'#fff',transparent:true,opacity:0,blending:C.AdditiveBlending,depthWrite:false,side:C.DoubleSide}));beam.position.y=206;g.add(beam);
 const light=new C.PointLight('#ffb454',0,40,1.6);light.position.y=6.6;g.add(light);g.userData={rings,core,hub,beam,light};return g}

export function monolith(i){const g=new C.Group();const sh=new C.Shape();sh.moveTo(-.55,0);sh.lineTo(-.42,5.2);sh.quadraticCurveTo(0,6.4,.42,5.2);sh.lineTo(.55,0);const gm=new C.ExtrudeGeometry(sh,{depth:.34,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:2,curveSegments:16});gm.translate(0,0,-.17);add(g,gm,M.stone);
 const m=std('#5c5040',.35,.9,{emissive:new C.Color('#000')});for(const s of [-1,1]){add(g,tor(.27,.03),m,0,4.7,s*.25);for(let k=0;k<=i;k++)add(g,box(.42,.05,.03),m,0,3.9-k*.28,s*.25);add(g,box(.045,1.6,.03),m,0,1.4,s*.25);add(g,cyl(.09,.09,.03,4),m,0,.5,s*.25,T/4)}g.userData.m=m;return g}

export function rover(){const g=new C.Group(),wh=[],b=new C.Group();g.add(b);
 add(b,box(1.5,.16,3.0),M.grey,0,.78,0);add(b,box(1.35,.36,1.1),M.white,0,1.02,1.05);add(b,box(1.36,.1,.5),M.trim,0,1.22,1.2);add(b,box(1.3,.3,.7),M.gold,0,.98,-1.0);
 for(const s of [-.36,.36]){add(b,box(.52,.1,.5),M.dark,s,1.05,.05);add(b,box(.52,.62,.1),M.dark,s,1.4,.33,.18)}
 strut(b,M.dark,[0,.9,-.55],[0,1.42,-.3],.04);add(b,box(.24,.06,.16),M.trim,0,1.45,-.28);add(b,box(.55,.3,.06),M.dark,-.38,1.35,-.68,-.35);add(b,new C.PlaneGeometry(.46,.22),M.cyan,-.38,1.36,-.645,-.35);
 const roll=[[-.72,.86,.7],[-.72,2.0,.55],[.72,2.0,.55],[.72,.86,.7]];for(let i=0;i<3;i++)strut(b,M.steel,roll[i],roll[i+1],.04);strut(b,M.steel,[-.72,2,.55],[-.72,.95,1.5],.03);strut(b,M.steel,[.72,2,.55],[.72,.95,1.5],.03);
 strut(b,M.steel,[.6,1.1,1.45],[.6,2.9,1.5],.02);const an=add(b,lathe([[0,0],[.2,.04],[.38,.16]]),Object.assign(M.gold.clone(),{side:C.DoubleSide}),.6,2.9,1.5,-.7);
 for(const x of [-.86,.86])for(const z of [-1.05,.05,1.15]){const w=new C.Group();w.position.set(x,.42,z);g.add(w);add(w,tor(.34,.085,28),M.steel,0,0,0,0,T/4);add(w,cyl(.36,.36,.2,20,true),Object.assign(M.steel.clone(),{wireframe:true}),0,0,0,0,0,T/4);add(w,cyl(.13,.13,.26,14),M.trim,0,0,0,0,0,T/4);for(let k=0;k<6;k++)strut(w,M.grey,[0,0,0],[0,Math.sin(k/6*T)*.33,Math.cos(k/6*T)*.33],.018);wh.push(w);add(b,box(.36,.05,.7),M.white,x,.9,z)}
 for(const x of [-.5,.5]){add(b,cyl(.13,.1,.14,16),M.dark,x,.98,-1.42,T/4);add(b,new C.CircleGeometry(.1,16),M.glow,x,.98,-1.495,0,Math.PI)}
 const br=new C.Group();br.position.set(0,.4,-2.05);g.add(br);for(let k=0;k<10;k++){const a=k/10*T;add(br,box(1,.3,.05),k%2?M.bristle:M.trim,0,Math.sin(a)*.2,Math.cos(a)*.2,-a+T/4)}add(br,cyl(.1,.1,1.05,12),M.dark,0,0,0,0,0,T/4);
 for(const x of [-.6,.6])strut(b,M.steel,[x,.75,-1.4],[x*.9,.42,-2.0],.05);const hood=add(b,new C.CylinderGeometry(.46,.46,1,24,1,true,Math.PI*.95,Math.PI*.75),Object.assign(M.trim.clone(),{side:C.DoubleSide}),0,.45,-2.05,0,0,T/4);
 const l=new C.SpotLight('#fff0d8',0,40,.55,.6,1.2);l.position.set(0,1.3,-1.3);l.target.position.set(0,0,-9);g.add(l,l.target);g.userData={wh,br,b,hood,l};return g}

export function drone(){const g=new C.Group();add(g,lathe([[0,.18],[.26,.15],[.44,.04],[.46,-.04],[.3,-.12],[0,-.13]]),M.white);add(g,tor(.44,.035),M.trim,0,0,0,T/4);add(g,sph(.13,20),M.glass,0,.12,-.2);const br=add(g,cyl(.34,.42,.2,18),M.bristle,0,-.24,0);add(g,tor(.2,.02,24),M.cyan,0,.17,.02,T/4);strut(g,M.steel,[.2,.1,.2],[.24,.55,.25],.012);add(g,sph(.03,8),M.red,.24,.56,.25);g.userData.br=br;return g}

function hand(g,x,y,z,rx,ry,rz){const h=new C.Group();h.position.set(x,y,z);h.rotation.set(rx,ry,rz);g.add(h);add(h,cap(.05,.06),M.suit,0,0,.0,T/4,0,0,[1.15,1,.75]);for(let i=0;i<4;i++){const f=new C.Group();f.position.set(-.042+i*.028,-.01,-.055);h.add(f);add(f,cap(.0145,.035),M.dark,0,-.012,-.018,1.0);add(f,cap(.0135,.03),M.dark,0,-.05,-.012,2.6)}add(h,cap(.016,.045),M.dark,.06,-.02,-.02,.9,0,-.5);add(h,tor(.056,.014,24),M.trim,0,0,.07);add(h,tor(.058,.01,24),M.steel,0,0,.092);for(let i=0;i<12;i++)add(h,cyl(.062+Math.min(i,5)*.006,.066+Math.min(i,5)*.006,.09,18),M.suit,0,0,.14+i*.078,T/4);h.scale.setScalar(.82);for(let i=0;i<3;i++)add(h,tor(.066+i*.007,.007,20),M.grey,0,0,.18+i*.078);add(h,box(.06,.018,.075),M.dark,0,.075,.19);add(h,new C.PlaneGeometry(.045,.05),M.cyan,0,.0855,.19,-T/4);return h}
export function tools(){const g=new C.Group(),brush=new C.Group(),vac=new C.Group();g.add(brush,vac);
 // broom: powered head on a pole
 strut(brush,M.steel,[.30,-.22,-.28],[.02,-.86,-1.72],.017);strut(brush,M.trim,[.305,-.21,-.25],[.262,-.31,-.46],.024);add(brush,box(.07,.07,.16),M.dark,.17,-.52,-.92,-.42);const head=new C.Group();head.position.set(.02,-.88,-1.76);brush.add(head);add(head,box(.62,.07,.17),M.white,0,.05,0);add(head,box(.63,.025,.18),M.trim,0,.015,0);const bl=[];for(let i=0;i<30;i++)for(let k=0;k<4;k++)bl.push([-.29+i*.02,-.06,-.06+k*.04]);const im=new C.InstancedMesh(cyl(.006,.009,.12,5),M.bristle,bl.length),o=new C.Object3D();bl.forEach((p,i)=>{o.position.set(...p);o.rotation.set((k=>k)(rnd()-.5)*.3,0,(rnd()-.5)*.3);o.updateMatrix();im.setMatrixAt(i,o.matrix)});head.add(im);
 hand(brush,.262,-.31,-.46,-.55,.35,.1);
 // vacuum
 const v=new C.Group();v.scale.setScalar(.8);v.position.set(.25,-.30,-.72);v.rotation.set(-.06,.06,0);vac.add(v);add(v,cyl(.075,.075,.34,20),M.white,0,0,0,T/4);add(v,cyl(.078,.078,.06,20),M.trim,0,0,-.1,T/4);add(v,cyl(.05,.07,.12,20),M.dark,0,0,-.22,T/4);add(v,lathe([[.045,0],[.05,.14],[.11,.3],[.14,.36],[.125,.36],[.09,.28],[.035,.1]]),M.steel,0,0,-.27,-T/4);const fan=add(v,tor(.05,.012,6),M.cyan,0,0,-.3);add(v,sph(.09,20),M.glass,0,.085,.06);add(v,box(.03,.13,.05),M.dark,0,-.12,.06,.2);add(v,new C.TubeGeometry(new C.CatmullRomCurve3([[0,0,.17],[.02,-.03,.32],[.12,-.2,.45],[.2,-.5,.4]].map(q=>new C.Vector3(...q))),24,.035,10),M.black);hand(v,0,-.13,.08,-.1,.05,0);
 g.traverse(m=>{m.castShadow=false;m.frustumCulled=false});g.userData={brush,vac,head,fan};return g}

export function relic(kind,i){const g=new C.Group(),c=new C.Color().setHSL((i*.137)%1,.55,.55),m=std('#d8a94e',.3,1),n=std(c,.25,.2,{emissive:c.clone().multiplyScalar(.25)});
 ({spoon(){add(g,cap(.025,.4),M.steel,0,.1,0,0,0,.5);add(g,sph(.1),M.steel,-.16,.36,0,0,0,.5,[.8,1.2,.35])},ball(){add(g,new C.IcosahedronGeometry(.18,2),M.white,0,.2,0)},gear(){add(g,tor(.2,.06),m,0,.28,0);for(let k=0;k<11;k++){const a=k/11*T;add(g,box(.07,.09,.08),m,Math.cos(a)*.28,.28+Math.sin(a)*.28,0,0,0,a)}strut(g,m,[-.2,.28,0],[.2,.28,0],.025);strut(g,m,[0,.08,0],[0,.48,0],.025)},
 watch(){add(g,cyl(.2,.2,.07,32),m,0,.25,0,T/4);add(g,cyl(.17,.17,.075,32),M.white,0,.25,0,T/4);strut(g,M.dark,[0,.25,.045],[0,.38,.045],.01);strut(g,M.red,[0,.25,.045],[.08,.3,.045],.01);add(g,tor(.05,.014),m,0,.5,0)},
 tower(){add(g,lathe([[.18,0],[.15,.05],[.11,.35],[.15,.38],[.15,.42],[.08,.42],[.08,.52],[0,.6]]),i%2?M.white:M.dark);add(g,cyl(.085,.085,.08,12),M.glow,0,.47,0)},gem(){add(g,new C.OctahedronGeometry(.22,i%2),n,0,.28,0)},
 robot(){add(g,box(.26,.24,.18),n,0,.24,0);add(g,box(.18,.14,.15),M.steel,0,.45,0);for(const s of [-1,1]){add(g,sph(.026,10),M.glow,s*.045,.46,.08);add(g,box(.07,.13,.1),M.dark,s*.07,.06,0);strut(g,M.steel,[s*.15,.3,0],[s*.22,.16,.05],.022)}add(g,tor(.05,.015),m,0,.26,-.14)},
 cup(){add(g,lathe([[.08,.02],[.14,.1],[.17,.3],[.155,.3],[.12,.1],[0,.06]]),i>9?M.glass:M.white);add(g,cyl(.14,.12,.02,24),n,0,.24,0)},key(){add(g,tor(.1,.025),m,0,.46,0);strut(g,m,[0,.36,0],[0,.03,0],.022);add(g,box(.1,.04,.03),m,.05,.07,0);add(g,box(.07,.04,.03),m,.035,.15,0)},
 star(){const s=new C.Shape();for(let k=0;k<10;k++){const a=k/10*T+T/4,r=k%2?.1:.25;k?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r)}add(g,new C.ExtrudeGeometry(s,{depth:.04,bevelSize:.015,bevelThickness:.02}),i>15?M.white:m,0,.3,0)},
 rings(){add(g,sph(.08),M.glow,0,.3,0);for(let k=0;k<3;k++)add(g,tor(.14+k*.05,.011),m,0,.3,0,k*.9,k*.7)},bell(){add(g,lathe([[.2,0],[.17,.05],[.12,.25],[.05,.32],[0,.33]]),M.steel,0,.08,0);add(g,tor(.035,.012),M.steel,0,.44,0);add(g,sph(.04),m,0,.08,0)},badge(){add(g,box(.34,.22,.02),M.white,0,.3,0,-.2);add(g,box(.09,.11,.022),n,-.1,.3,.004,-.2);add(g,box(.14,.02,.024),M.dark,.06,.33,-.004,-.2)}})[kind]();return g}
export function plinth(){const g=new C.Group();add(g,cyl(.3,.36,.8,8),M.stone,0,.4,0);add(g,cyl(.36,.3,.08,8),M.grey,0,.84,0);return g}
export function curb(){const g=lathe([[45.9,-.1],[45.95,.38],[46.05,.46],[46.6,.46],[46.75,.3],[46.8,-.3]],240);const m=add(new C.Group(),g,std('#5b5f68',.75,.05));m.castShadow=false;return m}
export {std,label};
