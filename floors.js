// The five floors, painted on a canvas. Red: metal inlay that glows. Green: joints and cracks. Blue: raised metal plates (gears) or soft glow.
import {rnd,reseed,noise,SIZE,GEAR,sect,N,CELL,HALF} from './world.js';
const T=Math.PI*2,A='#f00',J='#0f0',B='#00f';
function kit(S,size){const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),m=S/size;g.fillStyle='#000';g.fillRect(0,0,S,S);g.translate(S/2,S/2);g.scale(m,m);g.globalCompositeOperation='lighter';g.lineJoin='round';g.lineCap='round';
 const k={c,g,at(x,y,a,f){g.save();g.translate(x,y);g.rotate(-a);f();g.restore()},ring(r,w,s=A){g.strokeStyle=s;g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,T);g.stroke()},line(a,r0,r1,w,s=A){g.strokeStyle=s;g.lineWidth=w;g.beginPath();g.moveTo(Math.sin(a)*r0,Math.cos(a)*r0);g.lineTo(Math.sin(a)*r1,Math.cos(a)*r1);g.stroke()},
  circ(x,y,r,w,f,s=A){g.beginPath();g.arc(x,y,r,0,T);if(f){g.fillStyle=s;g.fill()}else{g.strokeStyle=s;g.lineWidth=w;g.stroke()}},path(p,w,s=A,shut){g.strokeStyle=s;g.lineWidth=w;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));if(shut)g.closePath();g.stroke()},
  star(x,y,z,n=8,s=A){g.fillStyle=s;g.beginPath();for(let i=0;i<n*2;i++){const w=i%2?z*.26:i%4?z*.55:z;g.lineTo(x+Math.cos(i/n*Math.PI)*w,y+Math.sin(i/n*Math.PI)*w)}g.fill()},
  // the seams between sections, wherever they run
  seams(w,s=A){g.fillStyle=s;for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const q=j*N+i,v=sect[q];if(v>6)continue;if((sect[q+1]<7&&sect[q+1]!==v)||(sect[q+N]<7&&sect[q+N]!==v))g.fillRect((i+1)*CELL-HALF-w/2,(j+1)*CELL-HALF-w/2,w,w)}}};return k}
// one gear: teeth as trapezoids, a rim, windows between the spokes, a hub with bolts. A tooth sits exactly at angle 0.
function gear(k,R,teeth,spokes,win){const {g}=k,p=[],step=T/teeth;for(let i=0;i<teeth;i++)for(const [o,h] of [[-.30,-.55],[-.17,.5],[.17,.5],[.30,-.55]]){const a=(i+o)*step;p.push([Math.sin(a)*(R+h),Math.cos(a)*(R+h)])}
 const draw=()=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath()};g.globalCompositeOperation='source-over';g.fillStyle=B;draw();g.fill();
 const hole=(a0,a1,r0,r1)=>{g.beginPath();g.arc(0,0,r1,a0,a1);g.arc(0,0,r0,a1-.02,a0+.02,true);g.closePath()};for(const [r0,r1,n,gap] of win)for(let i=0;i<n;i++){const a=i/n*T;hole(a+gap/r1,a+T/n-gap/r1,r0,r1);g.fillStyle='#000';g.fill()}
 g.globalCompositeOperation='lighter';g.strokeStyle=A;g.lineWidth=.12;draw();g.stroke();for(const [r0,r1,n,gap] of win)for(let i=0;i<n;i++){const a=i/n*T;hole(a+gap/r1,a+T/n-gap/r1,r0,r1);g.lineWidth=.1;g.strokeStyle=A;g.stroke()}
 k.ring(R-.95,.16);k.ring(R-1.25,.05);for(let i=0;i<teeth*3;i++)k.line(i/teeth/3*T,R-1.25,R-(i%3?1.55:1.85),i%3?.05:.1);
 const h=win[win.length-1][0]-.35;k.ring(h,.18);k.ring(h-.35,.05);for(let i=0;i<spokes*2;i++){const a=i/spokes/2*T;k.circ(Math.sin(a)*(h-.95),Math.cos(a)*(h-.95),.2,0,1);k.circ(Math.sin(a)*(h-.95),Math.cos(a)*(h-.95),.36,.05)}
 for(let r=h;r<R-1.3;r+=.55)k.ring(r,.02,'#040')}
