// All sound is synthesised; there are no audio files.
let ac,master,noise,g={},on=true;
export function start(){ if(ac){wakeUp();return}
 try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch{return}
 master=ac.createGain();master.gain.value=on?.7:0;master.connect(ac.destination);
 const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;noise=b;
 const loop=(type,f,q)=>{const s=ac.createBufferSource();s.buffer=b;s.loop=true;const fl=ac.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const v=ac.createGain();v.gain.value=0;s.connect(fl).connect(v).connect(master);s.start();return v.gain};
 g.brush=loop('bandpass',1700,.8);g.vac=loop('bandpass',620,3);g.jet=loop('lowpass',420,.5);
 const m=ac.createOscillator(),mg=ac.createGain(),ml=ac.createBiquadFilter();m.type='sawtooth';m.frequency.value=48;ml.type='lowpass';ml.frequency.value=240;mg.gain.value=0;m.connect(ml).connect(mg).connect(master);m.start();g.motor=mg.gain;g.motorF=m.frequency;
 // slow pad
 const pf=ac.createBiquadFilter(),pg=ac.createGain();pf.type='lowpass';pf.frequency.value=600;pg.gain.value=.055;pf.connect(pg).connect(master);
 const ch=[[110,164.8,220,277.2],[98,146.8,220,246.9],[87.3,130.8,196,261.6],[92.5,138.6,207.7,277.2]];
 const os=ch[0].map((f,i)=>{const o=ac.createOscillator();o.type=i%2?'triangle':'sawtooth';o.frequency.value=f;o.detune.value=i*5-8;o.connect(pf);o.start();return o});
 let c=0;setInterval(()=>{c=(c+1)%ch.length;os.forEach((o,i)=>o.frequency.setTargetAtTime(ch[c][i],ac.currentTime,2.2));if(Math.random()<.7)tone(ch[c][2+(Math.random()*2|0)]*4,3.5,.025,'sine',.3)},13000)}
export const level=(k,v)=>{if(g[k])g[k].setTargetAtTime(v,ac.currentTime,.06)};
export const motor=(v,f)=>{if(g.motor){g.motor.setTargetAtTime(v,ac.currentTime,.1);g.motorF.setTargetAtTime(f,ac.currentTime,.1)}};
export function tone(f,len=.2,v=.12,type='sine',at=.005,to){if(!ac||ac.state!=='running')return;const o=ac.createOscillator(),q=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+len);q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(v,t+at);q.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(q).connect(master);o.start(t);o.stop(t+len+.05)}
export const step=()=>tone(70,.12,.16,'sine',.004,38);
export const coin=()=>{tone(880,.16,.06);setTimeout(()=>tone(1318,.25,.06),70)};
export const buy=()=>{[440,554,659,880].forEach((f,i)=>setTimeout(()=>tone(f,.3,.07,'triangle'),i*65))};
export const nope=()=>tone(150,.18,.09,'square',.005,110);
export const thump=()=>{tone(95,.9,.5,'sine',.004,26);tone(320,.3,.08,'triangle',.004,60)};
export const wake=()=>{tone(55,5,.3,'sine',.4);[220,277,330,440,554,659,880].forEach((f,i)=>setTimeout(()=>tone(f,3.2,.075,'sine',.02),i*190))};
export function mute(){on=!on;if(master)master.gain.setTargetAtTime(on?.7:0,ac.currentTime,.05);return on}
export const sleep=h=>{if(ac)(h?ac.suspend():ac.resume()).catch(()=>{})};
// after a phone call or Siri, iPhones leave sound stopped until the next touch
export const wakeUp=()=>{if(ac&&ac.state!=='running'&&ac.state!=='closed')ac.resume().catch(()=>{})};
// a short crackle before a radio voice; nothing for your own thoughts
export const radio=who=>{if(!who)return;for(let i=0;i<3;i++)setTimeout(()=>tone(1500+Math.random()*900,.05,.03,'square',.002),i*60);setTimeout(()=>tone(880,.12,.04,'sine'),200)};
export const whale=()=>{const f=150+Math.random()*90;tone(f,2.6,.11,'sine',.5,f*1.7);setTimeout(()=>tone(f*1.7,2.2,.08,'sine',.3,f*.8),2100)};
