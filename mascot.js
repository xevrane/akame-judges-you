// Xevrane's mascot. Vector drawing in the profile picture's own 474 x 474 coordinate space.
// Moods are deliberately small: only eyelids, gaze, brows and mouth change.
module.exports=({c,path,ln,oval,at,end,Path2D,sin,cos,PI,abs})=>{
const INK='#05060f',SKIN='#f8ebe6',SHADE='#a98d95',NECK='#8d737d',HAIR='#232a45',DARK='#080b18',GLOSS='#5d76a8',WHITE='#e6ecfb',CSH='#7c8bab',LINE='#3b4763',DRESS='#1c1928',STRAP='#312a40',RED='#c22a35',RED2='#7d1622'
const MOODS={
 base:{},
 tired:{lid:.34,brow:3},
 closed:{lid:1},
 side:{gx:-7,lid:.1},
 up:{gx:3,gy:-5,brow:-3},
 soft:{mouth:'soft'},
 bye:{mouth:'soft',lid:.12},
 focus:{brow:4,frown:1,lid:.08},
 wide:{lid:-.12,iris:.8,brow:-6,mouth:'small'},
}
const stroke=(p,w=2.2,col=INK)=>ln(p,col,w)
// Ink line that swells in the middle and tapers to a point at both ends.
const ink=(str,w=3,col=INK,tail=.12)=>{for(const s of str.split('M').slice(1)){
 const n=s.match(/-?[\d.]+/g).map(Number);let P=[]
 for(let i=0;i<=14;i++){const u=i/14;if(n.length===4)P.push([n[0]+(n[2]-n[0])*u,n[1]+(n[3]-n[1])*u]);else{const a=(1-u)*(1-u),b=2*u*(1-u),d=u*u;P.push([a*n[0]+b*n[2]+d*n[4],a*n[1]+b*n[3]+d*n[5]])}}
 const A=[],B=[];P.forEach(([x,y],i)=>{const [x0,y0]=P[Math.max(0,i-1)],[x1,y1]=P[Math.min(14,i+1)],l=Math.hypot(x1-x0,y1-y0)||1,h=w/2*Math.max(tail,sin(PI*i/14)**.6);A.push([x-(y1-y0)/l*h,y+(x1-x0)/l*h]);B.unshift([x+(y1-y0)/l*h,y-(x1-x0)/l*h])})
 path('M'+A.concat(B).map(q=>q.map(v=>v.toFixed(2)).join(' ')).join('L')+'Z',col)}}
const lg=(x0,y0,x1,y1,...s)=>{const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach(([o,k])=>g.addColorStop(o,k));return g}
const shape=(p,col,w=2.2)=>path(p,col,INK,w)
const BANGS='M-5 48C4 12 28 -18 60 -44C94 -72 130 -86 172 -86C244 -86 292 -48 330 0Q372 50 398 108Q412 146 424 194L350 191L327 208L318 216L320 180Q319 140 307 105L311 140L309 162L303 128Q296 98 274 65Q280 105 273 148Q269 108 246 60Q253 110 251 178Q243 140 241 105Q243 170 226 231L221 200Q207 172 192 148L204 180L210 199Q188 168 179 145Q160 95 150 65Q141 110 147 174Q128 130 122 90Q118 140 119 208L60 240L-6 200Q-16 120 -5 48Z'
const L={
 lash:'M118 191Q138 177 160 171Q178 167 190 165L186 169L182 171Q189 177 194 179L187 178L191 183Q181 177 171 177Q150 177 136 190Q129 194 124 200L131 213L119 207Z',
 white:'M123 200Q138 184 170 175L185 180Q191 194 184 202Q166 209 148 217Q130 212 123 200Z',
 lid:'M112 176L196 150L196 172Q178 168 160 174Q136 182 118 200Z',
 low:'M121 207L131 213M139 215L145 216M148 218L157 212L168 209L180 206L184 201',shut:'M119 199Q137 211 158 208Q177 204 191 193',
 brow:'M117 170Q148 155 181 148',crease:'M133 177Q158 165 186 156',ix:157,iy:195,rx:18.5,ry:23,hx:143,hy:190,hr:6.3,drop:[2,25]}
const Rr={
 lash:'M249 151Q262 139 281 131Q300 127 318 131L313 135L311 143L310 163Q306 148 302 137L289 136Q270 139 262 148L252 161Z',
 white:'M253 160Q264 143 289 135L304 137Q311 148 308 160Q292 169 271 173Q259 168 253 160Z',
 lid:'M243 136L318 108L318 131Q300 128 281 134Q262 142 250 160Z',
 low:'M269 172L276 173L288 170L300 166M303 163L308 159',shut:'M251 157Q266 168 284 165Q300 161 311 152',
 brow:'M240 134Q266 119 296 106',crease:'M243 140Q256 134 271 128',ix:280,iy:153,rx:16.5,ry:20,hx:268,hy:150,hr:5,drop:[1.5,21]}
function eye(e,m,lid){
 if(lid>.86){stroke(e.shut,3.6);return}
 const gx=m.gx||0,gy=m.gy||0,k=m.iris||1
 c.save();c.clip(new Path2D(e.white))
 path(e.white,WHITE)
 at(gx,gy)
 at(e.ix,e.iy,1,-.2)
 oval(0,0,e.rx*k,e.ry*k,'#4d0c22',INK,3)
 c.save();c.beginPath();c.ellipse(0,0,(e.rx-1.5)*k,(e.ry-1.5)*k,0,0,PI*2);c.clip()
 path('M-24 4Q-10 0 -8 4Q0 22 9 2Q12 -8 24 -8V30H-24Z',lg(0,-4,0,24,[0,'#9c1f40'],[1,'#e2486a']))
 ln('M-8 9Q0 20 10 5','#f6a5ae',2.2);oval(8,9,2.4,3,'#ffd9dc')
 c.restore()
 oval(1,-6,5.2*k,8.6*k,'#0a0410');end()
 end()
 // shadow cast by the upper lid
 c.save();c.globalAlpha=.5;c.translate(1,10);path(e.lid,'#4d5f88');c.restore()
 at(gx,gy);oval(e.hx,e.hy,e.hr*.92,e.hr,'#ffffff');end()
 if(lid>0){at(e.drop[0]*lid,e.drop[1]*lid);path(e.lid,SKIN);c.translate(-e.drop[0]*lid*.0,-14);path(e.lid,SKIN);end()}
 c.restore()
 if(lid>0){at(e.drop[0]*lid,e.drop[1]*lid);const q=new Path2D(e.lid);c.save();c.clip(q);end2(e,lid);c.restore();end()}
 stroke(e.low,2)
 at(e.drop[0]*lid,e.drop[1]*lid);path(e.lash,INK);end()
}
// hides the antialiased rim left above a lowered lid
function end2(e,lid){c.translate(-e.drop[0]*lid,-e.drop[1]*lid);ln(e.white,SKIN,3)}
function mouth(kind,talk,wide=.4,smile=null){
 if(talk>.12){
  const o=Math.min(1,talk),h=3+8*o
  at(257,267,1,-.3-.05*(smile||0));c.scale(.72+.55*wide+.1*(smile||0),1.12-.3*wide)
  shape(`M-11 -1Q0 ${-3-o} 11 -1Q${8} ${h} 0 ${h+1}Q-8 ${h} -11 -1Z`,'#5b1f30',2)
  if(o>.45)path(`M-6 ${h-1}Q0 ${h-4.5} 6 ${h-1}Q0 ${h+1.4} -6 ${h-1}Z`,'#c4636f')
  end();return
 }
 if(smile!=null){const k=smile,n=v=>v.toFixed(2);ink(`M${n(243-k)} ${n(273-5*k)}Q${n(256+2*k)} ${n(265+11*k)} ${n(271+2.5*k)} ${n(263-4*k)}`,3.05);return}
 if(kind==='soft')ink('M242 268Q258 276 273 260',3.1)
 else if(kind==='small')shape('M253 266Q258 262 262 265Q263 271 258 272Q253 271 253 266Z','#5b1f30',1.8)
 else ink('M243 273Q256 265 271 263',3)
}
function backHair(sway){
 shape(`M22 0Q-14 60 -14 130Q-12 220 -4 300Q-6 380 ${-32+sway} 480Q${-48+sway} 560 ${-40+sway} 660H200L240 200L200 20Z`,DARK)
 path(`M-6 330Q-2 420 ${-22+sway} 520L${-30+sway} 640L${-6+sway} 560Q14 440 -6 330Z`,HAIR)
}
function body(){
 // dress and shoulders
 shape('M60 426Q84 392 112 408L175 420L330 400L372 372L410 470L424 660H70Z',DRESS)
 path('M84 400Q104 402 114 428Q138 480 146 660H112Q120 520 104 460Q88 428 62 424Z',STRAP)
 shape('M-6 660Q-10 520 14 466Q28 438 60 424Q96 420 112 474Q124 540 118 660Z',SKIN)
 path('M-6 660Q-8 560 8 490Q14 560 22 660Z',SHADE)
 shape('M352 322Q386 322 408 334Q436 352 443 402Q452 474 462 560L466 660H416Q424 560 410 480Q384 390 352 322Z',SKIN)
 path('M438 416Q432 440 421 446L415 432L412 470Q424 560 416 660H440Q440 560 436 466Z',SHADE)
 // neck
 shape('M140 270L150 330L163 372L243 398L283 456L281 380L290 340L286 300Z',NECK)
 path('M266 340Q258 382 264 390L271 402Q266 372 266 340Z',SKIN)
 path('M283 456L266 432L281 410Z','#cbb4b4')
 stroke('M264 324Q270 370 272 400',1.8)
 // dark lining, then the knotted red tie
 path('M222 436L283 454L304 392L344 446L318 492H222Z','#3a0f1b')
 shape('M270 504H310L336 660H254Z',RED2);path('M280 504H304L318 660H284Z',RED)
 shape('M283 455L302 424L304 450L318 454Q322 484 308 512H270Q252 500 252 478L240 466L250 462L242 450Z',RED)
 path('M252 478Q266 498 308 512H270Q252 500 252 478Z',RED2)
 oval(289,480,13.5,13.5,'#97a6b4',INK,2);stroke('M289 468V492M280 474L289 482L298 474',1.8,'#3d4957')
 // striped collar
 shape('M160 362Q200 384 243 394L283 455L223 437L213 500L196 470Q172 420 160 362Z',WHITE)
 path('M243 398Q226 398 222 437L250 446Q247 430 254 428Q264 430 281 452Z',CSH)
 path('M160 362Q200 384 243 394L247 400Q200 394 163 373Z',CSH)
 for(const p of ['M181 372Q171 388 172 408','M190 375Q178 392 177 418','M210 385Q198 420 192 460','M219 388Q206 424 199 474'])stroke(p,2.6,LINE)
 shape('M286 304Q297 316 303 342Q320 358 326 386L346 446Q322 424 304 394L284 455L277 383L287 350Q276 330 286 304Z',WHITE)
 path('M284 381Q298 379 303 394L292 424L284 412Q280 398 284 381Z',CSH)
 path('M278 322Q284 312 289 320L288 350Q280 340 278 322Z',CSH)
 for(const p of ['M286 319Q292 315 296 317','M287 339Q296 334 302 339','M287 357Q300 356 312 378Q322 396 336 412','M288 363Q300 366 310 386Q322 404 337 420'])stroke(p,2.4,LINE)
}
function rightLock(sway){
 shape(`M310 150L350 188Q356 250 378 320Q388 380 404 430Q428 500 ${434+sway} 560L${440+sway} 660H${392+sway}Q384 540 346 446L326 386L303 342L286 304L300 270Z`,DARK)
 path(`M341 276Q328 320 338 352L345 380L350 340Q366 420 392 480Q410 540 ${412+sway} 640Q${424+sway} 540 392 440Q362 370 341 276Z`,HAIR)
}
function leftLock(sway){
 shape(`M0 110L60 170L119 190Q120 214 138 244Q162 276 188 294L166 291L188 298L144 282Q148 330 164 374Q180 430 212 492Q${238+sway} 560 ${236+sway} 660H${168+sway}Q168 560 136 474L114 414Q104 390 100 366L40 320Q6 280 0 110Z`,DARK)
 path(`M134 312Q136 400 162 452Q196 540 ${206+sway} 650Q${226+sway} 560 196 486Q160 420 134 312Z`,HAIR)
}
function bangs(){
 shape(BANGS,lg(120,-90,230,230,[0,'#30395c'],[.45,'#232a45'],[1,'#141a30']),2.6)
 // shadow masses between the strands
 for(const p of [
  'M26 32Q26 100 48 150Q74 206 119 208L118 236L60 250L-4 205Q12 180 9 130Q8 80 26 32Z',
  'M76 55Q78 86 86 108Q98 80 99 45Q98 100 118 130L119 206Q98 180 86 140Q74 100 76 55Z',
  'M123 42Q120 78 133 100Q144 120 147 174Q128 132 122 90Q118 66 123 42Z',
  'M154 -30Q150 30 158 74Q178 140 210 199L192 148L221 200L226 231Q240 178 241 128Q236 142 234 128Q230 82 233 38Q226 80 222 138Q214 80 208 50Q208 80 214 118Q190 60 176 26Q162 -4 154 -30Z',
  'M233 38Q236 70 242 105Q244 145 251 178Q255 110 246 60Q240 52 233 38Z',
  'M248 -4Q258 34 280 62Q296 96 303 128L309 162L311 140L307 105Q312 122 330 130Q318 78 298 28Q304 70 318 112Q300 88 294 62Q266 30 248 -4Z',
  'M298 28Q318 70 336 100Q330 80 334 54Q348 96 366 118Q388 156 398 193L350 191L327 208L318 216L320 180Q319 140 307 105Q330 130 340 130Q326 86 298 28Z',
  'M366 64Q392 110 412 180Q392 104 366 64Z'])path(p,DARK)
 // the sharp blue gloss band
 path('M18 127Q100 66 182 33Q244 6 312 -20L352 29Q270 25 182 50Q100 76 18 127Z',lg(18,127,340,0,[0,'#46598a'],[.6,'#6681b8'],[1,'#86a2d6']));path('M150 47Q220 16 306 -8L318 2Q236 18 150 47Z','#a9c0ea88')
 /*strands*/c.save();c.clip(new Path2D(BANGS))
 ink('M60 -30Q36 10 30 60M104 -66Q74 -20 70 40M150 -82Q124 -40 118 26M206 -80Q214 -40 226 6M250 -72Q276 -30 296 24M296 -44Q328 0 346 48',2.4,'#161c33')
 ink('M76 55L78 96M99 43L95 84M122 40L122 78M144 40Q154 62 157 84M224 0Q236 28 239 48M247 -8Q254 14 263 36M312 -18Q324 6 330 30',3,DARK)
 ink('M40 92Q60 160 100 196M196 60Q206 100 216 128M330 60Q350 120 384 176M352 60Q384 116 398 172',2.2,'#3a4670');c.restore()
}
// Folded arms she leans on. by = bottom of the screen, z = her size, tap lifts each finger 0..1 (index first). Same units as the rest of her.
function arms(x,by,z,tap=[0,0,0,0]){
 const LIT='#fcf0ea',PEACH='#f2c3ba',f=v=>v.toFixed(2),V=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]
 const curve=P=>{let o='';for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],d=P[i+1],e=P[Math.min(P.length-1,i+2)],k=.18;o+=`C${f(b[0]+(d[0]-a[0])*k)} ${f(b[1]+(d[1]-a[1])*k)} ${f(d[0]-(e[0]-b[0])*k)} ${f(d[1]-(e[1]-b[1])*k)} ${f(d[0])} ${f(d[1])}`}return o}
 const glow=(gx,gy,r,k)=>{const g=c.createRadialGradient(gx,gy,0,gx,gy,r);g.addColorStop(0,PEACH);g.addColorStop(1,PEACH+'00');c.save();c.globalAlpha*=k;c.fillStyle=g;c.fillRect(gx-r,gy-r,2*r,2*r);c.restore()}
 const limb=(p,y0,y1,blush)=>{path(p,LIT);c.save();c.clip(new Path2D(p));c.fillStyle=lg(0,y0,0,y1,[0,PEACH+'00'],[1,PEACH]);c.fillRect(-90,y0,640,200);for(const b of blush)glow(...b);c.restore()}
 at(x,by,z*1.15);c.translate(-215,0);c.lineJoin='round';c.lineCap='round'
 // her left arm, behind: elbow on the right, running under the other one
 const BK='M10 60V-46H200C290 -50 370 -62 440 -70C474 -73 494 -58 499 -30C502 -10 502 10 500 40Z'
 limb(BK,-44,12,[[486,-40,34,.7]]);ln('M240 -48C310 -52 375 -62 440 -70C474 -73 494 -58 499 -30C502 -10 502 10 500 40',INK,1.7)
 // soft shadow the front arm drops on it
 c.save();c.clip(new Path2D(BK));c.globalAlpha=.55;path('M10 -70H200L330 -78C380 -74 414 -58 424 -34C420 -14 396 -6 372 -8L250 14L120 60H10Z','#dba39c');c.restore()
 // her right arm, in front: elbow on the left, slim wrist, hand lying on the other arm
 const FR='M-70 40C-74 -6 -68 -50 -34 -66C6 -82 90 -84 160 -83C206 -82 240 -84 268 -88C288 -92 304 -101 322 -101C334 -96 336 -70 326 -50C314 -40 296 -38 280 -42C256 -46 236 -40 206 -30C150 -12 90 10 60 40Z'
 limb(FR,-58,4,[[-52,-38,40,.7]])
 ln('M-70 40C-74 -6 -68 -50 -34 -66C6 -82 90 -84 160 -83C206 -82 240 -84 268 -88C288 -92 304 -101 322 -101',INK,1.7);ln('M306 -41C296 -39 288 -40 280 -42C256 -46 236 -40 206 -30C150 -12 90 10 60 40',INK,1.7)
 // fingers, index at the back, little finger nearest to us: knuckle, bend, bend, tip, width
 const F=[[[318,-91],[354,-97],[386,-88],[405,-69],8.6],[[316,-78],[357,-83],[393,-71],[413,-49],9],[[311,-65],[350,-68],[384,-55],[402,-34],8.6],[[303,-52],[336,-53],[363,-41],[377,-23],7.2]]
 for(const n of [0,1,2,3]){let [K,P,D,T,w]=F[n];const u=tap[n];D=[D[0]+2*u,D[1]-7*u];T=[T[0]+4*u,T[1]-17*u]
  const J=[K,P,V(P,D,.5),D,V(D,T,.45),V(D,T,.8),V(D,T,.95)],W=[1,1,.9,.9,.82,.6,.34],side=g=>J.map((q,i)=>{const a=J[Math.max(0,i-1)],b=i<J.length-1?J[i+1]:T,l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[q[0]-(b[1]-a[1])/l*w*W[i]*g,q[1]+(b[0]-a[0])/l*w*W[i]*g]})
  const A=side(-1),B=side(1),line=`M${f(A[0][0])} ${f(A[0][1])}`+curve([...A,T,...[...B].reverse()]),sh=line+'Z'
  path(sh,LIT);c.save();c.clip(new Path2D(sh))
  const g=c.createLinearGradient(0,P[1]-w*.1,0,P[1]+w*1.2);path(`M${f(P[0]-16)} ${f(P[1]+w*1.1)}`+curve([[P[0]-16,P[1]+w*1.1],[P[0]+4,P[1]+w*.35],[D[0]-4,D[1]+w*.35],[T[0]-w*.5,T[1]]])+`L${f(T[0])} ${f(T[1]+20)}L${f(P[0]-18)} ${f(P[1]+40)}Z`,PEACH+'b0')
  glow(P[0],P[1],w*1.2,.45);glow(T[0]-2,T[1]-4,w*1.5,.9);c.restore()
  // the outline starts a little way out of the hand, so nothing looks glued on
  const top=[V(A[0],A[1],n?.62:0),...A.slice(1)],low=[V(B[0],B[1],n===3?.1:.6),...B.slice(1)]
  ln(`M${f(top[0][0])} ${f(top[0][1])}`+curve([...top,T,...low.reverse()]),INK,1.5)
  const a=V(D,T,.5),b=V(D,T,.96),dx=(b[0]-a[0]),dy=(b[1]-a[1]),l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l,h=w*.42,m=V(a,b,.5),o=(q,k)=>f(q[0]-nx*h*k+nx*-1.2)+' '+f(q[1]-ny*h*k+ny*-1.2)
  path(`M${o(a,.8)}Q${f(a[0]-dx/l*2-nx*1.2)} ${f(a[1]-dy/l*2-ny*1.2)} ${o(a,-.8)}Q${o(m,-1.1)} ${o(b,-.55)}Q${f(b[0]+dx/l*1.6-nx*1.2)} ${f(b[1]+dy/l*1.6-ny*1.2)} ${o(b,.55)}Q${o(m,1.1)} ${o(a,.8)}Z`,'#f5bcc0','#a8626b',.8);ln(`M${o(V(a,b,.2),.4)}L${o(V(a,b,.65),.4)}`,'#fff',1.2)}
 end()
}
function light(col){c.save();c.globalAlpha=.3;c.clip(new Path2D('M-6 660Q-10 520 14 466Q28 438 60 424Q96 420 112 474Q124 540 118 660Z'));c.fillStyle=lg(-10,0,90,0,[0,col],[1,col+'00']);c.fillRect(-20,400,160,280);c.restore()}
// x, y is the centre of the face. scale 1 shows her at 1.15x the reference.
function draw({x,y,z,mood='base',tilt=0,look=0,lookY=0,kick=9,squash=0,wide=.4,slow=0,glow=null,brow=0,clock=0,talk=0,rim=null,hold=null,still=false,ex=null}){
 const m={...MOODS[mood],...ex},dn=m.down||0;m.gx=(m.gx||0)+look+(still?0:1.4*sin(Math.floor(clock/1.9)*5.1));m.gy=(m.gy||0)+lookY+(still?0:.9*sin(Math.floor(clock/1.9)*3.3));m.brow=(m.brow||0)+brow-2.2*slow
 const breath=still?0:1.6*sin(clock*2.1),fling=kick<2?26*Math.exp(-3.4*kick)*sin(10*kick):0,sway=(still?0:4*sin(clock*1.3)+2*sin(clock*2.9+1))+fling,lag=(still?0:3*sin(clock*1.3-.9))+(kick<2?18*Math.exp(-2.7*kick)*sin(10*kick-1):0),nod=still?0:.012*sin(clock*1.1)+.009*sin(clock*1.9)-slow*.03+(kick<2?.05*Math.exp(-4*kick)*sin(11*kick):0)
 const p=(clock+.7)%3.7,blink=still?0:p<.07?p/.07:p<.11?1:Math.max(0,1-(p-.11)/.13)
 let lid=m.lid||0;lid=lid+(1-lid)*blink
 at(x,y,z*1.15);c.translate(0,455);c.scale(1+squash*.5,1-squash);c.translate(0,-455);c.translate(-215,-185)
 c.lineJoin='round';c.lineCap='round'
 if(rim)for(const p of [BANGS,`M-6 100L-4 300Q-6 380 ${-32+sway} 480Q${-48+sway} 560 ${-40+sway} 660H466L462 560Q452 474 443 402Q436 352 408 334L378 320Q356 250 350 188Z`])ln(p,rim,8)
 c.save();c.translate(0,breath*.5);backHair(sway);body();if(glow)light(glow);rightLock(lag);c.restore()
 c.save();c.translate(235,330);c.rotate(tilt+nod);c.translate(-235,-330+breath+dn*4)
 const FACE='M116 60L119 206Q126 226 138 244Q160 276 188 297Q214 312 240 319Q262 323 278 315Q290 298 310 268Q322 250 325 236L328 206L326 60Z'
 c.save();c.translate(-3,5);path(FACE,'#6d5561');c.restore()
 shape(FACE,lg(150,120,300,300,[0,'#f6eae7'],[.6,SKIN],[1,'#e2cfd2']))
 if(glow){c.save();c.clip(new Path2D(FACE));c.globalAlpha=.34;c.fillStyle=lg(120,230,215,205,[0,glow],[1,glow+'00']);c.fillRect(90,40,260,300);c.restore()}
 // shadow of the fringe on the face
 c.save();c.clip(new Path2D(FACE));c.translate(5,15);path(BANGS,SHADE);c.restore()
 const b=m.brow||0
 c.save();c.translate(-dn*1.5,dn*5)
 if(m.blush>0){c.save();c.clip(new Path2D(FACE));for(const [x,y,w] of [[158,231,30],[299,186,20]]){at(x,y,1,-.32);c.scale(1,.46);const g=c.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,'#ee6f86');g.addColorStop(1,'#ee6f8600');c.globalAlpha=.75*m.blush;c.fillStyle=g;c.fillRect(-w,-w,2*w,2*w);end()
  if(m.blush>.45){c.globalAlpha=(m.blush-.45)*1.5;for(const k of [-1,0,1])ln('M'+(x+k*w*.3+3)+' '+(y-k*2-4)+'l-5 9','#cf4a66',1.8)}}c.restore()}
 for(const [e,s] of [[L,1],[Rr,-1]]){
  c.save();c.translate(0,b+((s>0?m.browL:m.browR)||0));if(m.frown||m.sad){c.translate(e.ix,e.iy-32);c.rotate((.13*(m.frown||0)-.15*(m.sad||0))*s);c.translate(-e.ix,-e.iy+32)}ink(e.brow,4.2);c.restore()
  c.save();c.translate(0,Math.max(0,lid)*8);ink(e.crease,2.6);c.restore()
  eye(e,m,lid)
 }
 path('M262 213L267 218L264 231L259 228L262 219Z',SHADE);ink('M255 205Q262 211 263 222',2.8)
 mouth(m.mouth,talk,wide,m.smile)
 c.restore()
 leftLock(lag*.8);c.save();c.translate(-dn,dn*2.5);bangs();c.restore()
 c.restore()
 end()
}
return {draw,arms,MOODS}
}
