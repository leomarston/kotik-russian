/* PEOPLE OF THE SPANISH SITCOM: lucia, mateo, carmen, paco, ines.
   Same parametric rig as actors-people.js (copied into this closure) with a few more knobs: rolled sleeves, flares, shorts, wrist and shoulder extras. */
(()=>{
const EYE='#FFF9EC';
// ---------- small path builders (many little marks in ONE path = cheap)
const dots=(a,r,ry=r)=>{const P=new Path2D();for(const [x,y,k=1] of a){P.moveTo(x+r*k,y);P.ellipse(x,y,r*k,ry*k,0,0,7)}return P};
const lines=a=>{const P=new Path2D();for(const l of a){P.moveTo(l[0],l[1]);if(l.length>4)P.quadraticCurveTo(l[2],l[3],l[4],l[5]);else P.lineTo(l[2],l[3])}return P};
const clipped=(P,f)=>G(()=>{ctx.clip(P);f()});
const tube=(pts,id,w,c,o=6)=>{const P=curve(pts,id,.7);G(()=>{ctx.translate(2,-1.5);ink(P,w+o*2)});ink(P,w,c);return P};
// how strongly gesture n is on right now (0..1)
const gw=(p,n)=>{const k=p.gk==null?1:p.gk;return (p.g0===n?1-k:0)+(p.g1===n?k:0)};

// ---------- HANDS: drawn in "outward" space, fingers along +y
const HAND={
 rest:[[-14,-18],[-20,2],[-34,12],[-34,25],[-21,25],[-17,42],[2,52],[20,42],[26,14],[15,-18]],
 open:[[-14,-18],[-24,8],[-41,38],[-30,49],[-13,29],[-11,62],[5,66],[9,31],[26,57],[38,46],[24,18],[50,13],[48,-2],[22,-5],[14,-18]],
 point:[[-15,-18],[-27,2],[-27,24],[-14,34],[1,30],[2,68],[11,78],[21,70],[22,24],[33,16],[34,2],[22,-6],[14,-18]],
 fist:[[-22,-25],[6,-30],[27,-20],[32,3],[24,25],[-4,31],[-27,23],[-34,0]]};
const HLINE={rest:[[-3,32,-2,48],[11,29,12,44]],open:[[-4,14,8,18,16,10]],point:[[-25,9,-12,13,-4,9],[-23,22,-11,25,-2,20]],fist:[[-33,-9,-16,-13,-6,-9],[-35,4,-16,1,-6,4],[-30,16,-14,14,-5,16]]};
function hand(s,kind,id){const k=s.hand||1.06;ctx.scale(k,k);shape(blob(HAND[kind],id,.5),s.skin,5.5,3,-2);ink(lines(HLINE[kind]),4)}

// ---------- ARM: noodle with a real elbow. sd −1 = viewer's left, +1 = viewer's right
function armPose(s,p,h,sd){
 let x=s.sx+h[0]*s.al,y=s.sy+h[1]*s.al;const hx=(s.hp||s.hw)*(s.hs||1),A=s.al;x+=(s.wx||0)*((sd>0?gw(p,'wave'):0)+gw(p,'raise'));
 const to=(n,tx,ty)=>{const w=gw(p,n);if(w){x=lerp(x,tx,w);y=lerp(y,ty,w)}};
 if(sd>0)to('phone',hx+30,s.cy+46);
 to('cover',50+Math.sin(T*3)*2,s.cy+(s.my+16)*(s.hs||1));
 to('hips',s.hip[0],s.hip[1]);if(sd>0)to('hold',s.sx+.5*A,s.sy+.44*A);
 {const w=gw(p,'clap');if(w)x+=w*(30-(s.sx-.5*A))}
 if(sd>0)to('eat',34,s.cy+(s.my+78)*(s.hs||1)+Math.sin(T*8)*9);
 if(p.wk&&gw(p,'rest')){const w=p.wk*gw(p,'rest');x-=sd*-Math.cos(p.walk)*A*.3*w-A*.03*w;y-=Math.abs(Math.cos(p.walk))*A*.05*w}
 return[x,y]}
// point and direction at share u of the arm
const on=(q,u)=>{const f=v=>{const k=v<.5?0:1,t=v*2-k,A=q[Math.max(0,k-1)],B=q[k],C0=q[k+1],D=q[Math.min(2,k+2)],o=[];for(const i of[0,1]){const b=B[i]+(C0[i]-A[i])/6,c=C0[i]-(D[i]-B[i])/6,r=1-t;o.push(r*r*r*B[i]+3*r*r*t*b+3*r*t*t*c+t*t*t*C0[i])}return o},a=f(u),b=f(Math.min(1,u+.03)),z=f(Math.max(0,u-.03));return[a[0],a[1],Math.atan2(b[1]-z[1],b[0]-z[0])]};
function arm(s,p,sd,h,br){G(()=>{ctx.scale(sd,1);
 const [x,y]=armPose(s,p,h,sd),S=[s.sx,s.sy+br],dx=x-S[0],dy=y-S[1],d=Math.hypot(dx,dy)||1,L=s.al*1.012;
 const nx=-dy/d,ny=dx/d,sc=nx*.6+ny,b=.5*Math.sqrt(Math.max(0,L*L-d*d))*cl(sc*2.4,-1,1);
 const cv=gw(p,'cover'),sag=s.al*.2*cl(-h[0]*2),E=[(S[0]+x)/2+nx*b*(1-.3*cv),(S[1]+y)/2+ny*b+sag],pts=[S,E,[x,y]],id=s.id+(sd>0?40:50),w=s.aw||44;
 const a=Math.atan2(y-E[1],x-E[0])-Math.PI/2;
 const R=n=>sd>0?gw(p,n):0, up=R('wave')+gw(p,'raise')+gw(p,'shrug')>.5;
 const kind=sd>0&&(p.hold||R('phone')>.5)?'fist':up?'open':R('point')>.5?'point':gw(p,'hips')>.5?'fist':'rest';
 if(s.bare){const P=tube(pts,id,w*(s.fw||.74),s.skin,5.5);if(s.armMark)s.armMark(P,pts,w);const d1=Math.hypot(E[0]-S[0],E[1]-S[1])*1.02,d2=Math.hypot(x-E[0],y-E[1])*1.02||1,n=(s.bare-.15*cl((1-d/L)*1.7))*(d1+d2);
  G(()=>{ctx.setLineDash([n,9999]);G(()=>{ctx.translate(2,-1.5);ink(P,w*1.1+12)});ink(P,w*1.1,s.sleeve);if(s.sleeveMark)s.sleeveMark(P,pts,w,n)});
  const [qx,qy,qa]=on(pts,n<d1?.5*n/d1:.5+.5*(n-d1)/d2);G(()=>{ctx.translate(qx,qy);ctx.rotate(qa-Math.PI/2);if(s.hem)shape(rr(-w*.55-6,-2,w*1.1+12,s.hemH||20,7),s.hem,5,2,-2);else ink(lines([[-w*.55-3,w*.5,0,w*.62,w*.55+3,w*.5]]),5)})}
 else{const P=tube(pts,id,w,s.sleeve);if(s.sleeveMark)s.sleeveMark(P,pts,w)}
 G(()=>{ctx.translate(x,y);
  const cuff=()=>{if(s.cuff)G(()=>{ctx.rotate(a);shape(rr(-w/2-3,-34,w+6,s.cuffH||17,7),s.cuff,5,2,-2)});if(s.wrist)G(()=>{ctx.rotate(a);s.wrist(sd,w)})};
  if(sd>0&&p.hold){cuff();heldProp(p,(s.pk||1)*(1-.18*R('phone')))}
  if(kind==='fist'&&sd>0&&p.hold){G(()=>{ctx.rotate(cl(a*.12,-.3,.3));hand(s,'fist',id+2)})}
  else G(()=>{ctx.rotate(kind==='point'?lerp(a,h[2],.4):kind==='open'?a+(sd>0?R('wave')*h[2]*.7:0)+gw(p,'shrug')*-.5:lerp(a,-Math.PI+.42,cv));
   if(gw(p,'cover')+gw(p,'clap')>.5)ctx.scale(1.08,1.05);hand(s,kind,id+2)});
  if(!(sd>0&&p.hold))cuff()})})}

// ---------- LEGS
const SHOE={
 boot:[[-28,-122],[-29,-40],[-33,-5],[0,1],[50,1],[66,-13],[50,-36],[25,-50],[27,-122]],
 sneaker:[[-28,-44],[-34,-8],[-24,1],[50,1],[68,-12],[54,-32],[26,-44],[10,-58],[-18,-56]],
 heel:[[-25,-40],[-30,-18],[-29,1],[-17,1],[-11,-14],[14,-2],[50,1],[62,-9],[44,-24],[20,-30],[4,-42]],
 loafer:[[-30,-40],[-36,-6],[-24,1],[54,1],[72,-13],[54,-32],[26,-42],[6,-50]],
 slipper:[[-30,-22],[-34,-4],[-20,1],[44,1],[64,-14],[52,-38],[24,-46],[4,-34]],
 valenok:[[-37,-134],[-37,-40],[-41,-8],[-26,1],[44,1],[63,-18],[52,-46],[33,-60],[35,-134]]};
function legs(s,p,bob){const w=p.wk||0,q=p.walk||0;
 for(const sd of[1,-1]){const f=q+(sd>0?Math.PI:0),fx=lerp(sd*s.lx+(sd>0?-4:0),-Math.cos(f)*(s.step||58)+4,w),c=Math.cos(f),ang=w*.32*(Math.sin(f)>0?c:Math.sign(c)*Math.max(0,Math.abs(c)-.7)/.3),fy=-Math.max(0,Math.sin(f))*34*w-Math.abs(ang)*(ang<0?32:44)-(sd>0?5:0);
  const hx=sd*s.lx*.86,hy=s.ly+bob,kx=(hx+fx)/2+w*Math.max(0,Math.sin(f))*26,ky=(hy+fy-30)/2;
  const K=s.shk||1,shoe=()=>G(()=>{ctx.translate(fx-4,fy);ctx.rotate(ang);ctx.scale(K,K);shape(blob(SHOE[s.shoe],s.id+64+sd,.5),sd<0&&s.shoeC2||s.shoeC,6,3,-2);if(s.shoeMark)s.shoeMark(sd)});
  if(s.flare){shoe();const a=s.lw/2,f=s.flare,P=blob([[hx-a,hy-20],[hx+a,hy-20],[lerp(hx,kx,.9)+a*.86,ky-6],[fx+f*.86,fy-52],[fx+f,fy-15],[fx,fy-9],[fx-f,fy-15],[fx-f*.86,fy-52],[lerp(hx,kx,.9)-a*.86,ky-6]],s.id+60+sd,.7);shape(P,s.leg);speck(P,.12);ink(lines([[lerp(hx,kx,.5),(hy+ky)/2,kx+4,ky,fx+4,fy-30]]),4,s.legL)}
  else{tube([[hx,hy],[kx,ky],[fx,fy-34*K]],s.id+60+sd,s.lw,s.leg);if(s.shorts){const u=.36,x1=lerp(hx,kx,u*2),y1=lerp(hy,ky,u*2);const S=poly([[hx-s.lw*.78,hy-16],[hx+s.lw*.78,hy-16],[x1+s.lw*.86,y1],[x1-s.lw*.86,y1+3]],s.id+66+sd,.6);shape(S,s.shorts,5.5);shape(rr(x1-s.lw*.92,y1-7,s.lw*1.84,15,6),s.shortsC,5,2,-2)}
   if(s.legMark)s.legMark(sd,kx,ky,fx,fy,Math.atan2(fx-kx,-(fy-34*K-ky))*-1);shoe()}}}

// ---------- FACE
function eyes(s,p,fx,fy,m){const r=s.er||33,ry=r*(s.ek||1.1),bk=Math.max(p.blink||0,p.sleep||0,blinkAt(T,s.id)),L0=s.lid0||0,lid=(L0+(1-L0)*m.lid)*(p.mood==='love'?.6:1),k=lid+(1-lid)*bk,lc=s.lidC||s.skin;
 const raise=p.sleep>.5?0:cl((m.smile-.45)*.42,0,.22);
 for(const sd of[-1,1])G(()=>{const far=sd>0?.93:1,rx=r*far;ctx.translate(fx+sd*s.ex*far,s.ey+fy);
  const e=ell(0,0,rx,ry,s.id+20+sd,.6),cm=ry*Math.min(.62,-1.12+2.15*k),cy0=lerp(cm,.16*ry,cl((k-.62)/.3))-ry*.05;fill(e,k>.9?lc:EYE);
  clipped(e,()=>{
   if(k<=.9){const pu=Math.max(.25,lerp(m.pw,m.ph,.36)*1.06)*r,pv=Math.max(.27,lerp(m.ph,m.pw,.3)*1.1)*r,px=p.lx*r*.44+2,py=p.ly*r*.42+k*5;
    if(p.mood==='love'){const z=r*.0135*(1+Math.sin(T*7)*.05);G(()=>{ctx.translate(px,py+r*.1+k*2);ctx.scale(z,z);fill(blob([[0,-22],[-26,-40],[-52,-16],[-38,16],[0,50],[38,16],[52,-16],[26,-40]],s.id+23,.5),C.tom);fill(dots([[-24,-16]],10),EYE)})}
    else{fill(ell(px,py,pu,pv,s.id+23,.3),C.ink);fill(dots([[px-pu*.34,py-pv*.42]],Math.min(r*.17,pu*.36)),EYE)}
    if(raise>0){const y=ry*(1.06-raise*2);const Q=new Path2D();Q.moveTo(-r*1.6,y+12);Q.quadraticCurveTo(0,y-12,r*1.6,y+12);const F=new Path2D(Q);F.lineTo(r*1.6,r*3);F.lineTo(-r*1.6,r*3);fill(F,s.skin);ink(Q,4)}}
   G(()=>{ctx.rotate(m.lidA*sd);const Q=new Path2D();Q.moveTo(-r*1.5,cy0-(1-k)*4);Q.quadraticCurveTo(0,2*cm-cy0,r*1.5,cy0-(1-k)*4);
    if(k<=.9){const F=new Path2D(Q);F.lineTo(r*1.8,-r*4);F.lineTo(-r*1.8,-r*4);fill(F,lc)}ink(Q,6)})});
  if(!s.specs)ink(e,5.5);
  if(s.lash){const y=cl(cm,-.6*ry,.25*ry);ink(lines([[sd*rx*.84,y,sd*rx*1.14,y-3,sd*rx*1.36,y-13],[sd*rx*.94,y+12,sd*rx*1.2,y+12,sd*rx*1.42,y+4]]),5)}})}
function brows(s,p,fx,fy,m){const md=p.mood,r=s.er||33;
 for(const sd of[-1,1])G(()=>{const un=md==='thinking'?sd*-7:md==='confused'?sd*9:md==='smug'?sd*-9:0;
  ctx.translate(fx+sd*(s.ex+1)*(sd>0?.94:1),s.ey+fy-r*1.1-13+(s.byo||0)-m.brow*19*(s.bl||1)+un*(s.bk||1));ctx.rotate(sd*m.browA*(md==='smug'?.3:1.05));const b=s.bw||27,P=curve([[-b,4],[0,-6],[b,4]],s.id+26+sd,.6);
  if(s.browC){ink(P,(s.bt||11)+9);ink(P,s.bt||11,s.browC)}else ink(P,s.bt||10)});
 if(m.browA<-.3)ink(lines([[fx-4,s.ey+fy-34,fx-6,s.ey+fy-20],[fx+7,s.ey+fy-33,fx+8,s.ey+fy-21]]),4)}
function mouth(s,p,x,y,m){const mo=p.mo||POSE0.mo,o=p.sleep>.6?Math.min(mo.o,.2):mo.o,sm=(m.smile+(s.sm0||0)*(1-Math.abs(m.smile)))*(s.smk||1),md=p.mood,id=s.id+30,q=s.mw||1;
 if(o<.06){y+=(s.mdy||0)*Math.max(0,m.smile);
  if(md==='surprised'&&!p.sleep){const e=ell(x,y+5,11,14,id,.5);fill(e,C.maroon);ink(e,5.5);return}
  if((md==='scared'||md==='confused')&&!p.sleep){const a=md==='scared'?6:4,t=md==='scared'?Math.sin(T*30)*1.5:0;const P=curve([[x-32*q,y+5],[x-17*q,y-a+t],[x,y+a],[x+17*q,y-a-t],[x+32*q,y+3]],id,.4);if(s.lip)ink(P,13,s.lip);ink(P,s.lip?4.5:6);return}
  const sk=md==='smug'?9:md==='neutral'?s.sk0||0:md==='thinking'?-5:0,w=(26+Math.abs(sm)*12-(md==='thinking'?8:0))*q,u=sm*11+(s.lip?1.5:0),lw=s.lip?4.5:6;
  const P=curve([[x-w,y-u+sk*.4],[x-w*.45,y+u*.55],[x+w*.45,y+u*.55-sk*.3],[x+w,y-u-sk]],id,.5);if(s.lip)ink(P,14,s.lip);ink(P,lw);
  if(sm>.5){ink(lines([[x+w-5,y-u-sk-7,x+w+5,y-u-sk-3,x+w+8,y-u-sk+6]].concat(md==='smug'?[]:[[x-w+5,y-u+sk*.4-7,x-w-5,y-u+sk*.4-3,x-w-8,y-u+sk*.4+6]])),5)}
  if(sm<-.6)ink(lines([[x-8,y+18,x,y+14,x+8,y+18]]),4);
 }else{const w=lerp(lerp(28,44,mo.w),19,mo.r)*q*(1+.12*sm),h=12+o*(s.mh||41),c=sm*8,yy=y-6;
  const P=blob([[x,yy+3],[x-w*.6,yy-1-c*.4],[x-w,yy+4-c],[x-w*.76,yy+h*.68],[x,yy+h],[x+w*.76,yy+h*.68],[x+w,yy+4-c],[x+w*.6,yy-1-c*.4]],id,.6);
  if(s.lip)ink(P,14,s.lip);fill(P,C.maroon);clipped(P,()=>{fill(ell(x+2,yy+h+3,w*.7,h*.42,id+1,.4),C.tom);if(mo.r<.7)fill(rr(x-w*.66,yy-14,w*1.32,14+Math.min(11,h*.26),5),EYE);if(s.gap&&mo.r<.7)ink(lines([[x+5,yy-6,x+5,yy+2+Math.min(11,h*.26)]]),9,C.maroon)});ink(P,5.5)}}
const cheeks=(s,p,fx,fy,m)=>{const a=Math.max(m.cheek*.8,s.rosy||0);if(a>.02)G(()=>{ctx.globalAlpha*=a;fill(dots([[fx-s.ex-(s.ckx||20),s.ey+fy+r0(s)],[fx+s.ex+(s.ckx||20)-8,s.ey+fy+r0(s),.86]],21,14),C.tom)})},r0=s=>(s.er||33)+19;
const ear=(s,x,y,sd,k=1)=>G(()=>{ctx.translate(x,y);ctx.scale(sd*k,k);shape(blob([[6,-26],[-16,-30],[-28,-10],[-22,16],[-4,28],[10,16]],s.id+34,.5),s.skin,5.5,3*sd,-2);ink(lines([[-14,-12,-22,0,-9,8]]),4)});
function tear(s,m,fx,fy){if(m.tear>.05)G(()=>{const u=(T*.55+s.id*.13)%1;ctx.globalAlpha*=cl(m.tear)*cl((1-u)*4);ctx.translate(fx-s.ex-14,s.ey+fy+30+u*46);const k=.7+.35*cl(u*4);ctx.scale(k,k);shape(blob([[0,-22],[-13,4],[0,17],[13,4]],s.id+36,.4),C.aqua,4.5,2,-2)})}

// ---------- RIG
const TILT={sad:[.06,9],sleepy:[.09,8],thinking:[-.07,0],confused:[.1,0],love:[.07,2],smug:[-.06,-4],scared:[-.02,9],surprised:[0,-9],angry:[.03,5],happy:[-.015,-2]};
function person(s){s.head=[0,s.cy];return{h:s.h,w:s.w,head:[4,s.cy],draw(p){G(()=>{
 const m=p.m,w=p.wk||0,hs=s.hs||1,bob=-Math.abs(Math.sin(p.walk||0))*12*w,br=Math.sin(T*2+s.id)*2.2,sh=(p.rumble||0)*Math.sin(T*47)*5;
 const lift=(p.mood==='scared'?-7:p.mood==='sad'||p.mood==='sleepy'?5:0)*(s.sk||1);
 legs(s,p,bob);
 ctx.translate(sh,bob);ctx.rotate(.025*w);
 const h=hands(p);
 const wide=sd=>s.fa&&(gw(p,'raise')+gw(p,'shrug')+(sd>0?gw(p,'wave')+gw(p,'point')+(p.hold?1:0):0)>.2); // loose hair stays behind a busy arm
 const front=(q,sd)=>wide(sd)||gw(p,'cover')+(sd>0?gw(p,'phone')+gw(p,'eat'):0)>.2||q[0]<-.2&&!s.beard; // arm over the head only when the hand comes to the face
 s.body(p,br,m,w);if(s.over)s.over(p,br,m);
 if(p.rumble>.05)G(()=>{ctx.globalAlpha*=cl(p.rumble);for(let i=0;i<3;i++){const r=26+i*24+((T*60)%24);ink(curve([[-r,s.by+8],[-r*.5,s.by+8-r*.32],[0,s.by],[r*.5,s.by+8-r*.32],[r,s.by+8]],i+9,3),5.5,s.rumC||C.tom)}});
 for(const [sd,q] of[[-1,h.L],[1,h.R]])if(!front(q,sd))arm(s,p,sd,q,lift+br*.6);
 if(s.top)s.top(p,br*.6+lift);
 // head: pivot at the neck, small parallax of the features follows the gaze
 const tl0=TILT[p.mood]||[0,0],tl=[tl0[0]*(s.tk||1)+(s.tl||0),tl0[1]],sl=p.sleep||0,op=(p.mo||POSE0.mo).o;
 G(()=>{const py=s.cy+104*hs;ctx.translate(0,py+br*.8+tl[1]*(1-sl)+sl*10+lift*.4);ctx.rotate(tl[0]*(1-sl)+sl*.12+Math.sin(T*1.1+s.id)*.014+(p.rumble||0)*Math.sin(T*40)*.01);ctx.scale(hs,hs);ctx.translate(0,-104);
  const fx=(s.fx==null?11:s.fx)+p.lx*7,fy=p.ly*5,j=op*15;
  s.back(p,j);
  const H=blob(s.skull(j),s.id+10,.9);shape(H,s.skin,6);speck(H,.1);
  if(s.ears!==0)ear(s,-s.hw+3,s.ey+22,1,s.ears||1);
  cheeks(s,p,fx,fy,m);
  if(s.mid)s.mid(p,fx,fy,j);
  if(!s.mouthLate)mouth(s,p,fx+(s.mx||0)+4,s.my+fy*.8,m);
  eyes(s,p,fx,fy,m);
  s.nose(fx+4,s.ey+fy+(s.ny||34));
  if(s.mouthLate)s.mouthLate(p,fx,fy,m,j);
  s.front(p,fx,fy,m,j);
  brows(s,p,fx,fy,m);tear(s,m,fx,fy);
  if(s.late)s.late(p,fx,fy,m)});
 for(const [sd,q] of[[-1,h.L],[1,h.R]])if(front(q,sd))arm(s,p,sd,q,lift+br*.6);
 })}}}
const nose=(pts,c,open,w=5.5)=>(x,y)=>G(()=>{ctx.translate(x,y);const P=blob(pts,77,.4);fill(P,c);ink(curve(open,78,.4),w)});

// ---------- extras for this cast
const arcs=a=>{const P=new Path2D();for(const [x,y,r,s,e] of a){P.moveTo(x+Math.cos(s)*r,y+Math.sin(s)*r);P.arc(x,y,r,s,e)}return P};
// closed outline made of round curls; k = how far each curl bulges
const curls=(pts,id,k=.42,amp=1)=>{const p=jit(pts,id,amp),n=p.length,P=new Path2D();let A=0;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1]}const s=A>0?1:-1;P.moveTo(...p[0]);
 for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],q=(pts[i][2]==null?k:pts[i][2])*s;P.bezierCurveTo(a[0]+dy*q*1.5-dx*.12,a[1]-dx*q*1.5-dy*.12,b[0]+dy*q*1.5+dx*.12,b[1]-dx*q*1.5+dy*.12,b[0],b[1])}P.closePath();return P};