export const TEETH=[34,25],RAD=[17,12.5];
export function gearSprite(S){const k=kit(S,27.6);gear(k,12.5,25,5,[[8.6,10.7,15,.22],[3.9,7.9,5,.62]]);k.ring(1.5,.3);for(let i=0;i<5;i++)k.at(0,0,(i+.5)/5*T,()=>{k.path([[-.35,8.1],[0,8.38],[.35,8.1]],.07)});k.star(0,0,1.1,6);return k.c}
// ---- the six animals of the Dial, seen from above, each about 20 metres long, head towards +y. pen: {fill(points of curves), line, dot}
// drawn twice: as metal in the floor, and as light on the creature that rises out of it
const mirror=f=>{for(const s of [-1,1])f(s)};
export const BEAST=[
function whale(g,L){const b=()=>{g.beginPath();g.moveTo(0,10);g.bezierCurveTo(3.4,9.8,3.9,5.5,3.5,2);g.bezierCurveTo(3,-2.6,1.3,-5.2,.7,-7.2);g.lineTo(-.7,-7.2);g.bezierCurveTo(-1.3,-5.2,-3,-2.6,-3.5,2);g.bezierCurveTo(-3.9,5.5,-3.4,9.8,0,10);g.closePath()};L.body(b);
 mirror(s=>{L.body(()=>{g.beginPath();g.moveTo(s*3.5,3.6);g.bezierCurveTo(s*6.2,2.6,s*7.6,0,s*7.8,-2.6);g.bezierCurveTo(s*6,-1.6,s*4.4,-.6,s*3.2,.2);g.closePath()});L.body(()=>{g.beginPath();g.moveTo(0,-6.6);g.bezierCurveTo(s*1.4,-7.6,s*4,-7.6,s*5.2,-10);g.bezierCurveTo(s*3,-9.6,s*1.2,-9.4,0,-8.4);g.closePath()});L.dot(s*2.3,6.6,.32);for(let i=0;i<4;i++)L.line([[s*(.45+i*.62),9.3-i*.55],[s*(.5+i*.7),5.6-i*.2],[s*(.45+i*.55),2.6]])});L.dot(0,6.2,.34)},
function turtle(g,L){L.body(()=>{g.beginPath();g.ellipse(0,-.4,5.2,6.2,0,0,T);g.closePath()});L.body(()=>{g.beginPath();g.ellipse(0,7.4,1.6,2.1,0,0,T);g.closePath()});
 mirror(s=>{L.body(()=>{g.beginPath();g.moveTo(s*3.6,4.2);g.bezierCurveTo(s*6.2,7.4,s*9,6.4,s*9.8,2.4);g.bezierCurveTo(s*8.2,3.4,s*6.4,2.6,s*5,1.6);g.closePath()});L.body(()=>{g.beginPath();g.moveTo(s*3.4,-5);g.bezierCurveTo(s*5,-5.6,s*6.2,-7.4,s*5.8,-9.4);g.bezierCurveTo(s*4,-9,s*2.6,-7.8,s*1.9,-6.4);g.closePath()});L.dot(s*.75,8,.24)});
 const hex=(x,y,r)=>L.line([...Array(7)].map((_,i)=>[x+Math.sin(i/6*T)*r,y+Math.cos(i/6*T)*r]));hex(0,-.4,1.7);for(let i=0;i<6;i++){const a=i/6*T;hex(Math.sin(a+T/12)*2.95,-.4+Math.cos(a+T/12)*2.95,1.6)}},
function octopus(g,L){for(let i=0;i<8;i++){const a=-2.2+i*(4.4/7),d=Math.abs(i-3.5)/3.5,p=[],q=[];for(let k=0;k<=26;k++){const t=k/26,b=a+Math.sin(t*5.2+i*1.7)*.30*(t+.25)+Math.sign(a)*t*t*.75,r=2.2+t*(9.6-d*1.6),x=Math.sin(b)*r,y=1.6-Math.cos(b)*r*.98,w=.86*(1-t*.86);const nx=Math.cos(b),ny=Math.sin(b);p.push([x+nx*w,y+ny*w]);q.unshift([x-nx*w,y-ny*w]);if(k%4===2&&t<.85)L.dot(x,y,.2*(1.15-t))}L.body(()=>{g.beginPath();[...p,...q].forEach((v,k)=>k?g.lineTo(...v):g.moveTo(...v));g.closePath()})}
 L.body(()=>{g.beginPath();g.moveTo(-2.7,.4);g.bezierCurveTo(-5,5,-3.6,9.8,0,9.8);g.bezierCurveTo(3.6,9.8,5,5,2.7,.4);g.bezierCurveTo(1.4,-.8,-1.4,-.8,-2.7,.4);g.closePath()});mirror(s=>{L.dot(s*1.5,2.2,.62);L.line([...Array(9)].map((_,i)=>[s*1.5+Math.sin(i/8*T)*1,2.2+Math.cos(i/8*T)*1]));L.dot(s*1.2,7,.3)});L.dot(0,5.4,.36)},
function crab(g,L){mirror(s=>{for(let i=0;i<4;i++){const y=1.6-i*1.7;L.limb([[s*4.4,y],[s*(7.4-i*.3),y+1.5-i*1.0],[s*(9.4-i*.7),y-1.4-i*1.1]],.62-i*.06)}L.limb([[s*3.6,3.2],[s*6.4,5.2],[s*5.6,7]],.8);L.body(()=>{g.beginPath();g.moveTo(s*4.7,6.3);g.bezierCurveTo(s*3.2,8.4,s*3.6,10.8,s*5.2,11.4);g.bezierCurveTo(s*4.8,9.8,s*5.4,9.2,s*6,8.8);g.bezierCurveTo(s*6.4,9.6,s*6.9,10.4,s*7.4,10.8);g.bezierCurveTo(s*8.2,8.8,s*7.4,6.8,s*5.9,6.1);g.closePath()});L.limb([[s*1.2,3.6],[s*1.5,5.4]],.28);L.dot(s*1.5,5.7,.5)});
 L.body(()=>{g.beginPath();g.moveTo(0,4.2);g.bezierCurveTo(4.6,4.4,6.2,2,5.4,-.6);g.bezierCurveTo(4.6,-3.4,2.6,-4.6,0,-4.6);g.bezierCurveTo(-2.6,-4.6,-4.6,-3.4,-5.4,-.6);g.bezierCurveTo(-6.2,2,-4.6,4.4,0,4.2);g.closePath()});L.line([[-3.8,1.4],[-1.6,.2],[0,.9],[1.6,.2],[3.8,1.4]]);L.line([[-2.8,-2.2],[0,-3],[2.8,-2.2]]);for(const [x,y] of [[-2.4,2.5],[2.4,2.5],[0,-1.2],[-1.8,-.9],[1.8,-.9]])L.dot(x,y,.24)},
function ray(g,L){L.limb([[0,-4.4],[.6,-7],[-.5,-9.4],[.4,-11.6]],.3);L.body(()=>{g.beginPath();g.moveTo(0,6);g.bezierCurveTo(3,5.6,6,3.4,10,-.6);g.bezierCurveTo(6.6,-.8,3.4,-2.4,1,-5);g.lineTo(-1,-5);g.bezierCurveTo(-3.4,-2.4,-6.6,-.8,-10,-.6);g.bezierCurveTo(-6,3.4,-3,5.6,0,6);g.closePath()});mirror(s=>{L.body(()=>{g.beginPath();g.moveTo(s*.9,5.7);g.bezierCurveTo(s*1.1,7.4,s*1.9,7.8,s*2.3,7.2);g.bezierCurveTo(s*2.5,6.4,s*2.3,5.6,s*2.1,5);g.closePath()});L.dot(s*2,4.1,.3);for(let i=0;i<4;i++)L.line([[s*.7,2.6-i*.75],[s*1.8,2.3-i*.75]]);L.line([[s*2.6,2.8],[s*5.2,1.2],[s*7.8,-.2]]);for(let i=0;i<5;i++)L.dot(s*(2.6+i*1.1),.8-i*.32+((i*3)%2)*.5,.2)})},
function jelly(g,L){for(let i=0;i<9;i++){const x=-3.6+i*.9,p=[];for(let k=0;k<=18;k++){const t=k/18;p.push([x*(1-t*.15)+Math.sin(t*7+i*1.3)*.62*t,1.2-t*(i%2?10.4:7.6)])}L.limb(p,i%2?.17:.27)}L.body(()=>{g.beginPath();g.moveTo(-5.2,1.6);g.bezierCurveTo(-5.4,7.4,-2.8,9.8,0,9.8);g.bezierCurveTo(2.8,9.8,5.4,7.4,5.2,1.6);for(let i=0;i<5;i++)g.quadraticCurveTo(4.16-i*2.08,.1,3.12-i*2.08,1.6);g.closePath()});for(const x of [-2.6,0,2.6])L.line([[x*.35,9],[x*.8,6],[x*1.15,2.6]]);mirror(s=>{L.dot(s*1.5,4.6,.42)});L.line([[-1.1,3.3],[0,2.8],[1.1,3.3]])}];
// how the animals look in the floor: bold outline, thin inner lines, a soft shine inside
function floorPen(g,w=.34){const src=()=>{g.globalCompositeOperation='source-over'};return{body(f){src();f();g.fillStyle='#00b';g.fill();f();g.globalCompositeOperation='lighter';g.strokeStyle=A;g.lineWidth=w;g.stroke()},line(p){g.globalCompositeOperation='lighter';g.strokeStyle=A;g.lineWidth=w*.42;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()},
 limb(p,r){for(const [c,k] of [[A,r*2+w],['#00b',r*2-w*.6]]){src();g.strokeStyle=c;g.lineWidth=Math.max(.1,k);if(k<.12&&c!==A)continue;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()}},dot(x,y,r){g.globalCompositeOperation='lighter';g.fillStyle=A;g.beginPath();g.arc(x,y,r,0,T);g.fill()}}}
