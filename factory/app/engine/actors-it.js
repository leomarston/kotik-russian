/* PEOPLE OF THE ITALIAN COURSE: giulia, marco, rosa, enzo, pietro.  Same human rig as actors-people.js, new bodies and wardrobe.
   World space: origin = floor point between the feet, up = negative y. Head parts are drawn in head space (0,0 = centre of the face). */
(()=>{
const EYE='#FFF9EC',LEAF='#2F8F62';
// ---------- small path builders (many little marks in ONE path = cheap)
const dots=(a,r,ry=r)=>{const P=new Path2D();for(const [x,y,k=1] of a){P.moveTo(x+r*k,y);P.ellipse(x,y,r*k,ry*k,0,0,7)}return P};
const lines=a=>{const P=new Path2D();for(const l of a){P.moveTo(l[0],l[1]);if(l.length>4)P.quadraticCurveTo(l[2],l[3],l[4],l[5]);else P.lineTo(l[2],l[3])}return P};
// like blob(), but a point marked [x,y,1] is a sharp corner (hems, blunt hair, scarf ends)
const cut=(pts,id=1,amp=1)=>{const p=jit(pts,id,amp),n=p.length,P=new Path2D();P.moveTo(p[0][0],p[0][1]);
 for(let i=0;i<n;i++){const j=(i+1)%n,a=p[(i-1+n)%n],b=p[i],c=p[j],d=p[(i+2)%n],k=pts[i][2],q=pts[j][2];
  P.bezierCurveTo(b[0]+(k?(c[0]-b[0])/3:(c[0]-a[0])/6),b[1]+(k?(c[1]-b[1])/3:(c[1]-a[1])/6),c[0]-(q?(c[0]-b[0])/3:(d[0]-b[0])/6),c[1]-(q?(c[1]-b[1])/3:(d[1]-b[1])/6),c[0],c[1])}P.closePath();return P};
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
 let x=s.sx+h[0]*s.al,y=s.sy+h[1]*s.al;const hx=s.hw*(s.hs||1),A=s.al;
 const to=(n,tx,ty)=>{const w=gw(p,n);if(w){x=lerp(x,tx,w);y=lerp(y,ty,w)}};
 if(sd>0)to('phone',hx+30,s.cy+46);
 to('cover',50+Math.sin(T*3)*2,s.cy+(s.my+16)*(s.hs||1));
 to('hips',s.hip[0],s.hip[1]);if(sd>0)to('hold',s.sx+.5*A,s.sy+.44*A);
 {const w=gw(p,'clap');if(w)x+=w*(30-(s.sx-.5*A))}
 if(sd>0)to('eat',34,s.cy+(s.my+78)*(s.hs||1)+Math.sin(T*8)*9);
 if(p.wk&&gw(p,'rest')){const w=p.wk*gw(p,'rest');x-=sd*-Math.cos(p.walk)*A*.3*w-A*.03*w;y-=Math.abs(Math.cos(p.walk))*A*.05*w}
 return[x,y]}
function arm(s,p,sd,h,br){G(()=>{ctx.scale(sd,1);
 const [x,y]=armPose(s,p,h,sd),S=[s.sx,s.sy+br],dx=x-S[0],dy=y-S[1],d=Math.hypot(dx,dy)||1,L=s.al*1.012;
 const nx=-dy/d,ny=dx/d,sc=nx*.6+ny,b=.5*Math.sqrt(Math.max(0,L*L-d*d))*cl(sc*2.4,-1,1);
 const cv=gw(p,'cover'),sag=s.al*.2*cl(-h[0]*2),E=[(S[0]+x)/2+nx*b*(1-.3*cv),(S[1]+y)/2+ny*b+sag],pts=[S,E,[x,y]],id=s.id+(sd>0?40:50),w=s.aw||44;
 const a=Math.atan2(y-E[1],x-E[0])-Math.PI/2;
 const R=n=>sd>0?gw(p,n):0, up=R('wave')+gw(p,'raise')+gw(p,'shrug')>.5;
 const kind=sd>0&&(p.hold||R('phone')>.5)?'fist':up?'open':R('point')>.5?'point':gw(p,'hips')>.5?'fist':'rest';
 if(s.bare){tube(pts,id,w*.72,s.skin,5.5);const q=.62,M=[lerp(S[0],E[0],q*.6)+nx*b*.06,lerp(S[1],E[1],q*.6)],N=[lerp(S[0],E[0],q+.16),lerp(S[1],E[1],q+.16)];tube([S,M,N],id+1,w*1.12,s.sleeve)}
 else if(s.roll){const u=s.roll,N=[lerp(E[0],x,u),lerp(E[1],y,u)],q=[S,E,N];tube(pts,id,w*.72,s.skin,5.5);const P=tube(q,id+1,w,s.sleeve);if(s.sleeveMark)s.sleeveMark(P,q,w);G(()=>{ctx.translate(N[0],N[1]);ctx.rotate(Math.atan2(y-E[1],x-E[0])-Math.PI/2);shape(rr(-w/2-5,-8,w+10,19,8),s.rollC||s.sleeve,5,2,-2)})}
 else{const P=tube(pts,id,w,s.sleeve);if(s.sleeveMark)s.sleeveMark(P,pts,w)}
 G(()=>{ctx.translate(x,y);
  const cuff=()=>{if(s.cuff)G(()=>{ctx.rotate(a);shape(rr(-w/2-3,-34,w+6,s.cuffH||17,7),s.cuff,5,2,-2)})};
  if(sd>0&&p.hold){cuff();heldProp(p,1-.18*R('phone'))}
  if(kind==='fist'&&sd>0&&p.hold){G(()=>{ctx.rotate(cl(a*.12,-.3,.3));hand(s,'fist',id+2)})}
  else G(()=>{ctx.rotate(kind==='point'?lerp(a,h[2],.4):kind==='open'?a+(sd>0?R('wave')*h[2]*.7:0)+gw(p,'shrug')*-.5:lerp(a,-Math.PI+.42,cv));
   if(gw(p,'cover')+gw(p,'clap')>.5)ctx.scale(1.08,1.05);hand(s,kind,id+2)});
  if(!(sd>0&&p.hold))cuff()})})}

// ---------- LEGS. s.pants={t,k,h: half widths at hip, knee, hem; up: hem above the floor, or to: hem as a share of hip..knee (shorts); skin: bare leg width}
function trousers(s,q,sd,H,K,F){const E=q.to?[lerp(H[0],K[0],q.to),lerp(H[1],K[1],q.to)]:[F[0]-2,F[1]-q.up],M=q.to?H:K,dx=E[0]-M[0],dy=E[1]-M[1],d=Math.hypot(dx,dy)||1,nx=dy/d,ny=-dx/d,h=q.h;
 const a=[E[0]-nx*h,E[1]-ny*h,1],b=[E[0]+nx*h,E[1]+ny*h,1],m=[(a[0]+b[0])/2-ny*5,(a[1]+b[1])/2+nx*5];
 const P=cut([[H[0]-q.t,H[1]],...(q.to?[]:[[K[0]-q.k,K[1]]]),a,m,b,...(q.to?[]:[[K[0]+q.k,K[1]]]),[H[0]+q.t,H[1]]],s.id+70+sd,.5);shape(P,s.leg);speck(P,.12);if(q.mark)q.mark(sd,H,K,E,nx,ny)}
const SHOE={
 boot:[[-28,-122],[-29,-40],[-33,-5],[0,1],[50,1],[66,-13],[50,-36],[25,-50],[27,-122]],
 sneaker:[[-28,-44],[-34,-8],[-24,1],[50,1],[68,-12],[54,-32],[26,-44],[10,-58],[-18,-56]],
 heel:[[-25,-40],[-30,-18],[-29,1],[-17,1],[-11,-14],[14,-2],[50,1],[62,-9],[44,-24],[20,-30],[4,-42]],
 loafer:[[-30,-40],[-36,-6],[-24,1],[54,1],[72,-13],[54,-32],[26,-42],[6,-50]],
 slipper:[[-30,-22],[-34,-4],[-20,1],[44,1],[64,-14],[52,-38],[24,-46],[4,-34]],
 flat:[[-26,-30],[-31,-10],[-24,1],[30,1],[76,-4],[72,-13],[40,-22],[16,-26],[-4,-20]],
 oxford:[[-28,-46],[-33,-22],[-34,1],[-8,1],[-6,-4],[8,1],[58,1],[74,-9],[60,-27],[28,-40],[14,-50]]};
function legs(s,p,bob){const w=p.wk||0,q=p.walk||0;
 for(const sd of[1,-1]){const f=q+(sd>0?Math.PI:0),fx=lerp(sd*s.lx+(sd>0?-4:0),-Math.cos(f)*(s.step||58)+4,w),c=Math.cos(f),ang=w*.32*(Math.sin(f)>0?c:Math.sign(c)*Math.max(0,Math.abs(c)-.7)/.3),fy=-Math.max(0,Math.sin(f))*34*w-Math.abs(ang)*(ang<0?32:44)-(sd>0?5:0);
  const hx=sd*s.lx*.86,hy=s.ly+bob,kx=(hx+fx)/2+w*Math.max(0,Math.sin(f))*26,ky=(hy+fy-30)/2;
  const H=[hx,hy],K=[kx,ky],F=[fx,fy],q2=s.pants;if(!q2)tube([H,K,[fx,fy-34]],s.id+60+sd,s.lw,s.leg);else if(q2.skin)tube([H,K,[fx,fy-34]],s.id+60+sd,q2.skin,s.skin,5.5);if(s.shin)s.shin(sd,K,F);
  G(()=>{ctx.translate(fx-4,fy);ctx.rotate(ang);if(s.shoeK)ctx.scale(s.shoeK,s.shoeK);shape(blob(SHOE[s.shoe],s.id+64+sd,.5),sd<0&&s.shoeC2||s.shoeC,6,3,-2);if(s.shoeMark)s.shoeMark(sd)});if(q2)trousers(s,q2,sd,H,K,F)}}

// ---------- FACE
function eyes(s,p,fx,fy,m){const r=s.er||33,ry=r*(s.eyr||1.1),bk=Math.max(p.blink||0,p.sleep||0,blinkAt(T,s.id)),L0=s.lid0||0,lid=(L0+(1-L0)*m.lid)*(p.mood==='love'?.6:1),k=lid+(1-lid)*bk,lc=s.lidC||s.skin;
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
  const sk=md==='smug'?9:md==='thinking'?-5:0,w=(26+Math.abs(sm)*12-(md==='thinking'?8:0))*q,u=sm*11+(s.lip?1.5:0),lw=s.lip?4.5:6;
  const P=curve([[x-w,y-u+sk*.4],[x-w*.45,y+u*.55],[x+w*.45,y+u*.55-sk*.3],[x+w,y-u-sk]],id,.5);if(s.lip)ink(P,14,s.lip);ink(P,lw);
  if(sm>.5){ink(lines([[x+w-5,y-u-sk-7,x+w+5,y-u-sk-3,x+w+8,y-u-sk+6]].concat(md==='smug'?[]:[[x-w+5,y-u+sk*.4-7,x-w-5,y-u+sk*.4-3,x-w-8,y-u+sk*.4+6]])),5)}
  if(sm<-.6)ink(lines([[x-8,y+18,x,y+14,x+8,y+18]]),4);
 }else{const w=lerp(lerp(28,44,mo.w),19,mo.r)*q*(1+.12*sm),h=12+o*(s.mh||41),c=sm*8,yy=y-6;
  const P=blob([[x,yy+3],[x-w*.6,yy-1-c*.4],[x-w,yy+4-c],[x-w*.76,yy+h*.68],[x,yy+h],[x+w*.76,yy+h*.68],[x+w,yy+4-c],[x+w*.6,yy-1-c*.4]],id,.6);
  if(s.lip)ink(P,14,s.lip);fill(P,C.maroon);clipped(P,()=>{fill(ell(x+2,yy+h+3,w*.7,h*.42,id+1,.4),C.tom);if(mo.r<.7){const z=14+Math.min(11,h*.26);fill(rr(x-w*.66,yy-14,w*1.32,z,5),EYE);if(s.gap)fill(rr(x+1,yy-14,7,z+1,2),C.maroon)}});ink(P,5.5)}}
