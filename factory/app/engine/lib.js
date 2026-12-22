/* shared drawing library (from episode 1). Every draw function uses the global `ctx`, `T` (seconds) and `BF` (boil frame). */
const W=1080,H=1920,SH=1400;
const C={ink:'#1B2138',wall:'#EFB23C',wall2:'#E09A28',teal:'#17706C',tealD:'#0D4A4D',tealL:'#2E9088',cream:'#FBF0D9',tom:'#E8492F',tomD:'#B5311F',blue:'#8299B8',blueD:'#5F7798',blueL:'#C3CFDC',green:'#D3E566',pink:'#F2A08C',aqua:'#BDE3DB',yel:'#FFD257',wood:'#9C4F2A',maroon:'#4A1420',cheese:'#F9C440',crust:'#C9772F'};
let ctx,T=0,BF=0;
const hash=(a,b=0)=>{let s=Math.sin(a*127.1+b*311.7+74.7)*43758.5453;return s-Math.floor(s)};
const lerp=(a,b,u)=>a+(b-a)*u, cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const EZ={l:u=>u,i:u=>u*u*u,o:u=>1-Math.pow(1-u,3),io:u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,s:u=>u*u*(3-2*u),
 b:u=>{const c=1.9;return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2)},e:u=>u<=0?0:u>=1?1:Math.pow(2,-9*u)*Math.sin((u*9-.75)*2*Math.PI/3)+1,h:u=>u<1?0:1};
function kf(t,a){if(t<=a[0][0])return a[0][1];for(let i=1;i<a.length;i++){if(t<a[i][0]){const p=a[i-1],q=a[i];return lerp(p[1],q[1],EZ[q[2]||'io']((t-p[0])/(q[0]-p[0])))}}return a[a.length-1][1]}
const pulse=(t,a,b,f=.15)=>cl((t-a)/f)*cl((b-t)/f);
const since=(t,a,d,e='o')=>EZ[e](cl((t-a)/d));
// --- shapes with a gentle 8 fps "boil"
function jit(p,id,amp){return p.map((q,i)=>[q[0]+(hash(id*13+i,BF)-.5)*2*amp,q[1]+(hash(id*29+i,BF+50)-.5)*2*amp])}
function blob(pts,id=1,amp=1.3){const p=jit(pts,id,amp),n=p.length,P=new Path2D();P.moveTo(p[0][0],p[0][1]);
 for(let i=0;i<n;i++){const a=p[(i-1+n)%n],b=p[i],c=p[(i+1)%n],d=p[(i+2)%n];P.bezierCurveTo(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,c[0],c[1])}P.closePath();return P}
function curve(pts,id=1,amp=1){const p=jit(pts,id,amp),n=p.length,P=new Path2D();P.moveTo(p[0][0],p[0][1]);
 for(let i=0;i<n-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(n-1,i+2)];P.bezierCurveTo(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,c[0],c[1])}return P}
function poly(pts,id=1,amp=1.1){const p=jit(pts,id,amp),P=new Path2D();P.moveTo(...p[0]);for(let i=1;i<p.length;i++)P.lineTo(...p[i]);P.closePath();return P}
function ell(x,y,rx,ry,id=1,amp=1){const a=[];for(let i=0;i<10;i++){const u=i/10*6.2832;a.push([x+Math.cos(u)*rx,y+Math.sin(u)*ry])}return blob(a,id,amp)}
function rr(x,y,w,h,r){const P=new Path2D();P.roundRect(x,y,w,h,r);return P}
const fill=(P,c)=>{ctx.fillStyle=c;ctx.fill(P)};
const ink=(P,w=6,c=C.ink)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke(P)};
// print look: ink plate slightly off register from colour plate
function shape(P,c,w=6,dx=4,dy=-3){fill(P,c);if(w){ctx.save();ctx.translate(dx,dy);ink(P,w);ctx.restore()}}
const G=(f)=>{ctx.save();f();ctx.restore()};
let SPK;function speck(P,a=.16){G(()=>{ctx.clip(P);ctx.globalAlpha*=a;ctx.fillStyle=SPK;ctx.fillRect(-900,-900,1800,1800)})}
function mkSpeck(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle=C.ink;for(let i=0;i<420;i++){const r=.6+hash(i,3)*1.9;g.beginPath();g.ellipse(hash(i,1)*256,hash(i,2)*256,r*(1+hash(i,5)*1.6),r,hash(i,4)*3,0,7);g.fill()}SPK=ctx.createPattern(c,'repeat')}