// where each animal lies on the Dial: distance from the centre and size
export const LIE=[[27.5,1.12],[27.6,1.12],[27.8,1.10],[27.2,1.14],[28.4,1.08],[28,1.12]];
// the creature of light: white where it glows, for a flat body that bends as it swims
export function beastSprite(i,S=512){const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),m=S/26;g.translate(S/2,S/2);g.scale(m,m);g.lineJoin=g.lineCap='round';const path=p=>{g.beginPath();p.forEach((q,k)=>k?g.lineTo(...q):g.moveTo(...q))};
 const L={body(f){g.globalCompositeOperation='destination-out';f();g.fillStyle='#fff';g.fill();g.globalCompositeOperation='source-over';f();g.fillStyle='rgba(255,255,255,.20)';g.fill();g.strokeStyle='#fff';g.lineWidth=.26;g.stroke()},line(p){path(p);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=.14;g.stroke()},limb(p,r){path(p);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=r*1.5;g.stroke()},dot(x,y,r){g.beginPath();g.arc(x,y,r,0,T);g.fillStyle='#fff';g.fill()}};BEAST[i](g,L);
 // glow: the same picture blurred, under itself
 const d=document.createElement('canvas');d.width=d.height=S;const h=d.getContext('2d');h.fillStyle='#000';h.fillRect(0,0,S,S);h.globalCompositeOperation='lighter';h.filter='blur(9px)';h.globalAlpha=.8;h.drawImage(c,0,0);h.filter='none';h.globalAlpha=1;h.drawImage(c,0,0);return d}
