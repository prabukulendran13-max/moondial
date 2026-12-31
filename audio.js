// All sound is made here, there are no audio files. Everything sits where a phone speaker can play it (200 Hz and up).
let ac,master,dry,noise,g={},on=true,mus,step=0,next=0,lively=0;
const SC=[0,2,4,7,9],hz=n=>261.63*2**((SC[((n%5)+5)%5]+12*Math.floor(n/5))/12);
export function start(){if(ac){wakeUp();return}try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch{return}
 master=ac.createDynamicsCompressor();const out=ac.createGain();out.gain.value=on?.8:0;g.out=out.gain;master.connect(out).connect(ac.destination);
 const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;l=l*.6+w*.4;d[i]=l*1.4}noise=b;
 // a small room, so notes ring
 const ir=ac.createBuffer(2,ac.sampleRate*1.8,ac.sampleRate);for(let c=0;c<2;c++){const e=ir.getChannelData(c);for(let i=0;i<e.length;i++)e[i]=(Math.random()*2-1)*Math.pow(1-i/e.length,3.2)}const cv=ac.createConvolver();cv.buffer=ir;const wet=ac.createGain();wet.gain.value=.22;dry=ac.createGain();dry.connect(master);dry.connect(cv).connect(wet).connect(master);
 const loop=(t,f,q)=>{const s=ac.createBufferSource();s.buffer=b;s.loop=true;const fl=ac.createBiquadFilter();fl.type=t;fl.frequency.value=f;fl.Q.value=q;const v=ac.createGain();v.gain.value=0;s.connect(fl).connect(v).connect(master);s.start(0,Math.random());return[v.gain,fl.frequency,s.playbackRate]};
 g.roll=loop('bandpass',420,.7);g.crisp=loop('highpass',2600,.5);mus=ac.createGain();mus.gain.value=.5;mus.connect(dry);next=ac.currentTime+.4;setInterval(beat,120)}