// ================= LUCÍA =================
const HAIR_L='#3B2030',HAIR_L2='#8A4F56',SK_L='#DE9F72';
ACTORS.lucia=person({id:203,h:840,w:350,cy:-636,hw:92,hp:104,wx:34,fa:1,skin:SK_L,sx:72,sy:-486,al:206,aw:36,sleeve:'#F0AE2E',bare:.43,fw:.86,hem:'#D8941C',hemH:12,hip:[80,-376],
 lx:42,ly:-290,lw:92,leg:C.teal,legL:C.tealD,flare:56,shoe:'heel',shoeC:C.tom,step:62,by:-400,
 wrist(sd,w){if(sd<0)for(const y of[-40,-27])shape(rr(-w/2-3,y,w+6,9,4),y<-30?C.tom:C.yel,4,1.5,-1)},
 ex:40,ey:-4,er:34,ek:1.06,my:62,ny:35,lash:1,lip:'#B5311F',lid0:.08,rosy:.25,bt:13,bw:26,bl:.7,byo:2,sm0:.25,sk0:5,tk:1.1,
 skull:j=>[[0,-106],[-66,-94],[-95,-42],[-90,16],[-60,70],[6,111+j],[66,70+j*.5],[90,16],[94,-42],[66,-94]],
 body(p,br){
  shape(blob([[-25,-560],[-28,-496],[0,-474],[28,-496],[25,-560]],2031),SK_L,5.5);
  const B=blob([[-38,-514],[-82-br,-498],[-88-br,-440],[-70,-386],[0,-378],[70,-386],[88+br,-440],[80+br,-498],[40,-514],[8,-446]],2032);shape(B,'#F0AE2E');speck(B);
  ink(lines([[8,-446,30,-420,64,-404],[-56,-430,-30,-414,-6,-416],[-60,-410,-40,-402,-20,-402]]),4.5,'#B87713');
  const K=blob([[-68,-402],[-83,-350],[-83,-306],[-76,-298],[0,-294],[76,-298],[83,-306],[83,-350],[68,-402],[0,-394]],2033,.4);fill(K,C.teal);speck(K,.12);G(()=>{ctx.translate(4,-3);ink(curve([[-83,-300],[-83,-350],[-68,-402],[0,-394],[68,-402],[83,-350],[83,-300]],2034,.4),6);ink(lines([[7,-324,9,-308,10,-288]]),5)});
  ink(lines([[-74,-372,0,-360,74,-372]]),5);ink(lines([[2,-362,5,-345,6,-328],[-84,-344,-60,-332,-54,-364],[84,-344,64,-332,56,-364]]),4.5,C.tealD);
  shape(dots([[-14,-381],[14,-380]],6.5),C.yel,4,1.5,-1.5)},
 back(p,j){const s=Math.sin(T*1.5)*3+Math.sin((p.walk||0)*2)*5*(p.wk||0);
  const H=curls([[-22,-172],[-80,-164],[-128,-126],[-154,-72],[-166,-12],[-178+s,48],[-172+s,106],[-134+s,146],[-84+s,152],[-46,112,.1],[0,92,.1],[46,112],[80+s,146],[128+s,142],[164+s,104],[172+s,48],[162,-10],[154,-70],[132,-124],[88,-160],[34,-174]],2034,.36);shape(H,HAIR_L);speck(H,.2);
  ink(arcs([[-132+s,76,20,2.6,6.6],[-116+s,116,16,3,7],[-150+s,104,12,2.2,5.6],[132+s,74,20,2.8,6.8],[114+s,112,16,2.6,6.6],[148+s,98,11,3.4,7],[-140,18,18,2.4,6],[140,16,18,3.4,7]]),5,HAIR_L2)},
 nose:nose([[-8,-14],[3,-20],[17,0],[10,11],[-8,9]],'#C67F56',[[3,-20],[18,1],[9,12],[-7,9]]),
 mid(p,fx,fy){fill(dots([[fx-54,40+fy],[fx-44,46+fy],[fx+46,40+fy]],3),'#A9623C')},
 ears:0,
 front(p,fx,fy){const s=Math.sin(T*1.5)*2;
  // big gold hoops swing under the curls
  for(const sd of[-1,1]){const x=sd*98+s*1.5,P=new Path2D();P.ellipse(x,72,20,24,0,0,7);ink(P,15);ink(P,6.5,C.yel)}
  const F=curls([[-94,30,.45],[-122,24,.4],[-146,-18,.4],[-146,-70,.4],[-118,-120,.4],[-70,-152,.4],[-12,-164,.4],[48,-160,.4],[102,-134,.4],[138,-88,.4],[148,-32,.4],[126,18,.4],[98,28,.45],[94,-8,.26],[92,-44,.26],[70,-76,.3],[34,-90,.3],[0,-98,.32],[-38,-84,.3],[-74,-62,.28],[-94,-34,.26],[-93,-2,.26]],2035);shape(F,HAIR_L);speck(F,.2);
  ink(arcs([[-116,-32,16,2.5,6.4],[-92,-84,18,2.7,6.9],[-40,-118,19,2.9,7],[24,-122,18,2.5,6.6],[78,-100,18,2.8,7],[118,-46,16,3,7.2],[-116,6,9,2.6,6.6],[118,2,9,2.6,6.8],[-122,-74,9,2.4,5.8],[-64,-134,9,2.8,6.2],[64,-138,9,3.4,7]]),5,HAIR_L2)}
});