const cheeks=(s,p,fx,fy,m)=>{const a=Math.max(m.cheek*.8,s.rosy||0);if(a>.02)G(()=>{ctx.globalAlpha*=a;fill(dots([[fx-s.ex-(s.ckx||20),s.ey+fy+r0(s)],[fx+s.ex+(s.ckx||20)-8,s.ey+fy+r0(s),.86]],21,14),C.tom)})},r0=s=>(s.er||33)+19;
const ear=(s,x,y,sd,k=1)=>G(()=>{ctx.translate(x,y);ctx.scale(sd*k,k);shape(blob([[6,-26],[-16,-30],[-28,-10],[-22,16],[-4,28],[10,16]],s.id+34,.5),s.skin,5.5,3*sd,-2);ink(lines([[-14,-12,-22,0,-9,8]]),4)});
function tear(s,m,fx,fy){if(m.tear>.05)G(()=>{const u=(T*.55+s.id*.13)%1;ctx.globalAlpha*=cl(m.tear)*cl((1-u)*4);ctx.translate(fx-s.ex-14,s.ey+fy+30+u*46);const k=.7+.35*cl(u*4);ctx.scale(k,k);shape(blob([[0,-22],[-13,4],[0,17],[13,4]],s.id+36,.4),C.aqua,4.5,2,-2)})}

