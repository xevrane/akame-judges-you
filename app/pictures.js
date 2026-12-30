// Draws the app's icon and the picture in the setup window, with the same code that draws her. Run: node app/pictures.js
const {createCanvas}=require('@napi-rs/canvas'),fs=require('fs'),path_=require('path'),out=f=>path_.join(__dirname,f)
const kit=(w,h)=>{const canvas=createCanvas(w,h),c=canvas.getContext('2d'),{Path2D}=require('@napi-rs/canvas'),{sin,cos,PI,abs}=Math
 const at=(x,y,s=1,r=0)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,s)},end=()=>c.restore()
 const path=(p,col,st,b=4)=>{const a=new Path2D(p);if(col){c.fillStyle=col;c.fill(a)}if(st){c.strokeStyle=st;c.lineWidth=b;c.stroke(a)}},ln=(p,col,q=4)=>path(p,null,col,q),oval=(x,y,q,r,col,st=null,b=3)=>{c.beginPath();c.ellipse(x,y,q,r,0,0,PI*2);if(col){c.fillStyle=col;c.fill()}if(st){c.strokeStyle=st;c.lineWidth=b;c.stroke()}}
 return{canvas,c,cast:require('../mascot.js')({c,path,ln,oval,at,end,Path2D,sin,cos,PI,abs})}}
const ex={lid:.28,brow:3,browL:0,browR:0,down:.4,smile:-.3,sad:0,frown:.3,gx:0,gy:0,blush:0,iris:1},pose=(x,y,z,e={})=>({x,y,z,ex:{...ex,...e},tilt:0,squash:0,clock:0,talk:0,kick:9,wide:.4,hold:null,still:true})
// icon: small sizes get closer to the eyes, or they turn to mush
const icon=n=>{const k=4,N=n*k,{canvas,c,cast}=kit(N,N),z=n<=24?N/330:n<=48?N/420:N/500
 c.beginPath();c.roundRect(0,0,N,N,N*.22);c.clip();c.fillStyle='#c22a35';c.fillRect(0,0,N,N);cast.draw(pose(N*.5,N*(n<=24?.55:n<=48?.6:.62),z))
 const s=createCanvas(n,n),g=s.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(canvas,0,0,n,n);return s}
const sizes=[16,20,24,32,40,48,64,128,256],parts=sizes.map(n=>{const s=icon(n);if(n>48)return s.toBuffer('image/png')
 const d=s.getContext('2d').getImageData(0,0,n,n).data,mask=Math.ceil(n/32)*4*n,b=Buffer.alloc(40+n*n*4+mask);b.writeInt32LE(40,0);b.writeInt32LE(n,4);b.writeInt32LE(n*2,8);b.writeInt16LE(1,12);b.writeInt16LE(32,14);b.writeInt32LE(n*n*4+mask,20)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4,o=40+((n-1-y)*n+x)*4;b[o]=d[i+2];b[o+1]=d[i+1];b[o+2]=d[i];b[o+3]=d[i+3]}return b})
const head=Buffer.alloc(6+16*sizes.length);head.writeInt16LE(1,2);head.writeInt16LE(sizes.length,4);let at=head.length;sizes.forEach((n,i)=>{const o=6+i*16;head[o]=head[o+1]=n&255;head.writeInt16LE(1,o+4);head.writeInt16LE(32,o+6);head.writeInt32LE(parts[i].length,o+8);head.writeInt32LE(at,o+12);at+=parts[i].length})
fs.writeFileSync(out('akame.ico'),Buffer.concat([head,...parts]));fs.writeFileSync(out('../docs/icon.png'),icon(256).toBuffer('image/png'))
{const {canvas,cast}=kit(640,960);cast.draw(pose(330,960+100-546*1.2,1.2,{gx:6,smile:.2}));fs.writeFileSync(out('setup.png'),canvas.toBuffer('image/png'))}
if(process.argv[2]){const s=createCanvas(760,300),g=s.getContext('2d');g.fillStyle='#eee';g.fillRect(0,0,380,300);g.fillStyle='#222';g.fillRect(380,0,380,300);for(const o of [0,380]){let x=o+8;for(const n of [16,24,32,48,64,128]){g.drawImage(icon(n),x,20);x+=n+10}}fs.writeFileSync(process.argv[2],s.toBuffer('image/png'))}