// ================= MATEO =================
const HAIR_M='#8A5230',HAIR_M2='#5A2F1C',SK_M='#EDB88D';
ACTORS.mateo=person({id:211,h:865,w:330,cy:-690,hw:84,skin:SK_M,sx:80,sy:-532,al:232,aw:40,sleeve:C.aqua,bare:.45,fw:.82,hem:'#8CC7BD',hemH:22,hip:[96,-372],hand:1.1,
 lx:38,ly:-320,lw:46,leg:'#3C4F78',shoe:'sneaker',shoeC:C.cream,step:64,by:-420,rumC:C.yel,
 shoeMark(sd){ink(lines([[-30,-7,56,-7]]),9,C.crust);ink(lines([[-30,-14,60,-14],[14,-46,26,-38],[26,-40,38,-32]]),4);ink(lines([[-22,-42,-12,-30,-8,-18]]),8,C.tom);
  if(sd>0){const l=new Path2D(curve([[22,-44],[40,-70],[54,-62],[24,-42]],2125,.4));l.addPath(curve([[24,-44],[58,-44],[78,-18],[84,2],[104,5],[122,-3]],2126,.4));ink(l,10);ink(l,4,C.tom)}}, // one lace is always undone
 wrist(sd,w){if(sd<0){shape(rr(-w/2-1,-40,w+2,13,4),C.wood,4.5,2,-2);shape(dots([[0,-34]],15),C.cream,4.5,2,-2);ink(lines([[1,-36,1,-44],[1,-36,8,-34]]),3.5)}},
 sleeveMark(P,q,w,n){G(()=>{ctx.lineCap='butt';ctx.setLineDash([0,16,n-16,9999]);for(const [o,c] of[[w*.66,C.tealL],[w*.66-8,C.aqua],[4,C.tealL]]){ctx.lineWidth=o;ctx.strokeStyle=c;ctx.stroke(P)}})},
 ex:38,ey:-8,er:30,ek:1.04,my:72,ny:42,fx:12,bt:13,bw:27,lip:'#D98468',lid0:.17,bk:1.3,bl:.8,sm0:.55,sk0:8,mw:.95,ears:.95,tl:.035,
 skull:j=>[[0,-112],[-60,-100],[-86,-44],[-83,30],[-70,88],[-26,122+j],[32,122+j],[72,86+j*.5],[82,30],[84,-44],[60,-100]],
 body(p,br,m,w){
  shape(blob([[-28,-606],[-31,-550],[0,-530],[31,-550],[28,-606]],2111),SK_M,5.5);
  const B=blob([[-40,-560],[-80,-540],[-84,-440],[-84,-318],[0,-308],[84,-318],[84,-440],[78,-540],[42,-560],[2,-532]],2112);shape(B,C.tom);speck(B);ink(lines([[-38,-552,2,-512,42,-552]]),4.5,C.tomD);
  // a faded sun on the T-shirt
  fill(dots([[2,-440]],20),C.yel);const r=[];for(let i=0;i<10;i++){const u=i*.6283+.2;r.push([2+Math.cos(u)*28,-440+Math.sin(u)*28,2+Math.cos(u)*38,-440+Math.sin(u)*38])}ink(lines(r),5.5,C.yel);
  const s=Math.sin(T*1.6)*3+Math.sin(p.walk||0)*9*w;
  for(const sd of[-1,1]){const l=sd<0?-262:-292; // one shirt tail hangs lower than the other
   const V=blob([[sd*30,-566],[sd*64,-556],[sd*(94+br),-526],[sd*(100+br),-420],[sd*(108)+s,l-12],[sd*76+s,l+2],[sd*(sd<0?56:60)+s*1.4,l-10],[sd*48,-420],[sd*42,-510]],2114+sd);shape(V,C.aqua);speck(V,.12);
   clipped(V,()=>ink(lines([54,72,90,108].map(x=>[sd*x*.94,-570,sd*x*.96,-420,sd*x*1.06+s,l+10])),4,C.tealL));G(()=>{ctx.translate(4,-3);ink(V,6)})}
  shape(poly([[-30,-574],[-70,-548],[-54,-508],[-22,-536]],2117,.7),C.aqua,5);shape(poly([[30,-574],[58,-600],[80,-556],[40,-528]],2118,.7),C.aqua,5)},
 back(){shape(blob([[0,-126],[-70,-118],[-104,-64],[-98,0],[-82,40],[0,0],[80,40],[96,0],[102,-64],[70,-118]],2119),HAIR_M)},
 nose:nose([[-8,-34],[5,-34],[13,-8],[22,8],[8,17],[-11,11]],'#D9946B',[[5,-32],[13,-8],[23,8],[9,18],[-10,12]]),
 mid(p,fx,fy,j){const B=blob([[-89,-2],[-89,46],[-75,94],[-28,130+j],[34,130+j],[77,92+j*.6],[88,46],[87,-2],[80,34],[70,62],[50,68],[fx+34,52+fy*.6],[fx+5,54+fy*.6],[fx-24,52+fy*.6],[-42,68],[-64,62],[-78,34]],2120,.8);shape(B,HAIR_M,5.5,2,-2);speck(B,.2);
  ink(lines([[-66,78,-60,92,-50,102],[-36,104+j,-30,114+j,-20,118+j],[54,104+j,62,96+j,68,82+j],[26,116+j,34,114+j,40,108+j]]),4.5,HAIR_M2)},
 front(p){const w=Math.sin(T*1.8)*2.5;
  const F=blob([[-82,0],[-98,-20],[-110,-66],[-128,-92],[-98,-108],[-96,-138],[-60,-134],[-46+w,-172],[-18,-146],[10,-150],[44+w,-178],[52,-144],[92,-146],[90,-116],[122,-96],[100,-66],[96,-22],[82,0],[80,-40],[64,-62],[44,-82],[30,-58],[4,-80],[-14,-50],[-38,-78],[-66,-56],[-78,-36]],2121,1);shape(F,HAIR_M);speck(F,.16);
  ink(lines([[-88,-72,-78,-104,-48,-112],[-34,-104,-16,-124,14,-122],[34,-122,62,-122,80,-96],[-56,-86,-44,-98,-28,-98],[20,-92,36,-104,56,-98]]),5,HAIR_M2);
  // the pillow left its mark
  G(()=>{ctx.translate(66,-134);ctx.rotate(.1+w*.03);shape(blob([[-20,6],[-10,-18],[8,-38],[34,-42],[22,-26],[18,-10],[20,8]],2122,.6),HAIR_M,6);fill(ell(-1,12,24,13,2123,.3),HAIR_M);ink(lines([[-2,4,2,-14,16,-28]]),4.5,HAIR_M2)})}
});