function label(txt,x,y,k,rot=-.06,c=C.cream,px=64){if(k<=0)return;G(()=>{ctx.translate(x,y);ctx.rotate(rot);ctx.scale(k,k);ctx.font=`800 ${px}px Sh`;const w=ctx.measureText(txt).width;shape(poly([[-w/2-26,-px*.62],[w/2+28,-px*.7],[w/2+22,px*.58],[-w/2-30,px*.64]],240+Math.round(w),1.4),c,6);ctx.fillStyle=C.ink;ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillText(txt,0,px*.26)})}
const popIn=(t,a,b=1e9)=>t<a?0:t>b?Math.max(0,1-(t-b)/.15):since(t,a,.38,'b');
function blinkAt(t,k){let v=0;const i0=Math.max(0,Math.floor(t/2.9)-2);for(let i=i0;i<i0+5;i++){const b=i*2.9+hash(i,k)*1.8;const d=Math.abs(t-b);if(d<.09)v=Math.max(v,1-d/.09)}return v}
/* registries that the art files fill */
const PROPS={},ACTORS={},SETS={};
/* ---- shared acting tables: actors read p.m (numbers) and hands(p), so every character acts the same way ---- */
const MOODS={ // lid 0 open..1 shut, lidA lid tilt, brow lift, browA tilt(+ worried, - angry), smile -1..1, pw/ph pupil size, cheek blush, tear
 neutral:{lid:.24,lidA:.05,brow:.1,browA:.05,smile:.15,pw:.34,ph:.6,cheek:0,tear:0},
 happy:{lid:.14,lidA:0,brow:.5,browA:.05,smile:1,pw:.42,ph:.68,cheek:.5,tear:0},
 sad:{lid:.36,lidA:.3,brow:.35,browA:.42,smile:-.9,pw:.44,ph:.66,cheek:0,tear:1},
 angry:{lid:.3,lidA:-.28,brow:-.25,browA:-.45,smile:-.8,pw:.24,ph:.5,cheek:.25,tear:0},
 surprised:{lid:0,lidA:0,brow:1.2,browA:.05,smile:0,pw:.18,ph:.26,cheek:0,tear:0},
 scared:{lid:0,lidA:.1,brow:1,browA:.4,smile:-.6,pw:.14,ph:.2,cheek:0,tear:0},
 sleepy:{lid:.62,lidA:.1,brow:.05,browA:.2,smile:-.1,pw:.34,ph:.6,cheek:0,tear:0},
 love:{lid:.3,lidA:-.12,brow:.4,browA:.12,smile:1,pw:.68,ph:.82,cheek:1,tear:0},
 thinking:{lid:.3,lidA:.05,brow:.5,browA:-.12,smile:-.2,pw:.32,ph:.56,cheek:0,tear:0},
 smug:{lid:.46,lidA:-.1,brow:.5,browA:-.2,smile:.8,pw:.34,ph:.6,cheek:.2,tear:0},
 confused:{lid:.12,lidA:.12,brow:.7,browA:.3,smile:-.35,pw:.26,ph:.42,cheek:0,tear:0}};
/* hand targets, in units of ARM LENGTH from each shoulder. x = outwards from the body, y = down, r = paw/hand rotation */
const GEST={
 rest:()=>({L:[.16,.97,0],R:[.16,.97,0]}),
 wave:t=>({L:[.16,.97,0],R:[.62+Math.sin(t*11)*.16,-.72,-.2+Math.sin(t*11)*.35]}),
 point:()=>({L:[.16,.97,0],R:[.98,-.1,-1.5]}),
 raise:t=>({L:[.5,-.82+Math.sin(t*9)*.04,0],R:[.5,-.82-Math.sin(t*9)*.04,0]}),
 shrug:()=>({L:[.82,.2,.9],R:[.82,.2,-.9]}),
 hips:()=>({L:[-.02,.66,0],R:[-.02,.66,0]}),
 chest:()=>({L:[.16,.97,0],R:[-.5,.42,0]}),
 phone:()=>({L:[.16,.97,0],R:[-.12,-.46,0]}),
 cover:()=>({L:[-.42,-.46,0],R:[-.42,-.46,0]}),
 clap:t=>{const k=Math.abs(Math.sin(t*10))*.22;return{L:[-.5+k,.3,0],R:[-.5+k,.3,0]}},
 hold:()=>({L:[.16,.97,0],R:[.36,.36,0]}),
 eat:t=>({L:[.16,.97,0],R:[-.3,-.22+Math.sin(t*8)*.07,0]})};
/* blended hands for pose p: p.g0 -> p.g1 with p.gk 0..1 (the player fills these in) */
function hands(p){const a=(GEST[p.g0]||GEST.rest)(T),b=(GEST[p.g1]||GEST.rest)(T),k=p.gk==null?1:p.gk;const m=s=>[0,1,2].map(i=>lerp(a[s][i],b[s][i],k));return{L:m('L'),R:m('R')}}
/* draw a held prop so that its grip sits at the current origin. Call inside the hand's transform, before drawing the fingers */
function heldProp(p,s=1){if(!p.hold)return;const q=PROPS[p.hold];if(!q)return;const g=q.grip||[0,-q.h*.45];G(()=>{if(p.face<0)ctx.scale(-1,1);const k=s*Math.min(1,190/Math.max(q.w,q.h))*(p.eatK!=null?1-.75*p.eatK:1);ctx.scale(k,k);ctx.translate(-g[0],-g[1]);q.d({})})}
/* every field an actor can receive; the player overrides them */
const POSE0={mood:'neutral',m:MOODS.neutral,mo:{o:0,w:.5,r:0},lx:0,ly:0,blink:0,g0:'rest',g1:'rest',gk:1,hold:null,eatK:null,walk:0,wk:0,rumble:0,sleep:0,face:1,nap:0};
/* ---- signs in the language of the course: every text drawn on a canvas goes through PACK.signs first ---- */
/* the rouble sign as a path, for shared art when the course is set in Moscow */
const RU=()=>!!(window.PACK&&PACK.lang==='ru');
const rubP=(x,y,s)=>{const P=new Path2D();P.moveTo(x-s*.36,y+s*.98);P.lineTo(x-s*.36,y-s*.92);P.lineTo(x+s*.2,y-s*.92);P.arc(x+s*.2,y-s*.36,s*.56,-1.571,1.571);P.lineTo(x-s*.78,y+s*.2);P.moveTo(x-s*.78,y+s*.6);P.lineTo(x+s*.3,y+s*.6);return P};
const sign=s=>{const m=window.PACK&&PACK.signs;return m&&m[s]!=null?m[s]:s};
for(const n of['fillText','strokeText','measureText']){const f=CanvasRenderingContext2D.prototype[n];CanvasRenderingContext2D.prototype[n]=function(s,...a){return f.call(this,sign(s),...a)}}
