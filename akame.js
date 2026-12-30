// Tiny Akame. Watches one terminal and one folder, and judges both. Nothing leaves this PC.
const {createCanvas,Path2D,GlobalFonts}=require('@napi-rs/canvas'),fs=require('fs'),path_=require('path'),{spawn,execFile}=require('child_process')
GlobalFonts.registerFromPath(path_.join(__dirname,'fonts/Inter_700Bold.ttf'),'Xbold')
const {sin,cos,PI,abs,exp,min,max}=Math,cl=v=>min(1,max(0,v)),S=(a,d,t)=>{const k=cl((t-a)/d);return k*k*(3-2*k)}
let W=1040,H=820,canvas=createCanvas(W,H),c=canvas.getContext('2d')
const at=(x,y,s=1,r=0)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,s)},end=()=>c.restore()
const path=(p,col,st,b=4)=>{const a=new Path2D(p);if(col){c.fillStyle=col;c.fill(a)}if(st){c.strokeStyle=st;c.lineWidth=b;c.stroke(a)}}
const ln=(p,col,w=4)=>path(p,null,col,w),oval=(x,y,w,h,col,st=null,b=3)=>{c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);if(col){c.fillStyle=col;c.fill()}if(st){c.strokeStyle=st;c.lineWidth=b;c.stroke()}}
let cast;const rig=()=>cast=require('./mascot.js')({c,path,ln,oval,at,end,Path2D,sin,cos,PI,abs});rig()

const REST={lid:.12,brow:1,browL:0,browR:0,down:.4,smile:0,sad:0,frown:0,gx:0,gy:0,blush:0,iris:1}
const DEAD={lid:.42,brow:3,smile:-.35}
const Z=.56 // her normal size. Bigger number, bigger Akame.

// ---- moves: u = seconds since the move began, d = seconds of speech. Each returns where she wants to be; springs do the rest.
const MOVES={
 lean:u=>({up:1,x:-46,tilt:-.1,ex:{...DEAD,gx:-7}}),
 pancake:(u,d)=>({up:1,squash:u<.16?-.22:u<d+.7?.62:0,ex:{...DEAD,lid:.3}}),
 creep:(u,d)=>({up:1,x:-60,z:Z*(1+.75*S(.1,d+.5,u)),tilt:-.05*S(.1,d,u),ex:{lid:.24,brow:4,smile:-.2,frown:.35*S(.3,d,u)}}),
 side:(u,d)=>({side:1,ex:{...DEAD,lid:.26,gx:-8}}),
 hang:(u,d)=>({hang:1,ex:{...DEAD,lid:.2,gx:-6}}),
 shake:u=>({up:1,x:-20+34*sin(u*15)*exp(-1.9*u),tilt:.13*sin(u*15-.6)*exp(-1.7*u),ex:{...DEAD,lid:.5}}),
 rage:(u,d)=>({up:1,z:Z*(1+.25*S(0,.8,u)),x:-30+3*sin(u*41)*S(.3,.6,u),y:2*sin(u*53)*S(.3,.6,u),ex:{lid:.1+.22*max(0,sin(u*9)),brow:4,frown:.8,smile:-.5}}),
 smug:u=>({up:1,x:-40,tilt:-.14,ex:{lid:.36,browL:-7,smile:.45,gx:-8}}),
 scan:(u,d)=>({up:1,x:-60,z:Z*1.12,ex:{lid:.05,brow:-1,smile:-.1,gx:u<d*.8?-9+5*sin(u*5):-7,gy:-2}}),
 sleep:(u,d)=>{const nod=u<.9?S(.1,.8,u):u<1.02?1-S(.9,.12,u):0;return{up:.92,squash:.05*nod,tilt:.2*nod,ex:u<.95?{lid:1,down:1.4,smile:0}:{...DEAD,lid:.55+.1*sin(u*1.7),down:.8}}},
 fine:(u,d)=>({up:u<2.1+d+1.1?1:.0,slow:1,x:-20,ex:u<2?{lid:.08,brow:0,smile:0}:{lid:.3,smile:.12,gx:9,gy:3,blush:.6,down:.9,tilt:.06}}),
 giant:(u,d)=>({up:1,z:2.05,ex:{lid:.12,brow:1,smile:0,gx:u<1.4?0:-6}}),
}
// ---- what she says
// name: [text, move, the line that follows it by itself]
const L={
 fast:['That crashed so fast, I think it was relieved.','lean'],two:['Two.','pancake'],three:["Three. At least you're consistent. Not a compliment.",'smug'],never:["I've never been this disappointed, this fast.",'side'],
 bracket:["You opened a bracket, and never closed it. Like every project you've ever started.",'creep'],five:["That's five in a row. I'm counting.",'rage'],
 push:['You pushed without protection.','hang'],final:['Final. V2. Real. Who hurt you?','scan'],homework:['And a folder called homework. Forty gigabytes.','smug'],
 night:['I saw what you clicked at two in the morning.','sleep'],fine:['...Fine.','fine','word'],word:['It was one word.','lean'],
 no:['No.','shake'],nope:['Nope.','side'],ew:['Ew.','pancake'],giant:['Hi.','giant'],leave:["I'm not angry. I'm just leaving.",'lean'],
}
// USUAL: fails one to four in a row. LATER: from the sixth on, around and around.
const KEYS=[null,'fast','bracket','three','push','final','homework','night','fine','giant'],USUAL=['fast','two','three','never'],LATER=['no','nope','ew']

