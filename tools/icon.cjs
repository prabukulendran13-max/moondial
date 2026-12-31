// Draws the Home Screen icons from the game's own crab, eye and dust ball: node tools/icon.cjs
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),ty={'.js':'text/javascript','.html':'text/html','.css':'text/css'};
(async()=>{const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0],f=path.join(root,u==='/'?'index.html':u);if(!fs.existsSync(f)||f.endsWith('sw.js')){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':ty[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(0);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await(await b.newContext({viewport:{width:300,height:500}})).newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>localStorage.setItem('moondial4',JSON.stringify({v:4,money:0,lvl:1,woke:['crab'],team:['crab'],up:{},tips:['move','edge','kick']})));await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForFunction(()=>window.moondial?.g,null,{timeout:60000});await p.waitForTimeout(500);
const url=await p.evaluate(async()=>{const C=await import('three'),{U}=await import('./look.js'),T=await import('./things.js'),m=moondial;m.hold=true;await new Promise(r=>setTimeout(r,200));const n=1024,r=new C.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(n,n);r.toneMapping=C.ACESFilmicToneMapping;r.toneMappingExposure=.8;
 const s=new C.Scene(),c=new C.PerspectiveCamera(26,1,.1,80),crab=m.mates[0].m,ball=T.ball();crab.rotation.set(0,0,0);U.uPt.value.w=0;for(const v of U.uS.value)v.w=0;U.uSunC.value.setRGB(2.1,1.7,1.25);U.uAmA.value.set('#7a70c0');U.uAmB.value.set('#b9b2ea');U.uSun.value.set(-.55,.75,-.5).normalize();
 ball.position.set(0,-3.05,0);ball.traverse(o=>{if(o.isMesh)o.scale.setScalar(1)});ball.scale.setScalar(3);s.add(ball);crab.scale.setScalar(2.35/16);const EY=[-1.5,1.5].map(x=>{const e=T.eye(1.75,'#ff6b57');e.position.set(x*1.32,3.1,-2.5);crab.add(e);e.o=e.want=1;return e});s.add(crab);crab.updateMatrixWorld(true);for(let i=0;i<40;i++)for(const e of EY){e.look(0,24,-30,.1);e.children[2].visible=e.children[3].visible=false};const bx=new C.Box3().setFromObject(crab),q=bx.getCenter(new C.Vector3());crab.position.sub(q);const g=new C.Group();g.add(crab);g.rotation.x=-.92;g.position.set(0,.78,-1.4);s.add(g);
 c.position.set(0,2.6,-11.5);c.lookAt(0,-.12,0);r.render(s,c);return r.domElement.toDataURL()});
fs.writeFileSync('/tmp/icon-raw.png',Buffer.from(url.split(',')[1],'base64'));await b.close();srv.close();
require('child_process').execFileSync('python3',['-c',`
from PIL import Image
import math
n=1024;bg=Image.new('RGB',(n,n));px=bg.load();a,b,c=(70,182,240),(38,92,214),(30,24,96)
for y in range(n):
    for x in range(n):
        d=min(1,math.hypot(x-512,y-420)/760);k=d*2;p,q,t=(a,b,k) if k<1 else (b,c,k-1);px[x,y]=tuple(int(p[i]+(q[i]-p[i])*t) for i in range(3))
im=Image.open('/tmp/icon-raw.png').convert('RGBA');bg.paste(im,(0,0),im)
for s in (180,192,512):bg.resize((s,s),Image.LANCZOS).save('${root}/icon-%d.png'%s,optimize=True)
`]);console.log('icons written')})().catch(e=>{console.log('FAIL',e);process.exit(1)});