// real constellations: stars, then which ones are joined. The last is the Southern Cross
export const STARS=[[[[-4,-1.2],[-1.8,-2],[-1.5,0],[-3.6,.6],[.6,.4],[2.4,1],[4.4,.2]],[[0,1],[1,2],[2,3],[3,0],[2,4],[4,5],[5,6]]],
  [[[-2,3.6],[1.8,3.2],[-.7,.3],[0,0],[.7,-.3],[-1.8,-3.4],[2,-3.6],[0,5]],[[0,2],[1,4],[2,3],[3,4],[2,5],[4,6],[0,7],[7,1]]],
  [[[-3.8,1],[-2,-1],[0,.8],[2,-1.2],[3.8,1.2]],[[0,1],[1,2],[2,3],[3,4]]],
  [[[0,4.2],[0,1.4],[0,-1.4],[0,-4.4],[-3.4,.4],[-1.6,1],[1.7,1.6],[3.6,2.4]],[[0,1],[1,2],[2,3],[4,5],[5,1],[1,6],[6,7]]],
  [[[-3.6,3.4],[-3.9,2],[-3.6,.8],[-1.7,1.8],[-.6,1.1],[0,-.6],[.4,-2.4],[1.6,-3.6],[3.2,-3],[3.6,-1.6]],[[0,3],[1,3],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9]]],
  [[[-3.8,-1.2],[-1.6,-1],[-1.2,1],[-2.4,2.4],[-3.6,1.6],[2.4,.6],[4,-1.4],[2.2,-1.2]],[[0,1],[1,2],[2,3],[3,4],[2,5],[5,6],[6,7],[7,1]]],
  [[[0,2.1],[0,-2.4],[-1.5,.3],[1.4,.7]],[[0,1],[2,3]]]];