// ---------- RIG
const TILT={sad:[.06,9],sleepy:[.09,8],thinking:[-.07,0],confused:[.1,0],love:[.07,2],smug:[-.06,-4],scared:[-.02,9],surprised:[0,-9],angry:[.03,5],happy:[-.015,-2]};
function person(s){s.head=[0,s.cy];return{h:s.h,w:s.w,head:[4,s.cy],draw(p){G(()=>{
 const m=p.m,w=p.wk||0,hs=s.hs||1,bob=-Math.abs(Math.sin(p.walk||0))*12*w,br=Math.sin(T*2+s.id)*2.2,sh=(p.rumble||0)*Math.sin(T*47)*5;
 const lift=(p.mood==='scared'?-7:p.mood==='sad'||p.mood==='sleepy'?5:0)*(s.sk||1);
 if(s.behind)G(()=>{ctx.translate(sh,bob);s.behind(p,br)});
 legs(s,p,bob);
 ctx.translate(sh,bob);ctx.rotate(.025*w);
 const h=hands(p);
 const front=(q,sd)=>gw(p,'cover')+(sd>0?gw(p,'phone')+gw(p,'eat'):0)>.2||q[0]<-.2&&!s.beard; // arm over the head only when the hand comes to the face
 s.body(p,br,m);if(s.over)s.over(p,br,m);
 if(p.rumble>.05)G(()=>{ctx.globalAlpha*=cl(p.rumble);for(let i=0;i<3;i++){const r=26+i*24+((T*60)%24);ink(curve([[-r,s.by+8],[-r*.5,s.by+8-r*.32],[0,s.by],[r*.5,s.by+8-r*.32],[r,s.by+8]],i+9,3),5.5,s.rumC||C.tom)}});
 for(const [sd,q] of[[-1,h.L],[1,h.R]])if(!front(q,sd))arm(s,p,sd,q,lift+br*.6);
 // head: pivot at the neck, small parallax of the features follows the gaze
 const tl=TILT[p.mood]||[0,0],sl=p.sleep||0,op=(p.mo||POSE0.mo).o;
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
// many overlapping balls read as ONE curly shape: ink under, colour over (2 fills however many curls)
const flower=(x,y,r,k=0)=>{const a=[];for(let i=0;i<5;i++){const u=i*1.2566+k;a.push([x+Math.cos(u)*r,y+Math.sin(u)*r])}return a};
const puff=(a,id,c,w=4.8)=>{const P=dots(a.map(([x,y,r],i)=>[x+(hash(id+i,BF)-.5)*1.6,y+(hash(id+i,BF+9)-.5)*1.6,r]),1);G(()=>{ctx.translate(2.5,-2);ink(P,w*2)});fill(P,c);return P};
// point k+u on the arm curve q with its normal, so that stripes and garters follow a bent sleeve
const along=(q,k,u)=>{const a=q[Math.max(0,k-1)],b=q[k],c=q[k+1],d=q[Math.min(2,k+2)],v=1-u,r=[0,1].map(i=>{const e=b[i]+(c[i]-a[i])/6,f=c[i]-(d[i]-b[i])/6;return[v*v*v*b[i]+3*v*v*u*e+3*v*u*u*f+u*u*u*c[i],v*v*(e-b[i])+2*v*u*(f-e)+u*u*(c[i]-f)]}),l=Math.hypot(r[0][1],r[1][1])||1;return[r[0][0],r[1][0],-r[1][1]/l,r[0][1]/l]};
const band=(q,k,u,h)=>{const[x,y,nx,ny]=along(q,k,u);return[x-nx*h,y-ny*h,x+nx*h,y+ny*h]};
const curl=(x,y,r,a=0)=>[x-Math.cos(a)*r,y-Math.sin(a)*r,x+Math.sin(a)*r*1.5,y-Math.cos(a)*r*1.5,x+Math.cos(a)*r,y+Math.sin(a)*r];

// ================= GIULIA =================
const NAVY='#2D3A66',BOB='#2B2F55',BOBL='#6F79AE';
ACTORS.giulia=person({id:211,h:800,w:310,cy:-664,hs:.96,hw:82,skin:'#F6CBA3',sx:64,sy:-506,al:212,aw:36,sleeve:C.cream,cuff:C.cream,cuffH:12,hip:[84,-384],
 lx:34,ly:-336,leg:C.teal,pants:{t:42,k:47,h:60,up:25,mark(sd,H,K,E){ink(lines([[H[0]+4,H[1]+34,K[0]+3,K[1],E[0]+2,E[1]-22]]),4.5,C.tealD)}},shoe:'flat',shoeC:C.tom,by:-430,shoeMark(){ink(lines([[52,-21,60,-14,58,-7]]),3.5)},
 sleeveMark(P,q,w){ink(lines([[0,.3],[0,.52],[0,.74],[0,.96],[1,.2],[1,.44],[1,.68],[1,.9]].map(([k,u])=>band(q,k,u,w*.4))),6.5,NAVY)},
 ex:39,ey:6,er:31,eyr:1.08,specs:1,my:73,ny:43,lash:0,lid0:.12,bt:8,bw:21,byo:-1,mh:31,bl:.45,bk:.8,mw:.82,lip:C.tomD,sm0:.15,smk:.9,ears:0,
 skull:j=>[[0,-104],[-60,-92],[-84,-36],[-81,26],[-50,76],[6,110+j],[56,76+j*.5],[80,26],[82,-36],[60,-92]],
 body(p,br){
  shape(blob([[-21,-600],[-22,-536],[0,-518],[24,-536],[23,-600]],2111,.6),'#F6CBA3',5.5);
  // hips of the trousers, open at the bottom: the legs carry on from here
  fill(poly([[-62,-396],[-76,-326],[-70,-300],[70,-300],[76,-326],[64,-396]],2112,.4),C.teal);G(()=>{ctx.translate(3,-2);ink(curve([[-63,-396],[-73,-350],[-77,-318]],2113,.4));ink(curve([[65,-396],[73,-350],[77,-318]],2114,.4))});
  const B=blob([[-46,-534],[-78-br,-506],[-76-br,-448],[-62,-382],[0,-374],[64,-382],[76+br,-448],[78+br,-506],[48,-534],[2,-516]],2115);shape(B,C.cream);
  clipped(B,()=>{const a=[];for(let y=-496;y<-380;y+=23)a.push([-92,y-3,0,y+9,92,y-3]);ink(lines(a),7.5,NAVY)});speck(B,.1);G(()=>{ctx.translate(4,-3);ink(B)});
  shape(blob([[-63,-394],[0,-386],[65,-394],[67,-368],[0,-359],[-65,-368]],2116,.5),C.teal,5.5);fill(dots([[-24,-374],[26,-374]],5.5),C.yel);ink(lines([[-60,-356,-54,-330,-66,-312],[62,-356,58,-330,70,-312]]),4.5)},
 back(){shape(cut([[0,-138],[-72,-126],[-114,-72],[-122,0],[-126,74,1],[0,60],[124,72,1],[120,0],[112,-72],[72,-126]],2117,.8),BOB)},
 nose:nose([[-8,-6],[1,-15],[15,1],[9,9],[-7,7]],'#E5A27B',[[2,-15],[16,2],[8,9],[-7,7]]),
 front(p,fx,fy){// the bob: one clean cut, two points towards the mouth
  const F=cut([[0,-142],[-74,-130],[-118,-76],[-125,0],[-128,82,1],[-48,78,1],[-78,34],[-84,-14],[-80,-58,1],[0,-64],[80,-58,1],[83,-14],[80,34],[62,78,1],[127,80,1],[123,0],[115,-76],[74,-130]],2118,.6);shape(F,BOB);speck(F,.2);
  ink(lines([[-104,-36,-112,14,-110,58],[-94,-10,-98,26,-92,56],[104,-36,110,14,108,54]]),5,BOBL);ink(lines([[-86,-86,-54,-114,-14,-118],[10,-119,24,-119,34,-116]]),7,BOBL);
  ink(lines([[-44,-86,-46,-76,-46,-70],[-14,-92,-15,-80,-15,-73],[18,-92,18,-80,18,-73],[48,-86,49,-76,49,-70]]),4,BOBL);
  // a pencil, always
  G(()=>{ctx.translate(124,-88);ctx.rotate(-.66);shape(poly([[-62,-8],[40,-8],[60,0],[40,8],[-62,8]],2119,.4),C.yel,5,2,-2);fill(poly([[-62,-7],[-46,-7],[-46,7],[-62,7]],2120,.2),C.tom);ink(lines([[40,-7,40,7],[-46,-7,-46,7]]),3.5);fill(dots([[56,0]],4),C.ink)});
  const y=6+fy,u=fx-39,v=fx+36,g=new Path2D();g.ellipse(u,y,41,42,0,0,7);g.moveTo(v+38.5,y);g.ellipse(v,y,38.5,42,0,0,7);const l=lines([[u-41,y-5,-86,y-9],[v+38,y-5,84,y-9]]);ink(l,12);ink(g,14);ink(l,5,C.tom);ink(g,6,C.tom)}
});

// ================= MARCO =================
const SCARF=C.tom,HAIR='#3E241E',HAIRL='#8A5A45';
const fringe=(x,y,a,w,n)=>{const c=Math.cos(a),s=Math.sin(a),r=[];for(let i=0;i<n;i++){const u=(i/(n-1)-.5)*w;r.push([x+c*u,y+s*u,x+c*u*1.12-s*22,y+s*u*1.12+c*22])}return lines(r)};
ACTORS.marco=person({id:223,h:896,w:340,cy:-704,hw:70,skin:'#EDBB91',sx:66,sy:-534,al:250,aw:38,sleeve:C.blueL,cuff:'#A9B8CA',cuffH:14,hip:[84,-372],hand:1.1,
 lx:27,ly:-362,leg:NAVY,pants:{t:29,k:25,h:23,up:66,skin:20},shoe:'loafer',shoeC:C.wood,by:-440,step:64,
 shoeMark(){ink(lines([[2,-40,18,-26,34,-30]]),9);ink(lines([[2,-40,18,-26,34,-30]]),3.5,C.crust);ink(lines([[-28,-6,60,-6]]),4)},
 ex:33,ey:-22,er:27,eyr:1.34,my:92,ny:44,lid0:.04,bt:12,bw:25,bl:.8,bk:1,mw:1.08,mh:46,ears:.95,sm0:.1,ckx:12,
 skull:j=>[[0,-120],[-48,-110],[-71,-54],[-70,34],[-54,104],[-12,143+j],[28,143+j],[58,104+j*.5],[69,34],[70,-54],[48,-110]],
 behind(p,br){const s=Math.sin(T*1.9),q=Math.sin(T*1.9-1),w=(p.wk||0)*34;// the end thrown over the shoulder
  const e=[[-206-w+q*9,-352-w*.9+s*6,1],[-162-w+q*9,-334-w*.7+s*6,1]],P=cut([[-20,-590],[-92,-580],[-160-w*.5,-486+s*4],e[0],e[1],[-112-w*.4,-458+s*4],[-40,-520]],2231,.7);
  G(()=>{const a=.38+w*.012;ink(fringe((e[0][0]+e[1][0])/2,(e[0][1]+e[1][1])/2,a,42,6),9);ink(fringe((e[0][0]+e[1][0])/2,(e[0][1]+e[1][1])/2,a,42,6),4.5,SCARF)});
  shape(P,SCARF);speck(P);clipped(P,()=>ink(lines([[e[0][0]-2,e[0][1]-24,e[1][0]+14,e[1][1]-18],[e[0][0]+4,e[0][1]-45,e[1][0]+22,e[1][1]-38]]),8,C.cream))},
 body(p,br){
  const B=blob([[0,-566],[-46,-560],[-82-br,-526],[-80-br,-450],[-74,-400],[-84,-338],[-44,-328],[0,-326],[46,-328],[86,-338],[74,-400],[80+br,-450],[82+br,-526],[46,-560]],2232);shape(B,C.blueL);speck(B,.13);
  const V=poly([[-30,-562],[2,-428],[34,-562]],2233,.6);fill(V,EYE);ink(lines([[2,-426,10,-376,24,-330]]),5);
  shape(poly([[-32,-566],[-60,-512],[-42,-498],[-48,-484],[2,-424],[-14,-500]],2234,.6),'#D7E0E8',5,3,-2);shape(poly([[36,-566],[62,-512],[44,-498],[50,-484],[4,-424],[18,-500]],2235,.6),'#D7E0E8',5,3,-2);
  fill(dots([[9,-398]],6.5),C.ink);ink(lines([[-66,-372,-46,-368,-28,-370],[36,-370,54,-368,70,-372]]),4.5)},
 over(p,br){const s=Math.sin(T*1.7+.6)*4;// wound once, one end down to the knees
  const a=[14+s,-286,1],b=[60+s,-290,1],P=cut([[2,-560],[10,-450],a,b,[58,-450],[44,-560]],2236,.7);ink(fringe((a[0]+b[0])/2,-288,-.08,42,6),9);ink(fringe((a[0]+b[0])/2,-288,-.08,42,6),4.5,SCARF);
  shape(P,SCARF);speck(P);clipped(P,()=>ink(lines([[0,-310,80,-314],[0,-332,80,-336]]),8,C.cream));
  const N=blob([[-60,-578],[-66,-552],[-44,-528],[2,-516],[50,-528],[70,-552],[62,-580],[30,-600],[-30,-600]],2237,.8);shape(N,SCARF);speck(N);ink(lines([[-54,-560,-10,-534,44,-540],[-36,-574,6,-552,58,-562]]),5,C.tomD)},
 back(){shape(blob([[-40,-150],[-104,-130],[-128,-66],[-112,0],[-122,48],[-134,62],[-92,70],[-62,30],[0,-60]],2238,.9),HAIR)},
 nose:nose([[-8,-46],[6,-48],[22,-20],[44,8],[38,24],[14,27],[-10,21]],'#E09C70',[[5,-48],[22,-20],[45,8],[38,25],[13,27],[-9,20]],6),
 front(p){const w=Math.sin(T*1.6)*2;
  const F=blob([[76,-10],[64,-58],[46,-88],[8,-98],[-34,-92],[-62,-62],[-68,-16],[-80,12],[-98,-10],[-112,20],[-130,28],[-126,-40],[-134+w,-104],[-104+w,-156],[-46,-186+w],[20,-192+w],[72,-172+w],[92,-134],[86,-96],[84,-50]],2239,1);shape(F,HAIR);speck(F,.16);
  ink(lines([[62,-92,40,-146,-24,-160],[30,-106,-6,-142,-66,-140],[-8,-106,-44,-124,-90,-104],[-48,-88,-78,-84,-104,-52]]),5,HAIRL);ink(lines([[-74,-46,-96,-36,-114,-4]]),5,HAIRL)}
});

// ================= ROSA =================
const MAUVE='#B5789C',MAUVED='#8C5478';
ACTORS.rosa=person({id:233,h:625,w:380,cy:-466,hs:1.03,hw:90,skin:'#F8D0AE',sx:102,sy:-330,al:150,aw:48,sleeve:MAUVE,roll:.34,rollC:MAUVED,hip:[132,-224],hand:1.02,
 lx:46,ly:-90,lw:38,leg:'#D8B08C',shoe:'slipper',shoeC:C.tealL,step:42,by:-190,
 shin(sd,K,F){shape(rr(F[0]-27,F[1]-62,50,19,9),'#E9CDA8',5,2,-2)},
 shoeMark(){ink(lines([[-20,-18,0,-26,8,-38],[14,-6,20,-22,16,-42],[36,-4,42,-18,36,-36]]),4,C.aqua);shape(blob([[-34,-34],[-8,-44],[22,-54],[30,-42],[4,-30],[-28,-20]],2331,.5),C.cream,5,2,-2)},
 ex:35,ey:0,er:25,eyr:1.12,my:60,ny:28,rosy:.5,ckx:18,browC:'#FFF9EC',bt:8,bw:19,ears:0,sm0:.3,mdy:4,mh:35,
 skull:j=>[[2,-86],[-58,-76],[-88,-28],[-95,34],[-70,82],[4,98+j],[76,82+j*.5],[99,34],[90,-28],[62,-76]],
 body(p,br){
  const D=blob([[-110,-150],[-138,-74],[-128,-52],[0,-42],[128,-52],[138,-74],[112,-150]],2332);shape(D,C.maroon);
  const B=blob([[0,-384],[-64,-380],[-118,-342],[-152-br,-250],[-158-br,-160],[-140,-104],[-70,-92],[0,-90],[70,-92],[140,-104],[158+br,-160],[152+br,-250],[116,-342],[64,-380]],2333);shape(B,MAUVE);speck(B);
  ink(lines([[-150,-124,-120,-114,-90,-112],[150,-124,120,-114,90,-112]]),5,MAUVED);
  // flowered apron with a frill
  const h=[];for(let i=0;i<=8;i++)h.push([lerp(-108,110,i/8),-66+Math.sin(i/8*Math.PI)*8+(i&1?7:-3)]);
  const A=blob([[-56,-352],[-64,-280],[-96,-236],[-112,-150],...h,[114,-150],[98,-236],[66,-280],[60,-352],[2,-340]],2334,.8);shape(A,C.yel);
  clipped(A,()=>{const f=[[-36,-262],[40,-252],[-80,-196],[84,-186],[-84,-120],[-30,-94],[36,-92],[90,-118],[-22,-204],[-58,-322],[56,-318]];ink(lines(f.map(([x,y],i)=>[x-14,y+13,x-4,y+4,x+(i&1?15:12),y+13])),6,LEAF);fill(dots(f.flatMap(([x,y],i)=>flower(x,y,8.5,i))
   ,6.5),C.tom);fill(dots(f,5),C.cream)});
  G(()=>{ctx.translate(4,-3);ink(A)});
  ink(lines([[-94,-236,0,-216,96,-236]]),20);ink(lines([[-94,-236,0,-216,96,-236]]),10,C.tom);
  // basil in the pocket
  G(()=>{ctx.translate(34,-172);const s=.12+Math.sin(T*1.5)*.03;ctx.rotate(s);shape(blob([[0,8],[-26,-4],[-34,-26],[-14,-26],[-8,-46],[8,-50],[14,-28],[36,-30],[28,-6]],2335,.6),LEAF,5,2,-2);ink(lines([[0,0,2,-20,4,-36],[-4,-2,-14,-10,-24,-18],[6,-2,16,-12,26,-20]]),3.5)});
  shape(cut([[-46,-178,1],[-42,-132],[-24,-116],[8,-112],[42,-116],[58,-132],[62,-178,1],[8,-171]],2336,.6),C.yel,5);ink(lines([[-43,-164,8,-157,59,-164]]),4.5,C.tom);fill(dots(flower(8,-138,8,.4),6),C.tom);fill(dots([[8,-138]],4.5),C.cream)},
 over(p,br){const s=Math.sin(T*1.7)*3;// reading glasses on a chain
  const L=lines([[-46,-372,-58,-326,-30+s,-306],[52,-372,64,-326,38+s,-306]]);ink(L,8);G(()=>{ctx.setLineDash([1,9]);ink(L,6,C.yel)});
  G(()=>{ctx.translate(4+s,-298);ctx.rotate(s*.012);const g=dots([[-19,0],[19,0]],17,14);G(()=>{ctx.globalAlpha*=.85;fill(g,C.aqua)});ink(g,10);ink(g,4,C.tom)})},
 back(p,j){puff([[-86,-70,38],[-112,-20,34],[-110,32,32],[-84,68,24],[86,-70,38],[116,-20,34],[112,32,32],[90,66,24],[0,-60,70]],2337,EYE)},
 nose:nose([[-20,-6],[-4,-22],[16,-14],[26,4],[12,17],[-14,14]],'#EE9A7C',[[-8,-20],[14,-16],[27,3],[12,17],[-12,15],[-20,2]],6),
 mid(p,fx,fy){ink(lines([[fx-70,-6,fx-80,-8],[fx-68,4,fx-78,8],[fx+66,-6,fx+75,-8],[fx+65,4,fx+74,8]]),4,'#D98E6C');ink(lines([[-26,86,4,92,34,86]]),3.5,'#D98E6C')},
 front(){puff([[-74,-66,27],[-44,-86,29],[-6,-94,31],[34,-90,30],[70,-70,27],[-98,-36,26],[98,-38,26],[-62,-112,29],[-20,-124,31],[26,-124,31],[66,-108,29],[-100,-78,27],[100,-78,27]],2338,EYE);
  ink(lines([curl(-74,-62,12,.3),curl(-40,-80,13,2.8),curl(2,-90,14,.2),curl(42,-84,13,3),curl(76,-64,11,.4),curl(-60,-114,14,-.3),curl(-14,-126,14,.1),curl(34,-124,14,.4),curl(74,-104,12,.8),curl(-104,-74,12,-1),curl(-112,-26,12,-1.4),curl(-110,28,11,-1.4),curl(106,-70,12,1.2),curl(116,-24,12,1.4),curl(114,30,11,1.5)]),5,'#A9B6CC');
  shape(dots([[-92,70],[97,68]],9),C.cream,4.5,2,-2)}
});

// ================= ENZO =================
const VEST='#7C2436',SHINE='#64608C',COAL='#2A2743',MEN='#4C6B4F';
ACTORS.enzo=person({id:241,h:840,w:330,cy:-676,hw:80,skin:'#E8B188',sx:92,sy:-524,al:222,aw:45,sleeve:'#FFFCF3',cuff:'#FFFCF3',cuffH:20,hip:[96,-380],hand:1.08,
 lx:38,ly:-200,lw:42,leg:'#454A70',shoe:'oxford',shoeC:C.ink,by:-440,rumC:C.yel,step:52,
 shoeMark(){ink(lines([[24,-28,40,-26,54,-18]]),4.5,'#6E759A')},
 sleeveMark(P,q,w){const L=lines([band(q,0,.6,w*.5)]);ink(L,16);ink(L,7,C.yel)},
 ex:36,ey:-8,er:28,eyr:1.02,my:78,ny:38,lid0:.26,lidC:'#D3946B',bt:9,bw:25,mh:34,bl:.7,bk:.7,mw:.78,ears:1.08,sm0:.1,smk:.85,
 skull:j=>[[0,-112],[-52,-102],[-80,-48],[-80,20],[-62,74],[-24,118+j],[4,124+j],[34,118+j],[66,74+j*.5],[78,20],[79,-48],[52,-102]],
 body(p,br){
  const B=blob([[-34,-552],[-82,-544],[-104-br,-516],[-96-br,-440],[-74,-380],[0,-370],[74,-380],[96+br,-440],[104+br,-516],[84,-544],[38,-552]],2411);shape(B,'#FFFCF3');
  for(const sd of[-1,1]){const V=blob([[sd*42,-554],[sd*78,-544],[sd*(84+br),-500],[sd*(86+br),-440],[sd*72,-376],[0,-366],[2,-436],[sd*22,-490]],2412+sd,.6);shape(V,VEST);speck(V)}
  ink(lines([[2,-436,3,-400,2,-372],[-70,-452,-50,-446,-34,-448]]),5);fill(dots([[14,-424],[14,-398]],6),C.yel);
  // long bistro apron
  const A=cut([[-72,-392],[-84,-330],[-98,-200],[-104,-78,1],[0,-68],[104,-78,1],[98,-200],[86,-330],[74,-392],[0,-380]],2414,.7);shape(A,MEN);speck(A,.2);
  ink(lines([[-48,-340,-62,-220,-62,-100],[56,-340,70,-220,68,-100]]),4.5,'#33503A');ink(lines([[-74,-386,0,-372,76,-386]]),19);ink(lines([[-74,-386,0,-372,76,-386]]),9,'#6C8C67');
  shape(blob([[-36,-300],[-32,-232],[4,-226],[42,-232],[44,-300],[4,-296]],2415,.6),MEN,5);ink(lines([[-20,-326,-18,-300],[-6,-322,-5,-298]]),8);ink(lines([[-20,-326,-18,-302]]),3.5,C.yel)},
 over(p,br){// folded cloth over the string, bow tie
  G(()=>{ctx.translate(62,-384);ctx.rotate(-.05+Math.sin(T*1.6)*.02);const P=cut([[-17,-14],[-22,40],[-20,96,1],[20,90,1],[20,36],[16,-14],[0,-20]],2416,.6);shape(P,C.cream,5.5,3,-2);ink(lines([[-19,72,19,67],[-19,82,19,77]]),4,C.tom);ink(lines([[2,-10,0,30,3,58]]),3.5)});
  shape(poly([[-34,-566],[-40,-534],[-12,-528],[4,-544],[20,-528],[46,-534],[40,-566]],2417,.5),'#FFFCF3',5,3,-2);
  shape(blob([[0,-538],[-26,-556],[-46,-554],[-46,-520],[-26,-518],[0,-534],[28,-518],[50,-520],[50,-554],[30,-556]],2418,.6),C.ink,5.5);shape(ell(2,-536,10,11,2419,.4),'#3A4168',4.5,2,-2)},
 back(){shape(blob([[-60,-70],[-96,-52],[-100,4],[-88,40],[-66,34]],2420,.7),COAL);shape(blob([[60,-70],[90,-54],[94,2],[84,36],[64,30]],2421,.7),COAL)},
 nose:nose([[-6,-38],[6,-38],[15,-6],[25,10],[14,21],[-8,20],[-15,9]],'#D48F66',[[5,-38],[15,-6],[26,10],[14,21],[-7,20],[-15,10]],6),
 mid(p,fx,fy){ink(lines([[fx-54,30+fy,fx-40,36+fy,fx-24,31+fy],[fx+20,31+fy,fx+34,36+fy,fx+48,30+fy]]),4,'#C07F57');ink(lines([[-6,112,4,106,14,112]]),4,'#C07F57')},
 front(){// brilliantine: hair like a polished shoe
  const F=blob([[-80,22],[-94,-10],[-96,-66],[-74,-112],[-26,-134],[34,-134],[78,-110],[95,-64],[91,-12],[79,18],[74,-34],[58,-74],[26,-90],[8,-66],[-16,-90],[-54,-74],[-74,-34]],2422,.7);shape(F,COAL);speck(F,.1);
  shape(blob([[-81,20],[-94,-10],[-94,-46],[-78,-40],[-74,-10]],2423,.5),'#B9BDC9',5);shape(blob([[80,17],[91,-12],[92,-46],[78,-42],[74,-12]],2424,.5),'#B9BDC9',5);
  ink(lines([[-82,-62,-66,-104,-20,-120],[-62,-78,-44,-102,-12,-108],[82,-62,68,-102,30,-118],[62,-78,48,-100,22,-108]]),4.5,SHINE);ink(lines([[-50,-116,-38,-121,-26,-124]]),7,'#C9CBE0')},
 late(p,fx,fy,m){const y=60+fy*.8,u=m.smile*7,k=(p.mo||POSE0.mo).o>.06?Math.sin(T*18):0;
  for(const sd of[-1,1]){const x=fx+4+sd*3,P=blob([[x,y-5],[x+sd*20,y-4],[x+sd*38,y+3-u*.4],[x+sd*50,y-5-u+k],[x+sd*40,y+9-u*.3],[x+sd*18,y+5],[x,y+3]],2425+sd,.4);fill(P,C.ink);ink(P,3)}}
});

// ================= PIETRO =================
const LIME='#CBE05A',PLUM='#5C2A55',MOP='#8C4526',MOPL='#CE8148';
ACTORS.pietro=person({id:257,h:590,w:290,cy:-430,hw:91,skin:'#F7C9A0',sx:58,sy:-302,al:142,aw:36,sleeve:PLUM,bare:1,hip:[78,-206],hand:.9,
 lx:33,ly:-188,leg:PLUM,pants:{t:34,h:39,to:.66,skin:24,mark(sd,H,K,E,nx,ny){ink(lines([[H[0]+sd*24,H[1],E[0]+sd*28,E[1]-6]]),7,LIME)}},shoe:'sneaker',shoeK:.84,shoeC:C.tom,step:42,by:-240,
 shin(sd,K,F){const x=lerp(K[0],F[0],.05),y=K[1]+4;
  if(sd<0){// sock pulled up
   const P=curve([[lerp(K[0],F[0],.34),lerp(K[1],F[1],.34)],[F[0],F[1]-26]],2571,.4);tube([[lerp(K[0],F[0],.34),lerp(K[1],F[1],.34)],[F[0],F[1]-26]],2571,28,LIME,5.5);const a=lerp(K[0],F[0],.34),b=lerp(K[1],F[1],.34)-8;shape(rr(a-18,b-7,36,15,6),PLUM,5,2,-2);ink(lines([[a-11,b+20,a+13,b+20]]),6,PLUM)}
  else{// scraped knee, sock down
   shape(blob([[x-9,y-9],[x+2,y-12],[x+11,y-6],[x+9,y+7],[x-4,y+9],[x-11,y+2]],2572,.4),C.tom,0);ink(lines([[x-5,y-5,x+4,y+4],[x+3,y-7,x+8,y-1],[x-7,y+2,x-2,y+6]]),3,C.tomD);
   shape(blob([[F[0]-22,F[1]-52],[F[0]-24,F[1]-38],[F[0]-18,F[1]-28],[F[0]+20,F[1]-28],[F[0]+24,F[1]-40],[F[0]+18,F[1]-54],[F[0]-4,F[1]-56]],2573,.5),LIME,5,2,-2);ink(lines([[F[0]-20,F[1]-42,F[0],F[1]-36,F[0]+20,F[1]-43]]),4,PLUM)}},
 shoeMark(sd){ink(lines([[-30,-7,56,-7]]),9,C.cream);ink(lines([[-30,-14,60,-14],[14,-46,26,-38],[26,-40,38,-32]]),4.5);if(sd>0)ink(lines([[24,-42,44,-58,60,-40],[24,-42,40,-30,46,-16]]),4,C.cream)},
 ex:39,ey:13,er:33,eyr:1.12,my:68,ny:29,rosy:.3,bt:11,bw:24,byo:2,ears:1.15,bl:.7,gap:1,mh:33,bk:.8,mw:1.02,sm0:.35,
 skull:j=>[[0,-94],[-62,-82],[-91,-28],[-94,34],[-66,82],[4,99+j],[70,82+j*.5],[95,34],[91,-28],[62,-82]],
 body(p,br){
  const B=blob([[-26,-344],[-72-br,-318],[-78-br,-250],[-86,-184],[-80,-172],[0,-164],[80,-172],[88,-184],[78+br,-250],[72+br,-318],[30,-344],[2,-330]],2574);shape(B,LIME);
  clipped(B,()=>{ink(lines([[-92,-180,0,-168,92,-180]]),9,PLUM);ink(lines([[-84,-330,-84,-250,-92,-170],[84,-330,84,-250,92,-170]]),12,PLUM)});speck(B);G(()=>{ctx.translate(4,-3);ink(B)});
  G(()=>{ctx.translate(3,-192);const M=ctx.getTransform();if(M.a*M.d<M.b*M.c)ctx.scale(-1,1);ctx.font='76px Dela';ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle=PLUM;ctx.fillText('10',0,0)});
  shape(poly([[-34,-350],[-32,-332],[3,-300],[38,-332],[38,-350],[3,-322]],2575,.6),PLUM,5)},
 back(){puff([[-84,-58,30],[-96,-20,24],[90,-58,30],[98,-22,22],[0,-70,60]],2576,MOP)},
 nose:nose([[-12,-4],[0,-15],[14,-5],[13,7],[0,11],[-12,6]],'#EE9D74',[[-4,-14],[12,-9],[15,3],[4,11],[-8,9]]),
 mid(p,fx,fy){fill(dots([[fx-54,48+fy],[fx-43,55+fy],[fx-36,46+fy],[fx-48,61+fy],[fx+42,47+fy],[fx+51,53+fy],[fx+40,58+fy]],3.2),C.crust)},
 front(){const w=Math.sin(T*2.1)*1.5;puff([[-70,-62,25],[-36,-76,26],[2,-72,24],[-16,-56,17],[36,-80,27],[4,-104,34],[-32,-100,24],[44,-108,24],[72,-64,24],[-96,-40,20],[-98,-84,27],[-64,-108,31],[-22,-126,32],[24,-122,31],[66,-112,30],[98,-80,26],[96,-42,20],[-46,-146,19],[6+w,-154,21],[50+w,-146,17],[-118,-104,15],[116,-104,14]],2577,MOP);
  ink(lines([curl(-68,-58,11,.4),curl(-34,-72,12,2.9),curl(-8,-56,9,.2),curl(38,-78,12,.1),curl(74,-60,10,3),curl(-96,-84,12,-.8),curl(-60,-110,14,-.2),curl(-18,-128,14,3.2),curl(28,-120,14,.2),curl(70,-108,13,.5),curl(98,-76,11,1),curl(8+w,-154,10,.2),curl(-46,-146,9,3)]),5,MOPL);
  const k=curve([[26,-166],[34+w,-186],[52+w,-190],[56+w,-176],[44+w,-172]],2578,.4);ink(k,14);ink(k,5,MOP)}
});
})();