// ================= CARMEN =================
const SILV='#DDE1E8',SILV2='#8C9DB8',DRESS='#4A1B3A',DRESS2='#8E4A72',SK_C='#EFC3A0';
ACTORS.carmen=person({id:223,h:775,w:310,cy:-642,hs:.98,hw:84,skin:SK_C,sx:78,sy:-470,al:200,aw:42,sleeve:DRESS,cuff:C.cream,cuffH:13,hip:[92,-356],
 lx:30,ly:-190,lw:25,leg:'#C99A7E',shoe:'heel',shoeC:C.ink,step:40,by:-380,rumC:C.yel,tk:.8,tl:-.045,
 shoeMark(){shape(dots([[34,-22]],8),C.yel,4,1.5,-1.5)},
 ex:37,ey:-10,er:30,ek:.98,my:62,ny:42,fx:13,lash:1,lip:'#C4302B',lidC:'#A7A3CC',lid0:.24,bt:7,bw:29,bl:.8,byo:-5,bk:1.2,sm0:.1,mw:.86,ckx:14,rosy:.28,ears:0,
 skull:j=>[[0,-108],[-62,-96],[-86,-44],[-87,8],[-70,60],[-34,102+j],[10,114+j],[46,100+j],[74,58+j*.4],[88,8],[86,-44],[62,-96]],
 body(p,br,m,w){
  shape(blob([[-25,-566],[-27,-484],[0,-462],[27,-484],[25,-566]],2231),SK_C,5.5);ink(lines([[-10,-530,-12,-514,-8,-500],[12,-530,15,-514,12,-500]]),3.5,'#C98F6C');
  const s=Math.sin(p.walk||0)*7*w;
  const B=blob([[-40,-502],[-84-br,-486],[-104-br*1.4,-430],[-92,-392],[-70,-362],[-100,-300],[-110,-230],[-94+s,-112],[-40+s,-104],[0+s,-102],[50+s,-104],[96+s,-112],[112,-230],[102,-300],[70,-362],[94,-392],[108+br*1.4,-430],[86+br,-486],[42,-502],[2,-452]],2232);shape(B,DRESS);speck(B,.3);
  ink(lines([[-80,-398,-50,-376,-14,-390],[84,-398,54,-376,22,-390],[-84,-300,-92,-220,-80+s,-126],[-36,-330,-46,-230,-36+s,-122],[84,-300,94,-220,82+s,-126]]),4.5,DRESS2);
  ink(lines([[-90+s,-122,0+s,-112,92+s,-122]]),4.5,DRESS2);
  ink(curve([[-71,-362],[0,-350],[71,-362]],2233,.5),19);ink(curve([[-70,-362],[0,-350],[70,-362]],2233,.5),9,C.yel);
  // pearls
  const q=[[-37,-506],[-32,-488],[-21,-473],[-7,-464],[9,-463],[24,-471],[34,-486],[39,-505]];fill(dots(q.map(([x,y])=>[x+2,y-1]),12.5),C.ink);fill(dots(q,9),'#FFF9EC');fill(dots(q.map(([x,y])=>[x+2,y+3]),3.2),C.blueL)},
 over(p){
  // carnation brooch
  G(()=>{ctx.translate(-50,-440);ctx.rotate(-.2);shape(blob([[2,10],[26,16],[34,34],[10,30]],2234,.4),'#2F8F62',4.5,2,-2);shape(curls([[0,-24],[-20,-14],[-24,6],[-10,22],[12,21],[24,5],[19,-15]],2235,.36,.5),C.tom,5,2,-2);ink(arcs([[0,0,5,.4,5.2],[1,0,13,1,3.6],[0,0,13,4.4,6.6]]),3.5,C.tomD)});
  // the fan, closed for now
  G(()=>{ctx.translate(36,-356);ctx.rotate(-.16+Math.sin(T*1.6)*.035+Math.sin(p.walk||0)*.12*(p.wk||0));ink(lines([[0,-6,0,14]]),5);
   shape(blob([[-7,8],[-17,104],[-12,120],[12,120],[17,104],[7,8],[0,2]],2236,.4),C.tom,5.5,2,-2);ink(lines([[-3,24,-7,112],[3,24,7,112]]),4,C.yel);shape(dots([[0,18]],6),C.yel,4,1.5,-1.5);ink(lines([[-3,124,-7,146],[0,124,0,150],[3,124,8,146]]),4.5,C.yel)})},
 back(){const S=blob([[-62,24],[-104,16],[-138,40],[-142,78],[-114,106],[-72,102],[-48,74]],2237);shape(S,SILV);speck(S,.12);ink(lines([[-122,48,-104,34,-80,42],[-128,72,-104,56,-76,66],[-116,92,-98,80,-74,86]]),4.5,SILV2);
  { // hairpin through the bun
   const P=lines([[-156,28,-78,96]]);ink(P,14);ink(P,5.5,C.yel);shape(dots([[-158,26]],12),C.tom,5,2,-2)}
  shape(blob([[0,-126],[-68,-116],[-104,-62],[-102,4],[-84,48],[0,0],[84,44],[102,4],[104,-62],[70,-116]],2239),SILV)},
 nose:nose([[-8,-36],[4,-38],[17,-14],[21,8],[8,16],[-10,10]],'#DD9C7C',[[4,-36],[18,-14],[22,9],[8,17],[-9,11]]),
 mid(p,fx,fy){ink(lines([[fx-40,38+fy,fx-44,50+fy,fx-40,60+fy],[fx+42,38+fy,fx+46,50+fy,fx+42,60+fy],[fx-68,8+fy,fx-76,12+fy,fx-79,20+fy],[fx-52,30+fy,fx-42,33+fy,fx-30,30+fy],[fx+24,30+fy,fx+36,33+fy,fx+46,30+fy]]),3.5,'#C98768')},
 front(p){const s=Math.sin(T*2)*2.5+Math.sin((p.walk||0)*2)*4*(p.wk||0);
  const R=blob([[-24,-126],[46,-130],[92,-94],[106,-40],[102,16],[90,34],[84,4],[82,-28],[60,-62],[20,-82],[-16,-100]],2240),L=blob([[-10,-128],[-64,-120],[-104,-68],[-106,-8],[-96,32],[-86,22],[-82,-20],[-68,-54],[-44,-78],[-22,-98]],2241);
  shape(L,SILV);shape(R,SILV);speck(R,.12);speck(L,.12);
  ink(lines([[-26,-114,-80,-98,-94,-30],[-40,-94,-76,-66,-88,-12],[0,-114,62,-110,92,-54],[8,-100,64,-84,92,-20]]),4.5,SILV2);
  for(const sd of[-1,1]){const x=sd*95;shape(dots([[x,40]],10),C.yel,5,2,-2);G(()=>{ctx.translate(x,50);ctx.rotate(-s*.03);shape(blob([[0,0],[-15,28],[0,48],[15,28]],2242+sd,.4),C.tealL,5,2,-2);shape(dots([[0,54]],6),C.yel,4,1.5,-1.5)})}}
});

