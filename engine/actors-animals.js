/* ANIMAL CAST: boris, ryba, mysh, sharik, gosha, misha.  Origin = floor point between the feet, turned to the RIGHT. */
(()=>{
const PI=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs,max=Math.max,min=Math.min;
const LEAF='#3C9A5B',LEAFD='#236B47',FUR='#9C5A32',FURD='#6E3A1E',FURL='#C08650',MUZ='#EBCDA2',GREY='#D9C3A5';
/* ---------- shared acting helpers ---------- */
const wt=(p,g)=>{const k=p.gk==null?1:p.gk;return(p.g0===g?1-k:0)+(p.g1===g?k:0)};
const shut=(p,seed)=>max(p.blink||0,p.sleep||0,blinkAt(T,seed));
const moodK=(m,n)=>{const q=MOODS[n];return cl(1.25-1.6*(abs(m.brow-q.brow)+abs(m.browA-q.browA)+abs(m.smile-q.smile)+abs(m.lid-q.lid)))};
/* acting state computed once per drawing: AS one-sided face (thinking, confused, smug), SU little round mouth, SC trembling mouth, CF head tilt, GX/GY gaze */
let AS=0,SU=0,SC=0,CF=0,GX=0,GY=0;
function prep(p){const m=p.m,th=moodK(m,'thinking');CF=moodK(m,'confused');AS=th*.9+CF*.8+moodK(m,'smug')*.75;SU=moodK(m,'surprised');SC=moodK(m,'scared');GX=cl(p.lx+th*.3,-1,1);GY=cl(p.ly-th*.5,-1,1)}
// hands(p) plus per-character corrections {gesture:{L:[dx,dy,dr],R:[...]}} and arm swing while walking
function hnd(p,adj){const h=hands(p);for(const g in adj){const w=wt(p,g);if(w>0)for(const s of['L','R']){const a=adj[g][s];if(a)for(let i=0;i<3;i++)h[s][i]+=(a[i]||0)*w}}
 if(p.wk>0)for(const s of['L','R']){const k=cl((h[s][1]-.8)/.15)*p.wk*(s==='L'?1:-1);h[s][0]+=sin(p.walk+PI/2)*.22*k;h[s][1]-=.05*abs(k)}
 return h}
// two-bone arm with a round elbow; returns the angle of the hand (0 = fingers hanging down)
function arm(sd,sx,sy,hx,hy,L,w,c,id,ol=12){const dx=hx-sx,dy=hy-sy,d=Math.hypot(dx,dy)||1,a=L*.515,off=min(Math.sqrt(max(0,a*a-d*d/4)),L*.42);
 const nx=-dy/d,ny=dx/d,k=lerp(.35,1.5,cl(dx*sd/(L*.32))),o=off*cl((nx*sd+ny*k)*3,-1,1),ex=(sx+hx)/2+nx*o*1.12,ey=(sy+hy)/2+ny*o*1.12+abs(o)*.12;
 const[S,E,H]=jit([[sx,sy],[ex,ey],[hx,hy]],id,1),P=new Path2D(),u=.42;P.moveTo(S[0],S[1]);P.lineTo(lerp(S[0],E[0],u),lerp(S[1],E[1],u));P.quadraticCurveTo(E[0],E[1],lerp(H[0],E[0],u),lerp(H[1],E[1],u));P.lineTo(H[0],H[1]);
 G(()=>{ctx.translate(ol*.25,-ol*.17);ink(P,w+ol)});ink(P,w,c);return Math.atan2(hy-ey,hx-ex)-PI/2}
// soft patch that melts the top of an arm into the body (no ink line across the shoulder)
const melt=(x,y,rx,ry,c,id)=>fill(ell(x,y,rx,ry,id,.4),c);
// paw: palm 0..1 shows the pads, pt 0..1 stretches a pointing finger
function paw(x,y,id,a,c,o={}){G(()=>{ctx.translate(x,y);ctx.rotate(a);const s=o.s||1;ctx.scale(s,s);
 if(o.pt>.05)shape(blob([[-13,4],[-15,40+32*o.pt],[0,56+36*o.pt],[15,40+32*o.pt],[14,4]],id+5,.6),c,6);
 shape(blob([[-44,-8],[-30,-36],[6,-42],[38,-26],[46,8],[26,36],[-18,38],[-42,22]],id),c,6);
 if(o.palm>.1){const q=o.pad||C.pink;fill(ell(0,-6,19,15,id+6,.5),q);for(const[u,v]of[[-24,14],[0,23],[24,12]])fill(ell(u,v,8,9,id+7+u,.3),q)}
 else for(const k of[-12,10])ink(curve([[k-4,18],[k,38]],id+k+20,.6),5,o.line||C.ink)})}
const palmUp=a=>cl((-cos(a)-.55)*5);
const heartP=id=>blob([[0,-18],[-26,-44],[-56,-24],[-46,14],[0,54],[46,14],[56,-24],[26,-44]],id,.8);
const loveK=m=>min(cl((m.cheek-.5)*2),cl((m.pw-.45)/.2));
/* a shut eye: lid-coloured with one sagging lash line */
const shutEye=(e,rx,ry,c,id,w=6)=>{fill(e,c);ink(curve([[-rx*.92,ry*.12],[-rx*.5,ry*.5],[0,ry*.62],[rx*.5,ry*.5],[rx*.92,ry*.12]],id,.4),w+1)};
const lidOf=(m,sd)=>cl(m.lid*(1-loveK(m)*.75)-AS*sd*.12);
/* upper lid as one path: softly arched when friendly, straight when grumpy or ironic */
const lidPath=(p,rx,ry,ly)=>{const b=ry*.34*cl(.3+p.m.smile*.7)*(1-AS*.9)*(1-cl(p.m.lid-.5)*3),P=new Path2D();P.moveTo(-rx*1.6,-ry*3);P.lineTo(rx*1.6,-ry*3);P.lineTo(rx*1.6,ly+b);P.quadraticCurveTo(0,ly-b*1.5,-rx*1.6,ly+b);P.closePath();return P};
/* eye with white, round pupil, top lid from the mood and outline */
function eye(p,x,y,rx,ry,sd,id,lidc,o={}){const m=p.m,bk=shut(p,o.seed||1);G(()=>{ctx.translate(x,y);const e=ell(0,0,rx,ry,id,.7);if(bk>.8)return shutEye(e,rx,ry,lidc,id+1,o.w||6);fill(e,o.white||C.cream);const lk=loveK(m);
 G(()=>{ctx.clip(e);const r=(.14+m.pw*.95)*(o.pk||1),px=GX*rx*.42,py=GY*ry*.4;
  if(lk<1)fill(ell(px,py,rx*r*(1-lk*.6),ry*r*1.06*(1-lk*.6),id+1,.4),C.ink);
  if(lk>0)G(()=>{ctx.translate(px,py);const k=rx/72*lk*(1+.06*sin(T*9));ctx.scale(k,k);fill(heartP(id+3),C.tom)});
  {const z=1-lk*.4;fill(ell(px-rx*(.2+lk*.16),py-ry*(.3-lk*.1),rx*.17*z,ry*.19*z,id+2,.2),C.cream)}
  ctx.rotate(m.lidA*sd);const l=lidOf(m,sd),ly=-ry*1.08+(l+(1-l)*bk)*ry*2.16;const K=lidPath(p,rx,ry,ly);fill(K,lidc);ink(K,6)});
 ink(e,o.w||6)})}
function brow(p,x,y,w,sd,id,th=11,lift=26,c=C.ink){G(()=>{ctx.translate(x,y-(p.m.brow+AS*sd*.42)*lift);ctx.rotate(sd*p.m.browA*1.15-AS*.14);ink(curve([[-w,w*.12],[0,-w*.18],[w,w*.12]],id,min(.8,w*.03)),th,c)})}
function cheeks(p,a,b,c,y,rx,ry,id,col=C.tom){if(p.m.cheek>.02)G(()=>{ctx.globalAlpha*=p.m.cheek*.7;fill(ell(a,y,rx,ry,id),col);fill(ell(b,y,rx,ry,id+1),col)})}
function tear(p,x,y,h,id,s=1){if(p.m.tear<.05)return;const u=(T*.55+hash(id))%1;G(()=>{ctx.globalAlpha*=p.m.tear*cl((1-u)*4)*cl(u*8);ctx.translate(x,y+u*u*h);ctx.scale(s,s);shape(blob([[0,-22],[-13,6],[0,17],[13,6]],id,.5),C.aqua,4.5,2,-2)})}
const opn=p=>max(p.mo?p.mo.o:0,SU*.2,p.eatK!=null?(.5+.5*sin(T*17))*.42:0);
/* muzzle mouth; origin = just under the nose. k = width factor */
function mouth(p,o={}){const s=p.m.smile,k=o.k||1,mo=p.mo||{o:0,w:.5,r:0},op=opn(p),rd=max(mo.r,SU*(mo.o<.2?1:.4));
 if(op<.06){ink(curve([[0,-18],[0,4]],20,.5),6);const e=s>0?8-s*13:8-s*20,d=s>0?20:20+s*9,q=AS*9;
  if(SC>.4){const z=sin(T*31)*1.5;ink(curve([[-46*k,18+z],[-30*k,8-z],[-14*k,18+z],[0,9-z],[14*k,18+z],[30*k,8-z],[46*k,18+z]],21,.8),6)}
  else if(o.soft)ink(curve([[(-48+q*.6)*k,e+q*.5],[-41*k,lerp(e,d,.62)],[-26*k,d],[-9*k,lerp(d,4,.28)],[0,4],[9*k,lerp(d,4,.28)],[26*k,d-q*.2],[41*k,lerp(e,d,.62)-q],[(48+q*.6)*k,e-q*1.4]],21,.6),6);
  else ink(curve([[(-48+q*.6)*k,e+q*.5],[-27*k,d],[0,4],[27*k,d-q*.2],[(48+q*.6)*k,e-q*1.4]],21,.8),6);return 0}
 const u=SU*cl(1-mo.o*3),w=lerp(lerp(40,64,mo.w),30,rd)*k*(1+s*.12)*(1-u*.2),h=14+op*62+u*12,y=2,c=4-s*(s>0?9:13);
 const P=u>.5?ell(0,y+h*.52,w*.78,h*.56,22,.7):blob([[0,y+4],[-w*.6,y-2-s*4],[-w,y+c],[-w*.72,y+h*.72],[0,y+h],[w*.72,y+h*.72],[w,y+c],[w*.6,y-2-s*4]],22,.8);
 fill(P,C.maroon);G(()=>{ctx.clip(P);fill(ell(0,y+h+4,w*.72,h*.5,23),C.tom);if(o.fangs!==0&&u<.5)for(const q of[-1,1])fill(poly([[q*w*.64,y-6],[q*w*.38,y-6],[q*w*.5,y+16]],24+q,0),C.cream)});ink(P,6);ink(curve([[0,-18],[0,u>.5?0:6]],20,.5),6);return op}
/* walk cycle of one leg: returns [x,y lift,rotation] */
const step=(p,sd,st,li)=>{const a=p.walk+(sd>0?PI:0),w=p.wk||0;return[-cos(a)*st*w,-max(0,sin(a))*li*w,-max(0,sin(a))*.22*w-cos(a)*.0]};
const bobOf=(p,h)=>-abs(sin(p.walk))*h*(p.wk||0);
function foot(x,y,r,c,id,s=1,line=C.ink){G(()=>{ctx.translate(x,y);ctx.rotate(r);ctx.scale(s,s);shape(blob([[-60,-2],[-64,-32],[-30,-58],[18,-58],[62,-38],[78,-10],[58,0],[0,2]],id),c,6,3,-2);for(const k of[26,50])ink(curve([[k-4,-22],[k+1,-3]],id+k,.5),5,line)})}
function tummy(p,y,w){if(p.rumble>.05)G(()=>{ctx.globalAlpha*=cl(p.rumble);const z=w*.2;for(let i=-1;i<2;i++){const r=w*(i?.62:.9),q=sin(T*40+i)*z*.5,v=y+i*w*.34;ink(curve([[-r,v],[-r*.6,v-z+q],[-r*.2,v+z-q],[r*.2,v-z+q],[r*.6,v+z-q],[r,v]],i+9,1),max(4,w*.07),C.tom)}})}

/* ================= BORIS ================= */
ACTORS.boris={h:720,w:470,head:[4,-520],draw(p){prep(p);const m=p.m,t=T;G(()=>{ctx.scale(.86,.86);ctx.translate(0,-605);
 const br=sin(t*2.1)*4,sh=p.rumble*sin(t*47)*7,bob=bobOf(p,20),sl=p.sleep||0;
 const H=hnd(p,{phone:{R:[.22,-.3,0]},cover:{L:[.02,-.18,0],R:[.02,-.18,0]},hips:{L:[.16,.02,0],R:[.16,.02,0]},eat:{R:[-.05,-.02,0]},chest:{R:[-.06,.02,0]}});
 // tail
 G(()=>{ctx.translate(0,bob);const tw=sin(t*1.7)*26,up=m.smile*14,tl=curve([[-120,480],[-236,492],[-282,392],[-262-tw*.4,268],[-292-tw,172-up]],31);ink(tl,62);ink(tl,50,C.blue);ink(curve([[-279-tw*.8,212-up*.7],[-292-tw,172-up]],31),50,C.blueD)});
 // legs + big feet
 for(const sd of[-1,1]){const[a,b,r]=step(p,sd,34,50),fx=sd*94+a,fy=603+b,L=curve([[sd*88,455+bob],[sd*92+a*.5,520+(bob+b)*.5],[fx-4,fy-54]],36+sd);G(()=>{ctx.translate(3,-2);ink(L,96)});ink(L,84,C.blue);foot(fx,fy,r,C.blueL,33+sd)}
 ctx.translate(0,bob);ctx.rotate(sin(p.walk)*.03*p.wk);
 // body
 const b=blob([[0,95],[-110,120],[-178-br,245],[-218-br+sh,380],[-212+sh,480],[-130,536],[0,548],[130,536],[212+sh,480],[218+br+sh,380],[178+br,245],[110,120]],2);
 shape(b,C.blue,7);speck(b);
 fill(blob([[0,175],[-78,215],[-122+sh,345],[-112+sh,455],[-50,512],[50,512],[112+sh,455],[122+sh,345],[78,215]],3),C.blueL);
 for(const[x,y]of[[-28,235],[22,242],[-4,272]])ink(curve([[x-10,y],[x,y+14],[x+10,y]],x+60),5,C.blueD);
 tummy(p,390,100);
 if(p.nap>0)G(()=>{const k=p.nap;ctx.translate(0,118);ctx.scale(k,k);shape(blob([[-120,0],[-60,30],[0,38],[60,30],[120,0],[95,90],[0,215],[-95,90]],5),C.cream,6);for(const y of[70,110,150])ink(curve([[-(96-y*.42),y],[0,y+22],[(96-y*.42),y]],y),7,C.tealL)});
 // head
 G(()=>{ctx.translate(0,br*.4+sl*22-(p.mo?p.mo.o:0)*5);ctx.rotate(sin(t*.9)*.012+sl*.09+CF*.07);
 if(p.nap>0)G(()=>{ctx.translate(-128,92);ctx.scale(-p.nap,p.nap);shape(blob([[0,0],[58,-46],[78,-8],[10,14]],6),C.cream,5);shape(blob([[0,4],[64,34],[42,62],[-4,20]],7),C.cream,5)});
 const eb=m.brow>.8?(m.brow-.8)*.2:m.smile<-.5?.34:0;
 for(const sd of[-1,1])G(()=>{ctx.scale(sd,1);const e=eb+max(0,sin(t*.9+sd*2)-.96)*4*sin(t*30);ctx.translate(105,-85);ctx.rotate(e);ctx.translate(-105,85);
  shape(blob([[52,-112],[88,-178],[138,-232],[160,-150],[158,-60],[100,-60]],10+sd),C.blue,7,4*sd,-3);fill(blob([[96,-118],[118,-165],[138,-196],[146,-140],[142,-88]],12+sd),C.pink)});
 const hd=blob([[0,-120],[-82,-124],[-150,-82],[-178,8],[-158,96],[-70,138],[0,142],[70,138],[158,96],[178,8],[150,-82],[82,-124]],4);
 shape(hd,C.blue,7);speck(hd);
 ctx.translate(5+GX*5,GY*4);
 for(const x of[-34,0,34])ink(curve([[x,-112],[x*.82,-84-(x?0:12)]],x+70),9,C.blueD);
 cheeks(p,-122,122,0,52,34,20,44);
 const op=opn(p);
 fill(blob([[0,18],[-62,26],[-92,66],[-64,108],[0,112+op*34],[64,108],[92,66],[62,26]],8),C.blueL);
 G(()=>{ctx.translate(0,52);mouth(p)});
 shape(blob([[-24,20],[0,14],[24,20],[6,42],[-6,42]],26,.6),C.pink,5,2,-2);
 for(const sd of[-1,1])for(let i=0;i<3;i++)ink(curve([[sd*78,62+i*13],[sd*150,44+i*24+sin(t*3+i)*3],[sd*(208-i*8),40+i*36+sin(t*3+i)*5]],i+sd*5+90,.8),3.5);
 const bk=shut(p,1),lk=loveK(m);
 for(const sd of[-1,1])G(()=>{ctx.translate(sd*74,-28);const e=ell(0,0,50,52,30+sd,.8);if(bk>.8)return shutEye(e,50,52,C.blue,35+sd);fill(e,C.green);G(()=>{ctx.clip(e);const px=GX*23,py=GY*23;
  if(lk<1)fill(ell(px,py,50*m.pw*(1-lk*.5),52*m.ph*(1-lk*.5),33,.5),C.ink);
  if(lk>0)G(()=>{ctx.translate(px,py+4);const k=.7*lk*(1+.06*sin(t*9));ctx.scale(k,k);fill(heartP(39),C.tom)});
  fill(ell(px-13-(m.pw>.4?8:0),py-20+lk*8,9-lk*2,11-lk*3,34,.3),C.cream);
  ctx.rotate(m.lidA*sd);const l=lidOf(m,sd),ly=-56+(l+(1-l)*bk)*112;ctx.fillStyle=C.blue;ctx.fillRect(-80,-130,160,130+ly);ink(curve([[-70,ly],[70,ly]],35,.4),7)});ink(e,6)});
 for(const sd of[-1,1])brow(p,sd*74,-92,34,sd,37+sd);
 tear(p,-98,34,60,38);
 });
 // arms
 const L=250,sx=142,sy=222,pt=wt(p,'point');
 for(const sd of[-1,1]){const h=sd<0?H.L:H.R,hx=sd*(sx+h[0]*L),hy=sy+h[1]*L;const a=arm(sd,sd*sx,sy,hx,hy,L,64,C.blue,40+sd);melt(sd*(sx-16),sy+6,38,42,C.blue,46+sd);
  if(sd>0&&p.hold)G(()=>{ctx.translate(hx,hy);ctx.rotate(h[2]*.15);heldProp(p,1.1)});
  paw(hx,hy,41+sd*3,a+h[2]*(wt(p,'wave')>0?.5:0),C.blueL,{palm:sd>0&&(p.hold||pt>.3)?0:max(palmUp(a),wt(p,'shrug')),pt:sd>0&&!p.hold?pt:0})}
 })}};

/* ================= RYBA (drawn facing left like in episode 1, then mirrored) ================= */
const bowlP=()=>blob([[-118,-160],[-176,-96],[-204,-4],[-176,92],[-112,164],[0,180],[112,164],[176,92],[204,-4],[176,-96],[118,-160],[0,-164]],70,.6);
function fishy(p,r,lx,ly){const t=T,m=p.m,fy=p.fat||1,fx=lerp(1,fy,.62),s=m.smile;
 G(()=>{ctx.translate(86*fx,2);ctx.rotate(sin(t*(p.wk>0?13:7))*.22);shape(blob([[-6,0],[44,-58],[96,-82],[84,-30],[72,0],[86,34],[94,80],[40,56]],51),C.tom,6);for(const a of[-.55,-.2,.2,.55])ink(curve([[26,a*30],[74,a*100]],52+a*10,.6),4,C.tomD)});
 const fl=1-cl(-s*m.browA*2.4)*.35+max(0,m.brow-.8)*.35;
 shape(blob([[-34,-58*fy],[-12,-58*fy-54*fl],[10,-58*fy-34*fl],[26,-58*fy-50*fl],[42,-58*fy-24*fl],[62,-58*fy-26*fl],[60,-40*fy]],53),C.tomD,6);
 const b=blob([[-98*fx,6],[-78*fx,-44*fy],[-16*fx,-74*fy],[48*fx,-56*fy],[92*fx,-16],[94*fx,14],[58*fx,52*fy],[-8*fx,72*fy],[-72*fx,48*fy]],54);
 shape(b,C.tom,6);speck(b,.14);G(()=>{ctx.clip(b);fill(ell(-18*fx,62*fy,84*fx,38*fy,55),'#FF9A5C');
  if(m.cheek>.02){ctx.globalAlpha*=m.cheek*.9;fill(ell(-38*fx,18,22,13,58),'#FF8FA0')}});
 for(const[x,y]of[[34,-22],[58,-2],[30,12],[6,-6]])ink(curve([[x*fx-9,y*fy-9],[x*fx+4,y*fy],[x*fx-9,y*fy+9]],x+y+80,.6),4.5,C.tomD);
 // mouth: the line is drawn level with the floor, whatever the tilt of the body
 const mo=p.mo||{o:0,w:.5,r:0},op=max(mo.o,SU*.22,p.eatK!=null?.25+.45*abs(sin(t*9)):0);
 G(()=>{ctx.translate(-94*fx,16);if(op<.06){ctx.translate(6,0);ctx.rotate(-r*.8);ctx.scale(1.18,1.18);const z=SC>.4?sin(t*31)*1.5:0;
   ink(SC>.4?curve([[-8,4],[2,-6+z],[12,4-z],[22,-6+z],[32,4]],59,.5):s>=0?curve([[-5,-1-s*2],[1,3+s*4],[15,5+s*4],[30+AS*3,1-s*9-AS*5]],59,.6):curve([[-8,4-s*4],[3,-1+s*3],[16,s*4],[31,4-s*13]],59,.6),6.5)}
  else{const h=10+op*32,w=lerp(lerp(16,26,mo.w),13,max(mo.r,SU)),P=ell(8,4-s*2,w,h*.62,61,.7);ink(P,15,C.tomD);fill(P,C.maroon);if(op>.3)G(()=>{ctx.clip(P);fill(ell(14,4+h*.62,w*.8,h*.3,62,.3),C.tom)});ink(P,4.5)}});
 // eyes; lids and brows are level with the floor too
 const bk=shut(p,2),lk=loveK(m);
 for(const[ex,ey,R,id,sd]of[[-84*fx,-30*fy,21,62,-1],[-40*fx,-24*fy,31,65,1]])G(()=>{ctx.translate(ex,ey);const big=1+max(0,m.brow-.8)*.25;ctx.scale(big,big);ctx.rotate(-r*.95);const e=ell(0,0,R,R*1.06,id,.6);
  if(bk>.8){shutEye(e,R,R,C.tom,id+3,5);ink(e,5)}else{fill(e,C.cream);G(()=>{ctx.clip(e);const px=lx*R*.45,py=ly*R*.4,q=.22+m.pw*.78;if(lk<1)fill(ell(px,py,R*q*(1-lk*.6),R*q*1.1*(1-lk*.6),id+1,.4),C.ink);
   if(lk>0)G(()=>{ctx.translate(px,py);const k=R/66*lk*(1+.06*sin(t*9));ctx.scale(k,k);fill(heartP(id+8),C.tom)});
   {const z=1-lk*.4;fill(ell(px+R*(.17+lk*.18),py-R*(.24-lk*.04),R*.16*z,R*.18*z,id+1,.2),C.cream)}
   ctx.rotate(m.lidA*sd*1.2);const l=lidOf(m,sd),y=-R*1.1+(l+(1-l)*bk)*R*2.2;const K=lidPath(p,R,R,y);fill(K,C.tom);ink(K,5)});ink(e,5)}
  // brows only appear when she has an opinion
  const k=cl(max((abs(m.browA)-.14)*7,(m.brow-.6)*3,AS*1.6));if(k>.12)G(()=>{ctx.translate(0,-R*1.06-7-(max(0,m.brow)+AS*sd*.5)*9);ctx.rotate(m.browA*sd*1.2+AS*.2);ink(curve([[-R*.8*k,4],[0,-4],[R*.8*k,4]],id+6,.5),sd>0?8:6,C.ink)})})}
// fin poses in bowl coordinates: near fin [rootx,rooty,tipx,tipy], far fin [.., visible], prop position
const FIN={rest:t=>[6,-168,20+sin(t*2)*4,-106,-60,-190,-84,-180,0,-182,-190],wave:t=>{const a=-1.02+sin(t*11)*.4;return[54,-176,54+104*cos(a),-176+104*sin(a),-60,-190,-84,-180,0,120,-240]},
 point:()=>[-14,-152,-182,-154,-60,-190,-84,-180,0,-196,-168],raise:t=>[54,-184,98+sin(t*9)*5,-286,-70,-200,-146-sin(t*9)*5,-286,1,104,-290],
 shrug:()=>[50,-166,152,-196,-80,-168,-182,-204,1,160,-200],hips:()=>[12,-166,66,-118,-60,-190,-84,-180,0,70,-130],chest:()=>[34,-158,-50,-148,-60,-190,-84,-180,0,-60,-150],
 phone:()=>[26,-146,58,-200,-60,-190,-84,-180,0,58,-214],cover:()=>[20,-150,-96,-196,-60,-190,-84,-180,0,-100,-180],
 clap:t=>{const k=abs(sin(t*10))*34;return[0,-152,-112+k,-158,-84,-186,-150-k*.6,-186,1,-120,-160]},hold:()=>[-10,-152,-158,-168,-60,-190,-84,-180,0,-186,-188],eat:t=>[-10,-150,-132+sin(t*8)*5,-172,-60,-190,-84,-180,0,-158+sin(t*8)*6,-196]};
const FAN=[[-5,-12],[46,-15],[78,-29],[98,-27],[93,-12],[106,-6],[106,3],[94,9],[97,23],[76,27],[46,15],[-4,13]],PNT=[[-5,-12],[44,-16],[62,-26],[76,-22],[80,-11],[108,-9],[108,5],[80,9],[74,22],[58,24],[42,15],[-4,13]];
function fin(x,y,a,b,id,pt=0,c=C.tomD){const d=Math.hypot(a-x,b-y)*1.06,k=d/100;G(()=>{ctx.translate(x,y);ctx.rotate(Math.atan2(b-y,a-x));
 shape(blob(FAN.map((q,i)=>[lerp(q[0],PNT[i][0],pt)*k,lerp(q[1],PNT[i][1],pt)]),id,.8),c,6);for(const q of[-1,1])ink(curve([[46*k,q*4],[(80-pt*14)*k,q*11]],id+q,.4),4,C.tom)})}
function wheel(x,y,r,a,id){G(()=>{ctx.translate(x,y);shape(ell(0,0,r,r,id,.5),C.tealD,6,2,-2);fill(ell(0,0,r*.68,r*.68,id+1,.3),C.cream);ctx.rotate(a);ink(poly([[-r*.6,0],[r*.6,0]],0,0),6,C.teal);ink(poly([[0,-r*.6],[0,r*.6]],0,0),6,C.teal);fill(ell(0,0,r*.24,r*.24,id+2,.2),C.tom)})}
ACTORS.ryba={h:560,w:420,head:[60,-462],draw(p){prep(p);const t=T,m=p.m,wk=p.wk||0,sl=p.sleep||0,ph=p.walk||0;
 const g0=p.hold&&p.g0==='rest'?'hold':p.g0,g1=p.hold&&p.g1==='rest'?'hold':p.g1,A=(FIN[g0]||FIN.rest)(t),B=(FIN[g1]||FIN.rest)(t),k=p.gk==null?1:p.gk,F=A.map((v,i)=>lerp(v,B[i],k));
 const jig=abs(sin(ph*2))*5*wk,rum=p.rumble*sin(t*47)*5;
 // flag on a springy pole
 G(()=>{const w=sin(t*(wk>0?9:2.4))*(wk>0?7:4),x=-176-wk*10+w*.6,P=curve([[-140,-84],[-158,-270],[x,-478]],310);ink(P,11);ink(P,4,C.yel);const f=sin(t*(wk>0?15:4))*6;shape(blob([[x,-482],[x-34,-478+f*.6],[x-66,-458+f],[x-32,-444+f*.5],[x+2,-434]],311,.7),C.yel,5,3,-2);fill(ell(x-22,-461+f*.4,8,8,312,.3),C.tom)});
 // axle board behind the bowl
 G(()=>{ctx.translate(rum,-264-jig);ctx.rotate(sin(ph*2)*.012*wk);ctx.scale(-1,1);
  const P=bowlP(),wl=-92,sv=wk+abs(p.rumble),wv=sin(t*2.2)*4+sv*sin(t*15)*8;
  fill(P,'rgba(225,244,240,.55)');
  const water=new Path2D();water.moveTo(-230,wl+wv);water.bezierCurveTo(-110,wl-8-wv,110,wl+10+wv,230,wl-wv);water.lineTo(230,220);water.lineTo(-230,220);water.closePath();
  G(()=>{ctx.clip(P);fill(water,'#8FD0C9');for(let i=0;i<12;i++)fill(ell(-130+i*24+hash(i)*8,158+hash(i,2)*10,18,12,72+i,.2),[C.cream,C.pink,C.yel][i%3]);
   G(()=>{ctx.translate(108,140);shape(poly([[-34,10],[-34,-52],[34,-52],[34,10]],90,.5),C.cream,5);fill(rr(-10,-24,20,34,[10,10,0,0]),C.ink);shape(blob([[-22,-52],[-32,-80],[-12,-104],[0,-128],[12,-104],[32,-80],[22,-52]],91,.5),C.tealL,5);ink(curve([[-20,-58],[4,-104]],92,.4),4,C.cream);ink(curve([[0,-54],[20,-92]],93,.4),4,C.cream)});
   for(let i=0;i<3;i++){const s=sin(t*1.6+i)*12;ink(curve([[-132+i*17,160],[-136+i*17+s*.4,110],[-128+i*17+s,64+i*16]],94+i,.5),9,'#2F8F62')}});
  const rimB=new Path2D();rimB.ellipse(0,-160,120,17,0,PI,PI*2);ink(rimB,14);ink(rimB,9,'#E9FBF6');
  // fish
  const e=sl*sl*(3-2*sl),fat=p.fat||1,r=lerp(.5+sin(t*1.8)*.025-(p.mo?p.mo.o:0)*.08,.05,e),x=lerp(10,-22,e),y=lerp(-172+sin(t*2.6)*4-(fat-1)*26,48+sin(t*1.4)*8,e);
  const K=new Path2D();K.moveTo(-700,-1200);K.lineTo(700,-1200);K.lineTo(700,-420);K.lineTo(128,-160);K.lineTo(-700,-160);K.closePath();K.addPath(P);
  
  G(()=>{ctx.clip(K);if(F[8]>.1&&e<.3)G(()=>{ctx.globalAlpha*=cl(F[8]*3);fin(F[4],F[5],F[6],F[7],340)});
   ctx.translate(x,y);ctx.rotate(r);const z=lerp(1.13,1,fat-1)*lerp(1,.94,e);ctx.scale(z,z);fishy(p,r,-GX,GY);if(e>=.3)G(()=>{ctx.translate(2,16);ctx.rotate(.5+sin(t*2)*.15);shape(blob([[0,-14],[40,-20],[62,-2],[52,16],[2,16]],66),C.tomD,6)})});
  G(()=>{ctx.clip(P);ctx.globalAlpha*=.15;fill(water,'#7CC9C2')});
  G(()=>{ctx.clip(P);ink(curve([[-204,wl+wv],[-100,wl-5-wv*.6],[0,wl+2],[100,wl+6+wv*.6],[204,wl-wv]],98,.4),6,'#E9FBF6');for(let i=0;i<5;i++){const u=((t*.35+hash(i,9))%1),q=5+hash(i,8)*6;ctx.globalAlpha=.8*(1-u*.4);ink(ell(-60+hash(i,7)*150+sin(t*3+i)*6,150-u*235,q,q,0,0),3.5,'#E9FBF6')}});
  G(()=>{ctx.globalAlpha*=.75;ink(curve([[-160,-72],[-178,-4],[-156,72]],99,.5),13,'#FFFFFF');ink(curve([[-138,104],[-126,118]],100,.5),12,'#FFFFFF')});
  G(()=>{ctx.translate(-3,-2);ink(P,6)});const rim=new Path2D();rim.ellipse(0,-160,120,17,0,0,PI);ink(rim,16);ink(rim,9,'#E9FBF6');
  if(e<.3){tear(p,-34,-176,56,345,.85);
   if(p.hold)G(()=>{ctx.translate(F[9],F[10]);ctx.scale(-1,1);heldProp(p,.74)});
   fin(F[0],F[1],F[2],F[3],341,wt(p,'point'))}
 });
 // cart
 const bd=poly([[-178,-96],[178,-96],[166,-52],[-166,-52]],300,.8);shape(bd,C.wood,6);ink(curve([[-160,-74],[160,-74]],301,.6),8,C.yel);
 shape(ell(176,-74,15,17,302,.4),C.yel,5,2,-2);
 for(const x of[-106,106])wheel(x,-37,37,ph*1.3,304+x);
 }};

/* ================= MYSH ================= */
ACTORS.mysh={h:250,w:180,head:[4,-160],draw(p){prep(p);const t=T,m=p.m,s=m.smile;G(()=>{ctx.scale(.9,.9);ctx.translate(0,-186);
 const bob=bobOf(p,9),sh=p.rumble*sin(t*47)*4,sl=p.sleep||0,br=sin(t*3)*1.5;
 G(()=>{ctx.translate(0,bob);const tw=sin(t*2.6)*10,tl=curve([[-28,146],[-72,160],[-98,128+tw*.4],[-84,90],[-104-tw*.3,60+tw]],170);ink(tl,15);ink(tl,7,C.pink)});
 for(const sd of[-1,1]){const[a,b,r]=step(p,sd,14,18);const L=curve([[sd*24,140+bob],[sd*26+a,174+b]],171+sd);ink(L,26);ink(L,16,GREY);foot(sd*28-2+a,186+b,r,C.pink,173+sd,.38)}
 ctx.translate(0,bob);
 const b=blob([[0,44],[-38,52],[-54-br+sh,124],[-34,158],[0,164],[34,158],[54+br+sh,124],[38,52]],140);shape(b,GREY,6);fill(ell(4+sh,118,29,34,139,.6),'#F3E6CC');tummy(p,118,34);
 const H=hnd(p,{phone:{R:[.85,-.34,0]},cover:{L:[.14,-.1,0],R:[.22,-.1,0]},hips:{L:[.2,0,0],R:[.2,0,0]},wave:{R:[.3,-.12,0]},raise:{L:[.35,0,0],R:[.35,0,0]},eat:{R:[.12,.1,0]},hold:{R:[.25,-.02,0]}});
 G(()=>{ctx.translate(0,br+sl*8);ctx.rotate(sin(t*1.3)*.02+sl*.1+CF*.12);
  const ea=cl(-s)*.34-SU*.12;
  for(const sd of[-1,1])G(()=>{ctx.translate(sd*44,-20);ctx.rotate(sd*(ea+max(0,sin(t*1.1+sd)-.95)*5*sin(t*34)));shape(ell(sd*16,-30,40,42,141+sd),GREY,6);fill(ell(sd*16,-28,25,27,143+sd),C.pink)});
  const h=blob([[0,-56],[-50,-34],[-62,10],[-32,48],[0,58],[32,48],[62,10],[50,-34]],145);shape(h,GREY,6);speck(h,.14);
  ctx.translate(3+GX*3,GY*2);
  if(m.cheek>.02)G(()=>{ctx.globalAlpha*=m.cheek*.6;fill(ell(-42,20,13,9,154,.4),C.tom);fill(ell(42,20,13,9,155,.4),C.tom)});
  const bk=shut(p,8),wide=cl((.25-m.pw)/.06)*cl(m.brow),lk=loveK(m);
  for(const sd of[-1,1]){G(()=>{ctx.translate(sd*24,-10);
   if(bk>.8){ink(curve([[-12,0],[0,7],[12,0]],149+sd,.4),5);return}
   const R=lerp(15,20,max(wide,lk*.6)),e=ell(0,0,R,R*1.14,146+sd,.4);fill(e,wide>.05?C.cream:C.ink);
   G(()=>{ctx.clip(ell(0,0,R+1.6,R*1.14+1.6,146+sd,.4));const q=lerp(1,.42,wide);if(lk<1)fill(ell(GX*(3+wide*5),GY*(2+wide*5),R*q,R*1.14*q,157+sd,.2),C.ink);
    if(lk>0){const k=.29*lk*(1+.07*sin(t*9));fill(e,C.cream);G(()=>{ctx.scale(k,k);fill(heartP(158),C.tom)})}
    else if(wide<.6)fill(ell(-4+GX*4,-5+GY*3,4.4,5.4,0,0),C.cream);
    ctx.rotate(m.lidA*sd*1.2);const l=cl((m.lid-.3)*1.35+abs(m.lidA)*.45*(1-lk)-AS*sd*.1),y=-R*1.2+(l+(1-l)*bk)*R*2.4;if(l>.06||bk>0){ctx.fillStyle=GREY;ctx.fillRect(-R*2,-R*3,R*4,R*3+y);ink(curve([[-R*1.4,y],[R*1.4,y]],159+sd,.3),4.5)}});
   if(wide>.05||lk>0)ink(e,4)});
   brow(p,sd*25,-33,11,sd,160+sd,5.5,11);
   for(let i=0;i<2;i++)ink(curve([[sd*26,25+i*7],[sd*80,17+i*19+sin(t*5+i)*2]],148+i+sd,.6),3)}
  fill(ell(0,18,9,7,150,.3),C.tom);
  const mo=p.mo||{o:0,w:.5,r:0},op=opn(p);
  if(op<.06){const u=s>0?33-s*4:33-s*9,v=s>0?35+s*6:35+s*3,z=sin(t*31);if(SC>.4)ink(curve([[-15,37+z],[-7,32-z],[0,37+z],[7,32-z],[15,37+z]],151,.4),4.5);else ink(curve([[-18,u-1+AS*3],[-9,lerp(u,v,.8)],[0,v],[9,lerp(u,v,.8)],[18,u-1-AS*5]],151,.4),5);if(s>.6){const q=rr(-5,v-1,10,9,2);fill(q,C.cream);ink(q,2.5)}}
  else{const w=lerp(11+mo.w*9,8,max(mo.r,SU*.9)),h=8+op*25,c=30-s*4,e=blob([[0,31],[-w,c+4],[-w*.75,30+h*.75],[0,31+h],[w*.75,30+h*.75],[w,c+4]],152,.5);fill(e,C.maroon);G(()=>{ctx.clip(e);fill(ell(0,33+h,w*.8,h*.4,156,.3),C.tom);if(s>-.3)fill(rr(-5,26,10,11,2),C.cream)});ink(e,4)}
  tear(p,-34,8,34,153,.55)});
 const L=72,sx=34,sy=76,pt=wt(p,'point');
 for(const sd of[-1,1]){const h=sd<0?H.L:H.R,hx=sd*(sx+h[0]*L),hy=sy+h[1]*L,a=arm(sd,sd*sx,sy,hx,hy,L,17,GREY,180+sd,8);melt(sd*(sx-4),sy,15,13,GREY,183+sd);
  if(sd>0&&p.hold)G(()=>{ctx.translate(hx,hy);heldProp(p,.5)});
  paw(hx,hy,185+sd,a+(wt(p,'wave')>0?h[2]*.5:0),C.pink,{s:.36,pt:sd>0&&!p.hold?pt:0})}
 })}};

/* ================= SHARIK ================= */
ACTORS.sharik={h:620,w:380,head:[14,-448],draw(p){prep(p);const t=T,m=p.m,s=m.smile,BR=C.crust,DK=C.wood;G(()=>{
 const bob=bobOf(p,20),sh=p.rumble*sin(t*47)*6,sl=p.sleep||0,br=sin(t*2.6)*3,up=cl(s*.5+.6);
 // tail
 G(()=>{ctx.translate(-70,-140+bob);ctx.rotate(lerp(-1.4,-.42,up)+sin(t*12)*lerp(.02,.34,cl(s*.7+.3))*(1-sl));const tl=curve([[0,0],[-56,-22],[-84,-84],[-70,-146]],401);ink(tl,50);ink(tl,38,BR);ink(curve([[-82,-112],[-70,-146]],402),38,C.cream)});
 for(const sd of[-1,1]){const[a,b,r]=step(p,sd,34,50),fx=sd*56+a,L=curve([[sd*54,-160+bob],[sd*56+a*.5,-90+(bob+b)*.5],[fx-2,-32+b]],403+sd);G(()=>{ctx.translate(3,-2);ink(L,60)});ink(L,48,sd<0?DK:BR);foot(fx,b,r,C.cream,406+sd,.8)}
 ctx.translate(0,bob);ctx.rotate(sin(p.walk)*.035*p.wk);
 const b=blob([[0,-362],[-70,-348],[-100-br,-262+0],[-112-br+sh,-170],[-74,-100],[0,-86],[74,-100],[112+br+sh,-170],[100+br,-262],[70,-348]],410);shape(b,BR,7);speck(b);
 G(()=>{ctx.clip(b);fill(ell(-92,-190,52,74,411),DK)});
 fill(blob([[4,-352],[-58,-330],[-66,-272],[-46,-262],[-56+sh,-200],[-40+sh,-124],[6,-104],[52+sh,-124],[66+sh,-200],[56,-262],[74,-272],[64,-330]],412),C.cream);
 for(const[x,y]of[[-18,-262],[22,-254],[2,-232]])ink(curve([[x-9,y-8],[x,y+6],[x+9,y-8]],x+420),5,'#DDBE8C');
 tummy(p,-170,56);
 const H=hnd(p,{phone:{R:[.52,-.16,0]},cover:{L:[.12,.03,0],R:[.28,.03,0]},clap:{L:[.14,0,0],R:[.2,0,0]},hips:{L:[.2,0,0],R:[.2,0,0]},eat:{R:[.12,.02,0]}});
 // head
 G(()=>{ctx.translate(8,-446+br+sl*20-(p.mo?p.mo.o:0)*6);ctx.rotate(sin(t*1.1)*.018+sl*.1+CF*.1);
  
  const ea=cl(m.brow-.5)*.75-cl(-s)*.12+(1-cl(m.brow))*0;
  const ear=(sd,c,id)=>G(()=>{ctx.translate(sd>0?100:-90,-74);ctx.rotate(-sd*(ea+.04*sin(t*2.2+sd)+(sd>0?.12:0)+max(0,sin(t*.8+sd)-.96)*6*sin(t*26)+bobOf(p,.35)*-1));shape(blob([[-sd*26,-26],[sd*30,-30],[sd*66,14],[sd*72,84],[sd*46,134],[sd*16,112],[sd*4,50],[-sd*18,18]],id),c,6)});
  const hd=blob([[0,-118],[-66,-110],[-110,-62],[-120,10],[-100,74],[-46,108],[8,114],[60,106],[106,70],[120,6],[110,-62],[66,-110]],414);shape(hd,BR,7);speck(hd);
  G(()=>{ctx.clip(hd);fill(ell(-58,-38,72,66,415),DK);fill(blob([[0,-130],[30,-126],[34,-60],[44,0],[-8,0],[2,-60]],416),C.cream)});
  ear(-1,DK,417);ear(1,BR,418);
  shape(blob([[-24,-106],[-28,-132],[-4,-152],[32,-150],[52,-134],[28,-133],[43,-118],[20,-118],[24,-102],[0,-96]],413),C.cream,6);
  ctx.translate(12+GX*7,GY*5);
  const op=opn(p);
  cheeks(p,-82,84,0,38,24,15,419);
  const mz=blob([[4,-14],[-54,10],[-76,48],[-56,90],[4,100+op*38],[64,90],[84,48],[62,10]],421);shape(mz,C.cream,5,2,-2);
  for(const[x,y]of[[-44,50],[-34,66],[52,50],[44,66]])fill(ell(x,y,4,4,x+430,.2),'#C99B62');
  G(()=>{ctx.translate(4,48);const k=cl((s-.05)*1.6)*(1-sl)*(p.hold&&wt(p,'eat')>0?0:1),f=sin(t*11)*3;
   if(op<.06&&k>.05)G(()=>{ctx.translate(24,14);ctx.scale(k,k);shape(blob([[-17,-8],[17,-8],[20,24+f],[4,46+f],[-15,30+f]],422,.6),'#F2788A',5,2,-2);ink(curve([[2,-2],[3,24+f]],423,.4),4,C.tomD)});
   mouth(p,{k:.92,fangs:0,soft:1})});
  shape(blob([[-28,-14],[4,-24],[36,-14],[24,12],[4,22],[-16,12]],424,.6),C.ink,0);fill(ell(-6,-10,9,5,425,.3),'#8C93A8');
  eye(p,-44,-46,31,35,-1,426,DK,{seed:4});eye(p,54,-46,28,34,1,436,BR,{seed:4});
  brow(p,-46,-88,24,-1,446,11,17);brow(p,56,-88,22,1,447,11,17);
  tear(p,-66,-2,64,448)});
 const L=215,sx=76,sy=-312,pt=wt(p,'point');
 for(const sd of[-1,1]){const h=sd<0?H.L:H.R,hx=sd*(sx+h[0]*L),hy=sy+h[1]*L,c=sd<0?DK:BR,a=arm(sd,sd*sx,sy,hx,hy,L,42,c,450+sd);
  if(sd>0&&p.hold)G(()=>{ctx.translate(hx,hy);ctx.rotate(h[2]*.15);heldProp(p,1)});
  paw(hx,hy,453+sd,a+(wt(p,'wave')>0?h[2]*.5:0),C.cream,{s:.8,palm:sd>0&&(p.hold||pt>.3)?0:max(palmUp(a),wt(p,'shrug')),pt:sd>0&&!p.hold?pt:0})}
 // collar over the arms' roots
 G(()=>{const c=curve([[-62,-344],[-30,-326],[8,-322],[44,-326],[72,-342]],460);G(()=>{ctx.translate(2,-2);ink(c,32)});ink(c,21,C.tom);shape(ell(12,-298,18,19,461,.4),C.yel,5,2,-2);fill(ell(12,-298,5,5,462,.2),C.ink)});
 })}};

/* ================= GOSHA ================= */
const feather=(x,y,a,l,w,c,id)=>G(()=>{ctx.translate(x,y);ctx.rotate(a);shape(blob([[-w*.5,0],[-w,l*.5],[-w*.55,l*.9],[0,l],[w*.55,l*.9],[w,l*.5],[w*.5,0]],id,.6),c,5,2,-2)});
ACTORS.gosha={h:420,w:300,head:[26,-296],draw(p){prep(p);const t=T,m=p.m,s=m.smile;G(()=>{
 const bob=bobOf(p,16),sh=p.rumble*sin(t*47)*5,sl=p.sleep||0,br=sin(t*2.8)*2;
 // tail feathers
 G(()=>{ctx.translate(-34,-96+bob);ctx.rotate(sin(t*1.9)*.04+s*.05);feather(-6,0,1.02,124,15,C.blue,501);feather(0,4,.78,118,15,C.yel,502);feather(6,10,.54,104,15,C.tom,503)});
 for(const sd of[-1,1]){const[a,b,r]=step(p,sd,22,32);const x=sd*34+a;const L=curve([[sd*32,-70+bob],[x,-14+b]],505+sd);ink(L,22);ink(L,12,C.crust);G(()=>{ctx.translate(x,b);ctx.rotate(r);const f=blob([[-34,-3],[-30,-15],[-10,-14],[2,-28],[16,-16],[40,-16],[46,-4],[20,0],[4,-2],[-12,1]],508+sd,.6);shape(f,C.crust,5,2,-2)})}
 ctx.translate(0,bob);ctx.rotate(sin(p.walk)*.05*p.wk);
 const b=blob([[0,-268],[-56,-252],[-84-br,-178],[-82-br+sh,-104],[-42,-54],[4,-46],[50,-58],[86+br+sh,-110],[86+br,-184],[56,-252]],510);shape(b,LEAF,6);speck(b);
 fill(blob([[14,-246],[-30,-222],[-44+sh,-140],[-22+sh,-78],[14,-64],[52+sh,-82],[70+sh,-140],[58,-222]],511),C.green);
 for(const[x,y]of[[-10,-170],[26,-176],[8,-146],[42,-146],[24,-118],[-12,-122]])ink(curve([[x-9,y-5],[x,y+6],[x+9,y-5]],x+y+520,.5),4.5,'#93B23F');
 tummy(p,-130,42);
 const H=hnd(p,{phone:{L:[-.06,-1.5,0],R:[.28,1.43,0]},cover:{L:[-.3,.12,0],R:[.62,.1,0]},hips:{L:[.24,0,0],R:[.24,0,0]},wave:{R:[.2,-.05,0]},raise:{L:[.2,0,0],R:[.2,0,0]},hold:{R:[.12,0,0]},eat:{R:[.55,-.06,0]},chest:{R:[-.1,.04,0]}});
 const L=132,sx=66,sy=-222,pt=wt(p,'point'),wing=sd=>{const h=sd<0?H.L:H.R,hx=sd*(sx+h[0]*L),hy=sy+h[1]*L,d=Math.hypot(h[0],h[1])*L,
   // same elbow as arm() in spirit: enough to aim the feathers
   a=Math.atan2(hy-sy,hx-sd*sx)-PI/2,open=cl((.8-h[1])/.6)*cl(h[0]*3),q=sd>0&&!p.hold?pt:0;
  for(const[u,l,c,i]of[[.42,60,LEAF,0],[.66,64,C.tealL,1],[.88,60,LEAF,2]])if(open>.05)feather(lerp(sd*sx,hx,u),lerp(sy,hy,u)+6*open,a+sd*(1.25-i*.28)*open,l*(.45+.55*open),15,c,588+i*3+sd);
  const pf=wt(p,'phone')>.5?-1:1;if(sd===pf&&p.hold)G(()=>{ctx.translate(hx,hy);heldProp(p,.78)});
  const tips=b=>G(()=>{ctx.translate(hx,hy);ctx.rotate(b);feather(sd*12,-10,-sd*(.52-q*.1),54*(1-q*.2),15,C.tom,530+sd);feather(-sd*12,-10,sd*(.46-q*.1),52*(1-q*.2),15,C.blue,533+sd);feather(0,-10,0,64+q*26,16,C.yel,536+sd)});
  if(!(p.hold&&sd===pf))tips(a+(d<L*.8?sd*.5:0)+(wt(p,'wave')>0?h[2]*.5:0));
  const b=arm(sd,sd*sx,sy,hx,hy,L,36,LEAFD,540+sd,11);if(p.hold&&sd===pf)tips(b)};
 const back=H.R[1]>.3;wing(-1);if(back)wing(1);
 // head
 const hy=-304+br+sl*14-(p.mo?p.mo.o:0)*9;
 G(()=>{ctx.translate(0,hy);ctx.rotate(sin(t*1.4)*.025+sl*.12+CF*.12);
  const cr=-.15+cl(m.brow-.3)*.28-cl(-s)*.38+sin(t*2.3)*.03;
  G(()=>{ctx.translate(-16,-66);ctx.rotate(PI+cr-.45);feather(12,0,-.62,62,12,C.tom,550);feather(-8,0,.42,58,12,C.tom,551);feather(2,0,-.1,74,14,C.yel,552)});
  const hd=blob([[4,-86],[-50,-76],[-86,-30],[-84,28],[-50,66],[4,76],[54,64],[84,26],[84,-30],[54,-74]],553);shape(hd,LEAF,6);speck(hd);
  G(()=>{ctx.clip(hd);fill(ell(30,-84,62,34,554),C.yel)});
  fill(ell(-46,30,20,15,555,.6),m.cheek>.4?'#FF6A4A':C.tom);
  ctx.translate(GX*5,GY*4);
  eye(p,-20,-28,31,34,-1,563,LEAF,{seed:5});eye(p,52,-44,22,28,1,573,C.yel,{seed:5,w:5.5});
  // beak: lower jaw swings open
  const op=min(1,opn(p)*(1+SU*.5));const o=op*(1-(p.mo?p.mo.r:0)*.25);
  if(o>.04){const M=blob([[22,16],[60,10],[104,14],[98,34+o*42],[66,38+o*44],[26,34+o*12]],556,.6);fill(M,C.maroon);G(()=>{ctx.clip(M);fill(ell(78,36+o*34,24,15,557,.4),C.tom)});ink(M,5)}
  G(()=>{ctx.translate(18,22);ctx.rotate(o*.8);shape(blob([[-4,-4],[30,4],[66,-2],[78,8],[62,28],[30,32],[2,18]],558,.7),C.wall2,5.5,3,-2)});
  shape(blob([[10,10],[18,-12],[46,-26],[88,-24],[118,0],[120,38],[106,58],[96,32],[66,22],[34,26],[16,24]],559,.8),C.yel,6);
  fill(ell(44,-6,6,4,560,.2),C.wood);ink(curve([[68,-14],[92,-4],[103,16]],561,.5),5,'#FFF1B8');
  ink(curve([[26,23],[10,21-s*4],[-6,20-s*16]],562,.5),6);
  brow(p,-22,-69,23,-1,583,9.5,13);brow(p,55,-78,15,1,584,9.5,10);
  tear(p,-34,8,44,585,.8)});
 if(!back)wing(1);
 })}};

/* ================= MISHA ================= */
ACTORS.misha={h:860,w:560,head:[12,-690],draw(p){prep(p);const t=T,m=p.m,s=m.smile;G(()=>{
 const bob=bobOf(p,18),sh=p.rumble*sin(t*47)*9,sl=p.sleep||0,br=sin(t*1.6)*5;
 for(const sd of[-1,1]){const[a,b,r]=step(p,sd,40,54),fx=sd*112+a,L=curve([[sd*108,-210+bob],[sd*110+a*.5,-130+(bob+b)*.5],[fx-2,-76+b]],601+sd);G(()=>{ctx.translate(3,-2);ink(L,138)});ink(L,125,FUR);
  foot(fx-4,b,r,FURD,604+sd,1.2,C.ink)}
 ctx.translate(0,bob);ctx.rotate(sin(p.walk)*.028*p.wk);
 const b=blob([[0,-640],[-110,-622],[-196,-530],[-232-br,-400],[-238-br+sh,-270],[-176,-158],[0,-128],[176,-158],[238+br+sh,-270],[232+br,-400],[196,-530],[110,-622]],610);shape(b,FUR,8);speck(b,.2);
 fill(blob([[6,-520],[-88,-478],[-142+sh,-360],[-136+sh,-240],[-70,-172],[6,-160],[82,-172],[148+sh,-240],[154+sh,-360],[100,-478]],611),FURL);
 for(const[x,y]of[[-40,-330],[46,-340],[4,-296],[-14,-240],[60,-250]])ink(curve([[x-13,y-8],[x,y+9],[x+13,y-8]],x+620),6,'#A46A38');
 tummy(p,-300,120);
 const H=hnd(p,{phone:{R:[.2,-.08,0]},cover:{L:[-.02,0,0],R:[.06,0,0]},hips:{L:[.14,0,0],R:[.14,0,0]},chest:{R:[-.06,0,0]},point:{R:[.17,.04,0]},eat:{R:[-.02,.08,0]}});
 // head
 G(()=>{ctx.translate(10,-700+br*.7+sl*26-(p.mo?p.mo.o:0)*6);ctx.rotate(sin(t*.8)*.014+sl*.08+CF*.06);
  const ea=cl(-s)*.18;
  for(const sd of[-1,1])G(()=>{ctx.translate(sd*100,-88);ctx.rotate(sd*(ea+max(0,sin(t*.7+sd)-.96)*4*sin(t*24)));shape(ell(sd*8,-20,41,42,630+sd),FUR,7);fill(ell(sd*8,-15,23,24,633+sd),C.pink)});
  const hd=blob([[0,-128],[-76,-118],[-132,-64],[-148,10],[-124,78],[-60,114],[0,120],[60,114],[124,78],[148,10],[132,-64],[76,-118]],636);shape(hd,FUR,8);speck(hd,.2);
  for(const x of[-14,14])ink(curve([[x,-122],[x*.6,-96]],x+640,.5),8,FURD);
  ctx.translate(12+GX*6,GY*5);
  if(m.cheek>.02||1)G(()=>{ctx.globalAlpha*=.28+m.cheek*.5;fill(ell(-92,34,27,17,642),C.tom);fill(ell(92,34,27,17,643),C.tom)});
  const op=opn(p);
  fill(blob([[0,-14],[-56,4],[-82,46],[-62,90],[0,100+op*36],[62,90],[82,46],[56,4]],644),MUZ);
  G(()=>{ctx.translate(0,48);mouth(p,{k:.95,fangs:0,soft:1})});
  shape(blob([[-34,-8],[0,-18],[34,-8],[22,20],[0,28],[-22,20]],645,.6),C.ink,0);fill(ell(-10,-6,10,5,646,.3),'#8C93A8');
  eye(p,-58,-34,27,31,-1,647,FUR,{seed:6,pk:1.22});eye(p,58,-34,26,31,1,657,FUR,{seed:6,pk:1.22});
  brow(p,-60,-76,27,-1,667,14,17,'#43200F');brow(p,60,-76,26,1,668,14,17,'#43200F');
  tear(p,-80,6,70,669,1.1)});
 // scarf
 G(()=>{const sw=sin(t*1.5)*5+sin(p.walk)*10*p.wk;shape(blob([[-92,-590],[-34,-578],[-30+sw*.4,-500],[-34+sw,-424],[-96+sw,-428],[-98+sw*.4,-510]],670),C.tealL,7);for(const y of[-452,-486])ink(curve([[-94+sw*.8,y],[-38+sw*.8,y+3]],y,.6),9,C.cream);
  for(const x of[-86,-65,-44])ink(curve([[x+sw,-426],[x+sw*1.2,-404]],x+700,.5),8);
  const c=blob([[-142,-628],[-80,-600],[0,-588],[84,-600],[148,-628],[158,-588],[92,-548],[0,-534],[-88,-548],[-154,-588]],671);shape(c,C.teal,7);for(const x of[-96,-30,40,106])ink(curve([[x-4,-600+abs(x)*-.1],[x+8,-552-abs(x)*.12]],x+710,.6),9,C.cream)});
 const L=300,sx=166,sy=-512,pt=wt(p,'point');
 for(const sd of[-1,1]){const h=sd<0?H.L:H.R,hx=sd*(sx+h[0]*L*.84),hy=sy+h[1]*L,a=arm(sd,sd*sx,sy,hx,hy,L,90,FUR,680+sd,14);melt(sd*(sx-22),sy+4,48,52,FUR,683+sd);
  if(sd>0&&p.hold)G(()=>{ctx.translate(hx,hy);ctx.rotate(h[2]*.15);heldProp(p,1.2)});
  paw(hx,hy,686+sd,a+(wt(p,'wave')>0?h[2]*.5:0),FURD,{s:1.2,palm:sd>0&&(p.hold||pt>.3)?0:max(palmUp(a),wt(p,'shrug')),pt:sd>0&&!p.hold?pt:0,pad:MUZ})}
 })}};
})();
