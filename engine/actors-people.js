/* PEOPLE: one parametric human rig, dressed eight ways.
   World space: origin = floor point between the feet, up = negative y. Head parts are drawn in head space (0,0 = centre of the face). */
(()=>{
const EYE='#FFF9EC',LEAF='#2F8F62';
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
 else{const P=tube(pts,id,w,s.sleeve);if(s.sleeveMark)s.sleeveMark(P,pts,w)}
 G(()=>{ctx.translate(x,y);
  const cuff=()=>{if(s.cuff)G(()=>{ctx.rotate(a);shape(rr(-w/2-3,-34,w+6,s.cuffH||17,7),s.cuff,5,2,-2)})};
  if(sd>0&&p.hold){cuff();heldProp(p,1-.18*R('phone'))}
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
  tube([[hx,hy],[kx,ky],[fx,fy-34]],s.id+60+sd,s.lw,s.leg);
  G(()=>{ctx.translate(fx-4,fy);ctx.rotate(ang);shape(blob(SHOE[s.shoe],s.id+64+sd,.5),sd<0&&s.shoeC2||s.shoeC,6,3,-2);if(s.shoeMark)s.shoeMark(sd)})}}

// ---------- FACE
function eyes(s,p,fx,fy,m){const r=s.er||33,ry=r*1.1,bk=Math.max(p.blink||0,p.sleep||0,blinkAt(T,s.id)),L0=s.lid0||0,lid=(L0+(1-L0)*m.lid)*(p.mood==='love'?.6:1),k=lid+(1-lid)*bk,lc=s.lidC||s.skin;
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
  if(s.lip)ink(P,14,s.lip);fill(P,C.maroon);clipped(P,()=>{fill(ell(x+2,yy+h+3,w*.7,h*.42,id+1,.4),C.tom);if(mo.r<.7)fill(rr(x-w*.66,yy-14,w*1.32,14+Math.min(11,h*.26),5),EYE)});ink(P,5.5)}}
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

// ================= АНЯ =================
ACTORS.anya=person({id:101,h:790,w:300,cy:-656,hs:.97,hw:92,skin:'#FBD2B4',sx:66,sy:-512,al:206,aw:37,sleeve:C.tealL,cuff:C.teal,hip:[84,-392],
 lx:33,ly:-290,lw:27,leg:C.cream,shoe:'boot',shoeC:C.wood,by:-430,
 shoeMark(){ink(lines([[-25,-128,0,-123,23,-128]]),5,C.yel)},
 ex:39,ey:-4,er:33,my:60,ny:34,lash:1,rosy:.22,bt:9,bw:25,lip:'#D8432A',bl:.8,sm0:.2,
 skull:j=>[[0,-106],[-64,-92],[-93,-34],[-90,26],[-60,76],[10,108+j],[64,76+j*.5],[90,26],[92,-34],[66,-92]],
 body(p,br){
  const K=blob([[-66,-396],[-90,-322],[-116,-256],[-58,-244],[0,-241],[58,-244],[112,-256],[88,-322],[66,-396]],1011);shape(K,C.blueD);ink(lines([[14,-376,18,-248],[-100,-268,0,-251,100,-268]]),4,C.blueL);
  const B=blob([[0,-550],[-44,-544],[-80-br,-512],[-78-br,-446],[-82,-388],[-74,-362],[0,-354],[74,-362],[82,-388],[76+br,-446],[78+br,-512],[44,-544]],1012);shape(B,C.tealL);speck(B);
  clipped(B,()=>{const z=[];for(let i=-5;i<5;i++)z.push([i*20,-474+(i&1?11:-8),i*20+20,-474+(i&1?-8:11)]);ink(lines(z),8,C.cream);fill(dots([[-80,-446],[-40,-446],[0,-446],[40,-446],[80,-446],[-60,-504],[-20,-504],[20,-504],[60,-504]],5.5),C.yel);ink(lines([[-100,-382,0,-369,100,-382]]),4.5,C.tealD)});
  shape(blob([[-33,-574],[-37,-536],[0,-526],[37,-536],[33,-574]],1013),C.teal,5.5)},
 back(){shape(blob([[0,-136],[-70,-128],[-114,-74],[-126,-4],[-136,62],[-108,94],[-60,80],[0,70],[60,80],[104,92],[132,60],[122,-4],[110,-74],[70,-128]],1014),'#C93A22')},
 nose:nose([[-9,-4],[0,-12],[12,-1],[10,8],[-5,8]],'#F0A183',[[4,-12],[14,0],[4,9],[-7,6]]),
 mid(p,fx,fy){fill(dots([[fx-50,38+fy],[fx-40,45+fy],[fx-34,35+fy],[fx+45,38+fy],[fx+38,46+fy]],3),C.crust)},
 ears:0,
 front(){// side-parted swoop, tips kicked forward to the jaw
  const R=blob([[24,-136],[78,-124],[114,-72],[124,-2],[134,64],[108,98],[66,86],[90,44],[92,-6],[78,-52],[50,-84],[26,-112]],1015),L=blob([[40,-132],[-34,-142],[-100,-98],[-126,-20],[-138,66],[-108,102],[-58,88],[-86,42],[-90,-10],[-74,-48],[-28,-68],[20,-92]],1016);
  shape(R,C.tom);shape(L,C.tom);speck(L,.14);
  ink(lines([[22,-116,-58,-110,-88,-44],[-104,-50,-116,10,-116,66],[52,-110,92,-80,102,-16]]),5,C.tomD);
  G(()=>{ctx.translate(-92,-34);ctx.rotate(1.25);shape(rr(-19,-7,38,14,6),C.yel,4.5,2,-2)})}
});

// ================= ДИМА =================
ACTORS.dima=person({id:117,h:820,w:320,cy:-664,hw:87,skin:'#F6C6A2',sx:76,sy:-504,al:226,aw:46,sleeve:'#D98E1F',cuff:'#B8720F',hip:[98,-350],
 lx:44,ly:-300,lw:50,leg:C.blueD,shoe:'sneaker',shoeC:C.tealL,shoeC2:C.tom,by:-392, // mismatched sneakers: he forgets everything
 shoeMark(sd){ink(lines([[-30,-7,56,-7]]),9,C.cream);ink(lines([[-30,-14,60,-14],[14,-46,26,-38],[26,-40,38,-32]]),4);if(sd<0)ink(lines([[24,-44,44,-70,56,-44],[24,-44,10,-72,2,-52]]),4,C.cream)},
 ex:41,ey:0,er:36,specs:1,my:74,ny:38,bt:10,bw:26,mw:.95,byo:-5,bl:.72,
 skull:j=>[[0,-106],[-62,-94],[-88,-40],[-86,32],[-64,88],[6,114+j],[62,90+j*.5],[82,32],[86,-40],[62,-94]],
 body(p,br){
  shape(blob([[-90,-520],[-82,-566],[-30,-580],[40,-580],[86,-564],[92,-520],[0,-500]],1131),'#B8720F');
  const B=blob([[0,-540],[-54,-532],[-94-br,-500],[-98-br,-400],[-104,-300],[-94,-276],[0,-268],[94,-276],[104,-300],[96+br,-400],[92+br,-500],[54,-532]],1132);shape(B,'#D98E1F');speck(B);
  shape(blob([[-44,-388],[-68,-344],[-66,-300],[0,-294],[66,-300],[68,-344],[46,-388],[0,-392]],1133,.8),'#C97F14',5);
  ink(lines([[-98,-296,0,-284,98,-296]]),4.5);
  const s=Math.sin(T*1.6)*3;ink(lines([[-16,-530,-22,-490,-20+s,-452],[24,-530,30,-494,28+s,-468]]),6,C.cream)},
 back(){},
 nose:nose([[-7,-26],[6,-26],[18,6],[8,15],[-9,10]],'#EBA27C',[[7,-24],[19,7],[8,16],[-8,11]]),
 front(p,fx,fy){const w=Math.sin(T*1.8)*2;
  const F=blob([[-84,4],[-106,-22],[-116,-74],[-100,-116],[-74,-128],[-58,-152],[-22,-146],[8+w,-166],[34,-142],[72,-140],[90,-110],[116+w,-104],[102,-66],[98,-24],[84,-2],[78,-46],[66,-78],[36,-70],[18,-88],[-10,-74],[-34,-90],[-60,-66],[-76,-36]],1134,1);shape(F,'#4A2A2C');speck(F,.14);
  ink(lines([[-92,-84,-74,-112,-40,-118],[-18,-128,14,-136,38,-118],[60,-118,84,-104,86,-76]]),5,'#7A4A44');
  // round glasses
  const y=fy,a=fx-41,b=fx+38,g=new Path2D();g.ellipse(a,y,38,41,0,0,7);g.moveTo(b+35.5,y);g.ellipse(b,y,35.5,41,0,0,7);ink(lines([[a-38,y-6,-88,y-9]]),8);ink(g,9)}
});

// ================= МАМА =================
ACTORS.mama=person({id:127,h:820,w:330,cy:-634,hw:97,skin:'#F5C19B',sx:80,sy:-484,al:206,aw:42,sleeve:C.tom,bare:1,hip:[86,-372],
 lx:36,ly:-230,lw:30,leg:'#F5C19B',shoe:'heel',shoeC:C.tealD,by:-400,rumC:C.yel,
 ex:40,ey:-6,er:33,my:60,ny:36,lash:1,lip:C.tomD,lid0:.06,bt:10,rosy:.2,bl:.72,sm0:.2,
 skull:j=>[[0,-106],[-68,-92],[-97,-34],[-99,28],[-74,82],[4,104+j],[76,82+j*.5],[98,28],[95,-34],[68,-92]],
 body(p,br){
  shape(blob([[-26,-556],[-28,-500],[0,-486],[28,-500],[26,-556]],1271),'#F5C19B',5.5);
  const B=blob([[-38,-526],[-88-br,-506],[-92-br,-440],[-74,-384],[-104,-300],[-156,-198],[-80,-182],[0,-178],[80,-182],[150,-198],[102,-300],[74,-384],[92+br,-440],[86+br,-506],[40,-526],[4,-488]],1272);shape(B,C.tom);speck(B);
  ink(curve([[-76,-386],[0,-374],[76,-386]],1273,.6),17,C.tomD);ink(lines([[-140,-212,0,-194,136,-212],[-40,-350,-56,-280,-66,-222],[44,-350,56,-280,62,-222]]),4.5,C.tomD);
  fill(dots([[-40,-520],[-28,-500],[-11,-487],[9,-484],[28,-492],[40,-508],[46,-526]].map(([x,y])=>[x+3,y-2]),13.5),C.ink);fill(dots([[-40,-520],[-28,-500],[-11,-487],[9,-484],[28,-492],[40,-508],[46,-526]],10),C.yel)},
 back(){shape(blob([[-6,-186],[-44,-176],[-58,-146],[-44,-112],[34,-112],[50,-146],[34,-176]],1274),'#4B1D33');ink(lines([[-40,-150,-10,-172,24,-156],[-30,-132,-2,-148,30,-138]]),4.5,'#A5627E');
  shape(blob([[0,-124],[-74,-112],[-114,-46],[-112,24],[-84,62],[0,40],[84,62],[110,24],[112,-46],[74,-112]],1275),'#4B1D33')},
 nose:nose([[-8,-12],[4,-18],[16,4],[8,13],[-9,9]],'#E79A78',[[5,-18],[17,4],[8,14],[-9,9]]),
 front(){const L=blob([[10,-124],[-66,-116],[-114,-54],[-116,14],[-98,36],[-88,-6],[-62,-54],[-18,-78],[16,-92]],1276),R=blob([[8,-124],[66,-116],[110,-54],[112,14],[96,32],[88,-8],[66,-54],[34,-78],[12,-94]],1277);
  shape(R,'#4B1D33');shape(L,'#4B1D33');speck(L,.12);ink(lines([[-20,-108,-74,-92,-98,-34],[30,-108,76,-90,94,-38]]),4.5,'#A5627E');
  const s=Math.sin(T*2.2)*2;shape(dots([[-100+s,66]],12),C.yel,5,2,-2);shape(dots([[100+s,62]],10),C.yel,5,2,-2)}
});

// ================= ПАПА =================
const plaid=(x0,x1,y0,y1,c1,c2)=>{const a=[],b=[];for(let x=x0;x<=x1;x+=58){a.push([x,y0,x*1.16,(y0+y1)/2,x,y1]);b.push([x+29,y0,(x+29)*1.16,(y0+y1)/2,x+29,y1])}for(let y=y0+26;y<=y1;y+=58){a.push([x0-40,y-8,0,y+16,x1+40,y-8]);b.push([x0-40,y+21,0,y+45,x1+40,y+21])}G(()=>{ctx.globalAlpha*=.42;ink(lines(a),22,c1)});ink(lines(b),4,c2)};
ACTORS.papa=person({id:139,h:800,w:380,cy:-690,hs:1.08,hw:106,skin:'#F2B68F',sx:104,sy:-528,al:232,aw:52,sleeve:LEAF,cuff:'#1E6B4B',cuffH:20,hip:[136,-350],hand:1.16,
 lx:52,ly:-260,lw:62,leg:C.wood,shoe:'loafer',shoeC:C.maroon,by:-370,rumC:C.yel,
 sleeveMark(P,q,w){ink(P,4,C.yel);G(()=>{ctx.globalAlpha*=.45;const a=[];for(const u of[.35,.75])for(const k of[0,1]){const A=q[k],B=q[k+1],x=lerp(A[0],B[0],u),y=lerp(A[1],B[1],u),d=Math.hypot(B[0]-A[0],B[1]-A[1])||1,nx=-(B[1]-A[1])/d*w*.36,ny=(B[0]-A[0])/d*w*.36;a.push([x-nx,y-ny,x+nx,y+ny])}ink(lines(a),13,C.tealD)})},
 ex:39,ey:-14,er:32,my:78,ny:40,bt:14,bw:27,ears:1.16,rosy:.15,bl:.8,sm0:.3,mdy:9,mh:36,
 skull:j=>[[0,-102],[-62,-92],[-94,-46],[-106,26],[-96,78],[-44,106+j],[40,108+j],[92,80+j*.5],[104,26],[92,-46],[62,-92]],
 body(p,br){
  shape(blob([[-34,-590],[-36,-540],[0,-526],[36,-540],[34,-590]],1392),'#F2B68F',5.5);
  const B=blob([[0,-560],[-64,-558],[-118,-522],[-136,-440],[-154-br,-350],[-140-br,-270],[-70,-246],[4,-242],[84,-246],[150+br,-270],[164+br,-350],[138,-440],[114,-522],[64,-558]],1393);shape(B,LEAF);speck(B);
  clipped(B,()=>plaid(-145,145,-560,-240,C.tealD,C.yel));G(()=>{ctx.translate(4,-3);ink(B,6)});
  ink(lines([[12,-530,34,-390,16,-246]]),5);fill(dots([[18,-470],[24,-400],[24,-330],[18,-272]],6.5),C.cream);
  shape(poly([[-46,-566],[-64,-524],[-14,-500],[8,-534],[34,-500],[72,-526],[48,-566],[8,-538]],1394,.8),'#1E6B4B',5.5)},
 back(){shape(blob([[-86,-70],[-116,-58],[-124,-6],[-108,26],[-84,10]],1395),'#6E3A22');shape(blob([[86,-70],[110,-58],[116,-8],[102,20],[84,10]],1396),'#6E3A22')},
 nose:nose([[-20,-18],[0,-32],[22,-16],[27,8],[8,22],[-18,16],[-25,0]],'#E88E6C',[[-6,-28],[16,-24],[28,0],[14,20],[-8,21],[-24,8]],6),
 front(){ink(lines([[-92,-62,-56,-118,48,-96],[-82,-54,-40,-96,62,-82],[-84,-76,-70,-136,-14,-128]]),6,'#6E3A22');
  shape(blob([[-88,-72],[-114,-46],[-112,-8],[-94,-2],[-88,-34],[-74,-60]],1397),'#6E3A22',5.5);shape(blob([[84,-72],[106,-48],[106,-12],[92,-4],[86,-34],[74,-62]],1398),'#6E3A22',5.5)},
 late(p,fx,fy,m){const y=48+fy*.8,u=m.smile*11+2,k=(p.mo||POSE0.mo).o>.06?Math.sin(T*18)*1.5:0;
  shape(blob([[fx+6,y-8],[fx-24,y-13],[fx-58,y+2-u*.4],[fx-80,y+6-u*1.6+k],[fx-64,y+25-u*.5],[fx-30,y+24],[fx+6,y+12],[fx+40,y+24],[fx+70,y+25-u*.5],[fx+86,y+6-u*1.6+k],[fx+66,y+2-u*.4],[fx+34,y-13]],1399,.7),'#6E3A22',6);ink(lines([[fx-40,y+3,fx-24,y-1,fx-12,y+5],[fx+26,y+5,fx+38,y-1,fx+52,y+3]]),4,'#A5673F')}
});

// ================= БАБУШКА =================
const flower=(x,y,r,k=0)=>{const a=[];for(let i=0;i<5;i++){const u=i*1.2566+k;a.push([x+Math.cos(u)*r,y+Math.sin(u)*r])}return a};
ACTORS.baba=person({id:151,h:690,w:380,cy:-544,hs:1.06,hw:88,skin:'#F9CFB0',sx:116,sy:-384,al:168,aw:50,sleeve:C.blue,cuff:C.cream,cuffH:15,hip:[140,-262],hand:1.08,
 lx:50,ly:-100,lw:44,leg:'#D9C3A5',shoe:'slipper',shoeC:C.pink,step:44,by:-210,
 shoeMark(){shape(dots([[42,-42]],13),C.cream,4.5,2,-2)},
 ex:36,ey:-6,er:31,my:56,ny:34,fx:9,rosy:.55,ckx:17,browC:'#FFF9EC',bt:9,bw:23,ears:0,sm0:.35,
 skull:j=>[[4,-92],[-56,-80],[-86,-30],[-84,32],[-52,80],[6,96+j],[62,80+j*.5],[90,32],[90,-30],[62,-80]],
 body(p,br){
  const B=blob([[0,-430],[-74,-424],[-132,-380],[-164-br,-270],[-170-br,-160],[-142,-66],[-70,-50],[0,-46],[70,-50],[142,-66],[170+br,-160],[164+br,-270],[130,-380],[74,-424]],1511);shape(B,C.blue);speck(B);
  clipped(B,()=>fill(dots([[-140,-300],[-150,-220],[-138,-130],[-120,-340],[-158,-170],[-128,-78],[-128,-256],[130,-330],[146,-250],[152,-180],[140,-110],[126,-70],[126,-284],[96,-392],[-90,-392]],7),C.cream));
  // apron with a cross-stitch hem
  ink(lines([[-50,-340,-58,-400],[54,-340,62,-400]]),14,C.cream);ink(lines([[-60,-346,-68,-400],[64,-346,72,-400],[-42,-346,-48,-400],[46,-346,52,-400]]),4.5);
  const A=blob([[-60,-350],[-74,-284],[-116,-230],[-124,-120],[-104,-74],[0,-64],[106,-74],[126,-120],[116,-230],[76,-284],[64,-350],[0,-340]],1513);shape(A,C.cream);
  clipped(A,()=>{ink(lines([[-130,-104,0,-92,130,-104]]),5,C.tom);const x=[];for(let i=-4;i<5;i++){const u=i*26,y=-126+(1-(i*i)/16)*10;x.push([u-7,y-7,u+7,y+7],[u-7,y+7,u+7,y-7])}ink(lines(x),5,C.tom)});
  // the wooden spoon is always ready
  G(()=>{ctx.translate(30,-196);ctx.rotate(.14+Math.sin(T*1.3)*.02);shape(blob([[-6,30],[-6,-34],[-19,-62],[0,-90],[19,-62],[6,-34],[6,30]],1512,.5),C.crust,5,2,-2)});
  shape(blob([[-46,-202],[-40,-150],[8,-140],[56,-150],[62,-202],[8,-196]],1514,.7),'#F3DDB3',5);ink(lines([[-72,-286,0,-268,74,-286]]),13,C.tealL)},
 back(p,j){const S=blob([[0,-136],[-78,-122],[-126,-58],[-130,18],[-106,82],[-48,118+j*.6],[46,118+j*.6],[106,82],[132,18],[128,-58],[80,-122]],1515);shape(S,C.tom);speck(S,.12);
  fill(dots([...flower(-74,-82,10),...flower(8,-116,9,.4),...flower(86,-76,9,.8),...flower(-112,10,9,.3),...flower(113,18,8,.5),...flower(-88,70,8,.1)],6.5),C.cream);fill(dots([[-74,-82],[8,-116],[86,-76],[-112,10],[113,18],[-88,70]],5.5),C.yel)},
 nose:nose([[-15,-8],[0,-18],[17,-7],[17,8],[2,15],[-15,8]],'#F09A80',[[-3,-17],[14,-11],[18,5],[4,15],[-12,11]]),
 mid(p,fx,fy){ink(lines([[fx-s0-34,-2,fx-s0-40,4,fx-s0-36,12]]),3.5,'#D98E6C')},
 front(p,fx,fy,m,j){
  shape(blob([[6,-94],[-44,-86],[-82,-38],[-78,-26],[-42,-58],[6,-70]],1516,.7),'#FFF9EC',5);shape(blob([[4,-94],[56,-86],[88,-38],[82,-26],[48,-58],[4,-70]],1517,.7),'#FFF9EC',5);
  ink(blob([[4,-95],[-58,-82],[-89,-30],[-87,34],[-54,83],[6,99+j],[64,83+j*.5],[93,34],[93,-30],[64,-82]],1518,.6),9,C.yel);
  const y=110+j;shape(blob([[0,y],[-50,y+6],[-76,y+46],[-40,y+50],[-6,y+18]],1519,.7),C.tom,5.5);shape(blob([[8,y],[54,y+8],[70,y+52],[36,y+50],[8,y+18]],1520,.7),C.tom,5.5);shape(ell(4,y+6,17,15,1521,.5),C.tomD,5.5)}
});

// ================= ДЕДУШКА =================
ACTORS.ded=person({id:163,h:735,w:330,cy:-570,hs:1.06,hw:92,skin:'#F4BE9C',sx:90,sy:-424,al:192,aw:46,sleeve:C.cream,cuff:C.blueL,hip:[104,-280],hand:1.08,
 lx:46,ly:-230,lw:54,leg:'#4B5F7C',shoe:'valenok',shoeC:'#A59C8F',step:50,by:-290,
 shoeMark(){ink(lines([[-38,-9,56,-9]]),5);ink(lines([[-33,-112,0,-106,31,-112]]),5,C.tom)},
 sleeveMark(P,q,w){const a=[];for(const k of[0,1])for(const u of[.22,.52,.82]){const A=q[k],B=q[k+1],x=lerp(A[0],B[0],u),y=lerp(A[1],B[1],u),d=Math.hypot(B[0]-A[0],B[1]-A[1])||1,nx=-(B[1]-A[1])/d*w*.42,ny=(B[0]-A[0])/d*w*.42;a.push([x-nx,y-ny,x+nx,y+ny])}ink(lines(a),8,C.blueD)},
 ex:37,ey:-14,er:30,my:74,ny:38,bt:12,bw:24,browC:'#FFF9EC',ears:1.2,rosy:.3,lid0:.08,beard:1,
 skull:j=>[[0,-96],[-64,-88],[-92,-40],[-92,30],[-70,80],[4,100+j],[70,80],[90,30],[90,-40],[64,-88]],
 body(p,br){
  const B=blob([[0,-466],[-60,-460],[-104-br,-426],[-108-br,-330],[-112,-226],[-60,-206],[0,-202],[60,-206],[112,-226],[108+br,-330],[102+br,-426],[60,-460]],1631);shape(B,C.cream);
  clipped(B,()=>{const a=[];for(let y=-440;y<-200;y+=26)a.push([-60,y,0,y+10,60,y]);ink(lines(a),9,C.blueD)});
  for(const sd of[-1,1]){const V=blob([[sd*34,-468],[sd*66,-462],[sd*(108+br),-424],[sd*(112+br),-330],[sd*118,-220],[sd*66,-200],[sd*26+6,-206],[sd*30+6,-330],[sd*22+6,-400]],1632+sd);shape(V,C.wood);speck(V,.18)}
  shape(blob([[-98,-300],[-94,-250],[-66,-244],[-40,-250],[-38,-302]],1635,.7),'#B8653A',5);
  // a red-white fishing float lives in the pocket
  },
 over(){G(()=>{ctx.translate(-66,-312);ctx.rotate(-.18);ink(lines([[0,-44,0,-20]]),5);shape(ell(0,-12,15,18,1636,.4),C.cream,5,2,-2);const t=new Path2D();t.ellipse(0,-12,15,18,0,Math.PI,0);t.closePath();fill(t,C.tom);ink(t,4)});
  ink(lines([[-100,-298,-70,-292,-40,-300]]),5)},
 back(){shape(blob([[-80,-60],[-114,-40],[-122,8],[-108,44],[-80,30]],1637),'#FFF9EC');shape(blob([[80,-60],[108,-40],[114,6],[100,40],[80,30]],1638),'#FFF9EC')},
 nose:nose([[-19,-18],[0,-32],[20,-17],[26,8],[8,22],[-17,16],[-23,0]],'#EC8F72',[[-6,-28],[15,-24],[27,0],[13,20],[-8,21],[-22,8]],6),
 mouthLate(p,fx,fy,m,j){const b=Math.sin(T*1.5)*3;
  const D=blob([[-95,0],[-110,56],[-96,118+j],[-52,160+j],[6+b,186+j],[60,160+j],[102,116+j],[108,54],[93,0],[84,34],[56,52],[fx+4,46],[-52,52],[-82,34]],1639);shape(D,'#FFF9EC');speck(D,.1);
  ink(lines([[-58,112+j,-48,138+j,-32,148+j],[40,148+j,56,136+j,66,110+j],[-2,146+j,2,160+j,4,168+j]]),5,C.blueL);
  mouth(s1,p,fx+5,87+fy*.8,m)},
 front(p,fx,fy,m){const y=56+fy*.8,u=m.smile*10+2;
  shape(blob([[fx+6,y-10],[fx-26,y-12],[fx-56,y+4-u*.4],[fx-74,y+12-u*1.4],[fx-54,y+25-u*.4],[fx-20,y+20],[fx+6,y+10],[fx+32,y+20],[fx+64,y+25-u*.4],[fx+82,y+12-u*1.4],[fx+62,y+4-u*.4],[fx+36,y-12]],1640,.7),'#FFF9EC',5.5);
  s1.nose(fx+4,-14+fy+38);
  // flat cap, peak to the right
  const K=blob([[-104,-62],[-126,-92],[-104,-134],[-30,-152],[50,-146],[104,-118],[112,-76],[60,-64],[-20,-60]],1641);shape(K,C.blueD);speck(K,.2);
  ink(lines([[-96,-112,-30,-128,60,-112],[-14,-148,-4,-132,-8,-122]]),4.5);
  shape(blob([[-2,-74],[60,-92],[118,-82],[142,-58],[120,-46],[64,-58],[4,-54]],1642,.8),'#4B5F7C',6)}
});
const s1={id:163,sm0:.3,mdy:9,mw:.95,nose:nose([[-19,-18],[0,-32],[20,-17],[26,8],[8,22],[-17,16],[-23,0]],'#EC8F72',[[-6,-28],[15,-24],[27,0],[13,20],[-8,21],[-22,8]],6)},s0=36;

// ================= ВРАЧ =================
const COAT='#FFFCF3';
ACTORS.vrach=person({id:182,h:830,w:330,cy:-680,hs:1.04,hw:88,skin:'#D2976B',sx:86,sy:-524,al:230,aw:46,sleeve:COAT,cuff:'#E4E6DC',hip:[104,-372],hand:1.1,
 lx:44,ly:-200,lw:44,leg:C.teal,shoe:'loafer',shoeC:C.ink,by:-390,
 ex:39,ey:-4,er:31,my:72,ny:38,bt:11,bw:27,smk:.85,bl:.7,
 skull:j=>[[0,-118],[-62,-104],[-88,-44],[-88,34],[-66,92],[-20,114+j],[34,114+j],[70,90+j*.5],[84,34],[86,-44],[62,-104]],
 body(p,br){
  shape(blob([[-30,-590],[-32,-530],[0,-516],[32,-530],[30,-590]],1791),'#D2976B',5.5);
  const B=blob([[-34,-560],[-100-br,-530],[-106-br,-410],[-110,-270],[-124,-142],[-60,-130],[0,-128],[60,-130],[124,-142],[110,-270],[106+br,-410],[98+br,-530],[38,-560],[2,-540]],1792);shape(B,COAT);speck(B,.1);
  shape(poly([[-34,-562],[10,-420],[46,-562],[4,-536]],1793,.8),C.tealL,5.5);
  ink(lines([[10,-420,14,-132],[-34,-562,-62,-506],[-62,-506,-40,-492],[46,-562,72,-506],[72,-506,50,-492]]),5);fill(dots([[28,-350],[28,-284],[28,-218]],6.5),C.ink);
  ink(lines([[-74,-326,-22,-326],[-74,-326,-71,-262],[-22,-326,-25,-262],[-71,-262,-25,-262]]),4.5);ink(lines([[-58,-358,-56,-328]]),9,C.tom);ink(lines([[-40,-350,-40,-328]]),9,C.blueD)},
 over(){// stethoscope
  const sw=Math.sin(T*1.7)*2,P=curve([[-44,-556],[-58,-506],[-44,-452],[4,-426],[50,-452],[62,-506],[50,-556]],1794,.6);ink(P,15);ink(P,7,C.tom);const Q=curve([[4,-426],[14,-402],[34+sw,-402]],1795,.6);ink(Q,15);ink(Q,7,C.tom);shape(ell(50+sw,-400,21,21,1796,.4),C.blueL,6,2,-2);fill(ell(50+sw,-400,9,9,1797,.3),C.cream)},
 back(){shape(blob([[0,-122],[-70,-112],[-106,-56],[-106,6],[-86,24],[0,-30],[84,20],[100,2],[102,-56],[70,-112]],1798),'#2B2740')},
 nose:nose([[-9,-30],[6,-30],[21,4],[10,16],[-11,12]],'#B97A50',[[7,-28],[22,5],[10,17],[-10,12]]),
 mid(p,fx,fy){ink(lines([[fx-56,42+fy,fx-42,48+fy,fx-28,42+fy],[fx+24,42+fy,fx+37,48+fy,fx+50,42+fy]]),4,'#8F5733')},
 front(){const F=blob([[-94,14],[-108,-36],[-106,-92],[-74,-122],[-34,-124],[14,-146],[72,-146],[108,-112],[104,-34],[92,10],[84,-30],[76,-76],[40,-98],[-10,-92],[-58,-84],[-80,-40],[-82,10]],1799,.9);shape(F,'#2B2740');
  ink(lines([[-98,-40,-102,-14,-92,6],[-90,-50,-92,-30,-87,-12],[94,-44,98,-18,91,2]]),6,C.blueL);ink(lines([[-62,-104,-10,-106,30,-130],[-30,-96,20,-104,74,-128]]),4.5,'#5B5680');
  // head mirror
  ink(lines([[-104,-66,0,-92,101,-70]]),17);ink(lines([[-104,-66,0,-92,101,-70]]),7,C.cream);shape(ell(20,-98,30,30,1800,.5),C.aqua,6,3,-2);fill(ell(20,-98,9,9,1801,.3),C.ink);ink(lines([[2,-104,6,-116,18,-118]]),5,'#FFFFFF')}
});

// ================= ПРОДАВЕЦ =================
ACTORS.prodavets=person({id:191,h:810,w:320,cy:-612,hw:94,skin:'#FAD4BA',sx:80,sy:-474,al:204,aw:42,sleeve:C.tealD,bare:1,hip:[88,-366],
 lx:36,ly:-230,lw:32,leg:'#EBC3A2',shoe:'loafer',shoeC:C.cream,by:-300,
 ex:40,ey:-4,er:34,my:62,ny:36,lash:1,lip:C.tom,lidC:C.aqua,lid0:.34,bk:.6,smk:.7,bt:8,bw:25,mw:.86,bl:.55,
 skull:j=>[[0,-100],[-68,-90],[-96,-36],[-95,32],[-66,84],[4,104+j],[68,84+j*.5],[93,32],[94,-36],[68,-90]],
 body(p,br){
  shape(blob([[-24,-540],[-26,-490],[0,-478],[28,-490],[26,-540]],1911),'#FAD4BA',5.5);
  const B=blob([[-36,-512],[-88-br,-494],[-92-br,-420],[-80,-366],[-106,-280],[-126,-196],[-60,-184],[0,-181],[60,-184],[124,-196],[104,-280],[80,-366],[92+br,-420],[88+br,-494],[40,-512],[4,-470]],1912);shape(B,C.tealD);speck(B);
  const A=blob([[-50,-440],[-52,-366],[-92,-336],[-104,-226],[-50,-212],[0,-210],[52,-212],[104,-226],[92,-336],[54,-366],[52,-440],[0,-434]],1913);shape(A,C.cream);
  ink(lines([[-50,-440,-58,-498],[52,-440,58,-498]]),13,C.cream);ink(lines([[-96,-240,0,-224,96,-240],[-40,-426,0,-420,42,-426]]),5,C.tom);ink(curve([[-74,-354],[0,-344],[76,-354]],1914,.5),12,C.tom);
  shape(poly([[-36,-514],[-62,-482],[-18,-456],[4,-480],[30,-456],[70,-484],[42,-514],[4,-484]],1915,.7),C.cream,5);
  shape(rr(-44,-314,62,52,8),C.cream,4.5,2,-2);ink(lines([[-28,-338,-26,-314]]),9,C.yel)},
 over(){G(()=>{ctx.translate(34,-398);ctx.rotate(.06);shape(rr(-27,-19,54,36,6),C.yel,5,2,-2);ink(lines([[-17,-7,17,-7]]),7,C.tom);ink(lines([[-17,6,-6,3,4,6],[8,6,18,5]]),3.5)})},
 back(){const w=Math.sin(T*1.4)*1.5;shape(blob([[0,-156+w],[-72,-146+w],[-124,-96],[-124,-30],[-134,34],[-112,62],[-84,50],[0,20],[84,50],[112,60],[132,32],[122,-30],[122,-96],[72,-146+w]],1916),'#E0AE45')},
 nose:nose([[-7,-10],[4,-16],[15,3],[7,11],[-8,8]],'#EFA585',[[5,-16],[16,3],[7,12],[-8,8]]),
 mid(p,fx,fy){fill(dots([[fx+44,52+fy]],4),C.maroon)},
 front(){const w=Math.sin(T*1.4)*1.5,F=blob([[-4,-162+w],[-76,-150+w],[-126,-98],[-124,-34],[-136,30],[-126,50],[-100,26],[-90,-24],[-68,-60],[-14,-78],[44,-70],[80,-46],[90,-8],[100,26],[126,48],[134,28],[120,-36],[122,-98],[72,-150+w]],1917);shape(F,'#F3C65A');speck(F,.12);
  ink(lines([[-98,-20,-118,-92,-62,-126],[-78,-58,-84,-98,-34,-108],[94,-24,114,-90,70,-124]]),5,C.crust);
  G(()=>{ctx.translate(12,-146+w);ctx.rotate(.09);shape(blob([[-70,12],[-76,-14],[-34,-32],[14,-52],[52,-32],[78,-10],[68,14],[0,24]],1918,.6),C.cream,6);ink(lines([[-64,-2,0,8,64,0]]),9,C.tom);ink(lines([[-38,-20,8,-44,44,-24]]),4)});
  shape(dots([[-101,48]],9),C.yel,4.5,2,-2)}
});
})();