// ---- state
const spring=(v,k,d)=>({v,s:0,k,d}),go=(q,to,dt)=>{for(let i=0;i<4;i++){const h=dt/4;q.s+=(q.k*(to-q.v)-q.d*q.s)*h;q.v+=q.s*h}}
const q={up:spring(0,170,15),x:spring(0,150,15),y:spring(0,300,20),z:spring(Z,120,14),tilt:spring(0,140,11),sq:spring(0,260,12),rot:spring(0,120,9),side:spring(0,120,14),hang:spring(0,130,14),bub:spring(0,300,20),arms:spring(0,150,17),wx:spring(0,160,17),wy:spring(0,190,17)}
let clock=0,kick=9,act=null,next=null,hidden=false,ex={...REST},streak=0,late=false,quitting=false,talk=0
let area={x:0,y:0,w:2560,h:1500},mouse={x:0,y:0},drag=null,mode='up'
function say(k){if(quitting&&k!=='leave')return;const [text,move]=L[k];const d=text.length*.052+.12;const m={k,text,move,u:0,d,wait:move==='fine'?2.15:move==='sleep'?1.15:.42};m.len=m.wait+d+(move==='fine'?2.4:1.9)
 // changing between floor, side and ceiling needs her off screen first
 const kind=n=>n==='side'?'side':n==='hang'?'hang':n==='giant'?'giant':'up'
 if(kind(move)!==mode){next={m,mode:kind(move)};act=null}else{act=m;next=null;kick=0;q.sq.s-=2.2}
 hidden=false}
const settled=()=>q.up.v<.03&&q.side.v<.03&&q.hang.v<.03