const FLOOR=[
function dial(k){const {g}=k;// a clock with animals where the numbers would be
 for(let r=3;r<46;r+=1.9){k.ring(r,.035,J);const n=Math.max(12,Math.round(r*T/2.6/6)*6);for(let i=0;i<n;i++)k.line((i+(Math.round(r)%2)*.5)/n*T,r,r+1.9,.035,J)}
 k.ring(45.3,.5);k.ring(44.3,.1);k.ring(41.6,.22);for(let i=0;i<360;i++)k.line(i/360*T,i%30==0?41.6:i%5==0?42.8:43.5,44.3,i%30==0?.26:i%5==0?.13:.06);
 k.ring(9,.34);k.ring(8.3,.1);k.ring(3.8,.3);for(let i=0;i<24;i++)k.at(0,0,i/24*T,()=>{g.fillStyle=A;g.beginPath();g.moveTo(-(i%2?.22:.42),4.1);g.lineTo(0,i%2?6.4:8);g.lineTo(0,4.1);g.fill()});
 for(let i=0;i<6;i++){const a=(i+.5)/6*T;k.line(a-.005,9,41.6,.08);k.line(a+.005,9,41.6,.08);for(const r of [14,40])k.star(Math.sin(a)*r,Math.cos(a)*r,1.1,8)}
 // sea waves under every animal, then the animal on top
 for(let i=0;i<6;i++){const a=i/6*T,[r,z]=LIE[i];for(const q of [12.4,38.6])for(let w=-3;w<=3;w++){const b=a+w*(q<20?.13:.125);k.at(Math.sin(b)*q,Math.cos(b)*q,b,()=>{g.strokeStyle=A;g.lineWidth=.12;g.beginPath();g.arc(-.6,0,.62,-.2,Math.PI+.2);g.stroke();g.beginPath();g.arc(.6,0,.62,-.2,Math.PI+.2);g.stroke()})}
  k.at(Math.sin(a)*r,Math.cos(a)*r,a,()=>{g.scale(z,z);BEAST[i](g,floorPen(g))})}g.globalCompositeOperation='lighter'},
function gears(k){const {g}=k;
 for(let r=19;r<46;r+=3.1){k.ring(r,.05,J);const n=Math.round(r*T/4.2/6)*6;for(let i=0;i<n;i++){const a=(i+(Math.round(r)%2)*.5)/n*T;k.line(a,r,r+3.1,.05,J);k.circ(Math.sin(a+.35/r)*(r+.35),Math.cos(a+.35/r)*(r+.35),.075,0,1,J)}}
 g.globalCompositeOperation='source-over';for(let i=0;i<6;i++){const a=i/6*T;k.circ(Math.sin(a)*GEAR,Math.cos(a)*GEAR,13.5,0,1,'#000')}k.circ(0,0,18.1,0,1,'#000');g.globalCompositeOperation='lighter';
 for(let i=0;i<6;i++){const a=i/6*T;g.save();g.beginPath();g.rect(-60,-60,120,120);g.arc(0,0,18.1,0,T,true);g.clip('evenodd');k.circ(Math.sin(a)*GEAR,Math.cos(a)*GEAR,13.75,.16);k.circ(Math.sin(a)*GEAR,Math.cos(a)*GEAR,14.05,.05);g.restore()}
 k.ring(45.3,.5);k.ring(44.4,.1);for(let i=0;i<180;i++)k.line(i/180*T,i%5?44.75:44.4,45,.07);
 for(let i=0;i<6;i++){const a=(i+.5)/6*T;k.at(Math.sin(a)*39.6,Math.cos(a)*39.6,a,()=>{const p=[];for(let n=0;n<12;n++)for(const [o,h] of [[-.3,-.35],[-.17,.35],[.17,.35],[.3,-.35]]){const b=(n+o)/12*T;p.push([Math.sin(b)*(3.5+h),Math.cos(b)*(3.5+h)])}k.path(p,.1,A,1);k.ring(2.5,.07);k.ring(1,.18);for(let n=0;n<4;n++)k.line(n/4*T,1,2.5,.14)});
  k.at(Math.sin(a)*23.6,Math.cos(a)*23.6,a,()=>{k.ring(1.3,.12);k.ring(.9,.04);k.star(0,0,.8,4);for(let n=0;n<6;n++)k.circ(Math.sin(n/6*T)*1.85,Math.cos(n/6*T)*1.85,.13,0,1)})}
 gear(k,17,34,8,[[13.2,15,24,.24],[9.6,12.7,8,.7],[4.6,9.0,8,.55]])},
function sea(k){const {g}=k,wave=(r,h,n,w,ph=0)=>{const p=[];for(let i=0;i<=720;i++){const a=i/720*T,q=r+h*Math.sin(a*n+ph);p.push([Math.sin(a)*q,Math.cos(a)*q])}k.path(p,w)};
 // cracks in the ice: they wander, split and get thinner
 reseed(404);const crack=(x,y,a,w,len)=>{let p=[[x,y]];for(let i=0;i<len;i++){a+=(rnd()-.5)*.9;x+=Math.sin(a)*.8;y+=Math.cos(a)*.8;if(x*x+y*y>2130)break;p.push([x,y]);if(rnd()<.10&&w>.035)crack(x,y,a+(rnd()<.5?-1:1)*(.5+rnd()*.6),w*.6,len*.6|0)}k.path(p,w,J);k.path(p,w*4,'#030')};for(let i=0;i<34;i++){const a=rnd()*T,r=4+Math.sqrt(rnd())*40;crack(Math.sin(a)*r,Math.cos(a)*r,rnd()*T,.05+rnd()*.07,14+rnd()*30|0)}
 k.seams(.16,J);
 k.ring(45.3,.5);k.ring(44.3,.08);for(let i=0;i<360;i++)k.line(i/360*T,i%30==0?41.6:i%10==0?42.8:43.6,44.3,i%30==0?.2:i%10==0?.1:.045);
 for(const [r,h,n] of [[13.6,.35,24],[20.5,.45,30],[27.5,.55,36],[34.5,.6,42]]){wave(r,h,n,.13);wave(r+.75,h,n,.045);wave(r-.75,h,n,.045)}
 // compass rose
 for(let i=0;i<32;i++){const a=i/32*T,L=i%8==0?12:i%4==0?10:i%2==0?8.2:6.6;k.at(0,0,a,()=>{const w=i%8==0?.95:i%4==0?.72:i%2==0?.45:.2;g.fillStyle=A;g.beginPath();g.moveTo(0,L);g.lineTo(w,4.6);g.lineTo(0,4.1);g.fill();k.path([[0,L],[w,4.6],[0,4.1],[-w,4.6]],.05,A,1)})}k.ring(3.9,.2);k.ring(6.2,.05);
 // tail flukes, one for each hour
 for(let i=0;i<12;i++){const a=(i+.5)/12*T;k.at(Math.sin(a)*38.7,Math.cos(a)*38.7,a,()=>{g.fillStyle=A;g.beginPath();g.moveTo(0,-1.5);g.quadraticCurveTo(.12,.2,.35,.5);g.quadraticCurveTo(1.3,.55,2.1,1.5);g.quadraticCurveTo(1,1.35,0,.95);g.quadraticCurveTo(-1,1.35,-2.1,1.5);g.quadraticCurveTo(-1.3,.55,-.35,.5);g.quadraticCurveTo(-.12,.2,0,-1.5);g.fill()})}
 for(let i=0;i<24;i++){const a=i/24*T;k.star(Math.sin(a)*(i%2?24:31),Math.cos(a)*(i%2?24:31),.42,4)}},
function far(k){// a star atlas. Real constellations, one in every arm of the spiral, the Southern Cross in the middle
 const C=STARS,R=[33,24];
 for(let r=6;r<46;r+=5)k.ring(r,.035,J);for(let i=0;i<36;i++)k.line(i/36*T,i%3?11:4,44.4,.035,J);k.ring(45.3,.5);k.ring(44.4,.08);for(let i=0;i<144;i++)k.line(i/144*T,i%12==0?42.6:i%4==0?43.5:44,44.4,i%12==0?.16:.05);
 k.circ(5,-3,31,.05);k.circ(-3,6,24,.05);k.circ(0,0,9.2,.16);k.circ(0,0,8.8,.04);reseed(88);
 const put=(c,x,y,a,z)=>k.at(x,y,a,()=>{const [p,l]=c;for(const [i,j] of l){const [ax,ay]=p[i],[bx,by]=p[j],d=Math.hypot(bx-ax,by-ay),e=.42/z/d;k.path([[(ax+(bx-ax)*e)*z,(ay+(by-ay)*e)*z],[(bx-(bx-ax)*e)*z,(by-(by-ay)*e)*z]],.15)}p.forEach(([u,v],i)=>{k.star(u*z,v*z,.62+((i*7)%4)*.24,8);k.circ(u*z,v*z,.17,0,1)})});
 for(let s=0;s<6;s++)for(const [n,r] of R.entries()){const a=s/6*T+(r-9)*.052;put(C[(s+n*3)%6],Math.sin(a)*(r+n*-1+2),Math.cos(a)*(r+n*-1+2),a+.35,n?.92:1.35)}
 put(C[6],0,6.3,0,.62);put(C[6],0,-6.3,Math.PI,.62);
 for(let i=0;i<620;i++){const a=rnd()*T,r=4.5+Math.sqrt(rnd())*39;k.circ(Math.sin(a)*r,Math.cos(a)*r,.07+Math.pow(rnd(),4)*.16,0,1)}},
function heart(k){const {g}=k;reseed(77);
 for(let r=4;r<46;r+=2.6){const n=Math.round(r*T/3.2/6)*6;for(let i=0;i<n;i++){const a=(i+(Math.round(r/2.6)%2)*.5)/n*T;g.strokeStyle=J;g.lineWidth=.05;g.beginPath();g.arc(Math.sin(a)*r,Math.cos(a)*r,1.75,-a,-a+Math.PI);g.stroke()}}
 // arteries: thick at the heart, splitting towards the rim
 const vein=(a,r,w)=>{const p=[];let q=r,b=a,dr=(rnd()-.5)*.02;while(q<44.6){p.push([Math.sin(b)*q,Math.cos(b)*q]);q+=.7;dr=dr*.86+(rnd()-.5)*.018;b+=dr;if(w>.07&&rnd()<.055){vein(b+.01,q,w*.62);vein(b-.01,q,w*.5);break}}for(let i=1;i<p.length;i++){const f=w*(1-.35*i/p.length);k.path([p[i-1],p[i]],f);k.path([p[i-1],p[i]],f*3.2,'#004')}if(p.length&&q>=44.6)k.circ(...p[p.length-1],w*.9+.06,0,1)};
 for(let i=0;i<18;i++)vein((i+rnd()*.5)/18*T,4,.5);
 for(const r of [42.6,38.9,34.8,30.1,24.6,17.4]){k.ring(r,.17);k.ring(r-.32,.045)}k.ring(45.3,.5);for(let i=0;i<120;i++)k.circ(Math.sin(i/120*T)*44.75,Math.cos(i/120*T)*44.75,i%10?.08:.2,0,1);k.ring(3.9,.25)}];
export function paint(i,S){const k=kit(S,SIZE);FLOOR[i](k);return k.c}