const ok=()=>ac&&ac.state==='running';
export function tone(f,len=.2,v=.12,type='sine',at=.005,to,when=0,dest){if(!ok())return;f=Math.min(f,9000);const o=ac.createOscillator(),q=ac.createGain(),t=ac.currentTime+when;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+len);q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(v,t+at);q.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(q).connect(dest||dry);o.start(t);o.stop(t+len+.05)}
const hiss=(f,to,len,v,q=1,when=0)=>{if(!ok())return;const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),a=ac.createGain(),t=ac.currentTime+when;s.buffer=noise;fl.type='bandpass';fl.Q.value=q;fl.frequency.setValueAtTime(f,t);fl.frequency.exponentialRampToValueAtTime(to,t+len);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v,t+.01);a.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(fl).connect(a).connect(dry);s.start(t,Math.random());s.stop(t+len+.05)};
const pluck=(n,v=.1,when=0,dest)=>{const f=hz(Math.min(n,24));tone(f,.7,v,'triangle',.004,0,when,dest);tone(f*2,.32,v*.4,'sine',.003,0,when,dest)};
// music: a slow tune that gets fuller while the animal wakes
const TUNE=[[0,5,7,9],[-3,4,7,8],[-5,2,5,9],[-2,3,6,8]];
function beat(){if(!ok())return;if(next<ac.currentTime-1)next=ac.currentTime+.05;while(next<ac.currentTime+.25){const w=next-ac.currentTime,c=TUNE[(step>>4)%4],i=step%16;if(i===0){for(const [k,n] of [[0,c[0]],[1,c[1]]])tone(hz(n),4.6,.030,'triangle',1.1,0,w,mus)}if([0,3,6,10,12,14].slice(0,2+Math.round(lively*4)).includes(i)&&Math.random()<.86)pluck(c[1+(Math.random()*3|0)]+(Math.random()<.3?5:0),.040+.018*lively,w,mus);if(lively>.55&&i%8===4)hiss(5200,3800,.06,.05,2,w);next+=.21-.03*lively;step++}}
export const mood=v=>{lively=v};
export const rolling=(v,R,cut)=>{if(!g.roll||!ok())return;const t=ac.currentTime;g.roll[0].setTargetAtTime(v*(.10+.10*Math.min(1,R/3)),t,.07);g.roll[1].setTargetAtTime(620-150*Math.min(2.4,R),t,.1);g.roll[2].setTargetAtTime(.7+v*.5,t,.1);g.crisp[0].setTargetAtTime(cut*.075,t,.05)};
export const line=n=>pluck(5+n%8,.055);// a gold line comes free
export const glass=n=>{pluck(7+n,.13);pluck(12+n,.07,.06);tone(hz(17+n),.5,.03,'sine',.01,0,.1)};
export const grow=n=>{pluck(5+n*2,.09);tone(hz(3+n*2),.22,.05,'sine',.01,hz(5+n*2))};
export const grab=(s,k=0)=>{tone(300+260/s,.16,.16,'square',.004,640+300/s);pluck(4+Math.min(12,Math.round(4/s)+k),.1,.05);hiss(1200,500,.12,.16)};
export const bonk=(r=1)=>{tone(330/Math.sqrt(r),.16,.24,'triangle',.003,200/Math.sqrt(r));hiss(700,300,.1,.2)};
export const kick=()=>{tone(300,.14,.34,'triangle',.002,200);tone(210,.24,.24,'triangle',.02,520);hiss(500,2200,.2,.26)};
export const full=()=>{tone(260,.3,.22,'triangle',.003,200);pluck(9,.12);pluck(12,.12,.09);pluck(14,.10,.18)};
export const drop=m=>{hiss(1600,260,.7,.14,1.4);tone(980+m*60,1.1,.07,'sine',.02,260);for(let i=0;i<=m;i++)pluck(5+i*2,.085,.05+i*.07)};
export const land=(m=1)=>{tone(300,.5,.16+.05*m,'triangle',.003,200);hiss(700,220,.7,.16+.05*m,.7);for(let i=0;i<m;i++)pluck(7+i*2,.06,.05+i*.06)};
export const cash=n=>tone(900+Math.min(12,n)*55,.05,.03,'square',.002);
export const buy=()=>{[0,2,4,7].forEach((n,i)=>pluck(6+n,.10,i*.055));hiss(900,3200,.25,.08)};
export const part=n=>{[0,2,4].forEach((k,i)=>pluck(5+n+k,.12,i*.08));hiss(2400,5200,.5,.05)};
export const rumble=()=>{hiss(240,420,2.2,.35,.6);for(let i=0;i<14;i++)tone(180+Math.random()*60,.12,.08,'triangle',.004,140,i*.13)};
export const rise=()=>{[0,2,4,5,7,9,10,12,14].forEach((n,i)=>pluck(n,.10,i*.11));tone(hz(0),3.6,.10,'triangle',.8);tone(hz(4),3.6,.08,'triangle',1)};
export const splash=()=>{hiss(500,2600,.9,.22,.7);hiss(3000,700,1.6,.12,.7,.15);[12,9,7,5].forEach((n,i)=>pluck(n,.07,.1+i*.09))};
export const boing=()=>{tone(230,.34,.22,'triangle',.004,640);tone(460,.3,.06,'sine',.01,900)};
export const whoosh=()=>{hiss(420,2100,.4,.22,.9);hiss(2100,500,.5,.10,.9,.25)};
export const purr=()=>{for(let i=0;i<16;i++)tone(205+Math.sin(i*.4)*22,.07,.10,'sawtooth',.02,190,i*.075)};
export const thump=()=>{tone(260,.4,.35,'triangle',.003,120);hiss(420,200,.5,.4,.8)};
export const say=()=>{for(let i=0;i<3;i++)tone(1100+Math.random()*700,.045,.02,'square',.002,0,i*.055)};
export const snore=()=>{tone(210,1.5,.035,'sawtooth',.5,240);tone(330,1.1,.025,'sine',.3,250,1.7)};
export const voice=big=>{const f=big?230:420;tone(f,1.6,.13,'sine',.3,f*1.8);tone(f*1.8,1.5,.10,'sine',.2,f*.9,1.3);tone(f*2.02,1.4,.03,'sine',.4,f*3.5)};
export function mute(v){on=v===undefined?!on:!v;if(g.out)g.out.setTargetAtTime(on?.8:0,ac.currentTime,.05);return on}
export const sleep=h=>{if(ac)(h?ac.suspend():ac.resume()).catch(()=>{})};
// after a phone call or Siri, iPhones leave sound stopped until the next touch
export const wakeUp=()=>{if(ac&&ac.state!=='running'&&ac.state!=='closed')ac.resume().catch(()=>{})};