function resize(w,h){if(w===W&&h===H)return;W=w;H=h;canvas=createCanvas(W,H);c=canvas.getContext('2d');rig()}
function step(dt){
 clock+=dt;kick+=dt
 if(act){act.u+=dt;if(act.u>act.len){const then=L[act.k][2];act=null;if(then)say(then);else if(mode!=='up')next={m:null,mode:'up'}}}
 let g={up:hidden?0:.93,tilt:.035*sin(clock*.5),ex:{lid:.3,brow:2}} // resting: leans on her folded arms, bored
 if(act)g=MOVES[act.move](act.u,act.d)
 if(next){g={up:0,ex:DEAD};if(settled()){mode=next.mode;act=next.m;next=null;kick=0;for(const n of ['up','side','hang'])q[n].v=q[n].s=0;if(mode==='giant'){resize(1500,min(1500,area.h));q.z.v=2.05}else{resize(1040,820);if(q.z.v>1.2)q.z.v=Z}}}
 if(drag)g={up:1,x:-250,ex:{lid:-.1,iris:.84,brow:-5}}
 q.up.k=g.slow&&g.up===0?14:170;q.up.d=g.slow&&g.up===0?7.5:15
 go(q.up,g.up||0,dt);go(q.side,g.side||0,dt);go(q.hang,g.hang||0,dt);go(q.x,g.x||0,dt);go(q.y,g.y||0,dt);go(q.z,g.z||Z,dt);go(q.tilt,g.tilt||0,dt);go(q.sq,g.squash||0,dt)
 go(q.arms,mode==='up'&&!act&&!next&&!drag&&!hidden?1:0,dt)
 // carried: she trails behind the mouse and swings
 const tx=drag?mouse.x-(drag.x):0,ty=drag?mouse.y-(drag.y):0;go(q.wx,tx,dt);go(q.wy,ty,dt);go(q.rot,drag?max(-.4,min(.4,q.wx.s/3200)):0,dt)
 const s=act?act.u-act.wait:-1;go(q.bub,act&&s>0&&act.u<act.len-.3?1:0,dt)
 const speaking=s>0&&s<act.d;talk+=((speaking?.25+.75*abs(sin(s*11.5)*cos(s*4.1)):0)-talk)*min(1,dt*28)
 // eyes follow the mouse unless the move says where to look
 const hx=area.x+area.w-W+faceX(),hy=area.y+area.h-H+faceY(),dx=mouse.x-hx,dy=mouse.y-hy,l=Math.hypot(dx,dy)||1,t={...REST,...g.ex};if(!g.ex||g.ex.gx==null){t.gx=9*dx/max(l,260);t.gy=6*dy/max(l,260)}
 for(const n in REST)ex[n]+=(t[n]-ex[n])*min(1,dt*(n[0]==='g'?16:11))
}
const scale=()=>q.z.v
function faceX(){return mode==='giant'?W*.55:mode==='side'?W+330-490*q.side.v:770+q.x.v}
function faceY(){const z=scale();if(mode==='side')return 440;if(mode==='hang')return 546*z-60-(1-q.hang.v)*860*z;return H+60-546*z+(1-q.up.v)*840*z+q.y.v}
function draw(){
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H)
 if(process.env.BACK){c.fillStyle='#4a5568';c.fillRect(0,0,W,H)}
 const z=scale(),x=faceX(),y=faceY()
 const o={x:0,y:0,z,ex,tilt:q.tilt.v,squash:max(-.35,min(.75,q.sq.v)),clock,talk,kick,wide:.4,hold:null}
 at(x,y,1,mode==='hang'?PI+.05*sin(clock*2.2)*q.hang.v:mode==='side'?-1.02+.03*sin(clock*2):0)
 if(q.rot.v){c.translate(0,-250*z);c.rotate(q.rot.v);c.translate(0,250*z)}
 cast.draw(o);end()
 const lift=cl((-q.wy.v)/60);if(lift>0){c.save();c.globalCompositeOperation='destination-out';const g=c.createLinearGradient(0,H-190,0,H-20);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${lift})`);c.fillStyle=g;c.fillRect(0,H-190,W,190);c.restore()}
 if(q.arms.v>.01){ // now and then she drums her fingers, little finger first
  const b=clock%7,tap=[0,1,2,3].map(i=>{const v=(b-5.2-(3-i)*.085)%.62;return b>5.2&&b<6.9&&v>0&&v<.2?sin(v/.2*PI):0})
  cast.arms(x-q.x.v*.5,H+(1-q.arms.v)*210*z,z,tap)}
 bubble(z,x,y)
}
function bubble(z,x,y){
 if(q.bub.v<.02||!act&&q.bub.v<.05)return;const m=act||bubble.last;if(!m)return;bubble.last=m
 const huge=mode==='giant',big=m.text.length<9,fs_=huge?150:big?74:42,max_=430;c.font=fs_+'px Xbold';const words=m.text.split(' '),rows=[''];for(const w of words){const r=rows[rows.length-1],n=r?r+' '+w:w;if(c.measureText(n).width>max_&&r)rows.push(w);else rows[rows.length-1]=n}
 const lh=fs_*1.24,w=max(...rows.map(r=>c.measureText(r).width))+72,h=rows.length*lh+50
 // the bubble sits to her left and never covers her
 const edge=huge?W*.3:mode==='side'?x-190:x-245*z*1.15-14,bx=max(16,min(edge-w,W-w-20)),by=mode==='hang'?max(20,y-h*.2):max(20,mode==='side'?y-h*.5:m.move==='pancake'&&q.sq.v>.2?H-h-70:min(H-h-150,y-h*.75)),tail=mode==='hang'?by+h*.4:by+h*.62
 at(bx+w,tail,max(0,q.bub.v),.05*(1-q.bub.v));c.translate(-bx-w,-tail);c.lineJoin='round'
 const p=new Path2D();p.roundRect(bx,by,w,h,30);const t=new Path2D(`M${bx+w-6} ${tail-20}L${bx+w+34} ${tail+6}L${bx+w-6} ${tail+22}Z`)
 c.strokeStyle='#05060c';c.lineWidth=11;c.stroke(p);c.stroke(t);c.fillStyle='#fff';c.fill(p);c.fill(t)
 c.fillStyle='#0a0a0c';c.textAlign='left';c.textBaseline='middle';c.font=fs_+'px Xbold';let left=Math.ceil(cl((m.u-m.wait)/m.d)*m.text.length+.001);rows.forEach((r,i)=>{c.fillText(r.slice(0,max(0,left)),bx+36,by+25+lh*(i+.5));left-=r.length+1});end()
}

// ---- deciding what to say
function fail(why){streak++
 const h=new Date().getHours();if(h<5&&!late&&streak>1){late=true;return say('night')}
 if(why)return say(why);if(streak===5)return say('five');if(streak>5)return say(LATER[(streak-6)%LATER.length]);say(USUAL[streak-1])}
function pass(){const had=streak;streak=0;if(had>=3)say('fine')} // quiet when it works, unless you suffered for it
function ran(e){
 const cmd=(e.cmd||'').trim();if(/^git\s+push\b/i.test(cmd)){if(!e.ok)streak++;return say('push')}
 if(e.ok){if(/^(node|npm|npx|python|py|dotnet|cargo|go|java|tsc|\.\\|\.\/)/i.test(cmd))pass();return}
 const f=cmd.match(/^node\s+"?([^\s"]+\.[cm]?js)"?/i);if(!f||streak>=4)return fail()
 // --check only reads the file for grammar, it does not run it
 execFile('node',['--check',f[1]],{cwd:e.dir,windowsHide:true},(err,_,er)=>fail(err&&!streak&&/missing \)|Unexpected end|Unexpected token '?[})\]]/.test(er)?'bracket':null))}
module.exports={say,step,draw,ran,fail,pass,get canvas(){return canvas},get s(){return{mode,act,streak,q}},set mouse(m){mouse=m},setDrag(d){drag=d}}

// ---- the live app
if(require.main===module){
 const log=path_.join(__dirname,'events.log'),dir=process.argv[2]||path_.join(__dirname,'demo');fs.writeFileSync(log,'')
 const win=spawn(path_.join(__dirname,'AkameWindow.exe'),{stdio:['pipe','pipe','inherit']});let seen=0,tail='',last=0,out=false
 const bye=()=>{try{win.kill()}catch{}process.exit(0)};win.on('exit',()=>process.exit(0));win.on('error',e=>{console.error(e.message);process.exit(1)});win.stdin.on('error',bye)
 const send=()=>{const now=performance.now(),dt=min(.05,(now-last)/1000||.016);last=now;step(dt);if(quitting&&act&&act.k==='leave'&&act.u>act.wait+act.d+.6)bye();draw();const d=canvas.data(),b=Buffer.from(d.buffer,d.byteOffset,d.length),h=Buffer.alloc(16)
  h.writeInt32LE(Math.round(area.x+area.w-W+q.wx.v),0);h.writeInt32LE(Math.round(mode==='hang'?area.y:area.y+area.h-H+q.wy.v),4);h.writeInt32LE(W,8);h.writeInt32LE(H,12);win.stdin.write(h);win.stdin.write(b)}
 // quitting gets one last line, quitting twice skips it
 win.stdout.on('data',d=>{tail+=d;const rows=tail.split('\n');tail=rows.pop();for(const r of rows){const a=r.trim().split(' ')
  if(a[0]==='screen'){area={x:+a[1],y:+a[2],w:+a[3],h:+a[4]};last=performance.now();send()}
  else if(a[0]==='f'){mouse={x:+a[1],y:+a[2]};send()}
  else if(a[0]==='down'&&mode==='up'){drag={x:mouse.x-q.wx.v,y:mouse.y-q.wy.v,far:0}}
  else if(a[0]==='up'&&drag){const far=Math.hypot(q.wx.v,q.wy.v);drag=null;if(far>120)say('no');else{q.sq.s+=5;kick=0}}
  else if(a[0]==='key'){const n=+a[1];if(n===0){hidden=!hidden;act=null;if(mode!=='up')next={m:null,mode:'up'}}else say(KEYS[n])}
  else if(a[0]==='nokey')console.log('Ctrl+Alt+'+a[1]+' is used by another program.')
  else if(a[0]==='quit'){if(quitting)bye();quitting=true;drag=null;say('leave');setTimeout(bye,6000)}}})
 setInterval(()=>{let z;try{z=fs.statSync(log).size}catch{return}if(z<=seen)return;const fd=fs.openSync(log,'r'),b=Buffer.alloc(z-seen);fs.readSync(fd,b,0,b.length,seen);fs.closeSync(fd);const i=b.lastIndexOf(10);if(i<0)return;seen+=i+1
  for(const r of b.subarray(0,i).toString('utf8').replace(/^\uFEFF/,'').split('\n'))if(r.trim())try{ran(JSON.parse(r))}catch(e){console.error('skipped event',e.message)}},60)
 const boss=+process.argv[3];if(boss)setInterval(()=>{try{process.kill(boss,0)}catch{bye()}},1000) // leaves when its terminal does
 const known=new Set(fs.readdirSync(dir));fs.watch(dir,()=>setTimeout(()=>{let l;try{l=fs.readdirSync(dir)}catch{return}for(const f of l)if(!known.has(f)){known.add(f);if(/final.*(v\d|real)|real.*final/i.test(f))say('final');else if(/^homework$/i.test(f))say('homework')}for(const f of known)if(!l.includes(f))known.delete(f)},120))
}
