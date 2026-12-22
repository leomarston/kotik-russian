/* PROPS, group "ideas a": ideas, places, symbols, bar and home. Origin = bottom centre, y goes up into the negative. No words. */
(()=>{
const LF='#2F8F62',LD='#1F6B4B',GR='#5FB56A',LG='#8CC563',SKY='#BFE0E6',WHT='#FFFAEE',STEEL='#E9EEF0',steelD='#9DB0B8',cob='#3F68A6',DK='#2C3557',OR='#EE8A33',SK='#F3BC93',SKD='#D98F6A',SB='#FBD2B4',SBD='#F0A183',SD='#A9683F',SDD='#7E4727',SEA='#4F8DB5',SEAD='#356C9B',SEAL='#7DB4D0',SAND='#F3D79B',SANDD='#E0B96F',woodD='#73371C',lite='#FFF3B8',OC='#E8B04A',TC='#D9643A',TCD='#B4482A',BRN='#6E3A22',BLK='#2B2740';
// --- tiny drawing kit (same as the other props files)
const rp=(pts,r=8,id=1,a=.6)=>{const p=jit(pts,id,a),n=p.length,P=new Path2D(),m=(u,v)=>[(u[0]+v[0])/2,(u[1]+v[1])/2];P.moveTo(...m(p[n-1],p[0]));
 for(let i=0;i<n;i++){const a=p[(i-1+n)%n],b=p[i],c=p[(i+1)%n],q=m(b,c),ax=a[0]-b[0],ay=a[1]-b[1],cx=c[0]-b[0],cy=c[1]-b[1],la=Math.hypot(ax,ay)||1,lc=Math.hypot(cx,cy)||1;
  const t=Math.tan(Math.acos(cl((ax*cx+ay*cy)/(la*lc),-1,1))/2);P.arcTo(b[0],b[1],c[0],c[1],Math.min(r,t*Math.min(la,lc)*.47));P.lineTo(q[0],q[1])}P.closePath();return P};
const bx=(x0,y0,x1,y1,r=8,id=1,a=.6)=>rp([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],r,id,a);
const B=(p,id=1,a=.6)=>blob(p,id,a),E=(x,y,rx,ry,id=1,a=.4)=>ell(x,y,rx,ry,id,a),O=(p,id=1,a=.5)=>poly(p,id,a),K=(p,id=1,a=.4)=>curve(p,id,a);
const L=(pts,w=5,c=C.ink,id=1)=>ink(curve(pts,id,.4),w,c);
const cs=(l,id=1,a=.4)=>{const P=new Path2D();l.forEach((p,i)=>P.addPath(curve(p,id+i*3,a)));return P};
const segs=a=>{const P=new Path2D();for(const s of a){P.moveTo(s[0],s[1]);for(let i=2;i<s.length;i+=2)P.lineTo(s[i],s[i+1])}return P};
const polys=l=>{const P=new Path2D();for(const q of l){P.moveTo(...q[0]);for(let i=1;i<q.length;i++)P.lineTo(...q[i]);P.closePath()}return P};
const rects=(l,r=0)=>{const P=new Path2D();for(const [x,y,w,h] of l)r?P.roundRect(x,y,w,h,r):P.rect(x,y,w,h);return P};
const un=(...a)=>{const P=new Path2D();for(const q of a)P.addPath(q);return P};
const dots=l=>{const P=new Path2D();for(const [x,y,r,s=r,a=0] of l){P.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);P.ellipse(x,y,r,s,a,0,6.2832)}return P};
const puff=(l,id=1)=>dots(l.map(([x,y,r],i)=>[x+(hash(id+i,BF)-.5)*1.6,y+(hash(id+i,BF+9)-.5)*1.6,r]));
const merged=(P,c,w=6,inner)=>{G(()=>{ctx.translate(2,-2);ink(P,w*2)});fill(P,c);if(inner)G(()=>{ctx.clip(P);inner()})};
/* several parts, one outline: l = [[path, strokeWidth|0], ...] */
const fused=(l,c,w=6)=>{G(()=>{ctx.translate(2,-2);for(const [P,q] of l)ink(P,(q||0)+w*2)});for(const [P,q] of l)q?ink(P,q,c):fill(P,c)};
const tubes=(list,w,c,o=10)=>{G(()=>{ctx.translate(3,-2);for(const P of list)ink(P,w+o)});for(const P of list)ink(P,w,c)};
const tube=(pts,w,c,id=1,o)=>tubes([curve(pts,id,.4)],w,c,o);
const pat=(P,c,f,w=6,dx=4,dy=-3)=>{fill(P,c);G(()=>{ctx.clip(P);f()});if(w)G(()=>{ctx.translate(dx,dy);ink(P,w)})};
const S2=(P,c,w=5)=>shape(P,c,w,3,-2);
const at=(x,y,r,f,s=1)=>G(()=>{ctx.translate(x,y);if(r)ctx.rotate(r);if(s!==1)ctx.scale(s,Math.abs(s));f()});
const row=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const mir=a=>[...a,...a.slice().reverse().filter(q=>q[0]).map(([x,y])=>[-x,y])];
const star5=(x,y,R,q=.46,r=0,n=5)=>row(n*2,i=>{const u=-Math.PI/2+i*Math.PI/n+r,k=i%2?R*q:R;return[x+Math.cos(u)*k,y+Math.sin(u)*k]});
const arch=(x,y,w,h)=>{const P=new Path2D();P.moveTo(x-w/2,y);P.lineTo(x-w/2,y-h+w/2);P.arc(x,y-h+w/2,w/2,Math.PI,0);P.lineTo(x+w/2,y);P.closePath();return P};
const euroP=(x,y,s)=>{if(RU())return rubP(x,y,s);const P=new Path2D();P.arc(x+s*.18,y,s*.82,.82,5.46);P.moveTo(x-s*.98,y-s*.24);P.lineTo(x+s*.34,y-s*.24);P.moveTo(x-s*.98,y+s*.24);P.lineTo(x+s*.26,y+s*.24);return P};
const gleam=(l,c=WHT)=>{const P=new Path2D();for(const [x,y,r,k=0] of l){const s=r*(.78+.22*Math.sin(T*3+k*2.1+1.2)),q=s*.16;P.moveTo(x,y-s);P.quadraticCurveTo(x+q,y-q,x+s,y);P.quadraticCurveTo(x+q,y+q,x,y+s);P.quadraticCurveTo(x-q,y+q,x-s,y);P.quadraticCurveTo(x-q,y-q,x,y-s);P.closePath()}ink(P,8);fill(P,c)};
const steam=(xs,y,h=40,w=6,c=C.ink)=>{const p=new Path2D();xs.forEach((x,i)=>{const s=Math.sin(T*4+i*.6)*8;p.addPath(K([[x,y],[x+s,y-h*.5],[x-s,y-h]],700+i,.4))});ink(p,w,c)};
/* ribbon that gets narrower: p = [x,y,width] */
const ribbon=(p,id=1)=>{const l=[],r=[];p.forEach(([x,y,w],i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;l.push([x+dy/d*w/2,y-dx/d*w/2]);r.push([x-dy/d*w/2,y+dx/d*w/2])});return{P:blob([...l,...r.slice().reverse()],id,.4),e:un(curve(l,id,.4),curve(r,id+3,.4))}};
/* eyes of the cast: cream ball, ink pupil, highlight, heavy lid */
const eyes=(l,lc,id,o={})=>{const {lid=.3,lx=-.2,ly=.1,pw=.48,tilt=0,w=5}=o,k=lid+(1-lid)*blinkAt(T,id),Q=dots(l);fill(Q,C.cream);G(()=>{ctx.clip(Q);const X=lx+Math.sin(T*.7+id)*.08;
  fill(dots(l.map(([x,y,r])=>[x+X*r*.55,y+ly*r*.5,r*pw])),C.ink);fill(dots(l.map(([x,y,r])=>[x+X*r*.55-r*.16,y+ly*r*.5-r*.2,r*.16])),C.cream);
  const M=new Path2D(),N=new Path2D();l.forEach(([x,y,r],i)=>{const s=tilt*(i?1:-1)*r,Y=y-r*1.1+k*r*2.2;M.moveTo(x-r*1.4,y-r*1.6);M.lineTo(x+r*1.4,y-r*1.6);M.lineTo(x+r*1.4,Y+s);M.lineTo(x-r*1.4,Y-s);M.closePath();N.moveTo(x-r*1.4,Y-s);N.lineTo(x+r*1.4,Y+s)});fill(M,lc);ink(N,w)});ink(Q,w)};
const cheek=(l,a=.5)=>G(()=>{ctx.globalAlpha*=a;fill(dots(l),C.tom)});
/* the little rounded card of props-nature.js: scene clipped to it, one heavy ink frame */
const card=(bg,f,w=368,h=288)=>{const P=rr(-w/2-2,-h-5,w,h,44);fill(P,bg);G(()=>{ctx.clip(P);f()});G(()=>{ctx.translate(3,-2);ink(P,8)});speck(P,.09)};
const land=(p,c,id,w=5,inner)=>{const P=curve(p,id,.6),Q=new Path2D(P);Q.lineTo(230,30);Q.lineTo(-230,30);Q.closePath();fill(Q,c);if(inner)G(()=>{ctx.clip(Q);inner()});if(w)G(()=>{ctx.translate(3,-2);ink(P,w)})};
const cloud=(x,y,s,id,w=5,c=WHT,d=SKY)=>at(x,y,0,()=>{const q=k=>k.map(([a,b,r])=>[a*s,b*s,r*s]),P=un(puff(q([[-58,-32,30],[-20,-58,38],[28,-60,40],[66,-32,30]]),id),rects([[-58*s,-50*s,124*s,48*s]]));merged(P,c,w,()=>fill(puff(q([[-66,2,24],[-26,6,30],[22,8,34],[70,2,26]]),id+4),d))});
const fir=(x,y,s,id)=>at(x,y,0,()=>{ink(segs([[0,0,0,-12]]),9);S2(O([[0,-74],[-15,-46],[-9,-46],[-23,-24],[-14,-24],[-28,-4],[28,-4],[14,-24],[23,-24],[9,-46],[15,-46]],id,.4),LF,4.5)},s);
const roundTree=(x,y,s,c,id)=>{ink(segs([[x,y,x,y-22*s]]),7*s+2);merged(puff([[x-14*s,y-32*s,16*s],[x+14*s,y-32*s,16*s],[x,y-50*s,18*s]],id),c,4.5)};
/* one head of the cast, middle of the face at 0,0, about 100 x 112 */
const skull=(rx,ry,jw)=>mir([[0,-ry],[-rx*.7,-ry*.85],[-rx,-ry*.32],[-rx*.99,ry*.3],[-rx*jw,ry*.8],[0,ry]]);
const head=(x,y,h,s=1,r=0)=>at(x,y,r+Math.sin(T*1.1+h.id)*.014,()=>{const {id,sk,dk,rx=48,ry=54,jaw=.74,fx=4}=h;if(h.back)h.back();
 S2(dots([[-rx-1,6,11,14],[rx+1,6,11,14]]),sk,5);const H=B(skull(rx,ry,jaw),id);shape(H,sk,6);speck(H,.1);cheek([[fx-31,21,11,8],[fx+31,21,10,8]],.42);
 if(h.mouth)h.mouth(fx);eyes([[fx-18,-3,14.5],[fx+20,-3,14]],sk,id,h.eye||{});
 fill(B([[fx-7,16],[fx+2,8],[fx+12,17],[fx+9,24],[fx-4,24]],id+12,.3),dk);L([[fx+5,8],[fx+13,17],[fx+7,25],[fx-5,23]],4,C.ink,id+13);
 if(h.front)h.front();const t=h.bt==null?3:h.bt;ink(cs([-1,1].map(q=>[[fx+q*32,-25+t],[fx+q*19,-31],[fx+q*8,-25-t]]),id+15,.3),h.bh||7)},s);
const HAND={rest:[[-14,-18],[-20,2],[-34,12],[-34,25],[-21,25],[-17,42],[2,52],[20,42],[26,14],[15,-18]],
 open:[[-14,-18],[-24,8],[-41,38],[-30,49],[-13,29],[-11,62],[5,66],[9,31],[26,57],[38,46],[24,18],[50,13],[48,-2],[22,-5],[14,-18]],
 fist:[[-22,-25],[6,-30],[27,-20],[32,3],[24,25],[-4,31],[-27,23],[-34,0]]};
const hand=(x,y,r,k,kind,sk,id,f=1)=>G(()=>{ctx.translate(x,y);ctx.rotate(r);ctx.scale(k*f,k);shape(B(HAND[kind],id,.5),sk,5/k*.92,3,-2);if(kind==='fist')ink(cs([[[-33,-9],[-16,-12],[-6,-9]],[[-35,4],[-16,1],[-6,4]],[[-30,16],[-14,14],[-5,16]]],id+1,.2),3.6/k);else if(kind==='rest')ink(cs([[[-3,32],[-2,48]],[[11,29],[12,44]]],id+1,.2),3.6/k)});
/* cursive: words = [x0,x1], base line y, height h; loops of a pen that never leaves the paper */
const scrawl=(l,id=1)=>{const P=new Path2D();l.forEach(([x0,x1,y,h],w)=>{const n=Math.max(2,Math.round((x1-x0)/(h*.72)));let was=0;for(let k=0;k<n;k++){const v=hash(id+w*7+k,3),tall=!was&&(k===0||v>.6),q=tall?[1.3,.36]:v<.13&&k===n-1?[-.8,-.3]:[.6,.04];was=tall;for(let i=k?1:0;i<=10;i++){const u=(k+i/10)/n,t=i/10*6.2832,X=x0+(x1-x0)*u+Math.sin(t)*h*q[1]+(1-Math.cos(t))*.5*h*.2,Y=y-(1-Math.cos(t))*.5*h*q[0]+(hash(id+k,BF)-.5)*.6;k+i?P.lineTo(X,Y):P.moveTo(X,Y)}}});return P};

// ================= SIGNS AND SYMBOLS =================
PROPS.week={w:490,h:192,grip:[0,-14],d(o){ctx.save();ctx.translate(-4,0);const x=i=>-231+i*66,P=bx(-233,-168,233,-8,14,3);
 S2(bx(-226,-160,240,-1,14,1),C.blueL);
 pat(P,WHT,()=>{fill(rects([[x(5),-180,160,190]]),'#FFE08A');fill(rects([[-240,-180,240+x(5),54]]),C.tealL);fill(rects([[x(5),-180,160,54]]),C.tom);
  ink(segs(row(6,i=>[x(i+1),-170,x(i+1),0])),5);ink(segs([[-236,-125,236,-125]]),5)},7);
 for(let i=0;i<7;i++){const X=x(i)+33;fill(dots([[X-13,-148,6],[X+13,-148,6]]),i>4?C.tomD:C.tealD)}
 const r=segs(row(7,i=>x(i)+33).flatMap(X=>[[X-13,-150,X-13,-182],[X+13,-150,X+13,-182]]));G(()=>{ctx.translate(2,-1);ink(r,13)});ink(r,6,STEEL);
 /* the mood of the week, from Monday to Sunday */
 const fc=(i,f)=>at(x(i)+34,-66,0,f),e=(s,y=-9)=>fill(dots([[-12,y,s,s*1.25],[12,y,s,s*1.25]]),C.ink),m=(p,id)=>ink(K(p,id,.3),5.5);
 fc(0,()=>{ink(cs([[[-20,-14],[-6,-8]],[[20,-14],[6,-8]]],20,.2),5.5);e(4,-4);m([[-13,20],[0,11],[13,20]],22)});
 fc(1,()=>{e(4.4);m([[-12,17],[0,12],[12,17]],24)});
 fc(2,()=>{e(4.4);m([[-12,14],[12,14]],26)});
 fc(3,()=>{e(4.4);m([[-12,11],[0,16],[12,11]],28)});
 fc(4,()=>{e(4.8);m([[-15,8],[0,19],[15,8]],30)});
 fc(5,()=>{const g=O([[-26,-18],[26,-18],[23,-2],[6,-2],[0,-11],[-6,-2],[-23,-2]],32,.3);fill(g,C.ink);ink(g,4);L([[-17,-13],[-12,-8]],3.5,C.cream,33);const q=B([[-16,8],[0,11],[16,8],[10,24],[0,28],[-10,24]],34,.3);fill(q,C.maroon);ink(q,5)});
 fc(6,()=>{ink(cs([[[-19,-10],[-12,-4],[-5,-10]],[[5,-10],[12,-4],[19,-10]]],36,.3),5.5);cheek([[-20,6,6],[20,6,6]],.6);m([[-11,10],[0,18],[11,10]],38)});ctx.restore()}};

PROPS.dot={w:230,h:194,d(o){const k=Math.sin(T*2)*.015;at(-28,-98,0,()=>{ctx.scale(1+k,1-k);const P=E(0,0,82,82,50,1.2);pat(P,DK,()=>fill(E(12,12,84,84,51,.6),C.ink),6)});
 shape(E(94,-28,15,15,54,.6),C.ink,4,2,-1)}};

PROPS.hline={w:500,h:60,d(o){const P=K([[-232,-28],[-116,-29],[0,-28],[116,-29],[232,-28]],60,.7);ink(P,20)}};

PROPS.arrowdown={w:220,h:280,d(o){at(0,-140,-Math.PI/2,()=>{ctx.translate(Math.sin(T*4)*4,0);const P=O([[-124,0],[-20,-96],[-20,-46],[118,-46],[118,46],[-20,46],[-20,96]],70,.9);
 fill(P,C.tealL);G(()=>{ctx.clip(P);fill(rects([[-130,2,270,100]]),C.teal)});G(()=>{ctx.translate(3,4);ink(P,7)});L([[-82,-18],[-36,-60]],8,C.aqua,73)})}};

PROPS.pow={w:396,h:342,d(o){const s=1+Math.sin(T*7)*.02;at(0,-168,Math.sin(T*3)*.02,()=>{
 const st=(n,a,b,sx,sy,sd,r=0)=>row(n*2,i=>{const u=-Math.PI/2+i*Math.PI/n+r,k=i%2?b*(.92+hash(i,sd)*.16):a*(.8+hash(i,sd)*.34);return[Math.cos(u)*k*sx,Math.sin(u)*k*sy]});
 const A=O(st(11,158,92,1.08,.92,5),80,1.4);pat(A,C.tom,()=>{const d=[];for(let j=0;j<16;j++)for(let i=0;i<20;i++){const x=-190+i*20+(j%2)*10,y=-150+j*19,q=Math.hypot(x,y*1.1);if(q>84)d.push([x,y,Math.min(6.4,2+(q-84)*.07)])}fill(dots(d),C.tomD)},8);
 const Q=O(st(11,112,62,1.08,.92,5),82,1);shape(Q,C.yel,6,3,-2);const R=O(st(9,66,36,1.1,.9,11,.2),84,.8);shape(R,WHT,5,2,-2)},s);
 /* debris */
 ink(segs([[-168,-268,-184,-284],[-178,-94,-190,-88],[168,-270,182,-288],[174,-70,186,-60],[-128,-32,-138,-16],[104,-24,110,-8]]),8);
 for(const [x,y,r,q] of[[-150,-306,19,.3],[162,-318+Math.sin(T*5)*4,15,-.2],[-172,-40,13,.1],[168,-22,17,.5]])S2(O(star5(x,y,r,.48,q),86+x,.4),C.yel,5)}};

PROPS.moving={w:410,h:230,d(o){const w=Math.sin(T*9)*3,t=T*3.2;
 fill(E(116,-8,58,7,90),'rgba(27,33,56,.18)');
 at(108,-142+w,-.1,()=>{
  /* wind of the ball */
  const sp=[[-52,-60,-196,12],[-78,-26,-292,14],[-80,8,-226,10],[-72,38,-300,13],[-40,66,-176,10]];const f=(i)=>Math.sin(T*13+i*1.9)*14;
  for(const [i,[a,y,b,q]] of sp.entries()){const P=O([[a,y-q/2],[a,y+q/2],[b+f(i),y+1]],92+i,.6);G(()=>{ctx.translate(2,-1);ink(P,8)});fill(P,[WHT,C.yel,WHT,C.pink,WHT][i]);ink(P,2,[WHT,C.yel,WHT,C.pink,WHT][i])}
  ink(segs([[-206+f(5),-60,-232+f(5),-60],[-250,8,-268,8]]),7);
  const P=E(0,0,82,74,100,.8);pat(P,C.tom,()=>{ctx.rotate(t%6.2832);fill(O([[-120,10],[120,10],[120,120],[-120,120]],101,.3),cob);fill(rects([[-120,-8,240,26]]),C.cream);fill(rects([[-120,-26,240,10]]),C.yel)},8);
  L([[-46,-34],[-30,-50],[-8,-57]],10,'#FF9A86',103)})}};

PROPS.voice={w:400,h:258,d(o){const op=Math.sin(T*6)*6;at(-84,-132,0,()=>{
 const P=B([[-112,-8],[-64,-70],[-26,-86],[0,-72],[26,-86],[64,-70],[112,-8],[78,62+op],[0,92+op],[-78,62+op]],110,.7);shape(P,C.tom,7);
 const M=B([[-86,-8],[-46,-44],[0,-40],[46,-44],[86,-8],[56,44+op],[0,62+op],[-56,44+op]],112);pat(M,C.maroon,()=>{fill(rr(-62,-60,124,36,10),WHT);ink(segs([[-32,-44,-32,-24],[0,-44,0,-24],[32,-44,32,-24]]),3.5,C.blueL);fill(B([[-8,-22],[-10,2],[0,12],[10,2],[8,-22]],113,.3),C.tomD);fill(B([[-58,60+op],[-40,26+op],[0,34+op],[40,26+op],[58,60+op],[0,84+op]],114,.4),C.pink)},6,0,0);
 ink(cs([[[-68,-48],[-36,-68]],[[-34,74+op],[0,81+op]]],116),8,'#FF9A86')});
 /* sound waves */
 [[62,C.yel],[112,C.tealL],[162,C.tom]].forEach(([r,c],i)=>{const k=.5+.5*Math.sin(T*6-i*1.4),P=new Path2D(),R=r*1.15+k*5;P.ellipse(-10,-134,R,R*.98,0,-.62,.62);ink(P,24+k*3);ink(P,12+k*3,c)})}};

PROPS.target={w:310,h:308,d(o){const X=-14,Y=-142;shape(E(X,Y,136,136,120,.9),C.tom,8);const rg=[[108,WHT],[80,C.tom],[53,WHT],[28,C.yel]];rg.forEach(([r,c],i)=>{const P=E(X,Y,r,r,122+i,.6);fill(P,c);G(()=>{ctx.translate(2,-2);ink(P,4.5)})});speck(E(X,Y,136,136,120,.9),.1);
 /* bull's eye */
 at(X+2,Y+1,Math.sin(T*22)*Math.max(0,Math.sin(T*1.3)-.8)*.12,()=>{ctx.rotate(-.8);
  G(()=>{ctx.globalAlpha*=.22;ink(segs([[6,16,96,62]]),12)});
  const s=segs([[0,0,176,0]]);G(()=>{ctx.translate(2,-1);ink(s,20)});ink(s,9,C.crust);ink(segs([[8,-2,170,-2]]),3,'#E9A25C');
  for(const q of[-1,1]){const F=O([[112,0],[136,q*27],[196,q*27],[176,0]],130+q,.4);S2(F,C.tealL,5);ink(segs([[134,q*3,150,q*22],[152,q*3,168,q*22]]),4,C.teal)}ink(segs([[112,0,178,0]]),5);
  fill(dots([[0,0,7]]),C.ink)})}};

PROPS.exitsign={w:400,h:266,d(o){
 ink(segs([[-128,-258,-128,-214],[128,-258,128,-214]]),12);ink(segs([[-128,-256,-128,-214],[128,-256,128,-214]]),4.5,steelD);
 const P=bx(-194,-218,190,-10,16,140);shape(P,LF,8);speck(P,.08);ink(bx(-179,-203,175,-25,9,142),5,WHT);
 /* the door, wide open */
 fill(rects([[64,-188,92,152]],2),WHT);fill(rects([[76,-176,68,138]]),LD);fill(polys([[[144,-176],[144,-38],[112,-38],[112,-160]]]),'#CDEBD3');fill(dots([[121,-98,4.5]]),LF);ink(segs([[-164,-37,156,-37]]),6,WHT);
 /* somebody in a hurry */
 const r=Math.sin(T*5)*2;at(-24,-40+r*.5,0,()=>{fill(dots([[34,-126,17]]),WHT);ink(K([[20,-98],[4,-62]],145,.4),30,WHT);
  ink(segs([[4,-56,38,-46,34,-10,50,-10],[-2,-56,-22,-28,-60,-26,-66,-38]]),17,WHT);ink(segs([[22,-100,48,-78,72,-86],[14,-102,-18,-98,-32,-72]]),13,WHT)});
 ink(segs([[-158,-122,-118,-122],[-146,-98,-112,-98],[-158,-74,-126,-74]]),6,'#9FDDB0')}};

// ================= PAPER, DESK, JUSTICE, SCIENCE =================
PROPS.stickynote={w:220,h:222,grip:[0,-22],d(o){at(0,-108,-.05,()=>{
 G(()=>{ctx.globalAlpha*=.18;fill(O([[20,92],[94,100],[98,56],[80,62]],200,.3),C.ink)});
 const P=B([[-94,-96],[-60,-97],[0,-96],[60,-97],[95,-95],[96,-60],[96,0],[92,44],[74,74],[40,94],[0,93],[-50,92],[-92,90],[-93,40],[-95,-40]],201,.6);pat(P,C.yel,()=>{fill(rects([[-120,-110,240,40]]),C.cheese)},7);speck(P,.08);
 S2(B([[92,42],[86,54],[62,50],[50,54],[52,70],[40,94],[66,78],[84,60]],203,.4),lite,5);
 ink(scrawl([[-70,-6,-30,23],[14,70,-32,23],[-70,30,6,23],[-68,-4,42,23]],205),5.2,cob);
 L([[-68,62],[-40,58],[2,61]],6,C.tom,208)})}};

PROPS.openpage={w:446,h:308,d(o){const g=.5+.5*Math.sin(T*2.6);
 /* light over the right page */
 const ry=segs(row(7,i=>{const a=-2.0+i*.175,r=g*7+(i%2?0:10);return[104+Math.cos(a)*142,-128+Math.sin(a)*124,104+Math.cos(a)*(168+r),-128+Math.sin(a)*(150+r)]}));G(()=>{ctx.translate(2,-2);ink(ry,18)});ink(ry,8,C.yel);
 shape(rp([[-204,-198],[-10,-184],[10,-184],[204,-198],[212,-22],[14,-2],[-14,-2],[-212,-22]],10,210),C.tealL,7);
 const pg=(s,k)=>[[s*2,-34+k],[s*2,-196],[s*30,-216],[s*78,-226],[s*136,-220],[s*188,-208],[s*196,-40+k],[s*140,-52+k],[s*80,-58+k],[s*30,-50+k]];
 for(const k of[14,7])for(const s of[-1,1])S2(O(pg(s,k),212+k+s,.3),C.cream,3.5);
 const A=O(pg(-1,0),220,.5),Z=O(pg(1,0),221,.5);S2(A,WHT,6);
 pat(Z,C.yel,()=>{fill(E(100,-140,104+g*8,84+g*6,222),lite);fill(E(100,-140,62+g*6,50+g*5,223),'#FFFDF0')},6,3,-2);
 const ln=(s,y,a,b)=>[[s*a,y+4],[s*((a+b)/2),y-6],[s*b,y+3]];
 ink(cs([ln(-1,-190,24,92),ln(-1,-168,24,174),ln(-1,-146,24,174),ln(-1,-124,24,174),ln(-1,-102,24,174),ln(-1,-80,24,120)],224),5.5,C.blueL);
 ink(cs([ln(1,-186,28,172),ln(1,-164,28,172),ln(1,-142,28,172),ln(1,-120,28,172),ln(1,-98,28,172),ln(1,-76,28,110)],234),6,C.crust);
 L([[1,-194],[0,-34]],6,C.ink,250);gleam([[176,-74,15,0],[62,-190,12,1.8]])}};

PROPS.scales={w:430,h:380,grip:[0,-120],d(o){const a=Math.sin(T*1.4)*.055,Q=[[-132,0],[132,0]];
 /* foot and column */
 S2(bx(-86,-24,86,-4,6,260),C.cheese,6);S2(rp([[-60,-24],[60,-24],[34,-48],[-34,-48]],6,261),C.yel,6);
 const c=B([[-13,-46],[-17,-92],[-9,-150],[-9,-240],[-13,-292],[13,-292],[9,-240],[9,-150],[17,-92],[13,-46]],262,.4);pat(c,C.yel,()=>fill(rects([[4,-300,30,260]]),C.wall2),6,3,-2);
 S2(E(0,-104,24,12,263),C.cheese,5);S2(E(0,-246,17,10,264),C.cheese,5);
 at(0,-296,a,()=>{const P=B([[-138,4],[-120,-14],[-70,-22],[-24,-8],[0,-14],[24,-8],[70,-22],[120,-14],[138,4],[118,2],[70,-4],[26,14],[0,10],[-26,14],[-70,-4],[-118,2]],265,.4);shape(P,C.yel,6,3,-2);fill(dots([[-138,2,8],[138,2,8]]),C.wall2);ink(dots([[-138,2,8],[138,2,8]]),4.5)});
 S2(E(0,-298,18,18,266),C.cheese,6);S2(B([[0,-366],[-11,-342],[0,-318],[11,-342]],267,.3),C.yel,5);
 for(const s of[-1,1]){const x=s*138*Math.cos(a),y=-296+s*138*Math.sin(a),w=Math.sin(T*1.4+1)*3;
  const ch=segs([[x,y+8,x-56+w,-134+y+296],[x,y+8,x+56+w,-134+y+296],[x,y+8,x+w,-128+y+296]]);ink(ch,5);
  const X=x+w,Y=y+162,P=new Path2D();P.moveTo(X-68,Y-2);P.bezierCurveTo(X-56,Y+52,X+56,Y+52,X+68,Y-2);P.closePath();S2(E(X,Y-2,68,11,268+s),C.crust,5);pat(P,C.yel,()=>fill(B([[X+20,Y-10],[X+46,Y+12],[X+10,Y+50],[X+80,Y+50],[X+80,Y-10]],270+s,.3),C.wall2),6,3,-2);L([[X-46,Y+12],[X-34,Y+24]],6,WHT,272+s)}
 gleam([[52,-344,17,0],[-104,-108,12,1.9]])}};

PROPS.microscope={w:250,h:346,grip:[70,-190],d(o){
 shape(rp([[-104,-34],[104,-34],[118,-4],[-118,-4]],12,280),C.tealD,7);
 /* arm, bent like a C */
 const A=B([[24,-292],[66,-282],[98,-240],[104,-180],[92,-120],[74,-86],[76,-30],[14,-30],[18,-92],[46,-126],[58,-180],[50,-222],[16,-244]],281,.6);pat(A,C.tealL,()=>fill(B([[70,-300],[86,-220],[80,-130],[52,-80],[56,-20],[130,-20],[130,-300]],282,.4),C.teal),7);L([[48,-270],[72,-250],[82,-214]],7,C.aqua,283);
 S2(E(66,-110,20,20,284),STEEL,6);S2(E(66,-110,8,8,285),steelD,4);S2(E(80,-206,15,15,286),STEEL,5.5);
 /* mirror */
 S2(E(-40,-52,26,14,287),SKY,5);L([[-52,-54],[-40,-58]],4,WHT,288);
 /* tube, leaning back */
 at(-14,-196,.2,()=>{S2(bx(-13,44,13,86,4,290),STEEL,5.5);S2(bx(-8,84,8,100,3,291),steelD,5);S2(bx(-25,20,25,48,6,292),C.yel,6);
  const P=bx(-22,-86,22,24,6,293);pat(P,C.cream,()=>{fill(rects([[8,-90,30,120]]),C.blueL)},6,3,-2);S2(bx(-27,-52,27,-36,5,294),C.tom,5);S2(bx(-15,-122,15,-84,4,295),STEEL,5.5);S2(bx(-24,-140,24,-120,7,296),C.ink,4)});
 /* table with a slide, and the one who is being looked at */
 shape(bx(-104,-92,44,-76,5,297),DK,6);S2(bx(-84,-101,8,-92,2,298),'#DDF1F4',4.5);
 at(-88,-104,0,()=>{const w=Math.sin(T*4)*2,P=B([[-17,-2],[-21,-16],[-10,-30+w*.4],[6,-31],[17,-18],[15,-3],[0,0]],299,.8);ink(cs([[[-12,-27],[-19,-39+w]],[[2,-30],[4,-43+w]],[[14,-24],[24,-33+w]]],300,.3),5.5);fill(P,GR);ink(P,5);fill(dots([[-7,-17,5.5],[7,-17,5.5]]),C.cream);fill(dots([[-6,-16,2.8],[8,-16,2.8]]),C.ink);ink(K([[-5,-7],[1,-4],[7,-8]],303,.2),3)})}};

PROPS.micpad={w:350,h:310,d(o){
 /* spiral notepad */
 at(-54,-146,-.09,()=>{S2(bx(-92,-120,112,140,8,310),C.blueL);const P=bx(-100,-126,102,132,8,311);pat(P,WHT,()=>{fill(rects([[-120,-140,240,34]]),C.tom);ink(segs(row(6,i=>[-110,-66+i*34,110,-66+i*34])),2.5,C.blueL)},7);
  const X=row(8,i=>-84+i*24);fill(dots(X.map(x=>[x,-112,5])),C.ink);const Q=segs(X.map(x=>[x,-112,x,-142]));ink(Q,11);ink(Q,5,STEEL);
  ink(scrawl([[-80,-34,-68,19],[-14,72,-68,19],[-80,4,-34,19],[24,66,-34,19],[-80,-30,0,19],[-12,30,0,19],[-80,-36,34,19]],319),4.4,cob);L([[-82,-24],[-40,-27],[4,-25]],4.5,C.tom,317)});
 /* pen, thrown across the page */
 at(-80,-52,1.12,()=>{S2(bx(-8,-104,8,-84,4,320),C.yel);shape(bx(-14,-90,14,22,8,321),C.tealL,6);S2(rp([[-13,18],[13,18],[4,54],[-4,54]],3,322),STEEL);L([[0,52],[0,64]],6,C.ink,323);tube([[13,-78],[24,-72],[24,-30]],6,STEEL,324,8)});
 /* microphone */
 at(98,-126,.42,()=>{const h=rp([[-20,-26],[20,-26],[13,112],[-13,112]],8,326);pat(h,DK,()=>fill(rects([[-30,-30,24,150]]),C.blueD),6);S2(bx(-5,12,5,32,4,327),C.tom,3.5);
  const H=B([[-40,-62],[-34,-96],[0,-114],[34,-96],[40,-62],[30,-34],[-30,-34]],329,.5);pat(H,STEEL,()=>{const g=[];for(let i=-6;i<8;i++)g.push([-60+i*15,-20,-10+i*15,-120],[60-i*15,-20,10-i*15,-120]);ink(segs(g),3.2,steelD)},7);S2(bx(-42,-58,42,-42,6,330),C.yel,5.5);L([[-24,-78],[-16,-94],[-4,-100]],7,WHT,331);
  S2(bx(-26,-36,26,-22,5,332),steelD,5.5)});}};

PROPS.tornpaper={w:176,h:156,grip:[-40,-40],d(o){at(0,-82,-.07,()=>{const p=[[-78,-62],[72,-64],[64,-50],[70,-38],[52,-28],[54,-14],[34,-8],[32,8],[14,12],[10,30],[-10,32],[-14,48],[-34,48],[-40,62],[-58,58],[-64,68],[-77,64]];
 const P=O(p,340,.6);const q=O(p.map(([x,y],i)=>i>1&&i<16?[x+8,y+7]:[x,y]),341,.4);fill(q,'#FFFFFF');fill(P,C.cream);G(()=>{ctx.translate(3,-2);ink(q,6)});
 G(()=>{ctx.clip(P);ink(segs([[-90,-36,90,-38],[-90,-12,90,-14],[-90,12,90,10],[-90,36,90,34]]),2.4,C.blueL);
  ink(scrawl([[-62,-18,-38,16],[-6,74,-40,16],[-64,4,-14,16],[20,66,-16,16],[-64,-34,10,16],[-20,44,8,16],[-62,-26,34,16]],343),4,cob)});
 })}};

PROPS.betboard={w:388,h:326,grip:[0,-24],d(o){
 const F=bx(-178,-316,178,-20,8,360);shape(F,C.crust,7);ink(segs([[-172,-300,-156,-300],[160,-36,172,-36]]),4,C.wood);
 const P=bx(-160,-298,160,-40,4,361);pat(P,'#23504C',()=>{G(()=>{ctx.globalAlpha*=.16;fill(un(E(-70,-120,90,34,362),E(90,-220,80,30,363)),WHT)})},6,2,-2);
 ink(K([[1,-282],[-2,-170],[2,-56]],364,.8),6,C.cream);ink(K([[-144,-166],[0,-169],[146,-165]],365,.8),5,C.cream);
 /* player one: curls and a grin; player two: moustache, not amused */
 at(-80,-226,0,()=>{ink(E(0,4,34,36,366,.8),6,C.yel);const h=new Path2D();for(let i=0;i<7;i++){const u=Math.PI*(1.02+i*.16);h.moveTo(Math.cos(u)*40+11,2+Math.sin(u)*42);h.arc(Math.cos(u)*40,2+Math.sin(u)*42,11,0,6.2832)}ink(h,5,C.yel);fill(dots([[-12,-2,4.5],[13,-2,4.5]]),C.yel);ink(cs([[[-17,14],[0,26],[17,13]]],368),5.5,C.yel)});
 at(82,-226,0,()=>{ink(E(0,2,36,40,370,.8),6,C.pink);ink(cs([[[-20,-34],[-14,-50]],[[-4,-38],[-2,-54]],[[12,-36],[16,-51]],[[-20,-14],[-8,-10]],[[22,-14],[10,-10]]],371),5,C.pink);fill(dots([[-12,-3,4.5],[14,-3,4.5]]),C.pink);fill(B([[0,8],[-12,8],[-26,18],[-12,18],[0,15],[12,18],[27,18],[13,8]],374,.4),C.pink);ink(K([[-10,28],[1,25],[12,28]],375,.4),5,C.pink)});
 /* the score */
 const t=(x,y,n)=>{const a=[];for(let i=0;i<Math.min(4,n);i++)a.push([x+i*16,y-32+(i%2)*4,x+i*16-3,y+32]);if(n>4)a.push([x-12,y+20,x+60,y-20]);return a};
 ink(segs([...t(-132,-108,5),...t(-58,-108,3)]),6.5,C.yel);ink(segs(t(40,-108,2)),6.5,C.pink);
 /* ledge, chalk, sponge */
 shape(bx(-186,-32,186,-8,5,376),C.wood,7);S2(bx(-142,-42,-96,-31,4,377),WHT,4.5);S2(bx(-84,-41,-60,-31,4,378),C.pink,4.5);S2(bx(92,-54,148,-31,6,379),C.yel,5);ink(segs([[96,-39,144,-39]]),6,C.tom)}};

// ================= KITCHEN =================
PROPS.fullglass={w:190,h:214,grip:[0,-100],d(o){const u=(T*.42)%1,wt='#62B7D3',wd='#3F97BA';
 const w=Math.sin(T*3)*1.5,P=O([[-74,-184],[74,-184],[62,-14],[54,-6],[-54,-6],[-62,-14]],381,.4),H=t=>{const Q=new Path2D();Q.moveTo(-72,t);Q.bezierCurveTo(-58,-201-w,-24,-204-w,2,-204+w);Q.bezierCurveTo(28,-204+w,62,-201+w,72,t);return Q};
 fill(P,'#DDF1EC');const q=O([[-68,-186],[68,-186],[51,-30],[-51,-30]],383,.3);fill(q,wt);fill(H(-184),wt);G(()=>{ctx.clip(q);fill(O([[30,-190],[90,-190],[80,-20],[12,-20]],382,.3),wd);ink(dots([[-22,-72,6],[8,-52,5],[22,-104,7],[-10,-124,4.5],[-30,-44,4],[30,-66,4]]),3.5,WHT)});ink(segs([[-49,-29,49,-29]]),4.5,WHT);
 /* the hill of water above the rim */
 G(()=>{ctx.translate(3,-2);ink(un(segs([[-76,-186,-62,-14,-54,-6,54,-6,62,-14,76,-186]]),H(-185)),7)});L([[-42,-189],[-18,-194],[12,-195]],5.5,WHT,387);
 L([[-46,-164],[-40,-72]],9,WHT,386);fill(dots([[-38,-54,4.5]]),WHT);
 /* one drop over the edge */
 L([[76,-186],[78,-160],[74,-128+u*60]],15,C.ink,388);L([[76,-186],[78,-160],[74,-128+u*60]],6,wt,388);const y=-116+u*66;S2(B([[73-u*3,y-24],[62-u*3,y],[73-u*3,y+13],[84-u*3,y]],389,.3),wt,5);L([[69-u*3,y+1],[70-u*3,y+5]],4,WHT,390)}};

PROPS.moka={w:250,h:330,grip:[92,-190],d(o){
 steam([-104,-86,-68],-264,50,7);
 /* handle */
 tubes([K([[52,-232],[98,-236],[104,-216],[92,-150]],400,.4)],20,DK,12);L([[64,-238],[94,-238]],4,C.blueD,401);
 /* boiler: eight sides, three of them visible */
 const lo=[[-46,-112],[46,-112],[70,-12],[62,-4],[-62,-4],[-70,-12]],A=rp(lo,4,402);
 pat(A,STEEL,()=>{fill(O([[-60,-120],[-18,-120],[-28,4],[-90,4]],403,0),WHT);fill(O([[20,-120],[60,-120],[90,4],[30,4]],404,0),steelD);ink(segs([[-18,-112,-28,0],[20,-112,30,0]]),4.5);fill(rects([[-90,-20,180,30]]),'#C3CFD6');ink(segs([[-18,-112,-28,0],[20,-112,30,0]]),4.5)},7);
 S2(E(4,-72,9,9,405),C.yel,4.5);fill(dots([[4,-72,3]]),C.ink);
 /* upper pot with its beak */
 const up=[[-42,-126],[42,-126],[64,-240],[-54,-240],[-92,-246],[-60,-204]],Z=rp(up,4,406);
 pat(Z,STEEL,()=>{fill(O([[-100,-260],[-20,-260],[-16,-120],[-60,-120]],407,0),WHT);fill(O([[24,-260],[80,-260],[60,-110],[16,-110]],408,0),steelD);ink(segs([[-20,-244,-16,-122],[24,-244,16,-122]]),4.5)},7);
 S2(rp([[-52,-128],[52,-128],[56,-108],[-56,-108]],5,409),C.blueL,6);ink(segs([[-34,-122,-34,-114],[-12,-122,-12,-114],[10,-122,10,-114],[32,-122,32,-114]]),4);
 /* lid and knob */
 const l=rp([[-70,-238],[-38,-266],[34,-266],[68,-238]],4,410);pat(l,STEEL,()=>{fill(O([[-90,-230],[-40,-270],[-12,-270],[-22,-230]],411,0),WHT);fill(O([[18,-270],[40,-270],[80,-230],[28,-230]],412,0),steelD);ink(segs([[-12,-268,-20,-238],[16,-268,24,-238]]),4)},6,3,-2);
 S2(B([[-12,-266],[-15,-284],[0,-294],[15,-284],[12,-266]],413,.4),DK,5.5);
 L([[-34,-206],[-30,-160]],8,'#FFFFFF',414);L([[-44,-88],[-52,-46]],8,'#FFFFFF',415);
 /* one small coffee tear */
 S2(B([[-88,-226],[-94,-212],[-88,-204],[-81,-212]],416,.3),BRN,4)}};

PROPS.onecoin={w:200,h:200,grip:[-66,-46],d(o){
 fill(E(6,-95,92,92,420),C.ink);shape(E(-2,-98,90,90,421,.8),C.yel,7);
 const s=new Path2D();for(let i=0;i<12;i++){const u=i/12*6.2832;star5(-2+Math.sin(u)*74,-98-Math.cos(u)*74,9).forEach((p,k)=>k?s.lineTo(...p):s.moveTo(...p));s.closePath()}fill(s,C.crust);
 const P=E(-2,-98,58,58,422,.5);S2(P,'#D3DCE0',6);G(()=>{ctx.clip(P);fill(E(20,-76,60,60,423),'#BCC8CF');ctx.font='400 88px Dela';ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle=C.ink;ctx.fillText('1',-22,-66);ink(euroP(26,-96,17),8)});
 const a=new Path2D();a.arc(-2,-98,85,Math.PI*1.08,Math.PI*1.3);ink(a,6,WHT)}};

PROPS.emptypan={w:376,h:172,grip:[150,-128],d(o){
 S2(rp([[84,-88],[94,-112],[172,-152],[184,-132],[112,-78]],8,430),C.wood,6);S2(dots([[166,-137,5]]),C.cream,3.5);S2(rp([[76,-86],[88,-114],[108,-118],[116,-88]],5,431),steelD,5);
 const X=-44,Y=-104,F=new Path2D();F.moveTo(X-136,Y);F.ellipse(X,Y,136,56,0,Math.PI,0,true);F.bezierCurveTo(X+132,-34,X+100,-7,X+64,-7);F.lineTo(X-64,-7);F.bezierCurveTo(X-100,-7,X-132,-34,X-136,Y);F.closePath();
 shape(E(X,Y,136,56,432,.5),'#4A587A',7);fill(E(X,Y+5,116,43,433,.4),'#2E3856');shape(F,'#4A587A',7);L([[X-112,-58],[X-92,-30]],8,C.blue,434);ink(cs([[[X-88,Y-14],[X-52,Y-30],[X-24,Y-33]],[[X-10,Y-33],[X-4,Y-33]]],435),6,C.blue);
 /* the last crumb */
 at(X+2,Y+8,0,()=>{ctx.scale(1.35,1.35);G(()=>{ctx.globalAlpha*=.4;fill(E(3,9,24,7,436),'#0F1426')});const P=B([[-17,4],[-20,-8],[-9,-17],[4,-15],[17,-11],[19,1],[8,9],[-6,8]],437,.5);shape(P,'#E3B27B',4.5,1.5,-1);
  const b=blinkAt(T,438)>.5;ink(b?segs([[-9,-4,-3,-4],[5,-4,11,-4]]):segs([[-6,-5,-6,-4],[8,-5,8,-4]]),b?3:5.5);ink(K([[-3,4],[1,1],[5,4]],439,.2),3)})}};

/* lies on the floor of a stage, 1000 long; y up to -16 */
PROPS.tapeline={w:300,h:300,d(o){/* tape running across the floor from the back wall towards the viewer */const p=[[-9,-66],[-2,-69],[4,-64],[10,-68],[22,60],[36,210],[52,372],[-46,372],[-32,210],[-19,60]],P=O(p,440,.4);
 fill(P,C.yel);G(()=>{ctx.clip(P);ctx.fillStyle=C.ink;for(let k=0;k<9;k++){const y=-60+k*k*4.2+k*16,h=7+k*2.6;ctx.beginPath();ctx.moveTo(-70,y+h*1.5);ctx.lineTo(70,y-h*.6);ctx.lineTo(70,y+h*.5);ctx.lineTo(-70,y+h*2.6);ctx.fill()}});ink(P,5)}};

// ================= LITTLE CARDS =================
PROPS.path={w:380,h:300,d(o){card(SKY,()=>{fill(dots([[-126,-240,25]]),C.yel);ink(dots([[-124,-242,25]]),4.5);cloud(116,-226,.66,501,5);
 land([[-200,-120],[-120,-160],[-40,-140],[60,-176],[150,-150],[200,-166]],'#A9CF6B',505,5);
 land([[-200,-70],[-140,-104],[-70,-168],[10,-214],[80,-196],[140,-140],[200,-108]],GR,507,5.5,()=>{fill(B([[-230,-30],[-120,-84],[-50,-120],[-90,-40],[-60,30],[-230,30]],508,.5),LG);
  ink(segs([[-150,-52,-146,-64],[-140,-50,-138,-64],[-104,-112,-100,-124],[126,-104,130,-116],[138,-102,140,-116],[88,-36,92,-48],[100,-34,102,-48],[-128,-14,-124,-26],[78,-146,82,-157],[-30,-166,-26,-177]]),4.5,LF)});
 const R=ribbon([[-34,30,92],[-4,-16,74],[62,-46,50],[96,-74,38],[58,-98,27],[-22,-112,24],[-60,-134,21],[-30,-156,16],[20,-168,13],[38,-184,11],[18,-206,8]],510);fill(R.P,'#F0D9B0');G(()=>{ctx.translate(2,-1);ink(R.e,5)});
 fill(dots([[-6,2,5,3.4],[26,-20,4.4,3],[72,-60,4,2.6],[20,-104,3.4,2.2],[-40,-130,3,2]]),C.crust);
 /* a bench-sized reward on top: one tree */
 roundTree(-14,-206,.72,LF,520);fir(-138,-96,.72,522);fir(-164,-80,.86,524);fir(146,-134,.7,526);fir(170,-112,.86,528);
 merged(puff([[-150,-14,24],[-120,-6,20],[-176,-4,22]],530),LF,5);fill(dots([[-158,-20,4.5],[-134,-14,4.5],[-116,-10,4.5]]),C.tom);
 /* the walker, nearly half way */
 at(66,-56,0,()=>{const w=Math.sin(T*5)*5;ink(segs([[0,-20,-6+w,0],[0,-20,7-w,0]]),7);ink(segs([[14,-34,20,1]]),4,C.wood);S2(B([[-19,-46],[-8,-48],[-6,-24],[-18,-22]],532,.2),C.tom,4);S2(B([[-8,-46],[7,-46],[9,-18],[-9,-18]],533,.2),C.yel,4);ink(segs([[3,-38,14,-32]]),5.5);S2(dots([[1,-56,10]]),SK,4);S2(B([[-13,-59],[-7,-69],[7,-69],[15,-58],[0,-61]],534,.2),C.wood,4)})})}};

PROPS.road={w:380,h:300,d(o){card(SKY,()=>{fill(dots([[4,-172,46]]),C.yel);ink(dots([[6,-174,46]]),4.5);cloud(-118,-236,.6,541,5);cloud(124,-246,.52,547,4.5);
 const m=O([[-200,-140],[-150,-196],[-124,-172],[-84,-216],[-20,-140]],550,.7),n=O([[20,-140],[76,-202],[112,-168],[148,-190],[210,-140]],551,.7);S2(m,C.blueD,5);S2(n,C.blueD,5);S2(O([[-102,-197],[-84,-216],[-66,-194],[-76,-190],[-86,-198],[-94,-190]],552,.3),WHT,4);S2(O([[60,-184],[76,-202],[92,-186],[82,-180],[74,-188]],553,.3),WHT,4);
 const g=rects([[-210,-146,420,170]]);fill(g,GR);fill(polys([[[-210,-60],[-120,-60],[-20,-146],[-210,-146]],[[210,-146],[20,-146],[140,-60],[210,-60]]]),LG);ink(segs([[-210,-147,210,-147]]),5);
 fill(polys([[[-176,20],[176,20],[13,-146],[-13,-146]]]),C.cream);fill(polys([[[-152,20],[152,20],[10,-146],[-10,-146]]]),DK);G(()=>{ctx.translate(2,-1);ink(segs([[-176,20,-13,-146],[176,20,13,-146]]),5)});
 /* the white line, all the way to the horizon */
 const y=k=>-146+k*166;fill(polys([[1.05,.72],[.6,.42],[.35,.25],[.205,.14],[.11,.07]].map(([a,b])=>[[-15*a,y(a)],[15*a,y(a)],[15*b,y(b)],[-15*b,y(b)]])),WHT);
 /* poles with a wire and two swallows */
 const p=[[172,-40,150],[108,-84,96],[72,-108,62],[50,-123,40],[36,-132,27]];ink(segs(p.flatMap(([x,b,h])=>[[x,b,x,b-h],[x-h*.13,b-h*.88,x+h*.13,b-h*.88]])),4.5);const w=new Path2D();p.forEach(([x,b,h],i)=>{const Y=b-h*.9;if(!i)w.moveTo(230,Y-34),w.quadraticCurveTo(x+20,Y+4,x,Y);else{const[a,c,e]=p[i-1];w.quadraticCurveTo((a+x)/2,(c-e*.9+Y)/2+12,x,Y)}});ink(w,2.6);
 fir(-152,-62,.95,560);fir(-114,-86,.6,562);fir(-88,-106,.42,564);
 merged(puff([[-178,-6,20],[-156,4,16]],566),LF,5);
 /* a tortoise is considering it */
 at(134,-12+Math.abs(Math.sin(T*2))*-1.5,0,()=>{ctx.scale(1.15,1.15);ink(segs([[-12,-3,-13,5],[12,-3,13,5]]),8);const h=dots([[-25,-13+Math.sin(T*2)*1.5,8.5]]);S2(h,LG,4);S2(B([[-19,-4],[-17,-19],[0,-28],[17,-19],[20,-4],[0,-1]],568,.3),C.crust,4.5);ink(cs([[[-8,-23],[-7,-12],[-13,-4]],[[7,-23],[8,-12],[13,-4]],[[-7,-12],[8,-12]]],569,.2),3,C.wood);fill(dots([[-27,-14+Math.sin(T*2)*1.5,2]]),C.ink)})})}};

PROPS.summer={w:380,h:300,d(o){card('#A9DCE6',()=>{
 /* the sun is on holiday too */
 at(110,-232,0,()=>{ctx.scale(.86,.86);const a=[];for(let i=0;i<20;i++){const u=i/20*6.2832+T*.12,k=i%2?47:64;a.push([Math.cos(u)*k,Math.sin(u)*k])}S2(O(a,601,.5),OR,5);S2(E(0,0,43,43,602),C.yel,5);const g=B([[-29,-13],[-4,-11],[0,-9],[4,-11],[29,-13],[25,4],[13,8],[3,0],[0,-3],[-3,0],[-13,8],[-25,4]],603,.2);fill(g,C.ink);ink(g,3);ink(segs([[-22,-7,-15,-1],[9,-7,16,-1]]),3.5,WHT);ink(K([[-14,17],[0,25],[15,15]],604,.3),5);cheek([[-27,14,6],[28,13,6]],.6)});
 fill(rects([[-210,-142,420,70]]),SEA);ink(segs([[-210,-142,210,-142]]),5);ink(cs([[[-150,-120],[-136,-114],[-122,-120]],[[40,-122],[54,-116],[68,-122]],[[120,-108],[134,-102],[148,-108]]],605,.2),4,WHT);
 at(56+Math.sin(T*.6)*6,-138,0,()=>{S2(O([[-2,-40],[-2,-8],[-22,-8]],608,.2),WHT,4);S2(O([[-22,-5],[18,-5],[10,6],[-14,6]],609,.2),C.tom,4)});
 const f=Math.sin(T*1.4)*4,S=B([[-230,-88],[-140,-94+f],[-60,-84],[40,-92-f],[130,-84],[230,-94],[230,40],[-230,40]],610,.4);G(()=>{ctx.translate(0,-9);ink(S,9,WHT)});S2(S,SAND,5);fill(dots([[-160,-50,3],[-20,-14,3],[60,-68,3],[170,-60,3],[20,-60,2.6],[-172,-14,3],[90,-10,2.6]]),SANDD);
 /* towel in the shade */
 G(()=>{ctx.globalAlpha*=.8;fill(E(-60,-34,124,24,611),SANDD)});
 pat(O([[-150,-62],[8,-62],[30,-18],[-172,-18]],612,.5),WHT,()=>fill(polys(row(5,i=>{const a=i*.2+.02,b=a+.11,t=u=>-150+158*u,q=u=>-172+202*u;return[[t(a),-64],[t(b),-64],[q(b),-14],[q(a),-14]]})),C.tealL),5,3,-2);
 /* umbrella */
 at(-74,-44,-.13,()=>{tubes([K([[0,0],[0,-166]],613,.2)],7,C.cream,9);const n=6,R=112,q=[];const top=[0,-226],y=-150,X=i=>-R+i*2*R/n;
  const D=new Path2D();D.moveTo(-R,y);D.bezierCurveTo(-R*.94,-206,-R*.4,-226,0,-228);D.bezierCurveTo(R*.4,-226,R*.94,-206,R,y);for(let i=n;i>0;i--)D.quadraticCurveTo((X(i)+X(i-1))/2,y-15,X(i-1),y);D.closePath();
  pat(D,C.tom,()=>{for(const i of[1,3,5]){const P=new Path2D(),a=X(i),b=X(i+1);P.moveTo(...top);P.quadraticCurveTo(a*.95,-205,a,y+6);P.lineTo(b,y+6);P.quadraticCurveTo(b*.95,-205,...top);P.closePath();fill(P,WHT)}},6,3,-2);S2(dots([[0,-232,8]]),C.yel,4.5)});
 /* ice cream, planted within reach */
 at(120,-4,.1,()=>{ctx.scale(.9,.9);pat(O([[-29,-78],[29,-78],[3,4],[-3,4]],620,.4),'#E3A55C',()=>ink(segs([[-34,-70,14,10],[-14,-84,30,-20],[34,-70,-14,10],[14,-84,-30,-20]]),4,C.wood),5.5,3,-2);
  S2(dots([[-15,-92,23]]),C.pink,5.5);S2(dots([[17,-92,23]]),C.cream,5.5);S2(dots([[1,-122,24]]),C.tealL,5.5);L([[-14,-128],[-8,-137]],5.5,WHT,621);S2(dots([[5,-150,9.5]]),C.tom,4.5);L([[6,-159],[12,-170]],4,C.ink,622);fill(B([[-36,-78],[36,-78],[32,-68],[20,-72],[12,-62],[2,-72],[-14,-70],[-22,-60],[-32,-70]],623,.3),C.pink);ink(K([[36,-76],[32,-68],[20,-72],[12,-60],[2,-72],[-14,-70],[-22,-58],[-32,-70],[-36,-76]],623,.3),4.5)})})}};

PROPS.coast={w:380,h:300,d(o){const f=Math.sin(T*1.3)*4;card(SEA,()=>{
 fill(B([[230,-330],[230,20],[120,20],[96,-60],[150,-140],[120,-220],[160,-330]],640,.6),SEAD);
 const cst=d=>B([[-240,-330],[66+d,-330],[52+d,-276],[4+d,-246],[-14+d,-206],[22+d,-172],[64+d*.9,-150],[70+d,-112],[30+d,-84],[-14+d,-66],[-22+d,-30],[10+d,30],[-240,30]],641,.5);
 fill(cst(48+f),SEAL);ink(cst(30+f),7,WHT);fill(cst(30+f),'#A9D3DF');ink(cst(16-f*.5),5,WHT);S2(cst(6),SAND,5.5);
 pat(cst(-24),GR,()=>{fill(polys([[[-200,-300],[-110,-300],[-100,-214],[-200,-206]],[[-200,-92],[-124,-96],[-116,-20],[-200,-10]]]),LG);fill(polys([[[-200,-198],[-140,-202],[-132,-112],[-200,-104]]]),'#D8C85A');
  ink(segs([...row(5,i=>[-196,-186+i*18,-138,-190+i*18]),[-200,-204,-104,-210,-100,-300],[-200,-98,-126,-102,-116,0]]),3.5,LF);
  const rd=K([[-70,-310],[-84,-250],[-104,-196],[-88,-150],[-46,-130],[-60,-90],[-92,-50],[-78,20]],644,.4);ink(rd,17);ink(rd,10,C.cream)},5,2,-2);
 /* village from above: roofs, trees, parasols */
 const rf=(x,y,r,c,d)=>at(x,y,r,()=>{const q=rects([[-15,-11,30,22]]);fill(q,c);fill(rects([[-15,0,30,11]]),d);ink(q,4.5);ink(segs([[-15,0,15,0]]),3)});
 rf(-50,-214,.3,C.tom,C.tomD);rf(-44,-262,-.2,OR,C.crust);rf(-6,-134,.15,C.tom,C.tomD);rf(-124,-168,.1,OR,C.crust);rf(-54,-46,-.3,C.tom,C.tomD);
 const tr=[[-128,-262,17],[-150,-240,13],[-20,-296,12],[-120,-134,12],[-44,-168,12],[18,-120,12],[-142,-46,17],[-160,-70,12],[-30,-104,10]];const P=puff(tr,650);ink(P,9);fill(P,LF);fill(dots(tr.map(([x,y,r])=>[x-r*.25,y-r*.3,r*.4])),GR);
 for(const [x,y,c] of[[4,-198,C.tom],[-2,-228,C.yel],[56,-128,C.tom],[-4,-44,C.yel],[8,-14,C.tom]]){fill(E(x+4,y+4,11,10,655),SANDD);fill(dots([[x,y,11]]),c);fill(polys([0,2,4].map(i=>[[x,y],[x+Math.cos(i*1.047)*11,y+Math.sin(i*1.047)*11],[x+Math.cos((i+1)*1.047)*11,y+Math.sin((i+1)*1.047)*11]])),WHT);ink(dots([[x,y,11]]),3.5)}
 /* two boats, seen by a gull */
 const bt=(x,y,r,c,s)=>at(x,y,r,()=>{ink(cs([[[-9,28],[-13,40],[-16,50]],[[9,28],[13,40],[16,50]]],660,.4),4.5,WHT);const h=B([[0,-34],[-13,-8],[-12,24],[12,24],[13,-8]],661,.3);S2(h,c,5);fill(B([[0,-18],[-7,-4],[-7,16],[7,16],[7,-4]],662,.2),C.crust)},s);
 bt(132+Math.sin(T*.7)*4,-206,.5,WHT,1);bt(112,-44+Math.cos(T*.6)*3,-.7,C.tom,.8);
 ink(cs([[[80,-262],[92,-256],[104,-262]],[[148,-118],[160,-112],[172,-118]],[[120,-140],[130,-135],[140,-140]],[[60,-28],[70,-23],[80,-28]]],665,.2),4,WHT);
 at(66,-226,-.5,()=>{const w=Math.sin(T*3)*3,g=B([[-30,2+w],[-14,-8],[0,-4],[14,-8],[30,2+w],[12,0],[3,8],[0,13],[-3,8],[-12,0]],667,.2);ink(g,7);fill(g,WHT)})})}};

PROPS.waitingroom={w:380,h:300,d(o){card(C.aqua,()=>{
 fill(rects([[-200,-140,400,70]]),'#93CCC3');fill(rects([[-200,-144,400,8]]),WHT);
 const F=rects([[-210,-74,420,100]]);fill(F,'#E3C08A');const l=[];for(let i=-6;i<=6;i++)l.push([i*30,-74,i*62,20]);ink(segs([...l,[-210,-46,210,-46]]),3.5,'#C99B5C');fill(rects([[-210,-84,420,12]]),WHT);ink(segs([[-210,-73,210,-73],[-210,-85,210,-85]]),4.5);
 /* clock: it has been twenty minutes. or an hour */
 S2(dots([[-104,-226,36]]),WHT,6);ink(segs(row(12,i=>{const a=i*Math.PI/6,r=i%3?26:22;return[-104+Math.cos(a)*r,-226+Math.sin(a)*r,-104+Math.cos(a)*28,-226+Math.sin(a)*28]})),3.5);const h=T*.5;ink(segs([[-104,-226,-104+Math.sin(h)*22,-226-Math.cos(h)*22],[-104,-226,-104+Math.sin(4+h/12)*14,-226-Math.cos(4+h/12)*14]]),5.5);fill(dots([[-104,-226,4.5]]),C.tom);
 /* picture and door */
 S2(rects([[-40,-262,96,66]]),C.crust,5);const q=rects([[-30,-253,76,48]]);pat(q,SKY,()=>{fill(B([[-34,-200],[-20,-226],[4,-236],[24,-222],[50,-230],[50,-198]],680,.3),GR);fill(dots([[28,-240,7]]),C.yel)},4,1,-1);
 S2(rects([[98,-256,72,184]]),WHT,5);S2(rects([[106,-248,56,176]]),C.tealL,5);S2(rects([[118,-234,32,54]],3),SKY,4.5);ink(segs([[124,-190,142,-224]]),4,WHT);fill(dots([[115,-152,5]]),C.yel);
 /* four chairs, nobody */
 const X=[-134,-68,-2,64],y=-28;ink(segs([[-160,y-26,92,y-26],...[-124,-20,54].flatMap(x=>[[x,y-26,x-9,y+10],[x,y-26,x+9,y+10]])]),11);ink(segs([[-160,y-26,92,y-26],...[-124,-20,54].flatMap(x=>[[x,y-26,x-9,y+10],[x,y-26,x+9,y+10]])]),4.5,STEEL);
 X.forEach((x,i)=>{shape(bx(x-28,y-116,x+28,y-54,12,684+i),C.tom,5.5,3,-2);shape(bx(x-31,y-54,x+31,y-30,9,690+i),C.tom,5.5,3,-2)});ink(segs(X.map(x=>[x-16,y-104,x+4,y-104])),5.5,C.pink);
 
 /* the plant */
 at(146,-6,0,()=>{ctx.scale(.88,.88);const s=Math.sin(T*1.2)*2,lf=(a,l,w,id)=>{const c=Math.cos(a),d=Math.sin(a),p=(u,v)=>[c*u-d*v,-44+d*u+c*v];return B([p(0,0),p(l*.4,-w),p(l*.8,-w*.6),p(l,s),p(l*.8,w*.6),p(l*.4,w)],id,.4)};
  [[-2.75,60,11],[-.4,60,11],[-2.35,82,14],[-.8,80,14],[-1.98,98,15],[-1.18,98,15],[-1.57,110,16]].forEach(([a,g,w],i)=>S2(lf(a,g,w,700+i),i%2?GR:LF,4.5));ink(segs([[0,-50,0,-128],[0,-50,-34,-116],[0,-50,34,-116]]),3.5,LD);
  S2(O([[-34,-52],[34,-52],[24,2],[-24,2]],710,.4),C.crust,5.5);S2(bx(-38,-62,38,-46,4,711),C.crust,5.5)})})}};

PROPS.floorboards={w:380,h:300,d(o){const g=.5+.5*Math.sin(T*2.4);card(C.blueL,()=>{
 /* two dull walls so that the floor can shine */
 fill(polys([[[-20,-300],[210,-300],[210,-96],[-20,-150]]]),'#D9E0EA');
 const wl=segs(row(9,i=>[-188+i*22,-300,-188+i*22,-60]));G(()=>{ctx.beginPath();ctx.rect(-220,-300,200,240);ctx.clip();ink(wl,5,'#B1BFD2')});ink(segs([[-20,-300,-20,-160]]),5);
 S2(O([[62,-262],[138,-262],[138,-186],[62,-190]],720,.4),C.blue,5);S2(O([[72,-252],[128,-252],[128,-197],[72,-200]],721,.3),'#EEF2F6',4);
 /* the floor */
 const F=O([[-20,-158],[230,-94],[230,40],[-230,40],[-230,-84]],722,.4);fill(F,C.yel);G(()=>{ctx.clip(F);fill(E(10,-52,170+g*10,66+g*6,723),lite);fill(E(16,-48,96+g*8,38+g*4,724),'#FFFBE0');
  /* boards run from the left wall to us */
  const l=[];for(let i=1;i<12;i++){const u=i/12,x0=lerp(-20,-262,u),y0=lerp(-158,-72,u);l.push([x0,y0,x0+330,y0+116])}ink(segs(l),4.5,C.crust);
  const j=[];[[.5,.3],[1.5,.62],[2.5,.18],[3.5,.5],[4.5,.75],[5.5,.34],[6.5,.6],[7.5,.42],[8.5,.7]].forEach(([i,k])=>{const a=(i-.5)/12,b=(i+.5)/12,p=u=>[lerp(-20,-262,u)+330*k,lerp(-158,-72,u)+116*k];const A=p(a),Z=p(b);j.push([...A,...Z])});ink(segs(j),4.5,C.crust);
  ink(cs([[[24,-126],[44,-120],[60,-112]],[[-70,-96],[-50,-90],[-34,-82]],[[100,-84],[118,-76],[136,-72]],[[-112,-48],[-92,-42],[-78,-34]],[[30,-52],[50,-44],[64,-40]],[[-20,-14],[0,-8],[14,-2]]],725,.4),3.5,C.wall2)});
 /* skirting */
 const sk=[[[-20,-176],[230,-112],[230,-90],[-20,-154]],[[-20,-176],[-230,-102],[-230,-80],[-20,-154]]];for(const [i,p] of sk.entries())S2(O(p,730+i,.3),WHT,5);
 gleam([[-104,-62,20,0],[70,-74,26,1.4],[8,-24,17,2.5],[142,-40,16,.7]])})}};

// ================= BAR AND ITALY =================
PROPS.barcounter={w:492,h:450,top:-206,d(o){
 /* back wall with a shelf of bottles and two lamps */
 pat(bx(-222,-440,222,-150,10,800),C.maroon,()=>{fill(rects([[-240,-450,480,26]]),'#6A2230')},7);
 pat(bx(-150,-392,150,-262,8,801),SKY,()=>fill(polys([[[-120,-260],[-60,-400],[-20,-400],[-80,-260]],[[20,-260],[80,-400],[96,-400],[36,-260]]]),WHT),5,2,-2);
 S2(bx(-196,-274,196,-258,3,802),C.crust,5);
 const bt=(x,h,c,l,id)=>{const P=B([[x-6,-274-h],[x-6,-274-h*.68],[x-15,-274-h*.54],[x-15,-277],[x+15,-277],[x+15,-274-h*.54],[x+6,-274-h*.68],[x+6,-274-h]],id,.3);S2(P,c,4.5);fill(rects([[x-13,-274-h*.4,27,h*.2]]),l);S2(rects([[x-7,-280-h,14,11]],2),C.yel,4)};
 [[-172,96,LF,C.cream],[-134,80,C.tom,C.yel],[-96,102,C.wall2,C.cream],[-58,84,C.tealL,C.pink],[70,90,LF,C.yel],[106,104,C.blueD,C.cream],[142,82,C.wall2,C.tom],[176,98,C.tom,C.cream]].forEach(([x,h,c,l],i)=>bt(x,h,c,l,804+i));
 /* the tap: brass column, three handles */
 S2(bx(-30,-232,42,-216,5,820),C.cheese,5.5);S2(rp([[-7,-300],[19,-300],[17,-230],[-5,-230]],5,821),C.yel,6);const D=B([[-52,-318],[-40,-336],[6,-342],[52,-336],[64,-318],[52,-302],[6,-298],[-40,-302]],822,.3);pat(D,C.yel,()=>fill(rects([[-60,-314,130,30]]),C.wall2),6,3,-2);
 [[-32,C.tom],[6,C.tealL],[44,C.cream]].forEach(([x,c],i)=>{S2(B([[x-5,-338],[x-11,-372],[x-8,-390],[x+8,-390],[x+11,-372],[x+5,-338]],824+i,.3),c,5);ink(segs([[x,-302,x-1,-284]]),13);ink(segs([[x,-302,x-1,-286]]),5,C.yel)});
 /* a full glass under it */
 {const x=-32;fill(rects([[x-3,-284,5,22]]),C.cheese);const g=O([[x-21,-266],[x+21,-266],[x+17,-218],[x-17,-218]],830,.3);pat(g,C.cheese,()=>fill(rects([[x-30,-270,60,16]]),WHT),5,2,-2);S2(puff([[x-13,-268,8],[x,-272,10],[x+13,-268,8]],831),WHT,4)}
 {const x=122;ink(K([[x+18,-250],[x+36,-248],[x+34,-226],[x+17,-226]],833,.2),12);ink(K([[x+18,-250],[x+36,-248],[x+34,-226],[x+17,-226]],833,.2),4.5,C.cream);pat(bx(x-22,-264,x+20,-216,5,834),C.cheese,()=>ink(segs([[x-9,-250,x-9,-222],[x+7,-250,x+7,-222]]),4,C.wall2),5,2,-2);const f=puff([[x-16,-264,10],[x,-270,12],[x+15,-264,10]],835);ink(f,9);fill(f,WHT)}
 S2(dots([[-154,-234,8],[-138,-237,8],[-123,-233,8]]),LF,4);fill(dots([[-152,-235,2.8],[-136,-238,2.8],[-121,-234,2.8]]),C.tom);S2(rp([[-174,-232],[-104,-232],[-118,-216],[-160,-216]],5,838),C.cream,5);
 /* counter */
 pat(bx(-218,-196,218,-8,5,840),C.wood,()=>{fill(rects([[-230,-34,460,40]]),woodD)},7);
 {const q=row(5,i=>[-206+i*84,-170,72,122]),P=rects(q,6);fill(P,C.crust);ink(P,4.5,woodD);const D=polys(row(5,i=>{const x=-170+i*84;return[[x,-140],[x+18,-109],[x,-78],[x-18,-109]]}));fill(D,C.yel);ink(D,4,woodD)}
 shape(bx(-238,-218,238,-190,9,842),C.crust,7);ink(segs([[-222,-210,150,-210]]),4,'#E9A25C');
 tube([[-216,-40],[216,-40]],8,C.yel,843,10);
 /* stools */
 for(const [i,x] of[-140,0,140].entries()){ink(segs([[x,-104,x,-18]]),17);ink(segs([[x,-104,x,-18]]),7,STEEL);ink(E(x,-46,25,7,845+i,.2),12);ink(E(x,-46,25,7,845+i,.2),4.5,STEEL);S2(B([[x-34,-4],[x-26,-16],[x,-21],[x+26,-16],[x+34,-4],[x,0]],848+i,.2),steelD,5.5);
  const P=B([[x-44,-118],[x-40,-134],[x,-140],[x+40,-134],[x+44,-118],[x+38,-102],[x,-97],[x-38,-102]],851+i,.3);pat(P,C.tom,()=>fill(rects([[x-60,-112,120,20]]),C.tomD),6,3,-2);ink(K([[x-28,-128],[x-8,-131]],854+i,.2),5,C.pink)}}};

const tiles=(P,c,cd,x0,x1,y0,y1,g,id,w=6)=>pat(P,c,()=>{const Q=new Path2D();let k=0;for(let y=y0;y<y1;y+=g*.9,k++)for(let x=x0-g+(k%2)*g/2;x<x1+g;x+=g){Q.moveTo(x,y);Q.quadraticCurveTo(x+g/2,y+g*.62,x+g,y)}ink(Q,4,cd)},w,3,-2);
const shutter=(x,y,w,h,s)=>{const P=rects([[x+(s<0?-w/2-w*.52:w/2),y-h-3,w*.52,h+6]],2);fill(P,LF);const l=[];for(let k=1;k<Math.round(h/9);k++)l.push([x+s*(w*.5+w*.1),y-h+k*9,x+s*(w*.5+w*.42),y-h+k*9]);ink(segs(l),3,LD);ink(P,4.5)};
PROPS.ithouse={w:430,h:492,d(o){
 S2(bx(98,-476,134,-412,4,900),'#F0C765',5.5);S2(O([[90,-470],[116,-486],[142,-470]],901,.3),TC,5);
 const W=bx(-166,-374,166,0,3,902);pat(W,OC,()=>{fill(rects([[-180,-46,360,60]]),'#C98A34');fill(B([[-180,-200],[-120,-214],[-96,-190],[-130,-160],[-180,-166]],903,.4),'#F2C566');fill(B([[96,-390],[180,-390],[180,-300],[140,-310],[120,-350]],904,.4),'#D9983C');fill(B([[70,-70],[110,-84],[140,-66],[110,-50]],905,.4),'#F2C566');ink(segs([[-180,-46,180,-46]]),4,C.wood)},7);speck(W,.1);
 fill(rects([[-166,-374,332,12]]),'#C98A34');
 /* old bricks where the plaster gave up */
 {const b=rects([[106,-206,22,10],[132,-206,18,10],[116,-192,24,10],[102,-178,18,10],[124,-178,24,10]],2);fill(b,TC);ink(b,3)}
 /* roof */
 tiles(O([[-150,-438],[150,-438],[204,-372],[-204,-372]],906,.6),TC,TCD,-220,220,-432,-360,24,907,7);S2(bx(-158,-448,158,-432,7,908),TC,5.5);
 {const e=dots(row(17,i=>[-196+i*24.5,-371,9.5]));ink(e,8);fill(e,TC);fill(dots(row(17,i=>[-196+i*24.5,-371,4.4])),C.maroon)}
 /* windows */
 const win=(x,y,w,h,lit)=>{const P=rects([[x-w/2,y-h,w,h]]);fill(P,lit?'#FFE89A':C.tealD);G(()=>{ctx.clip(P);if(!lit)ink(segs([[x-w*.4,y-h*.2,x+w*.1,y-h]]),5,C.teal)});ink(P,5);ink(segs([[x,y-h,x,y],[x-w/2,y-h*.55,x+w/2,y-h*.55]]),4,C.cream);shutter(x,y,w,h,-1);shutter(x,y,w,h,1);S2(rects([[x-w/2-6,y,w+12,9]],2),C.cream,4.5)};
 win(-92,-254,42,72);win(0,-254,42,72,1);win(92,-254,42,72);win(98,-92,40,56);
 /* flower boxes; a cat keeps an eye on the street */
 for(const x of[-92,92]){fill(puff([[x-18,-262,9],[x-4,-265,10],[x+12,-263,10],[x+22,-259,7]],910),GR);fill(dots([[x-18,-268,5.5],[x-4,-272,5.5],[x+10,-268,5.5],[x+22,-265,5]]),C.tom);S2(rp([[x-28,-258],[x+28,-258],[x+24,-240],[x-24,-240]],3,911+x),C.crust,4.5)}
 at(-4,-255,0,()=>{fill(B([[-14,2],[-15,-14],[-9,-24],[-12,-38],[-4,-33],[4,-33],[12,-38],[10,-24],[15,-14],[14,2]],913,.2),C.ink);ink(K([[12,-2],[24,0],[26,18+Math.sin(T*2)*3],[20,28]],914,.2),5);fill(dots([[-4,-25,2.2],[5,-25,2.2]]),C.green)});
 /* door with a stone arch, lantern, step */
 S2(arch(-28,-2,98,142),'#E9D8B0',6);const d=arch(-28,-2,70,126);pat(d,C.wood,()=>{ink(segs([[-46,-130,-46,0],[-28,-130,-28,0],[-10,-130,-10,0]]),4,woodD)},5,2,-2);ink(segs([[-28,-126,-28,-4]]),4.5);ink(dots([[-18,-58,5],[-38,-58,5]]),4,C.yel);
 ink(segs([[-104,-150,-104,-138],[-112,-150,-92,-150]]),5);S2(O([[-114,-138],[-94,-138],[-98,-108],[-110,-108]],916,.2),C.yel,4.5);
 S2(bx(-90,-10,34,2,3,917),'#D9D2BF',5.5);
 /* lemon tree in a pot, vine round the corner */
 at(-132,0,0,()=>{ink(segs([[0,-40,0,-60]]),8,C.wood);const t=puff([[-16,-70,16],[14,-72,17],[0,-90,18]],920);merged(t,LF,5);fill(dots([[-14,-68,5],[8,-62,5],[2,-90,5],[18,-80,5]]),C.yel);S2(O([[-22,-40],[22,-40],[15,0],[-15,0]],921,.3),TC,5);S2(rects([[-25,-46,50,11]],3),TC,4.5)});
 L([[158,-2],[166,-70],[156,-140],[164,-214]],6,C.wood,922);{const v=puff([[158,-40,11],[170,-66,12],[152,-96,11],[166,-124,12],[154,-154,11],[168,-184,12],[158,-212,12],[172,-226,9]],923);ink(v,9);fill(v,LF);fill(dots([[156,-44,4.5],[172,-70,4.5],[150,-98,4.5],[168,-128,4.5],[152,-158,4.5],[170,-188,4.5],[160,-218,4.5]]),'#D8457A')}}};

PROPS.itchurch={w:462,h:616,d(o){
 /* bell tower, striped */
 const cr=(x,y,s=1)=>{const P=segs([[x,y,x,y-40*s],[x-12*s,y-28*s,x+12*s,y-28*s]]);ink(P,13*s);ink(P,5.5*s,C.yel)};
 cr(152,-568,1);
 S2(O([[96,-480],[152,-572],[208,-480]],950,.5),TC,6);{G(()=>{ctx.clip(O([[96,-480],[152,-572],[208,-480]],950,.5));ink(segs([[152,-572,120,-476],[152,-572,142,-476],[152,-572,164,-476],[152,-572,186,-476]]),4,TCD)})}
 const TW=bx(106,-476,198,0,2,951);pat(TW,WHT,()=>{fill(rects(row(12,i=>[90,-354+i*32,130,14])),'#7FA99A');fill(rects([[176,-480,40,490]]),'rgba(27,33,56,.10)')},7);
 S2(bx(96,-488,208,-472,3,952),WHT,5.5);S2(bx(98,-384,206,-370,3,953),WHT,5.5);
 {const a=un(arch(132,-388,34,66),arch(174,-388,34,66));fill(a,C.tealD);const w=Math.sin(T*3.4)*.3;for(const [x,s] of[[132,1],[174,-1]])at(x,-444,w*s,()=>{S2(B([[-4,0],[-9,10],[-13,30],[13,30],[9,10],[4,0]],955,.2),C.yel,4);fill(dots([[w*8,35,4.5]]),C.ink)});ink(a,5)}
 {const a=un(arch(152,-262,24,52),arch(152,-150,24,52));fill(a,C.tealD);ink(a,4.5)}
 /* clock on the tower */
 S2(dots([[152,-342,21]]),WHT,5);ink(segs([[152,-342,152,-356],[152,-342,162,-337]]),4.5);
 /* nave roof behind, side aisles */
 S2(O([[-218,-206],[-218,-226],[-150,-262],[98,-262],[98,-206]],957,.5),TC,6);
 shape(bx(-212,-206,96,0,2,958),WHT,7);
 pat(bx(-212,-206,96,0,2,958),WHT,()=>fill(rects(row(7,i=>[-230,-190+i*32,340,13])),'#7FA99A'),7);
 /* tall middle part with a pediment */
 const M=O([[-148,-2],[-148,-352],[-58,-420],[32,-352],[32,-2]],960,.5);pat(M,WHT,()=>{fill(rects(row(5,i=>[-160,-190+i*32,210,13])),'#7FA99A');fill(rects([[-160,-214,210,12]]),'#7FA99A')},7);
 {const r=segs([[-160,-346,-58,-424,44,-346]]);G(()=>{ctx.translate(3,-2);ink(r,23)});ink(r,12,TC)}
 cr(-58,-432,1.15);
 /* rose window */
 S2(dots([[-58,-290,50]]),C.yel,6);S2(dots([[-58,-290,38]]),C.tealD,5);{const p=new Path2D(),q=[];for(let i=0;i<8;i++){const u=i*Math.PI/4;q.push([-58+Math.cos(u)*24,-290+Math.sin(u)*24,9.5]);p.moveTo(-58,-290);p.lineTo(-58+Math.cos(u+.39)*37,-290+Math.sin(u+.39)*37)}ink(p,3.5,C.cream);[C.tom,C.yel,C.aqua,C.pink].forEach((c,k)=>fill(dots(q.filter((_,i)=>i%4===k)),c));fill(dots([[-58,-290,9]]),C.cream);ink(dots([[-58,-290,9]]),3.5)}
 /* three doors */
 for(const [x,w,h] of[[-180,34,82],[62,34,82]]){S2(arch(x,-4,w+16,h+12),C.cream,5);const d=arch(x,-4,w,h);fill(d,C.wood);ink(d,4.5);ink(segs([[x,-4-h,x,-6]]),3.5)}
 S2(arch(-58,-4,104,168),C.cream,6);S2(arch(-58,-4,82,150),C.yel,5);const D=arch(-58,-4,66,136);pat(D,C.wood,()=>{const l=[];for(let j=0;j<4;j++)for(const s of[-1,1])l.push([-58+s*16-9,-118+j*29,18,20]);const P=rects(l,2);fill(P,C.crust);ink(P,3,woodD)},5,1,-1);ink(segs([[-58,-138,-58,-6]]),4.5);
 S2(bx(-228,-12,212,2,3,966),'#D9D2BF',6);S2(bx(-120,-24,6,-10,3,967),'#D9D2BF',5);
 /* pigeons, the regular congregation */
 for(const [i,[x,y,f]] of[[-196,-226,1],[-120,-26,1],[76,-264,-1]].entries()){const b=Math.max(0,Math.sin(T*2.3+i*2)-.6)*8;at(x,y,0,()=>{ctx.scale(f*1.05,1.05);S2(B([[-15,-8],[-7,-17],[8,-13],[24,-7],[10,0],[-7,0]],970+i,.2),C.blueD,4);S2(dots([[-13,-19+b,6.5]]),C.blueD,4);fill(polys([[[-19,-21+b],[-27,-18+b],[-18,-16+b]]]),OR)})}}};

// ================= PEOPLE, HANDS, CREATURES =================
const crop=(c,l,id)=>()=>{const P=B([[-50,-2],[-58,-28],[-52,-56],[-28,-76],[6,-82],[38,-74],[58,-48],[54,-2],[46,-8],[42,-28],[22,-38],[-8,-36],[-32,-42],[-42,-26],[-44,-2]],id);shape(P,c);speck(P,.12);ink(cs([[[-28,-54],[-8,-66],[18,-68]],[[-46,-34],[-44,-48],[-36,-58]]],id+3),4,l)};
const m={smile:id=>f=>ink(K([[f-16,29],[f-6,36],[f+8,36],[f+18,29]],id,.3),5),
 grin:id=>f=>{const P=B([[f+1,26],[f-19,24],[f-16,40],[f+1,47],[f+18,40],[f+21,24]],id,.3);fill(P,C.maroon);G(()=>{ctx.clip(P);fill(rr(f-22,20,46,11,2),WHT);fill(dots([[f+3,49,12,7]]),C.tom)});ink(P,4.5)},
 pant:id=>f=>{const P=B([[f+2,24],[f-14,28],[f-15,44],[f+2,51],[f+18,43],[f+17,28]],id,.3);fill(P,C.maroon);const q=B([[f-6,38],[f+14,38],[f+20,52],[f+10,64],[f-2,56]],id+1,.3);fill(q,C.pink);ink(P,4.5);ink(q,4.5);ink(K([[f+5,42],[f+9,54]],id+2,.2),3,C.tomD)}};

PROPS.body={w:310,h:458,d(o){const b=Math.sin(T*2)*1.6,sk=SB,dk=SBD;
 const TR=B(mir([[0,-300],[-30,-302+b],[-62,-288+b],[-66,-252],[-56,-206],[-52,-180],[-62,-146],[-34,-128],[0,-124]]),1001,.6);
 const arm=s=>K([[s*60,-274+b],[s*92,-226],[s*112,-172]],1003+s,.4),leg=s=>K([[s*31,-150],[s*34,-82],[s*33,-22]],1006+s,.4),neck=rects([[-15,-326,30,40]]);
 for(const s of[-1,1])hand(s*117,-164,-s*.36,.68,'open',sk,1010+s,-s);
 fused([[arm(-1),26],[arm(1),26],[leg(-1),41],[leg(1),41],[neck,0],[TR,0],...[-1,1].map(s=>[B([[s*13,-40],[s*13,-10],[s*20,0],[s*66,0],[s*74,-9],[s*60,-20],[s*50,-40]],1015+s,.3),0])],sk,6);
 /* bare feet, toes and all */
 ink(segs([[-54,-9,-54,-2],[-63,-8,-63,-2],[54,-9,54,-2],[63,-8,63,-2]]),3);ink(cs([[[-46,-30],[-38,-34]],[[46,-30],[38,-34]]],1018,.2),4,dk);
 speck(TR,.12);ink(cs([[[-44,-250],[-26,-240],[-7,-246]],[[8,-246],[27,-240],[44,-250]],[[-24,-52],[-34,-48]],[[24,-52],[34,-48]],[[-42,-92],[-32,-88],[-22,-92]],[[24,-92],[34,-88],[44,-92]]],1020,.4),4.5,dk);fill(dots([[-28,-253,4.5],[28,-253,4.5]]),dk);fill(dots([[0,-196,3.6,5]]),C.ink);
 ink(cs([[[-2,-278],[-14,-282]],[[4,-278],[16,-282]]],1032,.3),4,dk);
 /* the good trunks */
 const S=O([[-59,-180],[0,-174],[59,-180],[66,-112],[62,-86],[8,-86],[1,-118],[-7,-86],[-60,-86],[-66,-112]],1035,.7);pat(S,C.tom,()=>{fill(rects([[-80,-104,160,9]]),C.cream);fill(dots([[-44,-150,6],[-20,-130,6],[-46,-120,6],[24,-128,6],[46,-148,6],[44,-118,6],[-14,-158,6],[18,-160,6]]),C.yel)},6);ink(K([[-59,-176],[0,-170],[61,-176]],1036,.3),9,C.cream);ink(cs([[[-2,-170],[-9,-152]],[[4,-170],[9,-154]]],1037,.3),4);
 head(0,-368+b*.5,{id:1041,sk,dk,mouth:m.smile(1043),eye:{lid:.2,lx:.05},front:crop(BRN,'#A5673F',1045)},.98)}};

PROPS.dove={w:404,h:314,d(o){const f=Math.sin(T*4),y=f*4;G(()=>{ctx.translate(0,y);
 /* far wing, tail */
 at(-24,-168,f*.09,()=>{const P=B([[-30,16],[-52,-30],[-56,-82],[-36,-134],[-24,-108],[-8,-122],[-2,-92],[14,-98],[18,-60],[30,-10],[20,20]],1101,.6);shape(P,C.blueL,6);ink(cs([[[-30,-100],[-32,-50]],[[-6,-88],[-8,-44]]],1102),4.5,C.blue)});
 const TL=B([[60,-128],[118,-150],[170,-150],[158,-128],[178,-112],[156,-102],[164,-80],[120,-82],[66,-98]],1105,.6);shape(TL,WHT,6);ink(cs([[[96,-122],[146,-128]],[[96,-110],[150,-112]],[[96,-100],[140,-94]]],1106),4.5,C.blueL);
 const P=B([[-146,-160],[-136,-188],[-106,-198],[-78,-182],[-58,-160],[-10,-152],[50,-140],[96,-122],[72,-96],[20,-74],[-40,-70],[-90,-90],[-118,-126],[-134,-144]],1110,.7);pat(P,WHT,()=>fill(B([[-130,-130],[-80,-104],[-20,-92],[60,-104],[110,-130],[90,-60],[-40,-50],[-110,-80]],1111,.5),C.blueL),6);speck(P,.06);
 /* near wing with proper feathers */
 at(-8,-138,-f*.11,()=>{const W=B([[-38,8],[-34,-50],[-6,-104],[44,-140],[92,-152],[82,-128],[106,-124],[90,-102],[110,-92],[88,-74],[100,-58],[72,-46],[74,-28],[44,-16],[30,8],[-6,20]],1115,.7);shape(W,WHT,6);ink(cs([[[8,-60],[34,-94],[70,-118]],[[14,-40],[44,-72],[80,-92]],[[16,-20],[46,-46],[74,-60]],[[-18,2],[4,4],[22,-6]]],1116),4.5,C.blueL)});
 /* face */
 S2(B([[-140,-166],[-164,-154],[-142,-148]],1121,.3),OR,5);const b=blinkAt(T,1122);fill(dots([[-114,-172,6,6.5*(1-b)+1]]),C.ink);fill(dots([[-116,-174,2]]),WHT);cheek([[-104,-156,9,7]],.45);
 /* the twig */
 at(-156,-150,f*.05,()=>{L([[6,-2],[-6,18],[-4,48],[-14,76]],8,C.ink,1125);L([[6,-2],[-6,18],[-4,48],[-14,76]],3.4,LD,1125);const lf=(x,y,r)=>{const c=Math.cos(r),s=Math.sin(r),q=(a,d)=>[x+c*a-s*d,y+s*a+c*d];return B([q(0,0),q(12,-8),q(26,-6),q(33,0),q(26,6),q(12,8)],1126+x,.3)};
  const l=un(lf(-5,16,2.7),lf(-5,22,.2),lf(-5,40,2.6),lf(-4,48,.35),lf(-10,64,2.4),lf(-12,74,1.2));ink(l,9);fill(l,GR)})})}};

/* somebody running to the right, feet off the ground. c = colours and head */
const runner=(c,id,k)=>{const w=Math.sin(T*9+id)*5,b=Math.abs(Math.sin(T*9+id))*-5,sk=c.sk;G(()=>{ctx.translate(0,b);
 const shoe=(x,y,r)=>at(x,y,r,()=>{S2(B([[-14,-16],[-20,2],[-10,11],[24,11],[34,4],[24,-6],[8,-10],[2,-18]],id+30,.3),c.shoe,5);ink(segs([[-14,7,28,7]]),3.5,WHT)});
 /* far arm, back leg */
 if(c.up)tube([[14,-228],[52,-270],[58,-322+w]],21,sk,id+1);else tube([[12,-222],[44,-196],[72,-222+w]],21,sk,id+1);
 if(c.up)hand(59,-330+w,Math.PI+.1,.52,'fist',sk,id+2);else hand(76,-230+w,2.6,.52,'fist',sk,id+2);
 tube([[-6,-140],[-34,-88],[-88,-72-w]],27,sk,id+3);shoe(-104,-74-w,1.35);
 /* front leg */
 tube([[4,-140],[52,-108],[42,-46+w]],29,sk,id+4);tube([[44,-66+w*.7],[42,-46+w]],29,WHT,id+5);shoe(46,-28+w,-.12);
 const S=B([[-34,-162],[-40,-126],[-24,-104],[2,-112],[30,-92],[46,-114],[32,-146],[28,-164]],id+6,.5);shape(S,c.short,6);
 const V=B([[-22,-248],[-34,-200],[-37,-154],[0,-144],[33,-152],[38,-196],[34,-240],[8,-252]],id+8,.6);pat(V,c.vest,()=>c.inner&&c.inner());speck(V,.1);
 at(4,c.up?-180:-196,.06,()=>{S2(rects([[-19,-19,38,34]],3),WHT,4);c.bib()});
 /* near arm */
 if(c.up){tube([[-16,-226],[-46,-268],[-52,-318-w]],22,sk,id+9);hand(-54,-326-w,Math.PI-.1,.54,'fist',sk,id+10)}
 else{tube([[-18,-222],[-56,-190],[-36,-158-w]],22,sk,id+9);hand(-30,-154-w,-1.2,.54,'fist',sk,id+10)}
 head(c.hx||14,-292,{id:id+12,sk,dk:c.dk,fx:9,mouth:c.mouth,eye:c.eye,front:c.hair,bt:c.bt},.86,c.tilt||.05)})};
PROPS.race={w:500,h:458,d(o){
 /* finish post with a chequered flag */
 const w=Math.sin(T*3)*5;ink(segs([[196,-4,196,-440]]),18);ink(segs([[196,-4,196,-440]]),8,C.cream);S2(dots([[196,-442,9]]),C.yel,5);
 G(()=>{ctx.translate(0,-36);const F=B([[192,-396],[150,-404-w],[106,-392],[66,-400+w],[62,-352+w],[66,-306+w],[106,-298],[150,-310-w],[192,-302]],1201,.4);pat(F,WHT,()=>{const q=[];for(let j=0;j<5;j++)for(let i=0;i<8;i++)if((i+j)%2)q.push([58+i*18,-408+j*22+Math.sin(i*.8)*4,18,22]);fill(rects(q),C.ink)},6,2,-2)});
 /* line on the ground */
 fill(E(-20,-6,216,9,1203),'rgba(27,33,56,.14)');{const P=O([[164,-16],[236,-16],[226,0],[150,0]],1204,.3);pat(P,WHT,()=>fill(rects([[150,-18,22,9],[190,-18,22,9],[170,-9,22,10],[212,-9,22,10]]),C.ink),4.5,1,-1)}
 at(-138,-6,0,()=>{runner({sk:SB,dk:SBD,vest:C.tealL,short:C.blueD,shoe:C.yel,hx:18,tilt:.12,bt:-3,mouth:m.pant(1212),eye:{lid:.08,lx:.7,ly:.1,pw:.36},hair:()=>{crop('#D98A3D','#F7C76B',1214)();ink(K([[-50,-24],[0,-34],[54,-22]],1218,.3),17);ink(K([[-50,-24],[0,-34],[54,-22]],1218,.3),9,C.tom)},bib(){ink(cs([[[-7,-8],[2,-12],[8,-5],[-7,9],[9,9]]],1219,.2),5.5)}},1220)},.93);
 /* sweat of the second */
 {const u=(T*1.6)%1,d=(x,y)=>B([[x,y-9],[x-6,y+3],[x,y+8],[x+6,y+3]],1240,.2),P=un(d(-196-u*22,-318-u*8),d(-206-u*18,-282+u*8));ink(P,7);fill(P,'#8CC7E8')}
 at(46,-6,0,()=>{runner({up:1,sk:SD,dk:SDD,vest:C.yel,short:C.tom,shoe:C.tom,tilt:-.05,mouth:m.grin(1252),eye:{lid:.3,lx:.2},hair(){const P=dots([[-44,-30,16],[-34,-52,19],[-10,-66,21],[18,-66,20],[42,-50,18],[52,-28,13],[-52,-8,10],[0,-48,22],[24,-46,18],[-20,-44,18]]);G(()=>{ctx.translate(2,-2);ink(P,11)});fill(P,BLK);ink(cs([[[-34,-56],[-28,-64],[-20,-58]],[[-4,-70],[4,-76],[10,-68]],[[24,-58],[32,-62],[38,-54]]],1254),4,'#5B5680')},bib(){ink(cs([[[-6,-6],[2,-12],[2,10]]],1256,.2),6)}},1260);
  /* the ribbon on the winner's chest */
  const r=Math.sin(T*8)*5,q=[[-92,-222-r],[-62,-206+r],[-34,-212],[2,-206],[38,-214]],a=curve(q,1290,.3);G(()=>{ctx.translate(2,-1.5);ink(a,24)});ink(a,14,C.tom);const z=K([[40,-214],[72,-200+r],[104,-214-r],[132,-202]],1291,.3);G(()=>{ctx.translate(2,-1.5);ink(z,24)});ink(z,14,C.tom);ink(un(a,z),3,C.pink)},1)}};

PROPS.signing={w:434,h:262,d(o){const s=Math.sin(T*5)*1.6,c=Math.cos(T*6)*1.4;
 at(-48,-128,-.1,()=>{S2(bx(-140,-104,150,118,5,1301),C.blueL);const P=bx(-150,-112,140,110,5,1302);shape(P,WHT,7);
  ink(segs([[-56,-88,46,-88]]),11);ink(segs([[-126,-60,116,-60],[-126,-40,116,-40],[-126,-20,60,-20]]),5.5,C.blueD);
  S2(dots([[-104,56,22]]),C.tom,5);fill(O(star5(-104,56,13),1303,.3),C.tomD);
  ink(segs([[-66,74,118,74]]),5);
  ink(K([[-58,52],[-44,14],[-30,6],[-34,46],[-46,66],[-14,34],[-6,62],[8,38],[14,62],[26,40],[32,60],[44,44],[52,56]],1305,.4),6.5,cob)});
 /* pen and the hand that means it */
 G(()=>{ctx.translate(12+s,-88+c);
  const pn=f=>{ctx.save();ctx.rotate(.62);f();ctx.restore()};
  /* sleeve comes in from the right */
  pat(O([[128,-94],[196,-66],[190,68],[96,16]],1310,.6),C.tealL,()=>fill(O([[90,20],[210,20],[210,90],[90,90]],1311,.3),C.teal),7);S2(O([[112,-98],[140,-88],[110,28],[84,14]],1312,.5),C.cream,6);fill(dots([[104,-2,5]]),C.tom);
  /* curled fingers on the paper */
  S2(B([[22,-12],[30,-28],[66,-30],[86,-12],[78,8],[44,12],[24,4]],1315,.4),SKD,5.5);
  S2(B([[14,-30],[24,-46],[66,-48],[84,-26],[72,-8],[36,-6],[16,-14]],1316,.4),SK,5.5);
  /* palm */
  const H=B([[52,-108],[84,-116],[120,-94],[122,-50],[104,-6],[74,4],[52,-14],[40,-50],[42,-88]],1318,.6);shape(H,SK,6);speck(H,.12);
  pn(()=>{S2(bx(-8,-196,8,-172,4,1320),C.yel);shape(bx(-14,-178,14,-46,8,1321),C.tom,6);S2(rp([[-13,-50],[13,-50],[4,-10],[-4,-10]],3,1322),STEEL,5);L([[0,-12],[0,0]],6,C.ink,1323);L([[-5,-164],[-5,-124]],5,C.pink,1324);tube([[13,-166],[23,-160],[23,-120]],6,STEEL,1325,8)});
  /* forefinger on top, thumb below */
  const I1=K([[78,-104],[46,-106],[27,-68]],1330,.3),T1=K([[84,-46],[52,-56],[28,-46]],1331,.3);
  G(()=>{ctx.translate(2.5,-2);ink(I1,35)});ink(I1,24,SK);G(()=>{ctx.translate(2.5,-2);ink(T1,34)});ink(T1,23,SK);
  fill(B([[74,-114],[104,-108],[112,-60],[100,-34],[80,-36],[70,-60]],1333,.3),SK);
  fill(B([[22,-74],[31,-76],[33,-62],[24,-59]],1334,.2),'#FBE0CC');ink(B([[22,-74],[31,-76],[33,-62],[24,-59]],1334,.2),3);
  ink(cs([[[52,-112],[56,-104]],[[92,-74],[98,-58]]],1335,.3),4.5,SKD)})}};

PROPS.handshake={w:506,h:272,d(o){const k=Math.sin(T*7)*5*(.6+.4*Math.sin(T*1.1));G(()=>{ctx.translate(0,k);
 /* right arm and hand, behind */
 const A=O([[246,-236],[246,-88],[158,-100],[150,-208]],1401,.6);
 const h2=B([[156,-196],[112,-206],[70,-206],[30,-186],[-22,-168],[-46,-140],[-30,-104],[10,-76],[60,-74],[108,-92],[156,-112]],1402,.6);
 shape(h2,SD,6);speck(h2,.12);
 pat(A,C.tom,()=>fill(O([[250,-130],[150,-134],[150,-80],[250,-70]],1403,.3),C.tomD),7);S2(O([[136,-214],[166,-212],[170,-98],[142,-100]],1404,.5),WHT,6);
 /* his fingers come round from below */
 for(const [i,[x,y,r]] of[[-86,-86,.5],[-62,-70,.42],[-36,-58,.34],[-8,-50,.24]].entries()){at(x,y,r,()=>{S2(rr(-13,-26,26,40,13),SD,5.5);})}
 /* left hand on top: back of the hand, four fingers across, thumb over the web */
 const H=B([[-160,-206],[-116,-214],[-74,-204],[-30,-190],[14,-172],[56,-150],[84,-128],[94,-108],[80,-94],[62,-100],[70,-84],[58,-70],[42,-76],[46,-60],[30,-50],[14,-58],[10,-46],[-8,-44],[-34,-64],[-78,-90],[-118,-100],[-160,-104]],1410,.6);
 shape(H,SK,6);speck(H,.12);
 ink(cs([[[62,-100],[34,-118],[10,-126]],[[42,-76],[16,-94],[-8,-102]],[[14,-58],[-10,-72],[-28,-80]]],1412,.4),5.5);
 ink(cs([[[-20,-138],[-10,-130]],[[-38,-118],[-28,-110]],[[-54,-98],[-46,-92]]],1416,.3),5,SKD);
 /* thumbs */
 const T2=K([[100,-196],[52,-206],[6,-196]],1420,.3),T1=K([[-78,-196],[-22,-206],[34,-186]],1421,.3);
 G(()=>{ctx.translate(2.5,-2);ink(T1,41)});ink(T1,29,SK);fill(B([[-108,-206],[-70,-204],[-50,-184],[-60,-160],[-110,-160]],1422,.3),SK);
 fill(B([[24,-194],[40,-194],[44,-182],[30,-178]],1424,.2),'#FBE0CC');ink(B([[24,-194],[40,-194],[44,-182],[30,-178]],1424,.2),3.2);
 ink(cs([[[-30,-182],[-12,-182],[6,-176]]],1426,.3),4.5,SKD);
 const S=O([[-246,-240],[-246,-84],[-158,-94],[-150,-212]],1428,.6);pat(S,C.tealL,()=>fill(O([[-250,-128],[-150,-132],[-150,-80],[-250,-70]],1429,.3),C.teal),7);S2(O([[-166,-218],[-136,-220],[-142,-92],[-170,-90]],1430,.5),C.cream,6);fill(dots([[-153,-112,5]]),C.tom)});
 const j=Math.abs(k)*.8;ink(segs([[-46,-240-j,-56,-256-j],[0,-246-j,0,-264-j],[46,-240-j,56,-256-j],[-60,-22+j,-70,-8+j],[-14,-16+j,-14,-2+j],[36,-20+j,46,-6+j]]),7)}};

PROPS.crash={w:560,h:418,d(o){const t=T*1.1;
 fill(E(-40,-6,214,10,1500),'rgba(27,33,56,.18)');
 /* the lamp post did not see it coming either */
 {const P=K([[126,-6],[124,-80],[138,-170],[176,-260],[186,-318]],1501,.3);G(()=>{ctx.globalAlpha*=.3+.2*(Math.sin(T*17)>.2?1:0);fill(dots([[214,-344,66]]),'#FFE89A')});ink(P,30);ink(P,17,C.teal);shape(O([[86,0],[92,-26],[108,-36],[146,-36],[160,-26],[166,0]],1502,.5),C.teal,6);
  at(188,-320,.42,()=>{const on=Math.sin(T*17)>.2;ink(segs([[-26,4,26,4]]),14);S2(O([[-20,0],[-33,-62],[33,-62],[20,0]],1503,.4),on?C.yel:'#8F8A6A',6);ink(segs([[-7,0,-12,-60],[7,0,12,-60]]),4);S2(O([[-42,-60],[-20,-82],[20,-82],[42,-60]],1504,.4),C.teal,6);S2(dots([[0,-90,7]]),C.yel,4.5)})}
 at(-66,0,0,()=>{
  /* cabin, driver, glass */
  const R=B([[-104,-134],[-92,-186],[-70,-222],[-20,-236],[34,-232],[68,-206],[92,-136]],1510,.5);shape(R,C.yel,7);
  const w=un(O([[-78,-142],[-66,-184],[-52,-206],[-14,-212],[-14,-142]],1511,.3),O([[4,-142],[4,-213],[34,-211],[54,-194],[74,-142]],1512,.3));fill(w,SKY);G(()=>{ctx.clip(w);fill(polys([[[-70,-130],[-34,-220],[-20,-220],[-56,-130]]]),WHT);
   fill(dots([[28,-166,23,25]]),SB);fill(B([[2,-172],[8,-196],[28,-202],[48,-194],[52,-174],[36,-184],[16,-182]],1513,.3),BRN);ink(dots([[28,-166,23,25]]),4);fill(dots([[24,-168,6.5],[42,-168,6.5]]),WHT);ink(dots([[24,-168,6.5],[42,-168,6.5]]),3);fill(dots([[25,-168,2.4],[43,-168,2.4]]),C.ink);fill(dots([[34,-152,5,6.5]]),C.maroon);S2(dots([[62,-140,26,20]]),WHT,4)});G(()=>{ctx.translate(2,-2);ink(w,5)});
  /* body with a concertina for a bonnet */
  const Bd=[[-178,-60],[-182,-104],[-168,-132],[-120,-146],[-40,-148],[40,-148],[84,-146],[96,-172],[112,-138],[128,-164],[140,-128],[158,-146],[160,-104],[176,-84],[166,-54],[140,-46],[-150,-46]];
  const P=O(Bd,1515,.8);pat(P,C.yel,()=>{fill(rects([[-200,-78,400,50]]),C.wall2);fill(polys([[[96,-176],[112,-138],[116,-90],[100,-100]],[[128,-168],[140,-128],[142,-84],[130,-96]]]),C.wall2)},7);speck(P,.1);
  ink(cs([[[-6,-146],[-6,-62]],[[-92,-144],[-100,-104],[-94,-62]]],1516,.3),5);ink(segs([[12,-120,32,-120]]),6);ink(segs([[104,-100,122,-108,132,-92,150,-98]]),4.5);
  S2(rects([[-184,-112,16,26]],4),C.tom,4.5);S2(rr(-200,-70,56,19,8),STEEL,5);
  at(150,-56,.5,()=>S2(rr(-22,-10,58,19,8),STEEL,5));
  /* wheels, one of them has had enough */
  for(const [x,y,r] of[[-104,-42,0],[88,-38,.3]]){S2(dots([[x,y,40]]),C.ink,4);fill(dots([[x,y,22]]),STEEL);ink(dots([[x,y,22]]),4);ink(segs(row(4,i=>{const a=r+i*Math.PI/4;return[x+Math.cos(a)*16,y+Math.sin(a)*16,x-Math.cos(a)*16,y-Math.sin(a)*16]})),4)}
  /* headlight on a spring */
  const s=Math.sin(T*8)*5;ink(K([[160,-108],[172,-100],[164,-92],[178,-88],[170,-78],[186,-74+s]],1518,.2),4.5);S2(dots([[194,-64+s,13]]),lite,5)});
 /* steam and stars */
 {const l=[];for(let i=0;i<4;i++){const u=(T*.3+i/4)%1;l.push([38+u*30+Math.sin(T+i*2)*6,-176-u*130,(10+u*19)*Math.min(1,(1-u)*4)])}const P=puff(l,1520);ink(P,10);fill(P,WHT)}
 for(const [i,[x,y,r]] of[[88,-222,17],[128,-288+Math.sin(T*4)*4,13],[66,-338,12],[214,-190,15],[236,-120,11]].entries())S2(O(star5(x,y,r,.46,Math.sin(t+i)*.4),1525+i,.3),i%2?C.tom:C.yel,5);
 ink(segs([[178,-226,196,-238],[186,-150,206,-150]]),7)}};

PROPS.clothespile={w:492,h:296,d(o){
 fill(E(0,-6,226,9,1600),'rgba(27,33,56,.15)');
 /* jeans at the back, one leg given up */
 const J=B([[-60,-150],[-130,-190],[-190,-150],[-206,-80],[-228,-20],[-196,-4],[-160,-10],[-140,-70],[-100,-90]],1601,.6);shape(J,C.blueD,6);ink(cs([[[-178,-150],[-184,-80],[-200,-24]]],1602,.3),4,C.blueL);S2(B([[-230,-22],[-222,-40],[-164,-28],[-158,-8],[-194,0]],1603,.4),C.blueL,5);
 /* yellow jumper on the right, sleeve on the floor */
 const Y=B([[40,-190],[110,-206],[164,-170],[190,-110],[226,-54],[234,-18],[206,-2],[178,-14],[150,-50],[90,-40],[20,-90]],1605,.7);pat(Y,C.yel,()=>ink(cs([[[100,-220],[150,-150],[130,-40]],[[140,-210],[186,-130],[168,-20]],[[60,-210],[110,-150],[90,-20]]],1606,.3),10,C.tealL),6);S2(B([[238,-34],[214,-44],[186,-14],[206,2],[232,-2]],1607,.4),C.wall2,5);
 /* spotted dress in the middle */
 const D=B([[-130,-150],[-90,-220],[-20,-236],[60,-216],[110,-160],[150,-70],[130,-12],[40,-4],[-90,-4],[-150,-16],[-160,-70]],1610,.8);pat(D,C.pink,()=>{const d=[];for(let j=0;j<8;j++)for(let i=0;i<11;i++)d.push([-160+i*31+(j%2)*15,-228+j*30,7]);fill(dots(d),WHT)},6);
 ink(cs([[[-60,-120],[-40,-70],[-60,-20]],[[60,-120],[70,-70],[96,-30]]],1611,.4),5);
 /* green towel, checked shirt with its collar up */
 const G1=B([[-156,-116],[-90,-140],[-20,-120],[-6,-66],[-40,-10],[-110,-4],[-152,-16]],1615,.7);pat(G1,GR,()=>ink(cs([[[-180,-88],[-90,-104],[10,-84]],[[-180,-70],[-90,-86],[10,-66]]],1616,.3),8,WHT),6);
 at(34,24,.1,()=>{const Q=B([[22,-206],[70,-226],[128,-200],[158,-150],[136,-102],[70,-84],[14,-104]],1625,.7);pat(Q,C.aqua,()=>ink(segs([...row(7,i=>[-10+i*28,-240,20+i*28,-70]),...row(6,i=>[-20,-210+i*28,180,-236+i*28])]),6,C.tealL),6);S2(O([[34,-204],[74,-220],[84,-190],[56,-178]],1626,.4),WHT,5);S2(O([[82,-220],[120,-210],[108,-178],[86,-190]],1627,.4),WHT,5);fill(dots([[92,-164,4.5],[96,-136,4.5]]),C.ink)});
 /* the favourite tee has made it to the top */
 {const R=rp([[-44,-282],[-14,-266],[18,-284],[72,-262],[120,-208],[84,-176],[56,-204],[66,-128],[20,-116],[-30,-126],[-78,-112],[-82,-196],[-116,-160],[-150,-196],[-104,-256]],12,1620,.8);shape(R,C.tom,7);speck(R,.1);ink(K([[-44,-278],[-16,-256],[18,-280]],1621,.3),9,C.tomD);ink(cs([[[-82,-196],[-76,-222]],[[56,-204],[48,-228]],[[-60,-140],[-48,-156]],[[30,-132],[22,-150]]],1623,.3),5,C.tomD);S2(O(star5(-14,-192,34,.5,.12),1622,.4),C.yel,5)}
 S2(B([[86,-240],[102,-268],[138,-266],[156,-238],[176,-218],[136,-212],[92,-220],[68,-228]],1634,.5),C.wood,6);ink(K([[88,-234],[120,-230],[158,-232]],1635,.3),8,C.cheese);
 /* one sock. the other one is a mystery */
 at(-128,-44,.5,()=>{const k=rp([[-22,-86],[20,-86],[18,-18],[52,6],[48,32],[14,34],[-24,10]],15,1630,.5);pat(k,WHT,()=>{fill(rects(row(4,i=>[-40,-62+i*22,70,11])),C.tealL);fill(dots([[50,20,20],[-22,8,17]]),C.tom)},6,3,-2);S2(rr(-26,-98,50,22,6),C.tom,5.5)});
 /* underpants with hearts, obviously */
 ctx.save();ctx.translate(14,4);const U=O([[14,-62],[104,-74],[116,-40],[78,-22],[70,-40],[60,-38],[56,-16],[14,-22]],1638,.7);pat(U,WHT,()=>fill(dots([[32,-42,5],[54,-54,5],[80,-54,5],[98,-46,5],[36,-28,4]]),C.tom),5.5,3,-2);ink(K([[16,-58],[60,-62],[104,-70]],1639,.3),7,cob);ctx.restore();
 /* somebody lives in there */
 {const x=0,y=-88,P=B([[-38,-90],[-22,-116],[18,-118],[36,-92],[24,-66],[-22,-64]],1640,.5);fill(P,C.ink);const b=blinkAt(T,1641)>.5,q=Math.sin(T*.8)*2.5;if(!b){fill(dots([[x-14,y-3,9],[x+9,y-3,9]]),C.green);fill(dots([[x-14+q,y-2,2.8,7],[x+9+q,y-2,2.8,7]]),C.ink)}else ink(segs([[x-21,y-2,x-7,y-2],[x+2,y-2,x+16,y-2]]),3.5,C.green)}}};

PROPS.food={w:476,h:266,d(o){
 /* round wooden board */
 shape(E(0,-54,226,46,1700,.8),C.wood,7);pat(E(0,-66,226,48,1701,.8),C.crust,()=>ink(cs([[[-240,-92],[0,-86],[240,-92]],[[-240,-66],[0,-60],[240,-66]],[[-240,-40],[0,-34],[240,-40]]],1702,.4),4.5,'#B4662A'),6,3,-2);
 at(-116,-82,0,()=>PROPS.bread.d({}));at(108,-88,0,()=>PROPS.cheese.d({}));at(136,-26,0,()=>PROPS.tomato.d({}),.84);at(-40,-18,0,()=>PROPS.pasta.d({}))}};
})();