// ================= PACO =================
const SK_P='#EBA880',HAIR_P='#33344A',HAIR_P2='#8B90A6',APR='#26365C',APR2='#5F7798';
const skP=j=>[[0,-96],[-64,-94],[-96,-58],[-107,6],[-116,64],[-84,108+j],[-30,122+j],[36,122+j],[90,106+j*.6],[116,62],[106,6],[94,-58],[62,-94]];
ACTORS.paco=person({id:239,h:745,w:400,cy:-592,hs:1.06,hw:108,skin:SK_P,sx:126,sy:-440,al:196,aw:58,sleeve:'#FFFCF3',bare:.42,fw:.82,hem:'#E4E6DC',hemH:22,hip:[152,-270],hand:1.2,
 lx:56,ly:-150,lw:58,leg:'#4B4A5A',shoe:'loafer',shoeC:C.ink,step:46,by:-300,
 armMark(P,q,w){const a=[];for(let i=0;i<6;i++){const [x,y,r]=on(q,.68+i*.045),d=(i%2?1:-1)*w*.14;a.push([x-Math.sin(r)*d,y+Math.cos(r)*d,x-Math.sin(r)*d+Math.cos(r+.6)*11,y+Math.cos(r)*d+Math.sin(r+.6)*11])}ink(lines(a),3.5,'#8A5136')},
 ex:36,ey:-14,er:27,ek:1.08,my:84,ny:38,fx:10,bt:17,bw:27,byo:1,ears:1.1,lid0:.1,rosy:.4,ckx:28,bl:.75,sm0:.2,mdy:6,mh:32,smk:.95,
 skull:skP,
 body(p,br,m,w){
  shape(blob([[-62,-500],[-70,-452],[0,-420],[70,-452],[62,-500]],2391),SK_P,5.5);
  const B=blob([[-52,-478],[-112,-468],[-150,-430],[-166-br,-350],[-184-br,-262],[-160,-196],[-80,-176],[0,-172],[80,-176],[160,-196],[188+br,-262],[170+br,-350],[150,-430],[112,-468],[56,-478],[8,-396]],2392);shape(B,'#FFFCF3');speck(B,.1);
  // open collar: chest hair and a gold medal
  ink(lines([[-10,-436,-14,-424],[4,-434,2,-420],[16,-438,18,-426],[-2,-446,-4,-436],[-20,-446,-26,-436],[26,-448,30,-438]]),3.5,'#8A5136');
  ink(lines([[-44,-474,-14,-410,8,-408],[52,-474,26,-412,8,-408]]),4,C.crust);
  ink(lines([[8,-396,14,-300,10,-236],[-150,-250,-128,-236,-104,-236],[152,-262,132,-244,110,-244]]),4.5);fill(dots([[24,-352],[26,-300]],6.5),C.ink);
  shape(poly([[-54,-486],[-84,-452],[-42,-414],[2,-398],[-30,-446]],2393,.7),'#FFFCF3',5);shape(poly([[56,-486],[92,-452],[52,-412],[14,-398],[36,-446]],2394,.7),'#FFFCF3',5);
  shape(dots([[8,-404]],8.5),C.yel,4,1.5,-1.5);
  const s=Math.sin(p.walk||0)*9*w;
  const A=blob([[-150,-234],[-162,-196],[-150+s,-110],[-138+s,-56],[-60+s,-46],[0+s,-43],[66+s,-46],[142+s,-56],[152+s,-110],[164,-196],[152,-234],[70,-216],[0,-212],[-70,-216]],2395);shape(A,APR);speck(A,.4);
  ink(lines([[-140+s*.8,-74,0+s,-60,144+s*.8,-74],[-110,-206,-118+s*.5,-140,-108+s,-80],[112,-206,122+s*.5,-140,112+s,-80]]),4.5,APR2);
  ink(curve([[-158,-228],[-70,-208],[0,-204],[70,-208],[160,-228]],2396,.6),17);ink(curve([[-157,-228],[-70,-208],[0,-204],[70,-208],[159,-228]],2396,.6),8,C.tom);
  // order pad and opener in the pocket
  G(()=>{ctx.translate(s*.5,0);G(()=>{ctx.translate(-58,-168);ctx.rotate(-.12);shape(rr(-24,-24,46,46,4),C.yel,5,2,-2);ink(lines([[-14,-12,10,-12],[-14,-2,4,-2]]),4)});shape(blob([[-98,-154],[-92,-100],[-62,-94],[-30,-98],[-24,-154],[-60,-150]],2397,.6),'#1B2747',5);ink(lines([[-94,-148,-60,-144,-28,-148]]),4,APR2)})},
 top(p,br){ // bar cloth, lives on this shoulder
  G(()=>{ctx.translate(-116,-468+br);ctx.rotate(.05+Math.sin(p.walk||0)*.04*(p.wk||0));const K=blob([[-30,-8],[0,-20],[36,-8],[40,40],[36,112],[14,120],[-14,114],[-34,118],[-38,50]],2398,.8);shape(K,C.cream);clipped(K,()=>{ink(lines([[-50,74,0,80,50,72],[-50,94,0,100,50,92]]),8,C.tom);ink(lines([[-50,8,0,2,50,8]]),6,C.tom)});ink(lines([[-14,12,-18,50,-14,68],[14,6,18,40,14,64]]),4);G(()=>{ctx.translate(4,-3);ink(K,6)})})},
 back(){const S=blob([[0,-116],[-70,-112],[-112,-66],[-120,-8],[-108,30],[0,0],[106,30],[118,-8],[110,-66],[70,-112]],2399);shape(S,HAIR_P)},
 nose:nose([[-24,-10],[-8,-30],[10,-30],[26,-10],[31,8],[14,20],[-10,20],[-28,8]],'#DE7F5E',[[-6,-28],[-24,-8],[-28,8],[-10,21],[14,21],[31,8],[26,-8]],6),
 mid(p,fx,fy,j){const S=blob(skP(j),249,.9);clipped(S,()=>{G(()=>{ctx.globalAlpha*=.2;fill(blob([[-124,20],[-70,46],[fx,40+fy*.6],[78,46],[124,20],[124,150+j],[-124,150+j]],2400,.5),APR)});const a=[];for(let i=0;i<26;i++){const x=-96+hash(i,7)*196,y=78+hash(i,8)*(38+j);if(Math.abs(x-fx)>46||y>108+j)a.push([x,y,x+1,y+6])}ink(lines(a),3.5,HAIR_P)});
  ink(lines([[fx-54,24+fy,fx-40,31+fy,fx-24,26+fy],[fx+20,26+fy,fx+34,31+fy,fx+48,24+fy]]),4,'#B56B48')},
 front(p){ // slicked back, retreating on both flanks
  const F=blob([[-104,2],[-118,-34],[-110,-84],[-76,-122],[-20,-138],[40,-138],[88,-120],[114,-80],[118,-34],[104,2],[94,-26],[86,-58],[64,-86],[46,-92],[28,-74],[8,-60],[-14,-74],[-34,-92],[-58,-88],[-84,-58],[-94,-26]],2401);shape(F,HAIR_P);speck(F,.2);
  ink(lines([[-20,-82,-26,-108,-54,-122],[6,-74,4,-104,-6,-130],[32,-84,40,-108,60,-124],[-62,-94,-78,-100,-94,-86],[70,-94,84,-100,98,-84]]),5,HAIR_P2);ink(lines([[-106,-34,-108,-16,-101,-4],[-98,-44,-100,-28,-96,-18],[108,-34,110,-16,102,-4],[98,-44,101,-28,97,-18]]),5,C.blueL);
  G(()=>{ctx.translate(-100,-26);ctx.rotate(.4);shape(rr(-40,-7,70,14,3),C.yel,4.5,2,-2);shape(poly([[30,-7],[47,0],[30,7]],2402,.4),C.cream,4,2,-2);fill(rr(-38,-6,12,13,3),C.tom);ink(lines([[-25,-7,-25,7]]),4)})},
 late(p,fx,fy,m){const y=54+fy*.8,u=m.smile*8,k=(p.mo||POSE0.mo).o>.06?Math.sin(T*18)*1.5:0;
  const M=blob([[fx+4,y-12],[fx-26,y-13],[fx-48,y+4-u*.6],[fx-58,y+24-u+k],[fx-36,y+27-u*.4],[fx-14,y+24],[fx+4,y+20],[fx+24,y+24],[fx+46,y+27-u*.4],[fx+66,y+24-u+k],[fx+56,y+4-u*.6],[fx+34,y-13]],2403,.7);shape(M,HAIR_P,6);
  ink(lines([[fx-36,y+6,fx-40,y+14,fx-42,y+19-u*.5],[fx-18,y+2,fx-20,y+10,fx-20,y+17],[fx+4,y+2,fx+4,y+13],[fx+26,y+2,fx+28,y+10,fx+28,y+17],[fx+44,y+6,fx+48,y+14,fx+50,y+19-u*.5]]),4.5,HAIR_P2)}
});

