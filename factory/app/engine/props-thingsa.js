/* PROPS, group "thingsa": papers, signs, boxes, treasures, instruments. Origin = bottom centre, y goes up into the negative. */
(()=>{
const LF='#2F8F62',LD='#1F6B4B',GR='#5FB56A',SKY='#BFE0E6',WHT='#FFFAEE',STEEL='#E9EEF0',steelD='#9DB0B8',cob='#3F68A6',kraft='#CF9458',kraftL='#E3B27B',kraftD='#A86F3C',woodD='#73371C',lite='#FFF3B8',DK='#2C3557',OR='#EE8A33',SK='#F3BC93';
// --- tiny drawing kit (same as props-home.js)
const rp=(pts,r=8,id=1,a=.6)=>{const p=jit(pts,id,a),n=p.length,P=new Path2D(),m=(u,v)=>[(u[0]+v[0])/2,(u[1]+v[1])/2];P.moveTo(...m(p[n-1],p[0]));
 for(let i=0;i<n;i++){const a=p[(i-1+n)%n],b=p[i],c=p[(i+1)%n],q=m(b,c),ax=a[0]-b[0],ay=a[1]-b[1],cx=c[0]-b[0],cy=c[1]-b[1],la=Math.hypot(ax,ay)||1,lc=Math.hypot(cx,cy)||1;
  const t=Math.tan(Math.acos(cl((ax*cx+ay*cy)/(la*lc),-1,1))/2);P.arcTo(b[0],b[1],c[0],c[1],Math.min(r,t*Math.min(la,lc)*.47));P.lineTo(q[0],q[1])}P.closePath();return P};
const bx=(x0,y0,x1,y1,r=8,id=1,a=.6)=>rp([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],r,id,a);
const B=(p,id=1,a=.6)=>blob(p,id,a),E=(x,y,rx,ry,id=1,a=.4)=>ell(x,y,rx,ry,id,a);
const L=(pts,w=5,c=C.ink,id=1)=>ink(curve(pts,id,.4),w,c);
const segs=a=>{const P=new Path2D();for(const s of a){P.moveTo(s[0],s[1]);P.lineTo(s[2],s[3])}return P};
const zig=a=>{const P=new Path2D();a.forEach((p,i)=>i?P.lineTo(...p):P.moveTo(...p));return P};
const un=(...a)=>{const P=new Path2D();for(const q of a)P.addPath(q);return P};
const dots=(a,r)=>{const P=new Path2D();for(const [x,y,q] of a){const k=q||r;P.moveTo(x+k,y);P.arc(x,y,k,0,6.2832)}return P};
const tubes=(list,w,c,o=10)=>{G(()=>{ctx.translate(3,-2);for(const P of list)ink(P,w+o)});for(const P of list)ink(P,w,c)};
const tube=(pts,w,c,id=1)=>tubes([curve(pts,id,.4)],w,c);
const pat=(P,c,f,w=6,dx=4,dy=-3)=>{fill(P,c);G(()=>{ctx.clip(P);f()});if(w)G(()=>{ctx.translate(dx,dy);ink(P,w)})};
const S2=(P,c,w=5)=>shape(P,c,w,3,-2);
const dela=(s,x,y,px,c=C.ink,max=1e4)=>{ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle=c;ctx.font=`400 ${px}px Dela`;const w=ctx.measureText(s).width;if(w>max){px*=max/w;y-=(1-max/w)*px*.36;ctx.font=`400 ${px}px Dela`}ctx.fillText(s,x,y)};
const at=(x,y,r,f,s=1)=>G(()=>{ctx.translate(x,y);if(r)ctx.rotate(r);if(s!==1)ctx.scale(s,s);f()});
const row=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const euroP=(x,y,s)=>{if(RU())return rubP(x,y,s);const P=new Path2D();P.arc(x+s*.18,y,s*.82,.82,5.46);P.moveTo(x-s*.98,y-s*.24);P.lineTo(x+s*.34,y-s*.24);P.moveTo(x-s*.98,y+s*.24);P.lineTo(x+s*.26,y+s*.24);return P};
const heartP=(x,y,s,id=1)=>B([[0,-14],[-14,-26],[-29,-15],[-25,6],[0,28],[25,6],[29,-15],[14,-26]].map(([a,b])=>[x+a*s,y+b*s]),id,.4);
const star5=(x,y,R,q=.46,r=0)=>row(10,i=>{const u=-Math.PI/2+i*Math.PI/5+r,k=i%2?R*q:R;return[x+Math.cos(u)*k,y+Math.sin(u)*k]});
const tick=(x,y,s)=>zig([[x-s*.62,y-s*.02],[x-s*.14,y+s*.5],[x+s*.86,y-s*.82]]);
/* four-point gleam that breathes */
const gleam=(l,c=WHT)=>{const P=new Path2D();for(const [x,y,r,k=0] of l){const s=r*(.78+.22*Math.sin(T*3+k*2.1+1.2)),q=s*.16;P.moveTo(x,y-s);P.quadraticCurveTo(x+q,y-q,x+s,y);P.quadraticCurveTo(x+q,y+q,x,y+s);P.quadraticCurveTo(x-q,y+q,x-s,y);P.quadraticCurveTo(x-q,y-q,x,y-s);P.closePath()}ink(P,8);fill(P,c)};
const tuft=(l,c=LF,id=1)=>{for(const [x,s,k] of l)shape(poly([[x-26*s,0],[x-32*s,-24*s],[x-14*s,-12*s],[x-8*s,-40*s],[x+4*s,-14*s],[x+20*s,-34*s],[x+18*s,-10*s],[x+34*s,-20*s],[x+28*s,0]],id+x,.4),k||c,5,2,-2)};

// ================= LIGHT, FILM, PHOTO =================
PROPS.lightbulb={w:290,h:342,grip:[0,-44],d(o){const f=.5+.5*Math.sin(T*2.6);
 G(()=>{ctx.globalAlpha*=.5+.12*f;fill(E(0,-198,116+f*4,114+f*4,1,1),lite)});
 const ry=row(9,i=>{const a=Math.PI*(1+(i-1)/7*1)+(0),b=a,k=i%2?0:8,r0=106,r1=126+k+f*4;return[Math.cos(b)*r0,-200+Math.sin(b)*r0,Math.cos(b)*r1,-200+Math.sin(b)*r1]});
 const R=segs(ry);G(()=>{ctx.translate(2,-2);ink(R,17)});ink(R,8,C.yel);
 S2(bx(-17,-30,17,-4,8,3),C.ink,0);
 const g=B([[-32,-92],[-40,-120],[-72,-158],[-82,-206],[-60,-258],[0,-282],[60,-258],[82,-206],[72,-158],[40,-120],[32,-92],[0,-86]],4);
 pat(g,C.yel,()=>{fill(E(-6,-206,58,58,5),lite)},7);
 L([[-13,-94],[-20,-150],[-28,-190],[-14,-206],[-6,-184],[0,-204],[6,-184],[14,-206],[28,-190],[20,-150],[13,-94]],5.5,C.tom,6);
 const s=bx(-36,-98,36,-22,10,7);pat(s,STEEL,()=>{ctx.fillStyle=steelD;ctx.fillRect(14,-110,40,100);ink(segs([[-44,-66,46,-78],[-44,-42,46,-54]]),6)},6,3,-2);
 L([[-62,-214],[-56,-238],[-40,-254]],9,WHT,8)}};

PROPS.clapper={w:290,h:290,grip:[0,-60],d(o){const u=T%3.2,k=pulse(u,2.3,2.52,.08),a=.36*(1-k);at(-6,0,-.03,()=>{
 const st=(y0,y1,s)=>{const P=new Path2D();for(let i=-1;i<5;i++){const x=-124+i*62;P.moveTo(x,y1);P.lineTo(x+31,y1);P.lineTo(x+31+s*26,y0);P.lineTo(x+s*26,y0);P.closePath()}return P};
 shape(bx(-124,-164,124,-6,9,20),DK,7);
 ink(segs([[-108,-108,110,-108],[-108,-58,110,-58],[-34,-58,-34,-20],[44,-58,44,-20]]),4.5,C.cream);
 /* chalk marks: a reel, a star, how many takes it needed */
 G(()=>{ink(E(-84,-83,16,16,21),4.5,C.cream);fill(dots(row(5,i=>[-84+Math.cos(i*1.257)*8.5,-83+Math.sin(i*1.257)*8.5]),2.8),C.cream)});
 ink(segs([[-50,-83,4,-83],[20,-83,92,-83]]),6,C.yel);ink(segs([[-94,-46,-94,-28],[-82,-46,-82,-28],[-70,-46,-70,-28],[-58,-46,-58,-28],[-104,-32,-46,-42]]),4,C.cream);
 fill(poly(star5(5,-37,15),22,.2),C.yel);ink(heartP(78,-38,.42,23),4,C.pink);
 pat(bx(-124,-164,124,-126,5,24),C.cream,()=>fill(st(-166,-122,-1),C.ink),6);
 at(-116,-166,-a,()=>{pat(bx(-8,-38,240,-2,5,25),C.cream,()=>{ctx.translate(116,166);fill(st(-206,-166,1),C.ink)},6)});
 S2(E(-112,-164,15,15,26),C.tom);
 if(k>.4)ink(segs([[136,-176,152,-184],[136,-160,154,-158],[132,-194,142,-208]]),6)})}};

PROPS.photo={w:236,h:276,grip:[0,-24],d(o){at(0,-136,-.07,()=>{
 shape(bx(-102,-126,102,126,6,30),WHT,7);const q=bx(-84,-108,84,60,3,31);
 pat(q,SKY,()=>{fill(E(58,-84,26,26,32),C.yel);fill(B([[-100,30],[-40,6],[20,22],[100,4],[110,80],[-110,80]],33),GR);
  /* her */
  S2(B([[-88,-14],[-84,-60],[-46,-82],[-8,-62],[-2,-14],[-8,24],[-82,24]],34),woodD,5);
  S2(B([[-92,80],[-82,34],[-44,20],[-6,34],[4,80]],35),C.tom,5);S2(E(-42,-16,30,34,36),SK,5);
  fill(B([[-74,-16],[-70,-50],[-40,-60],[-12,-46],[-20,-36],[-46,-40]],37),woodD);
  /* him, half a head taller */
  S2(B([[-2,80],[6,30],[44,14],[84,30],[98,80]],38),C.tealL,5);S2(E(40,-28,31,36,39),'#E5A57C',5);
  fill(B([[8,-34],[6,-62],[36,-76],[70,-64],[74,-34],[64,-46],[40,-50],[18,-46]],40),C.ink);
  fill(B([[10,-14],[24,-8],[40,-12],[56,-8],[71,-14],[62,8],[40,14],[18,8]],41),C.ink);
  const m=x=>{const P=new Path2D();P.moveTo(x-13,0);P.quadraticCurveTo(x,18,x+13,0);P.closePath();return P};
  at(-42,-6,.05,()=>{S2(m(0),WHT,4.5)});at(40,-10,-.05,()=>{fill(m(0),WHT)});
  ink(un(curve([[-60,-20],[-54,-26],[-48,-20]],42,.2),curve([[-36,-20],[-30,-26],[-24,-20]],43,.2),curve([[22,-34],[28,-40],[34,-34]],44,.2),curve([[46,-34],[52,-40],[58,-34]],45,.2)),4.5);
  G(()=>{ctx.globalAlpha*=.5;fill(dots([[-62,-8],[-22,-8],[16,-22],[64,-22]],6),C.tom)})},5,3,-2);
 fill(heartP(0,94,.62,46),C.tom);L([[-60,96],[-46,90],[-34,96]],4,C.blueD,47);L([[34,96],[46,90],[60,96]],4,C.blueD,48);
 at(0,-124,.05,()=>{const t=poly([[-36,-13],[36,-13],[40,-4],[36,13],[-36,13],[-40,4]],49,.4);G(()=>{ctx.globalAlpha*=.92;fill(t,C.yel)});ink(t,4)})})}};

// ================= PAPERS =================
PROPS.folder={w:300,h:270,grip:[0,-40],d(o){
 shape(rp([[-132,-176],[-120,-196],[-52,-196],[-38,-176],[128,-176],[128,-10],[-132,-10]],10,60),C.wall2,7);
 at(-62,-146,-.16,()=>{S2(bx(-62,-92,62,100,3,61),SKY);ink(segs([[-46,-70,30,-70],[-46,-52,46,-52],[-46,-34,46,-34]]),6,C.blueD)});
 at(66,-150,.2,()=>{S2(bx(-58,-88,58,100,3,62),C.pink);ink(segs([[-40,-66,40,-66],[-40,-48,24,-48],[-40,-30,40,-30]]),6,C.tomD)});
 at(4,-150,.02,()=>{const P=rp([[-66,-104],[40,-104],[66,-78],[66,120],[-66,120]],3,63);S2(P,WHT);S2(poly([[40,-104],[40,-78],[66,-78]],64,.3),C.blueL,4.5);
  ink(segs([[-48,-82,18,-82]]),8);fill(un(bx(-48,-44,-32,20,1,65),bx(-24,-60,-8,20,1,66),bx(0,-36,16,20,1,67)),C.tealL);ink(segs([[30,-58,50,-58],[30,-42,50,-42],[30,-26,50,-26]]),5,C.blueD)});
 const f=rp([[-140,-136],[136,-136],[144,-120],[128,-6],[-128,-6],[-146,-120]],12,68);shape(f,C.yel,7);
 L([[-126,-120],[0,-116],[120,-120]],4.5,C.wall2,69);
 S2(bx(-52,-92,52,-44,6,70),C.cream);ink(segs([[-34,-74,34,-74],[-34,-60,14,-60]]),5,C.blueD);
 at(-96,-134,.06,()=>{const P=new Path2D();P.moveTo(-9,24);P.lineTo(-9,-14);P.arc(0,-14,9,Math.PI,0);P.lineTo(9,20);P.arc(2,20,7,0,Math.PI);P.lineTo(-5,-8);ink(P,9);ink(P,4,STEEL)})}};

const penAt=(x,y,r,c,s=1)=>at(x,y,r,()=>{/* tip at the origin, body goes up */
 S2(bx(-9,-172,9,-150,5,80),C.yel);shape(bx(-17,-156,17,-44,9,81),c,6);S2(rp([[-15,-48],[15,-48],[4,-10],[-4,-10]],3,82),STEEL);L([[0,-12],[0,0]],6,C.ink,83);
 fill(bx(-17,-82,17,-70,2,84),C.yel);tube([[15,-146],[26,-140],[26,-100]],6,STEEL,85);L([[-7,-138],[-7,-104]],5,C.blueL,86)},s);

PROPS.contract={w:306,h:302,grip:[-142,-110],d(o){const s=Math.sin(T*5)*1.2;at(-39,0,-.025,()=>{
 S2(bx(-94,-282,110,-10,4,90),C.blueL);const P=rp([[-104,-290],[72,-290],[102,-260],[102,-4],[-104,-4]],4,91);shape(P,WHT,7);S2(poly([[72,-290],[72,-260],[102,-260]],92,.3),C.blueL);
 ink(segs([[-54,-256,38,-256]]),12);
 ink(segs([[-84,-226,82,-226],[-84,-206,82,-206],[-84,-186,40,-186],[-84,-160,82,-160],[-84,-140,82,-140],[-84,-120,10,-120]]),5.5,C.blueD);
 /* one party has already signed: with a paw */
 fill(un(E(-60,-46,12,10,93,.2),dots([[-76,-58],[-66,-68],[-54,-68],[-44,-58]],5.4)),C.tomD);
 ink(segs([[-88,-26,-32,-26],[-12,-26,88,-26]]),5);
 ink(curve([[-8,-44],[4,-74],[14,-82],[12,-52],[2,-36],[24,-62],[30,-40],[40,-56],[44,-38],[54,-58],[60,-40],[74,-48]],94,.4),6,cob)});
 penAt(41+s,-52,.62,C.tom,.98)}};

PROPS.document={w:236,h:300,grip:[-84,-24],d(o){at(0,-146,.03,()=>{
 const P=bx(-108,-140,108,140,5,100);shape(P,C.cream,7);ink(bx(-92,-124,92,124,3,101),4,C.wall2);ink(bx(-85,-117,85,117,2,102),2.5,C.wall2);
 fill(poly([[-92,-124],[-66,-124],[-92,-98]],103,.2),C.wall2);fill(poly([[92,-124],[66,-124],[92,-98]],104,.2),C.wall2);fill(poly([[-92,124],[-66,124],[-92,98]],105,.2),C.wall2);fill(poly([[92,124],[66,124],[92,98]],106,.2),C.wall2);
 /* coat of arms: a shield with a star, laurels left and right */
 for(const s of[-1,1]){L([[s*10,-52],[s*34,-62],[s*42,-92]],4,LD,107+s);fill(un(...[[34,-66,.9],[42,-80,.4],[26,-56,1.3]].map(([x,y,r],i)=>{const Q=new Path2D();Q.ellipse(s*(x+6),y,11,5,s*(-r),0,7);return Q})),LF)}
 S2(B([[-20,-104],[0,-108],[20,-104],[20,-76],[0,-54],[-20,-76]],110),C.tealL,4.5);fill(poly(star5(1,-85,12),111,.2),C.yel);
 ink(segs([[-46,-34,46,-34]]),10);ink(segs([[-66,-10,66,-10],[-66,8,66,8],[-66,26,30,26],[-66,44,10,44],[-66,62,2,62]]),5.5,C.blueD);
 L([[-66,96],[-56,80],[-46,96],[-36,82],[-26,96],[-10,88]],4.5,C.ink,112);
 /* the red stamp */
 at(46,66,-.24,()=>{G(()=>{ctx.globalAlpha*=.94;ink(E(0,0,50,50,113),8,C.tom);ink(E(0,0,33,33,114),4,C.tom);fill(poly(star5(0,1,25,.45),115,.3),C.tom);
  const n=un(...row(16,i=>{const a=i/16*6.283,Q=new Path2D();Q.moveTo(Math.cos(a)*38.5,Math.sin(a)*38.5);Q.lineTo(Math.cos(a)*(i%3?43.5:41),Math.sin(a)*(i%3?43.5:41));return Q}));ink(n,5,C.tom)})})})}};

PROPS.list={w:220,h:310,grip:[30,-18],d(o){at(0,0,.02,()=>{
 S2(bx(-88,-284,98,-6,6,120),C.blueL);const P=rp([[-98,-288],[90,-288],[90,-44],[56,-10],[-98,-10]],6,121);
 pat(P,WHT,()=>{ctx.fillStyle=C.yel;ctx.fillRect(-120,-300,240,46);ink(segs(row(5,i=>[-120,-206+i*48,120,-206+i*48])),2.5,C.blueL)},7);S2(poly([[90,-46],[56,-46],[56,-10]],122,.3),C.yel);
 const h=row(6,i=>-80+i*31);fill(dots(h.map(x=>[x,-270]),6),C.ink);G(()=>{const Q=segs(h.map(x=>[x,-272,x,-298]));ink(Q,11);ink(Q,5,STEEL)});
 const y=i=>-228+i*48,bxs=new Path2D();row(4,i=>bxs.rect(-80,y(i)-13,28,28));fill(bxs,C.cream);G(()=>{ctx.translate(2,-1);ink(bxs,5)});
 const W=[92,64,84,48];ink(segs(row(4,i=>[-34,y(i)+2,-34+W[i],y(i)+2])),8,C.blueD);
 const t=un(...[0,1,2].map(i=>tick(-66,y(i)-3,26)));ink(t,9,C.tom)})}};

const calBase=(c,cd,id)=>{S2(bx(-108,-250,120,-6,8,id),C.blueL);S2(bx(-114,-256,114,-10,8,id+1),C.cream);const P=bx(-122,-262,108,-16,10,id+2);
 pat(P,WHT,()=>{ctx.fillStyle=c;ctx.fillRect(-140,-280,270,84);ctx.fillStyle=cd;ctx.fillRect(-140,-200,270,7)},7);
 for(const x of[-68,56]){fill(E(x,-236,10,10,id+4),cd);tube([[x,-236],[x-3,-262],[x+2,-280]],9,STEEL,id+5)}};
const calNums=(off,n,f)=>{ctx.textAlign='center';ctx.textBaseline='alphabetic';for(let d=1;d<=n;d++){const k=d+off-1,q=k%7;f(d,-99+q*31,-156+Math.floor(k/7)*29.5,q)}};

PROPS.calendar={w:256,h:292,grip:[0,-14],d(o){calBase(C.tom,C.tomD,130);
 /* the month: one cherry branch in flower on the header */
 L([[-30,-222],[0,-232],[26,-226]],5,C.cream,138);fill(dots([[-18,-236],[4,-222],[18,-240]],8),C.cream);fill(dots([[-18,-236],[4,-222],[18,-240]],3),C.yel);
 fill(rr(70,-190,30,158,8),'#FBD9CC');
 ctx.font='800 20px Sh';calNums(1,30,(d,x,y,q)=>{ctx.fillStyle=q>5?C.tom:C.ink;ctx.fillText(d,x,y-6)})}};

PROPS.calendarday={w:256,h:292,grip:[0,-14],d(o){calBase(C.tealL,C.teal,140);
 L([[-26,-230],[-6,-230],[14,-230]],8,C.cream,148);
 ctx.font='800 20px Sh';ctx.fillStyle=C.blue;let X=0,Y=0;calNums(1,30,(d,x,y)=>{if(d===17){X=x;Y=y-14}else if(![9,10,11,16,18,23,24,25].includes(d))ctx.fillText(d,x,y-6)});
 fill(E(X,Y,40,37,149),WHT);ctx.font='800 54px Sh';ctx.fillStyle=C.ink;ctx.fillText(17,X-1,Y+19);
 ink(curve([[X+30,Y-32],[X-8,Y-42],[X-43,Y-18],[X-41,Y+22],[X-4,Y+42],[X+40,Y+26],[X+46,Y-10],[X+18,Y-38],[X-22,Y-40]],150,1),9,C.tom)}};

// ================= SIGNS =================
PROPS.roadsign={w:356,h:410,d(o){
 fill(E(4,-4,74,10,160),'rgba(27,33,56,.16)');
 const p=rp([[-19,-352],[0,-364],[19,-352],[21,-2],[-21,-2]],4,161);pat(p,C.wood,()=>{ctx.fillStyle=woodD;ctx.fillRect(8,-380,30,380)},7);
 const brd=(y,s,c,cd,r,id)=>at(0,y,r,()=>{const P=rp([[-132*s,-44],[108*s,-44],[172*s,0],[108*s,44],[-132*s,44]],5,id);
  pat(P,c,()=>ink(un(curve([[-180,-17],[-40,-21],[60,-14],[180,-19]],id+1,.4),curve([[-180,17],[-60,12],[20,20],[180,14]],id+2,.4)),4.5,cd),7);
  fill(dots([[-8,-24],[8,22]],5.5),C.ink);ink(E(s*80,0,12,7,id+3),4,cd)});
 brd(-280,1,C.cheese,C.wall2,-.05,164);brd(-166,-1,C.crust,C.wood,-.04,170);
 tuft([[-26,1.1],[32,.85]],LF,176);
 /* a sparrow who is not sure either */
 at(2,-362,0,()=>{const k=Math.sin(T*1.7)>.2?1:-1;ctx.scale(1.1*k,1.1);S2(B([[-22,-4],[-26,-20],[-6,-30],[16,-22],[36,-20],[20,-4],[0,0]],178),C.blueD,5);S2(E(-12,-31,14,13,179),C.blueD,4.5);fill(poly([[-24,-36],[-40,-29],[-24,-25]],180,.2),C.yel);fill(E(-15,-33,3.6,3.6,181),C.cream)})}};

PROPS.danger={w:300,h:272,d(o){const k=Math.sin(T*9)*Math.max(0,Math.sin(T*1.4))*.02;at(0,-8,k,()=>{
 const P=rp([[0,-292],[172,8],[-172,8]],34,190,.8);shape(P,C.yel,7);speck(P,.12);
 G(()=>{ctx.translate(1,-2);ink(rp([[0,-246],[133,-15],[-133,-15]],20,191,.6),17)});
 fill(B([[0,-190],[-19,-182],[-20,-150],[-10,-86],[0,-80],[10,-86],[20,-150],[19,-182]],192),C.ink);fill(E(0,-50,17,17,193),C.ink);
 L([[-30,-228],[-44,-204]],8,WHT,194)})}};

PROPS.pricetag={w:270,h:262,grip:[-92,-240],d(o){at(-92,-240,Math.sin(T*1.6)*.04,()=>{ctx.translate(92,240);
 at(18,-119,.42,()=>{
  const P=rp([[-66,-76],[112,-76],[112,76],[-66,76],[-118,30],[-118,-30]],14,200);shape(P,C.tom,7);speck(P,.12);
  ctx.setLineDash([10,11]);ink(rp([[-60,-60],[97,-60],[97,61],[-60,61],[-103,24],[-103,-24]],10,201),4,C.pink);ctx.setLineDash([]);
  S2(E(-80,0,17,17,202),C.yel);fill(E(-80,0,8,8,203),C.ink);
  const e=euroP(22,0,46);G(()=>{ctx.translate(3,-3);ink(e,23)});ink(e,14,C.cream)});
 const s=curve([[-54,-154],[-84,-182],[-108,-218],[-94,-242],[-76,-226],[-66,-190],[-56,-154]],204,.5);ink(s,13);ink(s,5.5,C.cream)})}};

PROPS.forsale={w:480,h:420,d(o){
 /* a small white house */
 pat(bx(-206,-262,92,-4,4,210),C.cream,()=>{ctx.fillStyle='#F3CF8E';ctx.fillRect(-220,-36,340,40)},7);
 S2(bx(-150,-402,-110,-330,4,211),C.cream);S2(bx(-158,-412,-102,-396,4,212),C.tom);
 const r=poly([[-236,-252],[-190,-370],[76,-370],[122,-252]],213,.7);pat(r,C.tom,()=>{const P=new Path2D();for(let j=0;j<4;j++)for(let i=0;i<14;i++){const x=-250+i*28+(j%2)*14,y=-352+j*30;P.moveTo(x,y);P.quadraticCurveTo(x+14,y+16,x+28,y)}ink(P,5,C.tomD)},7);
 {const x=-156;S2(bx(x-26,-204,x+26,-128,3,214),SKY);L([[x,-200],[x,-132]],4.5);S2(bx(x-46,-208,x-26,-124,3,215),C.tealL,4.5);S2(bx(x+26,-208,x+46,-124,3,216),C.tealL,4.5);S2(bx(x-40,-128,x+40,-108,4,217),C.wood,4.5);fill(dots([[x-26,-134],[x,-138],[x+24,-134]],10),C.tom);fill(dots([[x-13,-136],[x+13,-134]],8),LF)}
 S2(rp([[-104,-150],[-76,-172],[-48,-150],[-48,-4],[-104,-4]],8,218),C.wood);fill(E(-60,-78,5,5,219),C.yel);
 /* the sign */
 S2(bx(88,-70,114,0,4,220),woodD);
 at(100,-164,.035,()=>{const P=bx(-134,-106,134,106,14,221);shape(P,C.yel,8);speck(P,.1);ink(bx(-119,-91,119,91,8,222),4.5,C.tomD);
  ctx.font='400 142px Dela';ctx.textAlign='center';ctx.textBaseline='alphabetic';G(()=>{ctx.lineWidth=17;ctx.lineJoin='round';ctx.strokeStyle=C.ink;ctx.strokeText('%',-35,48)});ctx.fillStyle=C.tom;ctx.fillText('%',-38,51);ink(euroP(82,2,26),12)});
 tuft([[74,.9],[122,.7]],LF,226)}};

const doorSign=(txt,c,cd,icon,id)=>{at(0,-262,Math.sin(T*1.7)*.022,()=>{ctx.translate(0,262);
 const s=zig([[-124,-160],[0,-258],[124,-160]]);ink(s,13);ink(s,5.5,C.cream);
 const P=bx(-190,-190,190,-6,26,id);shape(P,c,8);speck(P,.1);ink(bx(-175,-175,175,-21,16,id+1),5,C.cream);
 fill(dots([[-124,-162],[124,-162]],8),C.ink);
 icon();dela(txt,0,-44,68,C.cream,316)});
 S2(E(0,-262,13,13,id+2),C.yel)};
PROPS.openshop={w:400,h:282,grip:[0,-262],d(o){doorSign('ОТКРЫТО',LF,LD,()=>{
 const f=Math.sin(T*2)*2,P=segs(row(7,i=>{const a=Math.PI*(1+i/6);return[Math.cos(a)*36,-118+Math.sin(a)*36,Math.cos(a)*(48+f),-118+Math.sin(a)*(48+f)]}));ink(P,8,C.yel);
 const s=new Path2D();s.arc(0,-118,25,Math.PI,0);s.closePath();fill(s,C.yel);ink(segs([[-62,-116,62,-116]]),6,C.cream)},230)}};
PROPS.closedshop={w:400,h:282,grip:[0,-262],d(o){doorSign('ЗАКРЫТО',C.tom,C.tomD,()=>{
 fill(B([[8,-166],[-18,-158],[-28,-136],[-18,-114],[8,-106],[20,-110],[0,-122],[-6,-138],[2,-156],[18,-164]],241,.4),C.yel);
 const z=(x,y,s)=>zig([[x-s,y-s],[x+s,y-s],[x-s,y+s],[x+s,y+s]]),k=Math.sin(T*2)*2;ink(un(z(26,-124+k*.5,6),z(46,-140+k,8.5)),5,C.cream)},240)}};

PROPS.ballotbox={w:300,h:350,top:-240,d(o){const k=Math.sin(T*2)*5;
 const b=bx(-122,-196,122,-6,8,250);
 pat(b,'#DDF1F4',()=>{ctx.fillStyle='#C5E4EA';ctx.fillRect(84,-210,60,220);
  const pap=[[-84,-28,.3,WHT],[-26,-22,-.2,SKY],[40,-26,.14,WHT],[92,-34,-.5,C.pink],[-58,-64,-.42,WHT],[10,-66,.3,C.yel],[66,-72,-.12,WHT],[-20,-98,-.1,WHT]];
  pap.forEach(([x,y,r,c],i)=>at(x,y,r,()=>{S2(bx(-34,-22,34,22,3,251+i),c,4.5);if(i%2===0){ink(tick(0,1,13),5.5,i%4?C.tom:cob)}else ink(segs([[-20,-6,20,-6],[-20,7,8,7]]),4.5,C.blueD)}))},7);
 L([[-104,-168],[-104,-120]],8,WHT,262);
 shape(rp([[-108,-248],[108,-248],[140,-212],[-140,-212]],6,263),C.tealL,6);
 fill(rp([[-74,-238],[74,-238],[80,-224],[-80,-224]],5,264),C.ink);
 G(()=>{const c=new Path2D();c.rect(-200,-420,400,189);ctx.clip(c);at(0,-276+k,-.05,()=>{shape(bx(-60,-66,60,90,4,265),WHT,6);const q=bx(-40,-46,-10,-16,3,266);S2(q,C.cream,4.5);ink(tick(-25,-34,24),9,C.tom);ink(segs([[6,-38,40,-38],[6,-22,30,-22]]),6,C.blueD)})});
 shape(bx(-142,-214,142,-184,6,267),C.teal,7);
 /* sealed, of course */
 {const P=new Path2D();P.moveTo(-13,-176);P.lineTo(-13,-192);P.arc(0,-192,13,Math.PI,0);P.lineTo(13,-176);ink(P,15);ink(P,6,STEEL)}S2(bx(-24,-180,24,-142,7,268),C.yel);fill(E(0,-164,5,6,269),C.ink);L([[0,-160],[0,-152]],5,C.ink,270)}};

PROPS.diary={w:236,h:276,grip:[0,-30],d(o){at(-2,0,-.035,()=>{
 shape(bx(-78,-250,100,-6,9,280),C.tomD);const pg=bx(-78,-252,94,-14,5,281);S2(pg,WHT);ink(segs([[84,-244,84,-22],[-60,-23,90,-23]]),3.5,C.blueL);
 const P=bx(-100,-266,76,-28,12,282);shape(P,C.pink,7);speck(P,.1);G(()=>{ctx.clip(P);ctx.fillStyle=C.tom;ctx.fillRect(-104,-270,30,250)});L([[-72,-262],[-72,-32]],4.5,C.ink,283);
 ctx.setLineDash([9,10]);ink(bx(-58,-252,64,-42,8,284),4,C.cream);ctx.setLineDash([]);
 S2(heartP(-12,-204,1.1,285),C.tom,6);L([[-35,-219],[-30,-228],[-21,-230]],5.5,C.cream,286);
 S2(bx(-66,-128,78,-96,6,287),C.yel);fill(dots([[-48,-112],[-28,-112]],4.5),C.crust);
 /* padlock with a keyhole */
 {const Q=new Path2D();Q.moveTo(24,-128);Q.lineTo(24,-146);Q.arc(44,-146,20,Math.PI,0);Q.lineTo(64,-128);ink(Q,19);ink(Q,9,STEEL)}
 shape(bx(6,-134,82,-72,12,288),C.cheese,6);fill(heartP(45,-104,.5,289),C.ink);
 S2(poly([[-40,-30],[-22,-30],[-22,2],[-31,-8],[-40,2]],291,.3),C.tealL,4.5)})}};

// ================= GOLD =================
PROPS.trophy={w:290,h:322,grip:[0,-88],d(o){
 for(const s of[-1,1])tubes([curve([[s*78,-262],[s*122,-272],[s*126,-226],[s*92,-184],[s*50,-168]],300+s,.4)],14,C.yel,11);
 S2(rp([[-16,-130],[16,-130],[14,-96],[34,-62],[-34,-62],[-14,-96]],5,303),C.cheese);S2(E(0,-112,24,13,304),C.yel);
 const P=B([[-84,-296],[-82,-236],[-60,-176],[-26,-136],[0,-128],[26,-136],[60,-176],[82,-236],[84,-296],[0,-302]],305);
 pat(P,C.yel,()=>{fill(B([[50,-310],[48,-240],[24,-170],[-10,-120],[110,-120],[110,-310]],306),C.wall2);fill(poly(star5(0,-218,38,.48),307,.4),WHT)},7);
 G(()=>{ctx.translate(2,-2);ink(poly(star5(0,-218,38,.48),307,.4),5)});speck(P,.1);
 S2(E(0,-298,88,15,308),lite,6);fill(E(0,-297,66,8,309),C.crust);
 L([[-62,-262],[-58,-226],[-46,-196]],9,WHT,310);
 shape(bx(-62,-66,62,-40,6,311),C.cheese,6);shape(rp([[-74,-42],[74,-42],[84,-4],[-84,-4]],5,312),C.wood,7);S2(bx(-32,-34,32,-12,4,313),C.yel,4.5);
 gleam([[74,-300,24,0],[-100,-196,15,2]])}};

const bar=(x,y,id)=>{const f=rp([[x-66,y-56],[x+66,y-56],[x+84,y],[x-84,y]],6,id),t=rp([[x-66,y-54],[x-50,y-80],[x+50,y-80],[x+66,y-54]],4,id+1);shape(t,lite,6);
 pat(f,C.yel,()=>{ctx.fillStyle=C.wall2;ctx.fillRect(x-90,y-13,180,20);fill(poly([[x-46,y-60],[x-26,y-60],[x-40,y+4],[x-64,y+4]],id+2,0),lite)},7);
 ink(rp([[x-14,y-42],[x+44,y-42],[x+52,y-19],[x-14,y-19]],4,id+3),4,C.crust)};
PROPS.goldbars={w:360,h:200,d(o){bar(-90,-4,320);bar(90,-4,326);bar(0,-66,332);gleam([[62,-146,26,0],[-146,-72,17,1.4],[156,-44,13,2.6]])}};

PROPS.treasure={w:370,h:330,top:-190,d(o){
 /* lid, thrown back */
 const dome=(w,b,y,h)=>{const P=new Path2D();P.moveTo(-b,y);P.lineTo(-w,y-66);P.bezierCurveTo(-w,y-66-h,-w*.5,y-88-h,0,y-88-h);P.bezierCurveTo(w*.5,y-88-h,w,y-66-h,w,y-66);P.lineTo(b,y);P.closePath();return P},lid=dome(160,152,-150,82);shape(lid,C.wood,8);
 const inn=dome(134,130,-150,58);pat(inn,C.maroon,()=>{fill(E(0,-160,150,70,342),'#7A2430')},5,3,-2);
 for(const s of[-1,1])S2(rp([[s*76,-314],[s*104,-305],[s*98,-277],[s*74,-287]],3,343+s),C.cheese);
 /* the heap */
 const h=B([[-138,-130],[-128,-168],[-84,-190],[-46,-222],[4,-236],[52,-214],[92,-196],[130,-164],[138,-130],[0,-110]],346);pat(h,C.yel,()=>fill(B([[-10,-120],[40,-160],[150,-150],[150,-100],[-10,-100]],347),C.wall2),6,3,-2);
 for(const [x,y,r] of[[-92,-172,.2],[-40,-204,-.25],[44,-206,.2],[-12,-172,-.1],[-60,-152,.1],[36,-158,.15],[96,-168,-.3]])at(x,y,r,()=>{S2(E(0,0,25,17,348+x),C.yel,4.5);ink(E(0,0,15,9,349+x),3.5,C.crust)});
 /* a crown, a ruby, an emerald */
 at(4,-228,-.1,()=>{shape(rp([[-42,0],[-50,-50],[-24,-28],[0,-62],[24,-28],[50,-50],[42,0]],4,356),C.yel,6);fill(dots([[-50,-52],[0,-64],[50,-52]],7),C.tom);ink(dots([[-50,-52],[0,-64],[50,-52]],7),4);S2(bx(-44,-14,44,2,5,357),C.cheese,4.5);fill(dots([[-24,-6],[0,-6],[24,-6]],4.5),C.tealL)});
 at(76,-186,.3,()=>{S2(poly([[-20,-6],[-11,-20],[11,-20],[20,-6],[0,18]],358,.3),C.tom,4.5);ink(zig([[-18,-6],[18,-6]]),3.5)});at(-104,-150,-.2,()=>{S2(poly([[-16,-6],[-9,-17],[9,-17],[16,-6],[0,15]],359,.3),GR,4.5);ink(zig([[-14,-6],[14,-6]]),3.5)});
 /* the box itself */
 const b=rp([[-160,-140],[160,-140],[150,-4],[-150,-4]],8,360);pat(b,C.crust,()=>{ctx.fillStyle=C.wood;ctx.fillRect(-170,-22,340,30);ink(segs([[-170,-94,170,-94],[-170,-50,170,-50]]),5,C.wood)},8);
 for(const s of[-1,1]){S2(rp([[s*86,-140],[s*116,-140],[s*111,-4],[s*83,-4]],3,361+s),C.cheese);fill(dots([[s*100,-116],[s*98,-72],[s*97,-28]],5),C.crust)}
 S2(rp([[-166,-150],[166,-150],[164,-126],[-164,-126]],6,365),C.cheese,6);
 S2(B([[-26,-138],[26,-138],[28,-96],[0,-78],[-28,-96]],366),C.yel,6);fill(E(1,-116,7,7,367),C.ink);L([[1,-114],[1,-100]],6,C.ink,368);
 /* pearls over the edge */
 const p=row(8,i=>{const u=i/7;return[-134+u*70,-134+Math.sin(u*3.14)*46]});ink(dots(p,7.5),7);fill(dots(p,7.5),WHT);
 at(161,-14,0,()=>{S2(E(-6,0,25,11,370),C.yel,4.5);S2(E(-10,-10,25,11,371),C.yel,4.5)});
 gleam([[-66,-226,21,0],[112,-216,18,1.7],[42,-262,13,3]])}};

PROPS.sack={w:250,h:306,grip:[0,-216],d(o){
 S2(B([[-22,-200],[-42,-250],[-70,-272],[-40,-280],[-22,-296],[0,-284],[26,-300],[44,-280],[70,-276],[42,-246],[22,-200]],380),'#C98F55',7);
 ink(un(curve([[-10,-214],[-22,-262]],381,.4),curve([[4,-214],[6,-268]],382,.4),curve([[14,-216],[34,-260]],383,.4)),4.5,'#80491F');
 const P=B([[-26,-208],[-66,-178],[-104,-120],[-114,-60],[-96,-14],[-50,-4],[50,-4],[96,-14],[114,-60],[104,-120],[66,-178],[26,-208],[0,-212]],384,.9);
 pat(P,'#B97A43',()=>{fill(B([[40,-220],[70,-120],[60,-40],[20,10],[140,10],[140,-220]],385),'#99602F');
  const w=[];for(let j=0;j<7;j++)for(let i=0;i<8;i++){const x=-98+i*28+(j%2)*14,y=-176+j*27;w.push([x,y,x+9,y],[x+4.5,y-4.5,x+4.5,y+4.5])}ink(segs(w),2.6,'#8A552A')},8);
 ink(un(curve([[-20,-192],[-46,-164],[-62,-130]],386,.4),curve([[-4,-190],[-12,-160],[-10,-138]],387,.4),curve([[16,-192],[34,-168],[42,-142]],388,.4)),5.5,'#80491F');
 at(-34,-62,-.1,()=>{S2(bx(-32,-28,32,28,4,389),C.tealL,4.5);ink(segs([[-20,-34,-20,-22],[0,-34,0,-22],[20,-34,20,-22],[-20,22,-20,34],[0,22,0,34],[20,22,20,34],[-38,-12,-26,-12],[-38,10,-26,10],[26,-12,38,-12],[26,10,38,10]]),4.5,C.cream)});
 tubes([curve([[24,-206],[52,-196],[58,-168],[50,-150]],390,.4),curve([[20,-204],[36,-186],[32,-160]],391,.4)],7,C.cream,9);
 tubes([curve([[-34,-202],[0,-196],[34,-204]],392,.4),curve([[-32,-214],[0,-208],[32,-216]],393,.4)],9,C.cream,9);S2(E(24,-207,12,12,394),C.cream,4.5)}};

// ================= TWO BOXES, THE SAME BOX =================
const bA=[8,-252],bB=[134,-190],bC=[-10,-122],bD=[-138,-184],dn=(p,k)=>[p[0]*.97,p[1]+k],mid=(p,q,u=.5)=>[lerp(p[0],q[0],u),lerp(p[1],q[1],u)];
const boxSides=(up=1)=>{shape(poly([bD,bC,dn(bC,112),dn(bD,110)],400,.5),kraft,7);shape(poly([bC,bB,dn(bB,110),dn(bC,112)],401,.5),kraftD,7);
 /* this way up, and a scuffed corner */
 if(up)G(()=>{ctx.transform(1,-.48,0,1,64,-90);for(const x of[-18,14]){fill(poly([[x-13,-6],[x,-26],[x+13,-6]],402+x,.2),C.ink);ink(segs([[x,-10,x,18]]),7)}ink(segs([[-32,30,28,30]]),6)});
 G(()=>{ctx.transform(1,.49,0,1,-96,-84);ink(segs([[-22,0,18,0],[-22,16,2,16]]),5,C.wood)})};
PROPS.boxclosed={w:300,h:266,top:-186,d(o){boxSides();
 shape(poly([bA,bB,bC,bD],405,.5),kraftL,7);
 const a=mid(bD,bC,.5),b=mid(bA,bB,.5);ink(segs([[...a,...b]]),5,C.wood);
 const t=.1,q=[mid(bD,bC,.5-t),mid(bD,bC,.5+t),mid(bA,bB,.5+t),mid(bA,bB,.5-t)];S2(poly(q,406,.4),C.cream);
 const [u,v]=q,k=40;S2(poly([u,v,[v[0],v[1]+k],[lerp(u[0],v[0],.75),v[1]+k-15],[lerp(u[0],v[0],.5),v[1]+k-4],[lerp(u[0],v[0],.25),v[1]+k-22],[u[0],u[1]+k]],407,.3),C.cream)}};
PROPS.boxempty={w:372,h:352,top:-186,d(o){
 const O=poly([bA,bB,bC,bD],410,.4),fl=(p,q,dx,dy,c,id,w=.12)=>{const a=mid(p,q,w*.4),b=mid(p,q,1-w*.4);shape(poly([p,q,[b[0]+dx,b[1]+dy],[a[0]+dx,a[1]+dy]],id,.6),c,7)};
 fl(bD,bA,-34,-44,kraftL,411);fl(bA,bB,42,-36,kraftL,412);
 /* inside: two walls, a bare floor and that is all */
 fill(O,kraftD);G(()=>{ctx.clip(O);const d=58,f=[dn(bA,d),dn(bB,d),dn(bC,d),dn(bD,d)].map(p=>[p[0]/.97,p[1]]);fill(poly([bA,bB,f[1],f[0]],413,0),'#8B5529');fill(poly([bA,bD,f[3],f[0]],414,0),'#A86F3C');fill(poly(f,415,0),'#D9A56C');ink(segs([[...bA,...f[0]],[...f[0],...f[1]],[...f[0],...f[3]]]),5);
  });G(()=>{ctx.translate(3,-2);ink(O,6)});
 boxSides(0);
 fl(bD,bC,-40,40,kraftL,418);fl(bC,bB,44,40,kraftL,419);
 /* the only tenant, a moth, is moving out */
 const w=.5+.5*Math.sin(T*13),mx=84+Math.sin(T*1.6)*6,my=-306+Math.sin(T*2.3)*5;ctx.setLineDash([2,13]);ink(curve([[4,-262],[2,-280],[-10,-304],[10,-328],[32,-312],[18,-290],[36,-280],[mx-26,my+12]],420,.3),5.5);ctx.setLineDash([]);
 at(mx,my,.3,()=>{for(const s of[-1,1])G(()=>{ctx.scale(s*(.78+.22*w),1);S2(B([[2,6],[14,8],[32,14],[30,32],[14,34],[4,20]],422),C.cream,5);S2(B([[0,6],[8,-20],[34,-36],[52,-28],[44,0],[24,12]],421),WHT,5);fill(E(32,-14,7,7,423),C.pink)});
  S2(B([[0,-18],[-8,-10],[-6,14],[0,30],[6,14],[8,-10]],424),C.wood,4.5);ink(un(curve([[-2,-18],[-8,-32],[-18,-36]],425,.2),curve([[2,-18],[8,-32],[18,-36]],426,.2)),4.5)})}};

// ================= INSTRUMENTS =================
PROPS.battery={w:330,h:176,d(o){
 S2(bx(120,-122,158,-54,12,430),STEEL,7);const P=bx(-154,-168,130,-8,34,431);shape(P,C.cream,8);
 const k=Math.floor(T*3)%7;row(4,i=>{const x=-134+i*62.5,q=bx(x,-148,x+55,-28,i===0||i===3?16:8,432+i);pat(q,GR,()=>{ctx.fillStyle=k===i?'#8FD98A':'#7CCB7C';ctx.fillRect(x-4,-160,70,46);ctx.fillStyle=LF;ctx.fillRect(x-4,-46,70,30)},5,2,-2)});
 L([[-118,-132],[-96,-134]],8,C.green,440);gleam([[128,-160,15,0]],lite)}};

const compass=(north,id)=>{const cx=0,cy=-126,s=north?-1:1,A=Math.sin(T*2.4)*.035,by=cy+s*104,c=north?cob:C.tom,cd=north?C.blueL:C.pink;
 G(()=>{const f=.5+.5*Math.sin(T*4);ctx.globalAlpha*=.8;fill(E(cx,by,66+f*4,66+f*4,id+9),lite)});
 G(()=>{ctx.translate(cx,cy);ctx.rotate(north?.8:-.8);tubes([E(0,-134,16,16,id)],9,C.cheese,10)});
 S2(E(cx,cy,118,118,id+1),c,8);ink(E(cx,cy,106,106,id+2),4,cd);
 shape(E(cx,cy,94,94,id+3),WHT,6,2,-2);
 /* rose and ticks */
 fill(poly(row(8,i=>{const u=i*Math.PI/4+Math.PI/4,k=i%2?22:66;return[cx+Math.cos(u)*k,cy+Math.sin(u)*k]}),id+4,.2),north?SKY:'#FBD0A0');
 ink(segs(row(24,i=>{const a=i*Math.PI/12,r=i%6?81:72;return[cx+Math.cos(a)*r,cy+Math.sin(a)*r,cx+Math.cos(a)*86,cy+Math.sin(a)*86]}).filter((_,i)=>i%12!==6)),4.5,C.blueD);
 dela(north?'S':'N',cx,cy-s*70+11,30,C.blueD);
 /* the letter, alight */
 const f=Math.sin(T*4)*2,R=segs(row(7,i=>{const a=(north?-Math.PI:0)+(i+.5)/7*Math.PI;return[cx+Math.cos(a)*51,by+Math.sin(a)*51,cx+Math.cos(a)*(63+f),by+Math.sin(a)*(63+f)]}));
 G(()=>{ctx.translate(2,-1);ink(R,16)});ink(R,7.5,C.yel);
 shape(E(cx,by,40,40,id+10),C.yel,7);dela(north?'N':'S',cx+1,by+20,54,C.ink);
 /* needle */
 at(cx,cy,(north?0:Math.PI)+A,()=>{const P=poly([[0,-66],[24,0],[0,50],[-24,0]],id+6,.4);G(()=>{ctx.translate(2,north?-1:1);ink(P,10)});fill(poly([[0,50],[24,0],[-24,0]],id+7,.2),C.blueL);fill(poly([[0,-66],[24,0],[-24,0]],id+7,.2),C.tom);fill(poly([[0,-66],[24,0],[0,0]],id+7,.2),C.tomD);S2(E(0,0,9,9,id+8),C.yel,4.5)})};
PROPS.compassn={w:270,h:308,grip:[0,-16],d(o){compass(true,450)}};
PROPS.compasss={w:270,h:308,grip:[0,-286],d(o){G(()=>{ctx.translate(0,-48);compass(false,470)})}};

PROPS.speedlimit={w:250,h:400,grip:[0,-100],d(o){
 fill(E(4,-3,60,9,490),'rgba(27,33,56,.16)');
 const p=bx(-11,-190,11,-2,3,491);pat(p,STEEL,()=>{ctx.fillStyle=steelD;ctx.fillRect(2,-200,20,210)},7);
 const D=E(0,-276,116,116,492,.8);shape(D,C.tom,8);speck(D,.12);S2(E(0,-276,82,82,493,.6),WHT,5);dela('50',0,-242,92,C.ink,132);
 L([[-94,-306],[-80,-338],[-54,-362]],8,C.pink,494);
 /* one road user who keeps to it */
 tuft([[-22,.8]],LF,495);
 at(76+Math.sin(T*.7)*4,0,0,()=>{S2(B([[-44,-4],[-46,-26],[-34,-32],[-24,-14],[30,-10],[42,-2],[0,0]],497),C.pink,5);L([[-42,-30],[-48,-44]],4,C.ink,498);L([[-36,-32],[-34,-46]],4,C.ink,499);S2(E(4,-26,25,23,500),C.crust,5);ink(curve([[18,-18],[6,-10],[-8,-22],[2,-36],[14,-28],[4,-22]],501,.3),4.5,C.wood)})}};

PROPS.weightscale={w:270,h:350,d(o){const n=.72+Math.sin(T*3.1)*.05*Math.cos(T*.9);
 for(const s of[-1,1])S2(bx(s*78-16,-16,s*78+16,-2,5,510+s),C.ink,0);
 S2(bx(-20,-226,20,-186,4,512),steelD);
 const b=rp([[-78,-198],[78,-198],[116,-10],[-116,-10]],22,513);pat(b,C.tealL,()=>{fill(poly([[60,-210],[90,-210],[140,0],[92,0]],514,.2),C.teal)},8);
 shape(E(0,-100,76,76,515,.6),C.yel,6,2,-2);S2(E(0,-100,63,63,516,.6),WHT,5);
 ink(segs(row(13,i=>{const a=(i/12*1.6+.7)*Math.PI,r=i%3?50:44;return[Math.cos(a)*r,-100+Math.sin(a)*r,Math.cos(a)*56,-100+Math.sin(a)*56]})),4.5);
 at(1,-100,n,()=>{const P=poly([[-6,12],[0,-52],[6,12]],517,.2);fill(P,C.tom);ink(P,5,C.tom)});fill(E(1,-100,9,9,518),C.ink);
 shape(B([[-122,-250],[0,-242],[122,-250],[104,-222],[50,-212],[-50,-212],[-104,-222]],519),STEEL,7);
 /* apple */
 L([[2,-318],[6,-338],[16,-346]],8,C.wood,520);const a=B([[0,-316],[-26,-328],[-50,-312],[-52,-278],[-32,-246],[0,-242],[32,-246],[52,-278],[50,-312],[26,-328]],521);
 G(()=>{});pat(a,C.tom,()=>fill(B([[30,-330],[36,-290],[10,-244],[60,-236],[70,-320]],522),C.tomD),7);speck(a,.14);S2(B([[10,-332],[26,-350],[50,-348],[38,-330]],523),LF,4.5);L([[-34,-300],[-36,-280]],7,C.cream,524);
 L([[-108,-246],[0,-238],[108,-246]],5,C.ink,525)}};
})();