// ================= INÉS =================
const HAIR_I='#7B3A22',HAIR_I2='#B8663A',SK_I='#F3BE94';
const plait=(x,y,a,sd,id)=>G(()=>{ctx.translate(x,y);ctx.rotate(a);const n=4,st=30,b=.1;
 for(let i=n-1;i>=0;i--)G(()=>{for(let q=0;q<i;q++){ctx.rotate(-sd*b);ctx.translate(0,st*(1-q*.05))}const k=1.22-i*.1;ctx.scale(k*sd,k);
  shape(blob([[0,-14],[-20,-10],[-26,6],[-8,28],[11,24],[26,4],[18,-12]],id+i,.5),HAIR_I,5,2,-2);ink(lines([[-13,-3,-8,10,2,17]]),4,HAIR_I2)});
 G(()=>{for(let q=0;q<n;q++){ctx.rotate(-sd*b);ctx.translate(0,st*(1-q*.05))}
  shape(blob([[-8,0],[-20,30],[-10,42],[2,36],[13,44],[21,28],[8,0]],id+7,.5),HAIR_I,5.5,2,-2);ink(lines([[-4,14,-7,24,-8,32],[5,14,8,24,10,32]]),4,HAIR_I2);
  shape(blob([[0,-4],[-30,-24],[-40,-2],[-28,16]],id+8,.5),C.tealL,5.5,2,-2);shape(blob([[0,-4],[28,-24],[40,-4],[28,16]],id+9,.5),C.tealL,5.5,2,-2);shape(dots([[0,-3]],9.5),C.teal,5,2,-2)})});
ACTORS.ines=person({id:251,h:560,w:300,cy:-432,hs:.92,hw:94,hp:98,wx:26,fa:1,skin:SK_I,sx:56,sy:-308,al:132,aw:32,sleeve:C.cream,bare:.36,fw:.86,hem:C.blueD,hemH:9,hip:[66,-214],hand:.84,pk:.86,
 lx:30,ly:-160,lw:30,leg:SK_I,shorts:C.tom,shortsC:C.tomD,shoe:'sneaker',shoeC:C.tealL,shk:.78,step:42,by:-214,rumC:C.yel,
 shoeMark(){ink(lines([[-30,-7,56,-7]]),9,C.cream);ink(lines([[-30,-14,60,-14],[14,-46,26,-38],[26,-40,38,-32]]),4)},
 sleeveMark(P,q,w,n){G(()=>{ctx.lineCap='butt';ctx.setLineDash([9,9,9,9,9,9999]);ctx.strokeStyle=C.blueD;ctx.lineWidth=w*1.1;ctx.stroke(P)})},
 legMark(sd,kx,ky,fx,fy,a){const y=ky+6; // sock, then the plaster
  G(()=>{ctx.translate(lerp(kx,fx,.72),lerp(ky,fy-26,.72));ctx.rotate(a+Math.PI);shape(rr(-19,-8,38,24,6),sd<0?C.cream:C.yel,5,2,-2)});
  if(sd<0)G(()=>{ctx.translate(kx,y);ctx.rotate(-.5);shape(rr(-21,-8,42,17,8),'#FBE3B8',4.5,1.5,-1.5);fill(rr(-7,-6,14,13,2),C.pink);fill(dots([[-3,-2],[3,3],[-3,3],[3,-2]],1.6),C.ink)});else ink(lines([[kx-7,y-2,kx,y+3,kx+7,y-2]]),4)},
 ex:40,ey:4,er:36,my:66,ny:32,lash:0,rosy:.5,bt:8,bw:22,bl:.8,sm0:.6,mw:.95,gap:1,ears:.9,tk:1.2,
 skull:j=>[[0,-100],[-66,-88],[-97,-36],[-101,26],[-84,74],[-38,102+j],[6,107+j],[50,102+j],[88,74+j*.5],[102,26],[97,-36],[66,-88]],
 body(p,br,m,w){
  // the backpack is nearly as big as she is
  const Z=blob([[0,-366],[-70,-360],[-102,-326],[-108,-240],[-98,-180],[0,-170],[98,-180],[108,-240],[102,-326],[70,-360]],2511);shape(Z,C.yel);speck(Z);
  shape(blob([[-20,-352],[-22,-318],[0,-308],[22,-318],[20,-352]],2512),SK_I,5);
  const B=blob([[-28,-330],[-62-br*.6,-318],[-66-br*.6,-270],[-64,-200],[0,-192],[64,-200],[66+br*.6,-270],[62+br*.6,-318],[30,-330],[2,-316]],2513);fill(B,C.cream);clipped(B,()=>{const a=[];for(let y=-318;y<-200;y+=20)a.push([-70,y,0,y+8,70,y]);ink(lines(a),8,C.blueD)});G(()=>{ctx.translate(4,-3);ink(B,6)});
  // dungarees
  ink(lines([[-30,-286,-36,-322],[32,-286,38,-322]]),21);ink(lines([[-30,-286,-36,-322],[32,-286,38,-322]]),11,C.tom);
  const D=blob([[-42,-288],[-46,-236],[-70,-214],[-76,-150],[-40,-138],[0,-140],[40,-138],[76,-150],[70,-214],[48,-236],[44,-288],[0,-282]],2514);shape(D,C.tom);speck(D);
  ink(lines([[-66,-208,0,-196,68,-208],[0,-176,1,-160,0,-142]]),4.5,C.tomD);shape(blob([[-24,-262],[-22,-228],[0,-222],[24,-228],[26,-262]],2515,.5),C.tomD,4.5,2,-2);
  shape(dots([[-31,-280],[33,-280]],7),C.yel,4,1.5,-1.5);
  // straps of the backpack
  for(const sd of[-1,1]){const P=curve([[sd*46,-334],[sd*60,-290],[sd*62,-240],[sd*72,-212]],2516+sd,.5);ink(P,25);ink(P,14,C.yel);ink(lines([[sd*53,-268,sd*70,-270]]),6)}},
 back(p){const s=Math.sin(T*1.7)*.04+Math.sin((p.walk||0)*2)*.1*(p.wk||0),u=p.mood==='surprised'?.5:p.mood==='sad'?-.24:p.mood==='happy'?.14:0;
  shape(blob([[0,-122],[-72,-110],[-110,-56],[-112,6],[-96,54],[0,30],[96,54],[112,6],[110,-56],[72,-110]],2521),HAIR_I);
  plait(-98,40,.62+s+u,-1,2530);plait(98,40,-.5+s-u,1,2540)},
 nose:nose([[-9,-5],[1,-11],[12,-2],[8,8],[-6,8]],'#E08E68',[[3,-11],[13,-1],[7,9],[-6,8]]),
 mid(p,fx,fy){fill(dots([[fx-58,46+fy],[fx-48,54+fy],[fx-40,44+fy],[fx-50,41+fy],[fx+44,46+fy],[fx+52,54+fy],[fx+56,43+fy]],3.2),'#B8683F')},
 front(){
  const L=blob([[4,-124],[-62,-114],[-106,-66],[-114,-6],[-100,38],[-88,14],[-84,-24],[-56,-40],[-20,-62],[4,-96]],2522),R=blob([[2,-124],[66,-114],[106,-66],[114,-6],[100,36],[90,12],[86,-24],[62,-42],[28,-62],[4,-96]],2523);
  shape(L,HAIR_I);shape(R,HAIR_I);speck(L,.16);speck(R,.16);ink(lines([[-14,-108,-76,-92,-96,-20],[-10,-88,-52,-72,-80,-44],[20,-108,78,-92,98,-20],[16,-88,56,-72,82,-46]]),4.5,HAIR_I2);}
});
})();
