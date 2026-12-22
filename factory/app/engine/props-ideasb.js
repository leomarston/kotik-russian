/* props-ideasb.js — ideas as pictures, second half (52): where things are, sizes, people, places. Origin = bottom centre, y up is negative. */
(()=>{
const LF='#2F8F62',WHT='#FFFAEE',STEEL='#E9EEF0',SK='#F3BC93',SKD='#D98F6A',SA='#F6C6A2',SB='#FBD2B4',SCc='#D2976B',SD='#8F5A3A',BRN='#6E3A22',BLK='#2B2740',GOLD='#F0A62A',MUD='#4A2A2C',PINKD='#C9607A';
const DARK={[SK]:SKD,[SA]:'#E39C78',[SB]:'#F0A183',[SCc]:'#A8683F',[SD]:'#643A24'};
let Z=1; // keeps the ink line equally thick when a figure is drawn smaller
const S=(P,c,w=6,dx=4,dy=-3)=>shape(P,c,w*Z,dx*Z,dy*Z),I=(P,w=6,c)=>ink(P,w*Z,c),B=blob,K=curve,O=poly,E=ell;
const at=(x,y,s,r,f)=>G(()=>{const z=Z;ctx.translate(x,y);if(r)ctx.rotate(r);if(s!==1){ctx.scale(s,Math.abs(s));Z=z/Math.abs(s)}f();Z=z});
const dots=l=>{const P=new Path2D();for(const [x,y,r,q=r] of l){P.moveTo(x+r,y);P.ellipse(x,y,r,q,0,0,6.2832)}return P};
const cs=(l,id=1,a=.4)=>{const P=new Path2D();l.forEach((p,i)=>P.addPath(K(p,id+i*3,a)));return P};
const sh=(P,c,w,inner)=>{fill(P,c);if(inner)G(()=>{ctx.clip(P);inner()});if(w)G(()=>{ctx.translate(4*Z,-3*Z);ink(P,w*Z)})};
const tube=(p,w,c,id=1,o=6)=>{const P=K(p,id,.5);G(()=>{ctx.translate(2*Z,-1.5*Z);ink(P,w+o*2*Z)});ink(P,w,c)};
/* several paths, one outline. l = [[path, strokeWidth|0], ...] */
const merged=(l,c,w=6)=>{G(()=>{ctx.translate(2*Z,-1.5*Z);for(const [P,q] of l)ink(P,(q||0)+w*2*Z)});for(const [P,q] of l)q?ink(P,q,c):fill(P,c)};
const mir=a=>[...a,...a.slice().reverse().filter(q=>q[0]).map(([x,y])=>[-x,y])];
const star=(x,y,R,q=.46)=>{const a=[];for(let i=0;i<10;i++){const u=-Math.PI/2+i*Math.PI/5,k=i%2?R*q:R;a.push([x+Math.cos(u)*k,y+Math.sin(u)*k])}return a};
const heart=(x,y,k,c=C.tom,id=60)=>at(x,y,k,0,()=>{S(B([[0,-22],[-15,-42],[-36,-46],[-56,-30],[-56,-4],[-34,26],[0,53],[34,26],[56,-4],[56,-30],[36,-46],[15,-42]],id,.4),c,5.5,3,-2);I(K([[-40,-8],[-38,-22],[-28,-29]],id+1,.3),4.5,C.pink)});
/* "this bit here": warm glow and a loop drawn with a fat red pencil */
const marker=(x,y,rx,ry=rx,id=70)=>G(()=>{const k=1+Math.sin(T*4)*.03;ctx.translate(x,y);ctx.scale(k,k);G(()=>{ctx.globalCompositeOperation='multiply';fill(E(0,0,rx*.97,ry*.97,id,.6),'#FFE48C')});
 const a=[];for(let i=0;i<=14;i++){const u=-2.2+i*.52,q=1+(i-7)*.016;a.push([Math.cos(u)*rx*q,Math.sin(u)*ry*q])}const P=K(a,id+1,1);ink(P,21,C.cream);ink(P,12,C.tom)});

/* ---------- hands (outlines of the cast), shoes, limbs ---------- */
const HAND={rest:[[-14,-18],[-20,2],[-34,12],[-34,25],[-21,25],[-17,42],[2,52],[20,42],[26,14],[15,-18]],
 open:[[-14,-18],[-24,8],[-41,38],[-30,49],[-13,29],[-11,62],[5,66],[9,31],[26,57],[38,46],[24,18],[50,13],[48,-2],[22,-5],[14,-18]],
 fist:[[-22,-25],[6,-30],[27,-20],[32,3],[24,25],[-4,31],[-27,23],[-34,0]]};
const HL={rest:[[[-3,32],[-2,48]],[[11,29],[12,44]]],open:[[[-4,14],[8,17],[16,10]]],fist:[[[-33,-9],[-16,-12],[-6,-9]],[[-35,4],[-16,1],[-6,4]],[[-30,16],[-14,14],[-5,16]]]};
const hand=(x,y,r,k,kind,sk,id)=>at(x,y,k,r,()=>{S(B(HAND[kind],id,.5),sk,5,3,-2);I(cs(HL[kind],id+1,.2),3.5)});
/* arm: pts shoulder-elbow-wrist; o.bare = share of the arm that the sleeve covers */
const arm=(p,o)=>{const {w=28,c,sk,id=1,kind='rest',k=.6,bare,r,cuff,flip}=o,n=p.length,a=Math.atan2(p[n-1][1]-p[n-2][1],p[n-1][0]-p[n-2][0])-Math.PI/2;
 if(bare!=null){tube(p,w*.76,sk,id);if(bare)tube([p[0],[lerp(p[0][0],p[1][0],bare*.5),lerp(p[0][1],p[1][1],bare*.5)],[lerp(p[0][0],p[1][0],bare),lerp(p[0][1],p[1][1],bare)]],w*1.1,c,id+1)}else tube(p,w,c,id);
 const e=p[n-1];if(kind!=='none')G(()=>{ctx.translate(...e);if(flip){ctx.scale(-1,1);hand(0,0,r==null?-a:-r,k,kind,sk,id+2)}else hand(0,0,r==null?a:r,k,kind,sk,id+2)});
 if(cuff)G(()=>{ctx.translate(...e);ctx.rotate(a);S(rr(-w/2-2,-17,w+4,11,5),cuff,4.5,2,-1.5)})};
const SHOE={sneaker:[[-28,-44],[-34,-8],[-24,1],[50,1],[68,-12],[54,-32],[26,-44],[10,-58],[-18,-56]],heel:[[-25,-40],[-30,-18],[-29,1],[-17,1],[-11,-14],[14,-2],[50,1],[62,-9],[44,-24],[20,-30],[4,-42]],
 loafer:[[-30,-40],[-36,-6],[-24,1],[54,1],[72,-13],[54,-32],[26,-42],[6,-50]],boot:[[-28,-82],[-31,-40],[-35,-5],[0,1],[50,1],[66,-13],[50,-36],[27,-50],[27,-82]],bare:[[-24,-46],[-32,-12],[-20,1],[44,1],[60,-12],[46,-28],[24,-40],[18,-50]]};
/* legs in the manner of the cast: both feet turned a little to the right */
const legs=o=>{const {y=-160,lx=24,w=36,c,sk,sock,shorts,shoe='loafer',sc=C.maroon,sole,k=.56,id=1}=o;for(const s of[1,-1]){const X=s*lx-(s>0?1:4);
 if(shorts){tube([[s*lx*.9,y],[X,y*.6],[X,-18*k/.5]],w*.6,sk,id+s);if(sock)tube([[X,y*.3],[X,-16*k/.5]],w*.62,sock,id+4+s);tube([[s*lx*.9,y],[s*lx,y*shorts]],w,c,id+8+s)}
 else{tube([[s*lx*.9,y],[X,y*.5],[X,-18*k/.5]],w,c,id+s);if(sock)tube([[X,y*.42],[X,-16*k/.5]],w,sock,id+4+s)}
 at(X-1,s>0?-2:0,k,0,()=>{S(B(SHOE[shoe],id+12+s,.4),sc,6,3,-2);if(sole)I(cs([[[-30,-7],[58,-7]]],id+16,.2),8/Z*.55,sole)})}};

/* ---------- head: 0,0 = middle of the face, adult about 100 x 112 ---------- */
const eyes=(h,r)=>{const {id,sk,ex=19,ey=-2,fx=4,lid=.2,lx=.1,ly=.05,tilt=0,pw=.52}=h,b=blinkAt(T,id),k=lid+(1-lid)*b,shut=k>.9,e=new Path2D(),L=new Path2D(),N=new Path2D(),pu=[],hl=[]; // both eyes share every path
 for(const s of[-1,1]){const x=fx+s*ex,X=x+lx*r*.55,Y=ey+ly*r*.5+k*2,y=ey-r*1.15+k*r*(shut?1.6:2.2),q=tilt*s*r;e.addPath(E(x,ey,r*(s>0?.95:1),r*1.1,id+3+s,.3));pu.push([X,Y,r*pw,r*pw*1.12]);hl.push([X-r*.17,Y-r*.22,r*.18]);
  L.moveTo(x-r*1.3,ey-r*2);L.lineTo(x+r*1.3,ey-r*2);L.lineTo(x+r*1.3,y+q);L.lineTo(x-r*1.3,y-q);L.closePath();N.moveTo(x-r*1.3,y-q);N.quadraticCurveTo(x,y+(shut?r*.9:0),x+r*1.3,y+q)}
 fill(e,shut?sk:C.cream);G(()=>{ctx.clip(e);if(!shut){fill(dots(pu),C.ink);fill(dots(hl),C.cream);fill(L,sk)}I(N,4)});I(e,4.5);
 if(h.lash)I(cs([-1,1].flatMap(s=>[[[fx+s*(ex+r*.85),ey-r*.3],[fx+s*(ex+r*1.45),ey-r*.75]],[[fx+s*(ex+r*.95),ey+r*.05],[fx+s*(ex+r*1.6),ey-r*.15]]]),id+6,.2),4)};
const mouths={
 smile:(x,y,h)=>{const P=K([[x-17,y-4],[x-7,y+3],[x+7,y+3],[x+17,y-4]],h.id+9,.3);if(h.lip)I(P,9,h.lip);I(P,h.lip?3.5:5)},
 flat:(x,y,h)=>I(K([[x-15,y],[x,y+1],[x+15,y]],h.id+9,.3),5),
 side:(x,y,h)=>I(K([[x-16,y+2],[x,y+4],[x+17,y-6]],h.id+9,.3),5),
 grin:(x,y,h)=>{const P=B([[x,y-7],[x-20,y-9],[x-17,y+7],[x,y+15],[x+17,y+7],[x+20,y-9]],h.id+9,.3);if(h.lip)I(P,9,h.lip);fill(P,C.maroon);G(()=>{ctx.clip(P);fill(rr(x-22,y-12,44,10,2),WHT);if(h.gap)fill(rr(x-1,y-12,9,11,1),C.maroon);fill(dots([[x+2,y+15,11,7]]),C.tom)});I(P,4.5)}};
const skull=(rx,ry,jw)=>mir([[0,-ry],[-rx*.7,-ry*.85],[-rx,-ry*.32],[-rx*.99,ry*.3],[-rx*jw,ry*.8],[0,ry]]);
const head=(x,y,h,s=1,r=0)=>at(x,y,s,r+Math.sin(T*1.1+h.id)*.014,()=>{const {id,sk,rx=50,ry=56,jaw=.7,fx=4,ey=-2}=h,d=h.dk||DARK[sk]||SKD;
 if(h.back)h.back();
 if(h.ears!==0)S(dots([[-rx-1,ey+8,11,14],[rx+1,ey+8,11,14]]),sk,5,2,-2);
 const H=B(skull(rx,ry,jaw),id,.6);S(H,sk,6);speck(H,.1);
 if(h.cheek!==0)G(()=>{ctx.globalAlpha*=h.cheek||.4;fill(dots([[fx-32,ey+23,11,8],[fx+31,ey+23,10,8]]),C.tom)});
 if(h.mid)G(()=>{if(h.clip!==0)ctx.clip(H);h.mid()});
 mouths[h.mouth||'smile'](fx+1,h.my||33,h);
 if(!h.asleep)eyes(h,h.er||14);
 {const nx=fx+2,ny=h.ny||17,k=h.nk||1,P=B([[nx-9*k,ny-1],[nx,ny-9*k],[nx+10*k,ny],[nx+7*k,ny+7*k],[nx-6*k,ny+7*k]],id+12,.3);fill(P,h.nc||d);I(K([[nx+3*k,ny-9*k],[nx+11*k,ny],[nx+5*k,ny+8*k],[nx-7*k,ny+6*k]],id+13,.3),4)}
 if(h.front)h.front();
 if(h.brow!==0){const w=h.bw||13,t=h.bt==null?.3:h.bt,Y=ey-(h.er||14)-9+(h.by||0);const P=cs([-1,1].map(s=>[[fx+s*(ex0(h)+w),Y+3+t*7],[fx+s*ex0(h),Y-3],[fx+s*(ex0(h)-w),Y+3-t*7]]),id+15,.3);if(h.bc)I(P,(h.bh||6)+6);I(P,h.bh||6,h.bc)}
 if(h.late)h.late()}),ex0=h=>h.ex||19;
/* soft trunk, shoulders at y0, hem at y1 */
const trunk=(w,y0,y1,c,id,q=1,inner)=>{const m=(y0+y1)/2,P=B(mir([[0,y0-6],[-w*.5,y0-8],[-w,y0+12],[-w*(.96+(q-1)*.5),m],[-w*q,y1-6],[0,y1]]),id,.6);sh(P,c,6,inner);speck(P,.12);return P};
const neck=(y,sk,w=22)=>S(O([[-w/2,y-24],[w/2,y-24],[w/2+2,y+14],[-w/2-2,y+14]],33,.4),sk,5);
const br=id=>Math.sin(T*2+id)*1.6;

/* ---------- hair, head space ---------- */
const H={
 part:(c,l,id)=>()=>{const P=B([[-52,2],[-60,-26],[-56,-56],[-34,-78],[8,-84],[44,-76],[62,-46],[56,-2],[47,-4],[44,-26],[28,-40],[-4,-34],[-32,-46],[-43,-26],[-45,0]],id);S(P,c);speck(P,.12);I(cs([[[-30,-52],[-10,-66],[24,-68]],[[-46,-34],[-46,-50],[-34,-62]]],id+3),4,l)},
 mop:(c,l,id)=>()=>{const w=Math.sin(T*1.8)*1.5,P=B([[-50,0],[-64,-16],[-62,-46],[-46,-68],[-36,-84],[-14,-78],[4+w,-96],[18,-78],[44,-82],[50,-62],[66+w,-48],[58,-22],[52,2],[44,-22],[26,-36],[10,-28],[-6,-40],[-22,-28],[-40,-28]],id);S(P,c);speck(P,.12);I(cs([[[-44,-44],[-30,-62],[-12,-64]],[[14,-62],[32,-62],[42,-46]]],id+3),4,l)},
 bob:(c,l,id)=>()=>{S(B([[6,-82],[50,-72],[66,-30],[66,20],[70,48],[46,52],[44,4],[38,-30],[14,-46]],id),c);const P=B([[20,-80],[-30,-82],[-62,-48],[-66,10],[-72,46],[-48,54],[-46,6],[-38,-26],[-6,-40],[16,-54]],id+1);S(P,c);speck(P,.12);I(cs([[[6,-70],[-36,-62],[-54,-20]],[[34,-64],[52,-44],[56,-8]]],id+3),4,l)}
};
/* ---------- kit for things: Z keeps the ink line equally thick when something is drawn smaller ---------- */
const LD='#1F6B4B',GR='#5FB56A',LG='#8CC563',SKY='#BFE0E6',OR='#EE8A33',DK='#2B3350',STD='#9DB0B8',KR='#CF9458',KL='#E3B27B',KD='#8B5529',CAT='#A3A3AB',CATD='#6E6F7C',LITE='#FFF3B8',COB='#3F68A6',FUR='#F7B93A';
const PR=(id,w,h,d,grip,top)=>{PROPS[id]={w,h,d:o=>G(()=>{Z=1;d(o||{})})};if(grip)PROPS[id].grip=grip;if(top!=null)PROPS[id].top=top};
const S2=(P,c,w=5)=>S(P,c,w,3,-2);
const L=(p,w=5,c=C.ink,id=1)=>I(K(p,id,.4),w,c);
const un=(...a)=>{const P=new Path2D();for(const q of a)P.addPath(q);return P};
const segs=a=>{const P=new Path2D();for(const s of a){P.moveTo(s[0],s[1]);P.lineTo(s[2],s[3])}return P};
const rects=(l,r=0)=>{const P=new Path2D();for(const [x,y,w,h] of l)r?P.roundRect(x,y,w,h,r):P.rect(x,y,w,h);return P};
const row=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const rp=(pts,r=8,id=1,a=.6)=>{const p=jit(pts,id,a),n=p.length,P=new Path2D(),m=(u,v)=>[(u[0]+v[0])/2,(u[1]+v[1])/2];P.moveTo(...m(p[n-1],p[0]));
 for(let i=0;i<n;i++){const a=p[(i-1+n)%n],b=p[i],c=p[(i+1)%n],q=m(b,c),ax=a[0]-b[0],ay=a[1]-b[1],cx=c[0]-b[0],cy=c[1]-b[1],la=Math.hypot(ax,ay)||1,lc=Math.hypot(cx,cy)||1;
  const t=Math.tan(Math.acos(cl((ax*cx+ay*cy)/(la*lc),-1,1))/2);P.arcTo(b[0],b[1],c[0],c[1],Math.min(r,t*Math.min(la,lc)*.47));P.lineTo(q[0],q[1])}P.closePath();return P};
const bx=(x0,y0,x1,y1,r=8,id=1,a=.6)=>rp([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],r,id,a);
const zig=a=>{const P=new Path2D();a.forEach((p,i)=>i?P.lineTo(...p):P.moveTo(...p));return P};
const limb=(p,w,c,id=1,o=6)=>tube(p,w,c,id,o);
const cheek=(l,a=.5)=>G(()=>{ctx.globalAlpha*=a;fill(dots(l),C.tom)});
const puff=(l,id=1)=>dots(l.map(([x,y,r],i)=>[x+(hash(id+i,BF)-.5)*1.6,y+(hash(id+i,BF+9)-.5)*1.6,r]));
const dash=(P,d,w,c)=>G(()=>{ctx.setLineDash(d);I(P,w,c)});
/* the eyes of the cast for animals: ball, pupil, highlight, heavy lid */
const aeyes=(l,lc,id,o={})=>{const {lid=.26,lx=-.25,ly=.1,pw=.48,ph=pw,tilt=0,ball=C.cream,w=5}=o,b=blinkAt(T,id),k=lid+(1-lid)*b,e=dots(l),X=lx+Math.sin(T*.7+id)*.12;
 fill(e,ball);G(()=>{ctx.clip(e);fill(dots(l.map(([x,y,r])=>[x+X*r*.55,y+ly*r*.5,r*pw,r*ph])),C.ink);fill(dots(l.map(([x,y,r])=>[x+X*r*.55-r*.16,y+ly*r*.5-r*.2,r*.16])),C.cream);
  const L=new Path2D(),N=new Path2D();l.forEach(([x,y,r],i)=>{const s=tilt*(i?1:-1)*r,Y=y-r*1.1+k*r*2.2;L.moveTo(x-r*1.4,y-r*1.6);L.lineTo(x+r*1.4,y-r*1.6);L.lineTo(x+r*1.4,Y+s);L.lineTo(x-r*1.4,Y-s);L.closePath();N.moveTo(x-r*1.4,Y-s);N.lineTo(x+r*1.4,Y+s)});fill(L,lc);I(N,w)});I(e,w)};
/* the little card: everything inside is clipped to it, then one heavy ink frame */
const card=(bg,f,w=368,h=328)=>{const P=rr(-w/2-2,-h-5,w,h,44);sh(P,bg,0,f);G(()=>{ctx.translate(3,-2);ink(P,8)});speck(P,.09)};
/* fat red-pencil arrow along a path; the head sits at the end */
const redArrow=(p,id=80,w=16,hd=34)=>{const n=p.length,[x,y]=p[n-1],[u,v]=p[n-2],a=Math.atan2(y-v,x-u),c=Math.cos(a),s=Math.sin(a),q=(m,k)=>[x+c*m-s*k,y+s*m+c*k],P=K(p,id,.8),D=O([q(hd*.95,0),q(-hd*.35,-hd*.82),q(-hd*.12,0),q(-hd*.35,hd*.82)],id+1,.6);
 G(()=>{ctx.translate(2,-2);I(P,w+13);I(D,13)});I(P,w,C.tom);fill(D,C.tom)};
const gleam=(l,c=WHT)=>{const P=new Path2D();for(const [x,y,r,k=0] of l){const s=r*(.78+.22*Math.sin(T*3+k*2.1+1.2)),q=s*.16;P.moveTo(x,y-s);P.quadraticCurveTo(x+q,y-q,x+s,y);P.quadraticCurveTo(x+q,y+q,x,y+s);P.quadraticCurveTo(x-q,y+q,x-s,y);P.quadraticCurveTo(x-q,y-q,x,y-s);P.closePath()}I(P,8);fill(P,c)};
const num=(s,x,y,px,c=C.ink)=>{ctx.font=`400 ${px}px Dela`;ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle=c;ctx.fillText(s,x,y)};
/* the red-pencil loop for big things: glow goes behind the thing, the loop on top of it */
const glow=(x,y,rx,ry,id)=>G(()=>{ctx.globalAlpha*=.8;fill(E(x,y,rx,ry,id,.6),'#FFE680')});
const loop=(x,y,rx,ry,id,s0=-2.2,q=.016)=>G(()=>{const k=1+Math.sin(T*4)*.02;ctx.translate(x,y);ctx.scale(k,k);const P=K(row(15,i=>{const u=s0+i*.52,z=1+(i-7)*q;return[Math.cos(u)*rx*z,Math.sin(u)*ry*z]}),id,1);ink(P,23,C.cream);ink(P,13,C.tom)});

/* ===================== WHERE IS THE CAT? one cat, one box, one table ===================== */
/* the cat's face, 0,0 = between the eyes and the nose, 168 wide */
const catHead=(id,o={})=>{const {ball=FUR,lid=.34,lx=0,ly=0,tilt=-.1}=o,e=Math.max(0,Math.sin(T*1.1)-.93)*2;
 for(const s of[-1,1])G(()=>{ctx.scale(s,1);ctx.rotate(s>0?e:0);sh(B([[14,-52],[34,-84],[66,-106],[78,-70],[82,-16],[48,-30]],id+s,.5),CAT,6,()=>fill(B([[36,-56],[62,-86],[68,-60],[66,-34]],id+3,.3),C.pink))});
 const h=B([[0,-62],[-48,-60],[-82,-28],[-86,14],[-58,46],[0,58],[58,46],[86,14],[82,-28],[48,-60]],id+5,.7);
 sh(h,CAT,6,()=>{fill(E(0,42,46,32,id+6,.5),WHT);ink(segs([[0,-70,0,-38],[-22,-70,-19,-44],[22,-70,19,-44],[-96,2,-70,4],[96,2,70,4],[-92,22,-70,20],[92,22,70,20]]),9,CATD)});speck(h);
 aeyes([[-35,-8,23],[35,-8,23]],CAT,id+7,{lid,lx,ly,pw:.24,ph:.8,ball,tilt});
 const n=B([[-13,14],[0,11],[13,14],[0,27]],id+8,.3);fill(n,C.pink);I(n,4);I(cs([[[-24,30],[-14,39],[0,27]],[[0,27],[14,39],[24,30]]],id+9,.3),5);
 I(cs([[[-52,24],[-104,16]],[[-52,33],[-100,40]],[[52,24],[104,16]],[[52,33],[100,40]]],id+12,.3),3.5)};
/* sitting, seen from the front, about 230 x 320 */
const catSit=()=>{const w=Math.sin(T*1.6)*8,tl=[[50,-22],[104,-12],[132,-46],[116,-92],[126+w,-136]];tube(tl,27,CAT,801);G(()=>{ctx.setLineDash([12,22]);ctx.lineDashOffset=-50;ctx.lineCap='butt';ctx.lineWidth=27;ctx.strokeStyle=CATD;ctx.stroke(K(tl,801,.5))});ink(K([[121+w*.6,-116],[126+w,-136]],802,.2),27,WHT);
 const b=B(mir([[0,-190],[-46,-176],[-66,-116],[-84,-56],[-76,-12],[0,-6]]),803,.7);sh(b,CAT,6,()=>{fill(E(0,-124,34,56,804,.5),WHT);ink(segs([[-92,-96,-60,-92],[-96,-70,-64,-66],[92,-96,60,-92],[96,-70,64,-66]]),9,CATD)});speck(b);
 I(cs([[[-46,-18],[-54,-52],[-38,-76]],[[46,-18],[54,-52],[38,-76]]],805,.4),5);I(cs([[[-26,-84],[-27,-26]],[[26,-84],[27,-26]],[[0,-60],[0,-18]]],807,.3),5);
 S2(dots([[-26,-14,25,14],[26,-14,25,14]]),WHT);I(cs([[[-33,-14],[-33,-4]],[[-20,-14],[-20,-4]],[[20,-14],[20,-4]],[[33,-14],[33,-4]]],808,.1),3.5);
 G(()=>{ctx.translate(0,-214+Math.sin(T*1.8)*1.5);catHead(810)})};
const CS=.47,cat=(x,y)=>at(x,y,CS,0,catSit);
/* the box, 176 wide, 108 high, lid 28 more */
const boxFront=()=>{const P=bx(-88,-108,88,0,3,821);sh(P,KR,6,()=>fill(rects([[60,-120,40,130]]),'#C1854A'));speck(P,.12);I(cs([[[-72,-26],[-42,-26]],[[-72,-14],[-54,-14]]],822,.2),4.5,C.wood);
 I(segs([[28,-17,74,-17],[40,-26,40,-46],[62,-26,62,-46]]),6);fill(un(O([[29,-44],[40,-62],[51,-44]],824,.2),O([[51,-44],[62,-62],[73,-44]],825,.2)),C.ink)};
const boxShut=(x,y)=>at(x,y,1,0,()=>{S(O([[-88,-107],[-68,-136],[68,-136],[88,-107]],826,.5),KL);boxFront();S2(O([[-15,-137],[13,-137],[16,-107],[16,-74],[8,-82],[0,-73],[-9,-82],[-17,-74],[-17,-107]],827,.4),C.cream)});
const boxBack=(x,y)=>at(x,y,1,0,()=>{S(O([[-68,-136],[68,-136],[76,-164],[-78,-162]],828,.5),KL);fill(O([[-88,-107],[-68,-136],[68,-136],[88,-107],[88,-60],[-88,-60]],829,.3),KD);S(O([[-88,-107],[-68,-136],[-104,-158],[-130,-128]],830,.5),KL);S(O([[88,-107],[68,-136],[104,-158],[130,-128]],831,.5),KL)});
const boxOpenFront=(x,y)=>at(x,y,1,0,()=>{boxFront();S(O([[-88,-107],[88,-107],[98,-74],[-98,-74]],832,.5),KL)});
/* the table: top at -186, room for one cat underneath */
const table=(x,y)=>at(x,y,1,0,()=>{for(const s of[-1,1])S2(O([[s*92,-156],[s*106,-156],[s*104,-22],[s*94,-22]],841+s,.4),'#73371C');for(const s of[-1,1])S(rp([[s*120,-160],[s*142,-160],[s*136,0],[s*122,0]],4,843+s),C.wood);
 S(bx(-146,-166,146,-148,4,845),C.wood);const P=O([[-138,-186],[138,-186],[160,-160],[-160,-160]],846,.5);S(P,C.crust);I(K([[-122,-174],[-40,-177],[30,-172]],847,.4),4,C.wood)});
const room=f=>card('#F8DFA6',()=>{const P=new Path2D();for(let j=0;j<5;j++)for(let i=0;i<9;i++){const x=-176+i*44+(j%2)*22,y=-312+j*44;P.moveTo(x+4,y);P.arc(x,y,4,0,6.3)}fill(P,'#EFC981');fill(rects([[-200,-74,400,90]]),C.tealL);fill(rects([[-200,-86,400,14]]),C.cream);ink(segs([[-200,-86,200,-86],[-200,-72,200,-72]]),4.5);G(()=>{ctx.scale(1.08,1.08);Z=1/1.08;f();Z=1})});
PR('catin',380,340,()=>room(()=>{boxBack(0,-28);cat(0,-78);boxOpenFront(0,-28)}));
PR('caton',380,340,()=>room(()=>{boxShut(0,-22);cat(0,-141)}));
PR('catbehind',380,340,()=>room(()=>{cat(56,-54);boxShut(-36,-26)}));
PR('catunder',380,340,()=>room(()=>{table(0,-28);cat(0,-24)}));
PR('catfront',380,340,()=>room(()=>{boxShut(0,-58);cat(-6,-20)}));
const ball=(x,y,r,id=851)=>at(x,y-r,1,Math.sin(T*1.5)*.06,()=>{const P=E(0,0,r,r,id,.4);sh(P,C.tom,6,()=>{ink(K([[-r*1.1,r*.1],[-r*.2,r*.08],[r*1.1,-r*.52]],id+1,.3),r*.3,C.cream);fill(dots([[r*.5,r*.9,r*.5]]),C.tomD)});I(K([[-r*.6,-r*.3],[-r*.42,-r*.6],[-r*.14,-r*.74]],id+3,.2),6,'#FF9A86')});
PR('ballbetween',380,340,()=>room(()=>{for(const s of[-1,1])at(s*102,-40,.66,0,()=>boxShut(0,0));ball(0,-26,37)}));
PR('lampabove',380,340,()=>room(()=>{fill(O([[-56,-256],[56,-256],[108,-184],[-108,-184]],861,.3),LITE);table(0,-12);
 const w=Math.sin(T*1.3)*.03;G(()=>{ctx.translate(0,-330);ctx.rotate(w);ctx.translate(0,330);I(segs([[0,-335,0,-290]]),6);S2(E(0,-250,18,13,862,.3),C.yel);const s=rp([[-26,-290],[26,-290],[64,-252],[-64,-252]],7,863);sh(s,C.tom,6,()=>ink(K([[-70,-258],[0,-254],[70,-258]],864,.2),9,C.yel));I(K([[-28,-280],[-38,-268]],865,.2),5,'#FF9A86')});
 redArrow([[122,-217],[124,-236],[122,-258]],867,15,30)}));

/* ===================== FIRST, SECOND, THIRD ===================== */
const cup=(x,y,c,cd,cl,m)=>at(x,y,1,Math.sin(T*2.2)*.04,()=>{const k=m>1?Math.abs(Math.sin(T*6))*-5:0;ctx.translate(0,k);
 for(const s of[-1,1])tube([[s*34,-90],[s*58,-92],[s*56,-66],[s*28,-50]],8,c,901+s);S2(rp([[-9,-36],[9,-36],[12,-14],[-12,-14]],3,903),cd);S2(bx(-26,-16,26,0,4,904),C.wood);
 const P=B([[-42,-104],[-40,-72],[-26,-42],[0,-32],[26,-42],[40,-72],[42,-104],[0,-108]],905,.5);sh(P,c,5.5,()=>fill(B([[18,-112],[18,-70],[0,-36],[10,-24],[60,-50],[60,-112]],906,.4),cd),3,-2);S2(E(0,-105,43,8,907,.4),cl);
 aeyes([[-15,-79,11],[15,-79,11]],c,908+m,{lid:[.42,.36,.05][m],tilt:[-.12,.34,0][m]*-1,lx:[0,.8,0][m],ly:.1,w:4});
 if(m===2){const M=B([[-14,-63],[0,-60],[14,-63],[8,-49],[-8,-49]],909,.3);fill(M,C.maroon);I(M,4)}else L(m?[[-9,-55],[0,-59],[10,-55]]:[[-11,-61],[0,-54],[13,-63]],4.5,C.ink,909)});
const podium=k=>{const X=[0,-122,122],HH=[168,124,86],x=X[k],h=HH[k],q0=72;
 G(()=>{ctx.globalAlpha*=.62+.05*Math.sin(T*2.4);fill(O([[x-24,-h-184],[x+24,-h-184],[x+q0,-h-6],[x+q0,0],[x-q0,0],[x-q0,-h-6]],911,.5),LITE)});
 for(const i of[1,2,0]){const on=i===k,q=i?60:64,u=X[i],t=HH[i];S(bx(u-q,-t,u+q,0,5,913+i),on?C.yel:'#A9B8C6');S(O([[u-q,-t+2],[u-q+10,-t-14],[u+q-10,-t-14],[u+q,-t+2]],917+i,.4),on?LITE:'#C9D4DD');num(i+1,u+3,-t*.5+[34,30,26][i]+3,[92,82,70][i],on?C.ink:'#8294A6');if(on)num(i+1,u,-t*.5+[34,30,26][i],[92,82,70][i],C.tom)}
 cup(x,-h-8,[C.yel,'#D5DEE4','#D98A3D'][k],[C.wall2,STD,'#A85E26'][k],[LITE,WHT,'#F0BC72'][k],k);
 const r=row(3,i=>{const a=Math.PI*(1.31+i*.19),q=74+(i%2)*4+Math.sin(T*4+i)*2;return[x+Math.cos(a)*q,-h-66+Math.sin(a)*q,x+Math.cos(a)*(q+15),-h-66+Math.sin(a)*(q+15)]});I(segs(r),12);I(segs(r),5,C.yel)};
PR('podium1',392,356,()=>podium(0));PR('podium2',400,312,()=>podium(1));PR('podium3',400,274,()=>podium(2));

/* ===================== BIG, SMALL, TALL ===================== */
/* a mouse on its hind legs, 100 high, looks up to the right */
const mouseUp=()=>{const n=Math.max(0,Math.sin(T*2)-.7)*4,c='#A2A8B5';{const t=K([[-16,-12],[-44,-6],[-60,-22],[-50,-44]],921,.4);I(t,14);I(t,6,C.pink)}
 S2(E(-24,-88,19,19,922,.4),c);fill(E(-24,-87,11,11,923,.3),C.pink);
 const b=B(mir([[0,-62],[-20,-54],[-31,-24],[-24,-4],[0,-2]]),924,.5);sh(b,c,5.5,()=>fill(E(6,-22,17,24,925,.4),WHT),3,-2);S2(dots([[-13,-4,14,7],[17,-4,14,7]]),C.pink,4.5);
 const h=B([[-26,-66],[-22,-86],[0,-95],[22,-90],[38,-76],[48,-68],[38,-58],[12,-50],[-14,-52]],926,.4);S2(h,c,5.5);S2(E(4,-97,20,20,927,.4),c);fill(E(4,-96,12,12,928,.3),C.pink);
 aeyes([[10,-73,9],[27,-75,8]],c,929,{lid:.05,lx:.5,ly:-.5,pw:.6,w:3.5});S2(E(49,-68-n,6,5,930,.2),C.tom,3.5);L([[18,-58],[27,-56],[34,-60]],3.5,C.ink,931);I(cs([[[36,-64],[58,-58-n]],[[34,-61],[52,-48-n]]],932,.2),2.5);
 I(cs([[[14,-40],[22,-34],[14,-30]],[[-12,-40],[-4,-32],[2,-32]]],933,.3),4.5)};
const bigSmall=k=>{k?glow(-214,-62,96,92,940):glow(62,-186,240,190,940);at(-224,-6,1.16,0,mouseUp);at(68,-14,1,0,()=>PROPS.elephant.d({}));k?loop(-214,-62,99,95,941,.5,.006):loop(64,-186,240,192,941,.3,.004)};
PR('bigone',630,404,()=>G(()=>{ctx.translate(2,-12);bigSmall(0)}));PR('smallone',630,394,()=>G(()=>{ctx.translate(20,-38);bigSmall(1)}));
/* a hedgehog who comes up to the giraffe's ankle; looks up to the right */
const hedgeSmall=()=>{I(cs([[[-26,-12],[-27,-3]],[[20,-12],[21,-3]]],951,.2),16);I(cs([[[-26,-12],[-27,-3]],[[20,-12],[21,-3]]],951,.2),8,C.crust);const a=[],n=13;for(let i=0;i<=n;i++){const u=2.95+i/n*3,k=i%2?1:.78;a.push([-10+Math.cos(u)*56*k,-26+Math.sin(u)*54*k+Math.sin(T*2+i)*.8])}a.push([34,-14],[0,-8],[-48,-12]);
 sh(O(a,952,.6),C.wood,5.5,()=>ink(cs(row(8,i=>{const u=3.2+(i%5)*.6,k=i<5?36:20;return[[-10+Math.cos(u)*k,-26+Math.sin(u)*k],[-10+Math.cos(u)*(k+9),-26+Math.sin(u)*(k+9)]]}),953,.3),4,C.cheese),3,-2);
 S2(B([[14,-54],[34,-52],[50,-38],[66,-34],[64,-25],[44,-14],[10,-8],[4,-30]],954,.4),C.cream,5.5);S2(E(12,-54,9,9,955,.3),C.crust,4.5);fill(dots([[66,-31,6.5]]),C.ink);aeyes([[29,-42,8],[43,-41,7]],C.cream,956,{lid:.08,lx:.3,ly:-.6,w:3.5});L([[44,-20],[52,-22],[56,-28]],3.5,C.ink,957)};
const giraffe=()=>{const c='#F6C74A',p='#B0642C',w=Math.sin(T*1.7)*6;
 limb([[92,-262],[116,-226],[112+w,-180]],7,c,961,5);S2(B([[108+w,-186],[122+w,-180],[120+w,-150],[108+w,-142],[100+w,-160]],962,.4),'#73371C',5);
 for(const x of[-22,66]){tube([[x,-210],[x+2,-120],[x,-10]],22,'#DDA637',963+x);I(K([[x,-10],[x,-7]],964,.1),22,'#73371C')}
 for(const x of[-54,40])tube([[x,-214],[x-2,-120],[x-4,-8]],25,c,966+x);
 const Q=B([[-104,-478],[-98,-380],[-88,-290],[-76,-222],[-40,-190],[20,-184],[76,-194],[100,-226],[94,-270],[50,-296],[4,-310],[-24,-350],[-44,-420],[-50,-486]],968,.7);
 /* mane */
 S2(B([[-52,-508],[-34,-490],[-28,-420],[-10,-352],[14,-316],[-8,-306],[-40,-380],[-60,-470]],967,.6),'#8F4A22',5.5);
 S(Q,c);G(()=>{ctx.clip(Q);fill(un(O([[-110,-440],[-78,-452],[-66,-424],[-88,-398],[-112,-404]],971,.6),O([[-56,-440],[-34,-430],[-28,-396],[-54,-404]],972,.6),O([[-104,-382],[-74,-386],[-62,-352],[-84,-326],[-108,-336]],973,.6),O([[-50,-382],[-20,-370],[-6,-330],[-42,-340]],974,.6),O([[-96,-310],[-64,-314],[-50,-276],[-74,-250],[-98,-262]],975,.6),O([[-36,-316],[4,-304],[14,-270],[-22,-262]],976,.6),O([[30,-306],[66,-296],[60,-262],[30,-268]],977,.6),O([[-56,-244],[-20,-248],[-10,-214],[-46,-196],[-72,-214]],978,.6),O([[8,-252],[46,-250],[48,-214],[12,-206]],979,.6),O([[66,-248],[106,-262],[110,-220],[70,-214]],980,.6)),p)});speck(Q,.12);
 /* head */
 for(const x of[-88,-66]){I(K([[x+4,-528],[x,-560]],983+x,.2),20);I(K([[x+4,-528],[x,-560]],983+x,.2),9,c);S2(dots([[x,-566,10]]),'#73371C',4.5)}
 S2(B([[-54,-524],[-30,-546],[-4,-544],[-16,-522],[-44,-508]],986,.5),c,5.5);
 const hd=B([[-46,-500],[-54,-532],[-84,-542],[-116,-528],[-156,-506],[-172,-484],[-156,-464],[-116,-464],[-66,-468]],987,.6);sh(hd,c,6,()=>fill(B([[-190,-520],[-146,-512],[-136,-480],[-140,-450],[-190,-450]],988,.4),C.cream));
 aeyes([[-108,-514,13],[-78,-516,15]],c,989,{lid:.42,lx:-.4,ly:.7});fill(dots([[-160,-490,3.6],[-148,-496,3.6]]),C.ink);L([[-160,-474],[-142,-471],[-126,-479]],5,C.ink,990)};
PR('tallone',520,640,()=>{glow(48,-318,184,304,994);at(-188,-14,1.15,0,hedgeSmall);at(74,-18,1,0,giraffe);loop(48,-318,186,306,995,.7,.004)});

/* ===================== ACROSS THE RIVER ===================== */
PR('across',380,300,()=>card(GR,()=>{const j=Math.sin(T*1.6)*3;fill(B([[-210,-310],[-60,-310],[-120,-240],[-96,-150],[-150,-70],[-130,20],[-210,20]],1001,.5),LG);fill(B([[210,-310],[120,-310],[90,-230],[140,-150],[120,-60],[170,20],[210,20]],1002,.5),LG);
 const A=[[-40,-310],[-66,-250],[-52,-190],[-82,-120],[-74,-50],[-104,20]],Q=[[62,-310],[44,-250],[70,-190],[62,-120],[92,-50],[86,20]];fill(B([...A,...Q.slice().reverse()],1003,.3),'#4F8DB5');for(const p of[A,Q]){const P=K(p,1004,.4);G(()=>{ctx.translate(2,-2);ink(P,15)});ink(P,5,'#EBC98D')}
 {const P=new Path2D();for(const [x,y,s] of[[-14,-262,12],[20,-236,10],[-26,-132,13],[40,-150,11],[-38,-28,14],[44,-20,13],[2,-96,10]]){P.moveTo(x-s,y+j*.4);P.quadraticCurveTo(x,y+s*.55+j*.4,x+s,y+j*.4)}ink(P,4.5,WHT)}
 /* a duck gives way */
 at(8,-52+j,1,0,()=>{S2(B([[-30,-6],[-34,-22],[-12,-18],[6,-22],[30,-30],[34,-10],[16,2],[-14,2]],1007,.4),C.yel);S2(dots([[-22,-32,13]]),C.yel);S2(O([[-32,-35],[-48,-29],[-32,-25]],1008,.2),OR,4);fill(dots([[-25,-36,3]]),C.ink)});
 /* trees on the far bank, flowers here */
 for(const [x,y,s] of[[140,-196,1],[162,-60,.9],[-158,-214,.9]]){I(K([[x,y],[x,y-22*s]],1010+x,.2),11);const P=puff([[x-13*s,y-32*s,15*s],[x+13*s,y-32*s,15*s],[x,y-48*s,17*s]],1011+x);G(()=>{ctx.translate(2,-2);ink(P,9)});fill(P,LF)}
 fill(dots([[-152,-36,6],[-130,-54,6],[-166,-74,6],[128,-252,6],[152,-276,6]]),C.cream);
 redArrow([[-116,-124],[-90,-180],[-34,-216],[28,-214],[78,-178],[100,-140]],1020,20,42);S2(dots([[-117,-120,15]]),C.tom,5.5)},368,288));

/* ===================== ONE SLICE ===================== */
PR('slice',420,270,()=>{const X=-26,Y=-164,rx=150,ry=80,h=44,a0=.06,a1=1.05,p=(a,k=1)=>[Math.cos(a)*rx*k,Math.sin(a)*ry*k],RED='#C92A2A';
 S(E(-8,-88,190,66,1031,.6),C.cream);ink(E(-8,-92,158,49,1032,.5),4.5,C.tealL);
 const wall=(q)=>{const P=O([[0,0],q,[q[0],q[1]+h],[0,h]],1033,.3);sh(P,RED,0,()=>{ink(segs([[0,3,q[0],q[1]+3],[0,h-4,q[0],q[1]+h-4]]),15,'#F0BC72');fill(dots(row(5,i=>[lerp(0,q[0],.15+i*.18),lerp(0,q[1],.15+i*.18)+h*.52+(i%2)*6-2,7])),C.tom)});G(()=>{ctx.translate(3,-2);ink(P,5.5)})};
 const pie=(b,e,x,y,cut)=>G(()=>{ctx.translate(x,y);
  if(cut)wall(p(e));
  {const s=new Path2D(),u=Math.max(b,0),v=Math.min(e,Math.PI);s.moveTo(...p(u));s.ellipse(0,0,rx,ry,0,u,v);const[x1,y1]=p(v);s.lineTo(x1,y1+h);s.ellipse(0,h,rx,ry,0,v,u,true);s.closePath();sh(s,C.crust,6,()=>{const g=[];for(let a=u+.06;a<v;a+=.16){const[q,w]=p(a);g.push([q,w,q,w+h])}ink(segs(g),4,'#A5581F')},3,-2)}
  const t=new Path2D();t.moveTo(0,0);t.lineTo(...p(b));t.ellipse(0,0,rx,ry,0,b,e);t.closePath();sh(t,RED,6,()=>{const g=[];for(let i=-6;i<7;i++){g.push([i*44-90,-90,i*44+90,90],[i*44+90,-90,i*44-90,90])}ink(segs(g),16,'#F0BC72');ink(E(0,0,rx-7,ry-6,1035,.3),21,'#E3A24F');fill(dots(row(26,i=>{const a=i/26*6.283;return[Math.cos(a)*(rx-8),Math.sin(a)*(ry-7),4]})),C.crust)},3,-2);speck(t,.12)});
 pie(a1,6.283+a0,X,Y,1);
 /* the slice slides away by itself */
 const m=Math.sin(T*1.8)*4;pie(a0,a1,X+72+m,Y+52+m*.6);G(()=>{ctx.translate(X+72+m,Y+52+m*.6);wall(p(a1))});
 G(()=>{const P=new Path2D();for(const [x,y] of[[-70,-248],[-30,-256],[10,-250]]){const s=Math.sin(T*3+x)*5;P.addPath(K([[x,y+20],[x+s,y+8],[x-s,y-6]],1040+x,.3))}ink(P,5,WHT)})});

/* ===================== TOO MUCH ===================== */
PR('overflowing',400,392,()=>{const w=Math.sin(T*3)*.05;at(0,-4,1.42,0,()=>{boxBack(0,0)});
 /* things, back to front */
 at(84,-190,.96,.42+w,()=>{tube([[0,20],[0,-120]],9,C.wood,1051,5);const P=E(0,-150,38,48,1052,.5);fill(P,WHT);G(()=>{ctx.clip(P);ink(segs(row(9,i=>[-50+i*12,-210,-50+i*12,-90]).concat(row(9,i=>[-50,-200+i*12,50,-200+i*12]))),2.5,STD)});I(P,18);I(P,8,C.tealL)});
 at(-100,-196,1,-.42,()=>{for(const s of[-1,1])S(O([[s*20,0],[s*46,20],[s*44,-24],[s*22,-50]],1053+s,.4),C.tealL);const P=B([[-24,30],[-34,-30],[-24,-88],[0,-124],[24,-88],[34,-30],[24,30]],1055,.5);sh(P,WHT,6,()=>fill(rects([[-50,-140,100,56]]),C.tom));I(segs([[-24,-83,26,-83]]),5);S2(dots([[1,-50,13]]),SKY,5)});
 at(-6,-250,1,w,()=>{for(const s of[-1,1]){S(dots([[s*46,-46,20]]),C.crust,6);fill(dots([[s*46,-45,10]]),C.pink)}const h=B(mir([[0,-66],[-44,-56],[-62,-14],[-50,26],[0,44]]),1055,.6);S(h,C.crust);speck(h);S2(E(0,12,28,21,1056,.4),C.cream);aeyes([[-24,-18,12],[24,-18,12]],C.crust,1057,{lid:.1,lx:0,ly:-.2,w:4.5});fill(B([[-10,2],[10,2],[0,14]],1058,.2),C.ink);L([[-10,20],[0,24],[10,20]],4,C.ink,1059)});
 ball(-78,-160,44,1060);
 at(74,-184,1,-.1-w,()=>{S(B([[-36,16],[-44,-14],[-16,-8],[6,-16],[34,-26],[44,-4],[30,22],[0,28]],1063,.5),C.yel);S(dots([[-24,-30,23]]),C.yel);S2(O([[-42,-36],[-64,-26],[-40,-20]],1064,.3),OR);fill(dots([[-30,-36,4.5]]),C.ink)});
 at(-2,-164,1,.1,()=>{S2(bx(-34,-30,34,34,5,1066),C.tealL,6);S2(poly([[0,-20],[6,-5],[21,-5],[9,5],[14,20],[0,11],[-14,20],[-9,5],[-21,-5],[-6,-5]],1067,.3),C.yel,4)});
 at(0,-4,1.42,0,()=>boxOpenFront(0,0));
 /* a sock hangs out, a car has already jumped */
 at(-98,-130,1,.06+w,()=>{sh(B([[-16,-26],[16,-26],[16,24],[36,44],[28,62],[0,60],[-16,34]],1070,.5),C.cream,6,()=>fill(rects([[-30,-18,80,11],[-30,4,80,11]]),C.tom),3,-2)});
 at(152,-2,1,0,()=>{S2(B([[-40,-14],[-36,-30],[-20,-32],[-12,-48],[14,-48],[22,-32],[38,-28],[40,-12]],1072,.4),C.tom,5.5);fill(rects([[-6,-42,16,11]],3),SKY);S2(dots([[-20,-10,10],[22,-10,10]]),C.ink,3);fill(dots([[-20,-10,4],[22,-10,4]]),WHT)});
 {const y=-Math.abs(Math.sin(T*4))*16;S2(poly(star(-164,-24+y,24),1075,.4),C.yel,5.5);I(cs([[[-150,-66+y*.6],[-138,-82+y*.6]],[[-172,-64+y*.6],[-176,-82+y*.6]]],1076,.2),5)}});

/* ===================== THOUGHTS AND PAPERS ===================== */
/* cloud as one silhouette with a blue belly */
const cloudP=(l,id,c=WHT,d=SKY,w=6)=>{const P=puff(l,id);G(()=>{ctx.translate(2,-2);I(P,w*2)});fill(P,c);G(()=>{ctx.clip(P);fill(puff(l.map(([x,y,r])=>[x+4,y+r*.0+14,r*.96]),id),d);fill(puff(l.map(([x,y,r])=>[x-2,y-10,r]),id+30),c)})};
PR('ideabulb',370,350,()=>{const f=.5+.5*Math.sin(T*2.6),b=Math.sin(T*1.5)*3;
 G(()=>{ctx.translate(0,b);cloudP([[-104,-206,62],[-58,-262,62],[14,-278,64],[84,-250,62],[116,-190,56],[62,-146,60],[-14,-134,58],[-74,-152,56],[0,-206,80]],1101);
 G(()=>{ctx.translate(4,-122);G(()=>{ctx.globalAlpha*=.75;fill(E(0,-88,88+f*4,86+f*4,1111,1),LITE)});
  const r=segs(row(7,i=>{const a=Math.PI*(1.02+i*.16),q=72+f*3,e=q+13+(i%2?0:6);return[Math.cos(a)*q,-88+Math.sin(a)*q,Math.cos(a)*e,-88+Math.sin(a)*e]}));I(r,14);I(r,6,C.yel);
  const g=B([[-22,-32],[-28,-52],[-50,-76],[-56,-104],[-40,-138],[0,-154],[40,-138],[56,-104],[50,-76],[28,-52],[22,-32],[0,-28]],1112,.6);sh(g,C.yel,6,()=>fill(dots([[-6,-104,36]]),LITE));
  L([[-9,-32],[-14,-72],[-20,-96],[-10,-108],[-4,-92],[0,-106],[4,-92],[10,-108],[20,-96],[14,-72],[9,-32]],4.5,C.tom,1113);
  const s=bx(-24,-36,24,10,7,1114);S2(bx(-11,4,11,18,5,1115),C.ink,0);sh(s,STEEL,5.5,()=>I(segs([[-30,-16,30,-24],[-30,0,30,-8]]),5,STD),3,-2);L([[-42,-108],[-38,-124],[-26,-134]],7,WHT,1116)})});
 S(dots([[-112,-68+b*.6,24]]),WHT,6);S(dots([[-146,-22+b*.3,15]]),WHT,5.5)});
PR('floorplan',374,314,()=>{at(-12,-152,1,-.035,()=>{const k=Math.floor(T*2.4)%2;
 S2(bx(-148,-132,166,146,6,1121),C.blueL);const P=bx(-160,-142,158,138,6,1122);sh(P,WHT,7,()=>{ink(segs([...row(12,i=>[-160+i*28,-150,-160+i*28,150]),...row(10,i=>[-170,-142+i*28,170,-142+i*28])]),2.5,'#CFE6EA')});speck(P,.08);
 /* walls, drawn by hand, doors left open */
 ink(un(zig([[-134,40],[-136,-116],[132,-118],[130,112],[-30,112]]),zig([[-82,113],[-134,112],[-134,92]]),cs([[[-134,4],[-84,2]],[[-36,4],[26,1]],[[26,1],[25,-40]],[[27,-84],[26,-117]],[[28,1],[28,40]],[[29,84],[29,112]]],1125,.6)),8,COB);
 ink(un(K([[-82,112],[-80,76],[-46,68]],1131,.4),K([[-84,2],[-82,-32],[-54,-42]],1132,.4)),3.5,COB);
 /* bed, table, chairs */
 ink(un(bx(-122,-104,-74,-40,4,1133),bx(-116,-98,-80,-80,4,1134),E(80,58,24,22,1135,.4),dots([[80,24,8],[80,92,8],[46,58,8],[114,58,8]])),4.5,COB);
 /* the secret route */
 const R=K([[-56,136],[-58,70],[-60,20],[-54,-40],[-8,-62],[44,-62]],1136,.4);G(()=>{ctx.setLineDash([15,13]);ctx.lineDashOffset=-T*18;ink(R,8,C.tom)});
 ink(un(zig([[-74,64],[-58,42],[-44,66]]),zig([[-22,-78],[2,-62],[-22,-46]])),8,C.tom);
 const z=k?3:0;ink(segs([[72-z,-90-z,116+z,-46+z],[116+z,-92-z,70-z,-46+z]]),15,C.tom)});
 /* the pencil that did it */
 at(102,-42,.9,1.05,()=>{S2(bx(-13,-98,13,-80,6,1141),C.pink);S2(bx(-13,-84,13,-72,2,1142),STEEL);const P=bx(-13,-74,13,22,2,1143);sh(P,C.yel,5.5,()=>fill(rects([[2,-80,20,110]]),C.wall2),3,-2);S2(O([[-13,21],[13,21],[2,54],[-2,54]],1144,.3),'#F3CE9B');fill(O([[-6,42],[6,42],[1,56],[-1,56]],1145,.2),C.ink)})});
PR('lawbook',270,302,()=>{at(2,-18,1,-.02,()=>{
 /* pages on top, then spine and cover */
 const pg=O([[-104,-248],[-40,-276],[112,-270],[88,-236]],1151,.5);S(pg,C.cream);I(segs([[-88,-246,-30,-270],[-60,-245,2,-270],[-30,-244,36,-270],[2,-243,68,-270],[36,-242,94,-268]]),3,STD);
 S(rp([[-122,-250],[-50,-240],[-50,-4],[-122,-16]],10,1152),C.maroon);
 {const g=segs([[-120,-216,-52,-207],[-120,-198,-52,-189],[-120,-62,-52,-52],[-120,-44,-52,-34]]);I(g,6,C.yel)}S2(O([[-88,-150],[-74,-126],[-88,-104],[-102,-128]],1153,.3),C.yel,4.5);
 const P=rp([[-54,-242],[104,-242],[104,-4],[-54,-4]],7,1154);S(P,C.tomD,7);speck(P,.14);I(bx(-34,-224,86,-22,8,1155),5,C.yel);for(const [x,y] of[[-34,-224],[86,-224],[-34,-22],[86,-22]])fill(E(x,y,12,12,1156,.3),C.yel);
 /* the paragraph sign: one hook, turned round once */
 const h=K([[24,-52],[8,-72],[-16,-66],[-24,-46],[-10,-28],[14,-14],[28,6],[18,26]],1157,.4),g=()=>{ctx.translate(26,-122);ctx.scale(1.08,1.08)};G(()=>{g();ctx.translate(2,-2);ink(h,25);ctx.rotate(Math.PI);ctx.translate(4,-4);ink(h,25)});G(()=>{g();ink(h,14,C.yel);ctx.rotate(Math.PI);ink(h,14,C.yel)});
 S2(O([[60,-6],[78,-6],[78,26],[69,14],[60,26]],1158,.3),C.tealL,4.5)})},[0,-40]);

/* ===================== ONE SMALL DEVIL ===================== */
PR('devil',336,350,()=>{ctx.translate(4,0);const b=br(1201),w=Math.sin(T*3)*8,R=C.tom,D=C.tomD;
 /* tail with a spade */
 tube([[26,-52],[76,-26],[108,-52],[96,-94],[116+w*.4,-124]],11,R,1201);at(116+w*.4,-122,1,.25,()=>S2(B([[0,-40],[-22,-8],[-8,-4],[0,6],[8,-4],[22,-8]],1202,.4),R,5.5));
 /* fork */
 at(-112,-6,1,-.06+Math.sin(T*2)*.03,()=>{const f=un(K([[0,0],[0,-226]],1203,.3),K([[-30,-262],[-30,-222],[0,-210],[30,-222],[30,-262]],1204,.4));I(f,23);I(f,10,C.yel);const t=un(...[-30,0,30].map((x,i)=>O([[x-12,-254],[x,-282],[x+12,-254]],1205+i,.3)));I(t,10);fill(t,C.yel)});
 for(const s of[1,-1]){tube([[s*18,-70],[s*22,-24]],25,R,1211+s);S2(B([[s*22-16,-26],[s*22-20,-2],[s*22-2,-4],[s*22+4,-1],[s*22+20,-2],[s*22+14,-26]],1214+s,.4),DK,5)}
 const Q=trunk(42,-138+b,-48,R,1217,1.12,()=>fill(E(0,-80,28,36,1218,.4),'#F58A6B'));
 arm([[-40,-122+b],[-78,-104],[-108,-128]],{id:1221,w:22,c:R,sk:R,kind:'fist',k:.56});arm([[40,-122+b],[78,-104],[46,-76]],{id:1225,w:22,c:R,sk:R,kind:'fist',k:.5});
 head(0,-200+b*.6,{id:1231,sk:R,dk:D,rx:66,ry:56,jaw:.62,er:17,ex:24,ey:-4,ny:18,my:33,fx:0,lid:.3,tilt:-.28,lx:.5,mouth:'grin',bw:16,bh:9,bt:-1.4,by:4,cheek:0,ears:0,
  back(){for(const s of[-1,1]){S(B([[s*54,-14],[s*100,-40],[s*88,-2],[s*58,18]],1233+s,.4),R);S(B([[s*24,-44],[s*50,-34],[s*62,-62],[s*58,-92],[s*44,-104],[s*42,-76],[s*30,-62]],1236+s,.5),C.cream);I(cs([[[s*36,-60],[s*54,-54]],[[s*44,-74],[s*58,-70]]],1239+s,.2),4,C.crust)}},
  front(){S(B([[-10,-52],[-2,-78],[14,-86],[8,-68],[24,-70],[12,-50]],1241,.4),DK,5);S2(B([[-12,50],[0,46],[12,50],[4,76],[-8,72]],1242,.4),DK,4.5)}},1.08);
 }); 

/* ===================== TOOL, RABBIT, FEATHER ===================== */
PR('spiritlevel',440,190,()=>{const b=Math.sin(T*1.3)*5;
 const P=bx(-208,-112,208,-8,8,1301);sh(P,C.yel,7,()=>{fill(rects([[-220,-34,440,40]]),C.wall2);ink(segs(row(33,i=>[-196+i*12.2,-8,-196+i*12.2,i%5?-18:-27])),3.5)});speck(P,.1);
 for(const s of[-1,1])S(bx(s*199-13,-118,s*199+13,-2,7,1303+s),C.tomD,6);
 /* window with the tube */
 S(rr(-80,-103,160,66,16),C.cream,6);const V=rr(-68,-93,136,46,21);sh(V,'#CFE27A',5.5,()=>{fill(rects([[-74,-60,150,20]]),'#A9C64C');fill(rr(-21+b,-89,42,28,14),WHT);ink(rr(-21+b,-89,42,28,14),4,'#6E8B2C')},3,-2);ink(segs([[-29,-92,-29,-49],[31,-92,31,-49]]),5);
 /* round windows for upright and slanting */
 for(const [x,r] of[[-134,Math.PI/2],[134,-.78]]){S(dots([[x,-68,31]]),C.cream,6);at(x,-68,1,r,()=>{const q=rr(-24,-9,48,18,9);fill(q,'#CFE27A');fill(dots([[2,-2,7,5]]),WHT);I(q,4.5);I(segs([[-7,-8,-7,8],[10,-8,10,8]]),3.5)})}
 /* somebody small upsets everything */
 at(110+Math.sin(T*.5)*8,-114,1,0,()=>{I(cs(row(3,i=>[[-14+i*13,-4],[-17+i*13,3]]),1311,.2),5);const B1=B([[-26,-2],[-24,-22],[-4,-34],[18,-26],[26,-2]],1312,.4);sh(B1,C.tom,5.5,()=>{ink(K([[2,-40],[4,0]],1313,.2),4);fill(dots([[-10,-20,5],[-14,-7,4],[13,-20,5],[16,-7,4]]),C.ink)},3,-2);S2(E(-27,-12,11,12,1314,.3),DK,4);fill(dots([[-30,-14,4]]),C.cream);I(cs([[[-30,-23],[-38,-34]],[[-24,-24],[-26,-36]]],1315,.2),3.5)})});
PR('fastrabbit',460,270,()=>{const u=T*9,h=Math.abs(Math.sin(u))*8,s=Math.sin(u)*.12,c='#D8CDBB';
 /* wind */
 {const k=(T*3)%1*30;const l=un(...[[88,-196,70],[120,-154,84],[108,-112,104],[126,-70,70],[78,-30,96]].map(([x,y,d],i)=>K([[x+k*(i%2?1:.5),y],[x+k*(i%2?1:.5)+d,y+1]],1331+i,.5)));I(l,8)}
 {const k=Math.sin(T*8)*3;cloudP([[134+k,-16,13],[156,-28+k,17],[182,-18,14],[206-k,-12,9]],1336,WHT,SKY,4.5)}
 G(()=>{ctx.translate(-18,-h);
  const leg=(p,w,id,cc=c)=>tube(p,w,cc,id);
  leg([[40,-90],[92,-74],[142,-62+s*50]],22,1341,'#BDB19D');leg([[-58,-92],[-104,-72],[-140,-56-s*60]],19,1342,'#BDB19D');
  S(dots([[84,-132,22]]),WHT,6);
  const Q=B([[-82,-128],[-74,-92],[-30,-68],[30,-62],[76,-80],[88,-118],[60,-152],[0,-150],[-50,-160]],1343,.7);sh(Q,c,6,()=>fill(B([[-90,-110],[-30,-92],[40,-84],[60,-50],[-60,-50]],1344,.5),WHT));speck(Q);
  leg([[58,-96],[96,-54],[134,-38-s*50]],25,1345);S(B([[122,-56-s*50],[146,-60-s*50],[166,-40-s*50],[150,-22-s*50],[122,-24-s*50]],1348,.4),c,0);fill(B([[24,-108],[40,-140],[74,-136],[88,-104],[84,-74],[46,-66]],1349,.5),c);I(K([[66,-142],[34,-128],[24,-100],[42,-74],[70,-68]],1346,.4),5);
  leg([[-62,-96],[-92,-50],[-124,-34+s*60]],20,1347);
  /* ears lie flat in the wind */
  for(const [y,r,id] of[[-196,-.28,1350],[-192,-.02,1353]])at(-94,y,1,r+Math.sin(T*18+id)*.03,()=>{const e=B([[-12,8],[30,-22],[86,-20],[110,-2],[84,14],[30,18]],id,.5);sh(e,c,6,()=>fill(B([[10,4],[46,-8],[90,-4],[46,9]],id+1,.3),C.pink))});
  const H1=B([[-72,-210],[-112,-218],[-150,-194],[-172,-166],[-154,-142],[-110,-132],[-72,-146],[-58,-180]],1356,.7);sh(H1,c,6,()=>fill(B([[-190,-160],[-140,-164],[-112,-140],[-130,-120],[-180,-130]],1357,.4),WHT));
  cheek([[-104,-156,11]],.45);aeyes([[-134,-186,15],[-103,-188,19]],c,1358,{lid:.08,lx:-.7,ly:0,tilt:-.2});S2(dots([[-172,-168,8,7]]),C.tom,4.5);L([[-164,-150],[-148,-147],[-136,-155]],5,C.ink,1359);I(cs([[[-138,-158],[-98,-140]],[[-138,-162],[-94,-156]]],1361,.3),3)})});
PR('feather',300,320,()=>{const w=Math.sin(T*1.6);
 /* the way it came down */
 G(()=>{ctx.setLineDash([3,17]);ink(K([[92,-312],[-30,-290],[-78,-262],[10,-238],[104,-222],[112,-196]],1401,.5),7)});
 at(6+w*6,-112,1,-.42+w*.06,()=>{
  const P=B([[-124,38],[-102,2],[-70,-22],[-58,-12],[-46,-36],[10,-50],[62,-48],[66,-32],[84,-42],[120,-20],[138,2],[108,18],[78,20],[62,38],[50,26],[18,46],[-22,46],[-34,34],[-48,54],[-90,52]],1403,.7);sh(P,'#FFFEF8',7,()=>{fill(B([[-130,40],[-60,16],[20,8],[140,0],[140,60],[-100,70]],1404,.5),C.blueL);const l=[];for(let i=0;i<11;i++){const x=-88+i*19;l.push([[x,20-i*1.9],[x+18,2-i*1.9],[x+40,-16-i*1.2]],[[x,20-i*1.9],[x+22,22-i*1.4],[x+40,34-i*1.6]])}ink(cs(l,1405,.3),3.5,C.blue)});
  I(K([[-166,46],[-90,20],[10,6],[118,0]],1408,.4),11);I(K([[-166,46],[-90,20],[10,6],[118,0]],1408,.4),4,C.cream);
  });
 I(cs([[[-34,-14],[-8,-6],[20,-14]],[[66,-34],[88,-38],[106,-54]]],1411,.4),5.5)},[-95,-30]);

/* ===================== AROUND, DREAM, OPERATION, QUEUE ===================== */
PR('around',430,350,()=>{const Y=-74,rx=172,ry=56,arc=(a,b)=>{const P=new Path2D();P.ellipse(0,Y,rx,ry,0,a,b);return P},hd=(a)=>{const x=Math.cos(a)*rx,y=Y+Math.sin(a)*ry;return[x,y]};
 fill(E(0,-54,158,46,1501,.5),'#A9C979');
 /* the far half of the way, then the house, then the near half */
 const e=6.283-.5,far=arc(Math.PI,e),[hx,hy]=hd(e);{const D=O([[hx+40,hy+38],[hx-24,hy+22],[hx+24,hy-32]],1502,.6);G(()=>{ctx.translate(2,-2);ink(far,31);ink(D,14)});ink(far,18,C.tom);fill(D,C.tom)}
 S2(bx(46,-306,76,-230,3,1503),C.cream);S2(bx(40,-314,82,-300,3,1504),C.tom);
 const W1=bx(-92,-200,92,-46,4,1505);sh(W1,C.cream,7,()=>fill(rects([[-100,-68,200,30]]),'#F3CF8E'));
 const R=O([[-122,-188],[0,-306],[122,-188]],1506,.6);sh(R,C.tealL,7,()=>{const P=new Path2D();for(let j=0;j<4;j++)for(let i=0;i<10;i++){const x=-140+i*28+(j%2)*14,y=-278+j*28;P.moveTo(x,y);P.quadraticCurveTo(x+14,y+16,x+28,y)}ink(P,4.5,C.teal)});
 S2(dots([[0,-224,17]]),C.yel,5);I(segs([[0,-240,0,-208],[-16,-224,16,-224]]),4);
 S2(rp([[-18,-140],[0,-150],[18,-140],[18,-46],[-18,-46]],6,1507),C.tom);fill(dots([[10,-92,4.5]]),C.yel);
 for(const s of[-1,1]){S2(bx(s*56-19,-158,s*56+19,-114,3,1508+s),SKY);I(segs([[s*56,-156,s*56,-116],[s*56-17,-137,s*56+17,-137]]),4)}
 const near=arc(.62,Math.PI);G(()=>{ctx.translate(2,-2);ink(near,31)});ink(near,18,C.tom);ink(arc(Math.PI-.02,Math.PI+.35),18,C.tom);S2(dots([[Math.cos(.62)*rx,Y+Math.sin(.62)*ry,15]]),C.tom,5.5)});
PR('dreamhead',462,420,()=>{const b=Math.sin(T*1.5)*3,z=Math.sin(T*1.8)*2;
 /* bubble with the fish */
 G(()=>{ctx.translate(0,b);cloudP([[-46,-312,48],[-4,-354,48],[60,-362,46],[120,-348,44],[160,-304,46],[124,-262,46],[60,-248,46],[-6,-264,46],[56,-308,70]],1521);
  at(56,-304,1,Math.sin(T*2.4)*.07,()=>{const w=Math.sin(T*6)*6;S(B([[44,0],[82,-30+w],[90,-34+w],[80,0],[90,32-w],[80,30-w]],1522,.4),OR,5.5);S2(B([[-14,-30],[6,-56],[34,-44],[32,-24]],1523,.4),OR,5.5);
   const P=B([[-72,2],[-46,-30],[0,-40],[42,-18],[58,0],[42,20],[0,38],[-46,28]],1524,.6);sh(P,OR,6,()=>{fill(B([[-76,-40],[-26,-42],[-20,0],[-26,40],[-76,40]],1525,.4),C.yel);ink(cs([[[8,-20],[18,-10],[8,0]],[[8,4],[18,14],[8,24]],[[30,-10],[40,0],[30,10]]],1526,.3),4.5,'#B9601C')});
   aeyes([[-44,-8,13]],C.yel,1527,{lid:.1,lx:-.2,w:4.5});L([[-68,12],[-56,18],[-46,14]],4.5,C.ink,1528)});});
 S(dots([[-98,-226+b*.6,17]]),WHT,5.5);S(dots([[-118,-190+b*.3,11]]),WHT,5);
 /* pillow */
 const Q=B([[-196,-150],[-120,-162],[0,-156],[120,-162],[196,-150],[184,-90],[198,-30],[100,-20],[0,-24],[-100,-20],[-198,-30],[-184,-90]],1531,.7);sh(Q,WHT,7,()=>ink(segs(row(9,i=>[-190+i*48,-180,-198+i*48,0])),9,C.blueL));speck(Q,.1);
 head(-46,-104+z*.5,{id:1541,sk:SB,jaw:.76,rx:56,ry:56,asleep:1,er:14,mouth:'smile',my:34,bw:14,bh:6,cheek:.7,late(){I(cs([[[-34,-2],[-24,8],[-12,8],[-4,0]],[[14,0],[22,8],[34,8],[44,-2]],[[-30,5],[-36,12]],[[-20,9],[-22,17]],[[28,9],[30,17]],[[39,5],[45,12]]],1540,.3),5);S2(E(8,38,8,7+z*.8,1543,.2),C.maroon,4)},mid(){},front:H.mop(BRN,'#A5673F',1544)},1.16,-.32);
 /* blanket up to the chin */
 const D=B([[-196,-4],[-188,-44],[-120,-54],[-40,-40],[60,-58],[182,-50],[194,-4]],1551,.7),cl2=new Path2D();sh(D,C.tealL,7,()=>{fill(dots(row(16,i=>[-190+i*26,-34+(i%2)*20,6])),C.yel)});I(K([[-198,-42],[-120,-50],[-40,-36],[60,-54],[190,-46]],1552,.5),15);I(K([[-196,-42],[-120,-50],[-40,-36],[60,-54],[188,-46]],1552,.5),6,C.cream)});
PR('operation',380,340,()=>card('#CDE8E2',()=>{const b=Math.sin(T*2)*2;ink(segs([...row(8,i=>[-176+i*50,-340,-176+i*50,-100]),...row(5,i=>[-200,-330+i*50,200,-330+i*50])]),3,'#A9D3CA');fill(rects([[-200,-66,400,80]]),C.blue);ink(segs([[-200,-66,200,-66]]),5);
 /* the lamp and its light */
 fill(O([[-160,-262],[-34,-262],[60,-110],[-170,-110]],1561,.4),LITE);
 I(K([[-96,-350],[-96,-306]],1562,.2),16);I(K([[-96,-350],[-96,-306]],1562,.2),6,STD);S(B([[-166,-264],[-152,-294],[-96,-310],[-40,-294],[-26,-264],[-96,-256]],1563,.5),STEEL);S2(E(-96,-263,69,13,1564,.4),WHT);fill(dots([[-134,-264,9,5],[-96,-262,9,5],[-58,-264,9,5]]),C.yel);
 /* the surgeon */
 at(66,-92,.88,0,()=>{tube([[44,-100+b],[74,-50],[70,0]],27,LF,1574);trunk(56,-114+b,20,LF,1571,1);tube([[-44,-96+b],[-84,-62],[-72,-110]],25,LF,1573);
  I(segs([[-74,-126,-94,-172]]),13);I(segs([[-74,-126,-85,-151]]),5,STEEL);{const q=O([[-80,-150],[-90,-145],[-106,-196]],1577,.2);fill(q,WHT);I(q,3.5)}at(-72,-116,.62,Math.PI-.1,()=>S(B(HAND.fist,1575,.4),C.aqua,5,3,-2));
  head(0,-168+b*.6,{id:1581,sk:SCc,jaw:.74,rx:48,ry:54,lx:-.5,ly:.6,lid:.2,er:14,bw:13,bh:7,cheek:0,ears:1,front(){S(B([[-56,-22],[-54,-56],[-20,-78],[24,-78],[56,-54],[58,-22],[4,-30]],1583,.5),LF);I(K([[-52,-26],[4,-34],[54,-26]],1584,.3),4.5,LD)},late(){S(B([[-42,12],[4,6],[46,12],[38,42],[4,56],[-32,42]],1585,.4),C.aqua,5);I(cs([[[-28,24],[4,20],[34,24]],[[-26,36],[4,33],[32,36]]],1586,.2),3.5,C.tealL);I(cs([[[-42,16],[-50,4]],[[46,16],[52,4]]],1587,.2),4)}})});
 /* table, patient, sheet, one toe */
 S2(bx(-20,-46,20,14,4,1591),STD);S(bx(-166,-76,166,-46,8,1592),STEEL);
 S2(B([[-160,-78],[-162,-104],[-120,-110],[-84,-100],[-84,-78]],1593,.5),WHT);
 at(-116,-112,.8,-1.2,()=>{S(B([[-52,-14],[-50,-52],[0,-74],[50,-52],[52,-14]],1597,.4),C.aqua)});
 head(-116,-116,{id:1601,sk:SA,jaw:.78,rx:48,ry:52,lx:.7,ly:-.7,lid:0,pw:.34,er:15,mouth:'flat',bt:1.2,bw:12,bh:7,cheek:0,ears:0,front(){S(B([[-54,-16],[-52,-48],[-18,-70],[24,-70],[54,-46],[56,-16],[4,-28]],1603,.4),C.aqua)}},.82,-.5);
 {const t=Math.max(0,Math.sin(T*5))*4;S(B([[112,-96],[114,-136],[122,-156],[152,-152],[162,-134],[160,-96]],1594,.4),SA,6);S2(dots([[159,-150,6.5,7],[149,-159,7,8],[137,-166,8,9]]),SA,4.5);S2(B([[108,-158-t],[110,-176-t],[121,-181-t],[131,-172-t],[130,-154-t],[118,-148-t]],1595,.2),SA,5.5);fill(rr(114,-176-t,11,10,4),'#FBE0CC')}
 const D=B([[-98,-56],[-92,-104],[-60,-124],[-10,-132],[44,-112],[92,-112],[126,-132],[152,-128],[160,-96],[158,-54],[100,-40],[40,-52],[-20,-38],[-70,-50]],1605,.7);sh(D,GR,6.5,()=>{ink(cs([[[-70,-110],[-62,-80],[-70,-50]],[[20,-124],[32,-86],[26,-50]],[[106,-118],[112,-80],[106,-46]]],1606,.5),5,LF)});speck(D,.12)}));

/* ===================== FIVE IN A QUEUE ===================== */
/* a standing person turned to the left; h = head recipe, o = clothes */
const queuer=(x,k,o)=>at(x,0,k,0,()=>{const {id,c,leg,sc=C.maroon,y0=-250,hem=-130,w=44,skirt,sk}=o,b=br(id);
 if(o.under)o.under(b);
 for(const s of[1,-1]){const X=s*13+2;tube([[s*11,hem-6],[X,-70],[X,-20]],skirt?20:32,skirt?sk:leg,id+s);G(()=>{ctx.translate(X,0);ctx.scale(-.54,.54);const z=Z;Z=z/.54;S(B(SHOE.loafer,id+4+s,.4),sc,6,-3,-2);Z=z})}
 if(skirt)S(B([[-34,-176],[-46,-120],[-58,-70],[0,-62],[58,-70],[46,-120],[34,-176]],id+7,.5),skirt);
 neck(y0,sk,24);trunk(w,y0+b,skirt?-160:hem,c,id+8,.96,o.inner);
 head(-4,y0-54+b*.6,{ears:0,fx:-13,lx:-.7,ly:.1,cheek:.35,...o.h,id:id+10,sk});
 if(o.arm)o.arm(b)});
const earR=sk=>S2(dots([[34,8,10,14]]),sk,4.5);
PR('queue',566,356,()=>{ctx.translate(26,0);
 /* the little window everybody wants to reach */
 S(bx(-300,-306,-224,0,4,1701),C.tealL,7);S(O([[-306,-300],[-212,-300],[-196,-262],[-306,-262]],1702,.4),C.tom,6);fill(O([[-268,-298],[-240,-298],[-226,-264],[-262,-264]],1703,.2),C.cream);I(O([[-306,-300],[-212,-300],[-196,-262],[-306,-262]],1702,.4),6);S2(bx(-288,-232,-240,-164,4,1704),DK);S2(bx(-300,-166,-210,-150,4,1705),C.wood);aeyes([[-271,-206,9],[-251,-206,9]],DK,1706,{lid:.5,lx:.5,w:3.5});
 queuer(-152,.76,{id:1710,sk:SB,c:C.yel,skirt:C.blueD,sc:C.tomD,w:38,h:{lash:1,lip:C.tom,jaw:.62,rx:46,ry:52,bw:11,bh:5,back(){S(B([[10,-76],[56,-60],[70,-10],[76,46],[40,60],[0,20]],1712),C.tom)},front(){const P=B([[-52,-4],[-56,-44],[-24,-76],[24,-80],[60,-50],[64,4],[60,42],[36,30],[32,-10],[14,-34],[-22,-34]],1713);S(P,C.tom);I(cs([[[-34,-50],[4,-62],[40,-42]]],1714),4,C.tomD)}},arm(b){arm([[8,-226+b],[10,-176],[-40,-164]],{id:1716,w:24,c:C.yel,sk:SB,kind:'fist',k:.5});S2(bx(-66,-186,-40,-166,2,1717),WHT,4)}});
 queuer(-58,.86,{id:1720,sk:SA,c:LF,leg:BRN,w:46,y0:-264,h:{jaw:.82,mouth:'flat',lid:.42,bw:13,bh:8,front(){const P=B([[-54,-22],[-50,-60],[-14,-80],[34,-76],[60,-44],[58,6],[44,14],[38,-14],[20,-34],[-20,-32]],1723);S(P,BLK);earR(SA)},late(){S(B([[-8,22],[-24,20],[-38,28],[-34,36],[-10,32],[14,35],[16,27],[4,20]],1724,.4),BLK,4.5,2,-2)}},arm(b){arm([[10,-236+b],[14,-186],[-20,-198]],{id:1726,w:28,c:LF,sk:SA,kind:'fist',k:.56});at(-24,-216,1,-.3,()=>S2(rr(-9,-20,18,34,4),DK,4))}});
 queuer(38,.66,{id:1730,sk:SB,c:'#A9749C',skirt:'#7A3F78',sc:DK,w:44,y0:-238,h:{lid:.34,brow:0,cheek:.6,back(){S(dots([[44,-54,26,24]]),WHT)},front(){S(B([[-54,-8],[-50,-48],[-10,-70],[36,-62],[58,-30],[54,12],[40,10],[30,-22],[-6,-40],[-38,-28]],1733),WHT);earR(SB);const g=dots([[-32,-2,18],[6,-2,18]]);I(g,5,C.tomD)}},arm(b){arm([[6,-212+b],[14,-166],[-8,-128]],{id:1736,w:26,c:'#A9749C',sk:SB,kind:'fist',k:.5});I(K([[-34,-84],[-22,-122],[4,-120],[14,-84]],1737,.3),13);I(K([[-34,-84],[-22,-122],[4,-120],[14,-84]],1737,.3),5,C.wood);S2(rp([[-46,-90],[26,-90],[20,-34],[-40,-34]],8,1738),C.tealL);fill(dots([[-10,-62,9]]),C.yel)}});
 queuer(128,.84,{id:1740,sk:SD,c:C.tom,leg:C.blueD,sc:C.cream,w:48,y0:-262,inner(){fill(rects([[-60,-214,120,16]]),C.cream)},h:{jaw:.76,lid:.95,mouth:'flat',bw:13,bh:7,cheek:.2,front(){S(B([[-54,-16],[-52,-52],[-16,-74],[34,-70],[58,-36],[54,4],[42,2],[32,-26],[-18,-36]],1743),BLK);earR(SD)}},arm(b){arm([[8,-234+b],[24,-184],[-16,-172]],{id:1746,w:30,c:C.tom,sk:SD,kind:'fist',k:.58})}});
 queuer(216,.56,{id:1750,sk:SA,c:C.aqua,leg:C.wall2,sc:C.tom,w:46,y0:-214,hem:-106,h:{rx:54,ry:54,er:16,cheek:.55,mouth:'smile',bw:11,bh:5,front(){const P=B([[-54,-10],[-64,-34],[-44,-64],[-26,-82],[2,-76],[26,-92],[44,-72],[66,-54],[62,-10],[46,8],[36,-20],[12,-30],[-14,-24],[-36,-32]],1753);S(P,'#D98A3D');I(cs([[[-34,-46],[-10,-62],[20,-60]]],1754),4,'#F7C76B');earR(SA)}},arm(b){arm([[8,-190+b],[20,-146],[-34,-150]],{id:1756,w:26,c:C.aqua,sk:SA,kind:'fist',k:.52});S2(O([[-50,-164],[-26,-164],[-38,-126]],1757,.3),C.crust,4.5);S2(dots([[-38,-178,18]]),C.pink,5)}});});

/* ===================== GHOST, WORKER, HERO ===================== */
PR('ghost',280,310,()=>{const f=Math.sin(T*2)*6,w=i=>Math.sin(T*3+i)*4;fill(dots([[0,-8,70-f,8]]),'rgba(27,33,56,.18)');
 G(()=>{ctx.translate(0,-22+f);const P=B([[0,-272],[-52,-258],[-84,-206],[-94,-150],[-124,-170],[-126,-140],[-98,-104],[-98,-50],[-106,-6+w(0)],[-74,-22],[-46,-2+w(1)],[-22,-20],[6,0+w(2)],[32,-20],[58,-2+w(3)],[78,-22],[108,-8+w(4)],[98,-60],[98,-106],[128,-140],[122,-172],[94,-150],[84,-206],[52,-258]],1801,.8);
  sh(P,'#FFFEF8',7,()=>fill(B([[60,-280],[130,-200],[140,-100],[120,10],[40,10],[74,-60],[70,-180]],1802,.5),'#DCE9F2'));speck(P,.07);
  aeyes([[-30,-186,22],[28,-186,22]],'#FFFEF8',1803,{lid:.06,lx:0,ly:-.1,pw:.6,ball:'#FFFFFF'});cheek([[-56,-150,13,9],[56,-150,13,9]],.45);
  const m=B([[-20,-146],[0,-150],[20,-146],[14,-122],[0,-114],[-14,-122]],1804,.4);fill(m,C.maroon);G(()=>{ctx.clip(m);fill(dots([[0,-114,13,8]]),C.tom)});I(m,5);I(cs([[[-44,-222],[-32,-228],[-20,-224]],[[18,-224],[30,-228],[42,-222]]],1805,.3),6)})});
const mitt=(x,y,r,c,id,f)=>at(x,y,.62,r,()=>{if(f)ctx.scale(-1,1);S(B(HAND.fist,id,.4),c,5,3,-2);I(cs(HL.fist,id+1,.2),3.5)});
PR('workerman',290,430,()=>{const b=br(1901);ctx.translate(-12,0);
 legs({id:1901,y:-158,lx:26,w:40,c:C.blueD,sc:C.wood,shoe:'boot',k:.62});
 arm([[-60,-240+b],[-86,-196],[-52,-168]],{id:1911,w:32,c:C.blue,sk:SA,kind:'none'});
 neck(-262,SA,32);
 trunk(68,-258+b,-134,OR,1921,.96,()=>{fill(O([[-22,-280],[24,-280],[2,-206]],1922,.4),C.blue);fill(rects([[-80,-176,160,17]]),LITE);fill(O([[-52,-270],[-34,-270],[-28,-130],[-46,-130]],1923,.3),LITE);fill(O([[34,-270],[52,-270],[46,-130],[28,-130]],1924,.3),LITE);I(K([[2,-206],[2,-120]],1925,.3),5)});
 I(cs([[[-22,-264],[2,-208],[25,-264]]],1926,.3),5);
 mitt(-54,-164,-1.2,C.yel,1927);
 head(0,-316+b*.6,{id:1931,sk:SA,jaw:.86,rx:51,ry:55,nk:1.2,my:38,lid:.24,mouth:'smile',brow:0,cheek:.5,mid(){G(()=>{ctx.globalAlpha*=.2;fill(B([[-54,10],[-34,20],[-14,20],[4,18],[24,20],[38,20],[56,10],[50,60],[0,68],[-50,60]],1932,.5),BLK)})},
  front(){const P=B([[-58,-20],[-58,-50],[-40,-82],[4,-96],[46,-82],[64,-50],[64,-20],[4,-28]],1933,.5);sh(P,OR,6.5,()=>fill(rects([[-14,-110,36,100]]),'#F7A95A'));speck(P,.12);I(cs([[[-15,-90],[-15,-28]],[[23,-90],[23,-28]]],1934,.2),4.5);S(B([[-78,-16],[-60,-28],[4,-36],[66,-28],[84,-16],[60,-8],[4,-16],[-54,-8]],1935,.4),OR,6);L([[-42,-46],[-36,-64],[-28,-72]],6,'#FFD9A8',1936)}});
 /* his best friend, the shovel */
 at(112,-4,1,.05,()=>{I(K([[0,-60],[0,-318]],1941,.3),22);I(K([[0,-60],[0,-318]],1941,.3),10,C.crust);S2(B([[-24,-318],[24,-318],[22,-344],[-22,-344]],1942,.3),C.tom);fill(rr(-10,-337,20,11,4),C.cream);I(rr(-10,-337,20,11,4),3.5);const P=B([[-32,-96],[0,-102],[32,-96],[32,-34],[0,2],[-32,-34]],1943,.4);sh(P,STEEL,6,()=>fill(rects([[4,-110,40,120]]),STD),3,-2)});
 arm([[60,-238+b],[96,-206],[114,-228]],{id:1951,w:32,c:C.blue,sk:SA,kind:'none'});mitt(114,-232,Math.PI,C.yel,1953,1)});
PR('herocat',360,420,()=>{const w=Math.sin(T*3),b=Math.sin(T*2)*2;ctx.translate(-20,-4);
 /* the cape in the wind of glory */
 const Q=B([[-30,-226],[-60,-150],[-78,-70],[-40,-52],[20,-62],[90,-40+w*4],[150,-66-w*5],[190,-52+w*6],[176,-110],[140,-160],[84,-204],[40,-230]],2001,.8);sh(Q,C.tom,7,()=>{fill(B([[60,-210],[110,-150],[120,-90],[90,-30],[150,-40],[200,-60],[190,-130]],2002,.5),C.tomD);ink(cs([[[30,-200],[60,-130],[50,-60]]],2003,.4),6,C.tomD)});speck(Q,.12);
 /* tail */
 const tl=[[-30,-92],[-84,-58],[-124,-72],[-132,-118+w*4]];tube(tl,24,CAT,2005);ink(K([[-132,-100],[-132,-118+w*4]],2006,.1),24,WHT);
 for(const s of[1,-1]){tube([[s*24,-96],[s*36,-56],[s*36,-28]],34,CAT,2007+s);S(B([[s*36-24,-6],[s*36-22,-24],[s*36,-31],[s*36+22,-24],[s*36+24,-6]],2010+s,.4),WHT,5.5);I(cs([[[s*36-8,-16],[s*36-8,-7]],[[s*36+8,-16],[s*36+8,-7]]],2012,.1),3.5)}
 const P=B(mir([[0,-232],[-44,-224],[-62,-184],[-50,-124],[-46,-84],[0,-72]]),2013,.6);sh(P,CAT,6,()=>{fill(E(0,-128,32,60,2014,.4),WHT);ink(segs([[-70,-140,-44,-136],[-70,-118,-42,-116],[70,-140,44,-136],[70,-118,42,-116]]),8,CATD)});speck(P);
 /* fists on the hips */
 for(const s of[-1,1]){tube([[s*50,-204+b],[s*92,-168],[s*56,-122]],24,CAT,2016+s);S2(dots([[s*54,-120,16,14]]),WHT,5.5)}
 /* badge with the only thing worth saving */
 S(dots([[0,-164+b,29]]),C.yel,5.5);fill(un(E(-4,-164+b,14,9,2019,.2),O([[6,-164+b],[20,-174+b],[20,-154+b]],2020,.2)),C.tom);fill(dots([[-11,-166+b,2.4]]),C.ink);
 S(B([[-58,-222],[-30,-216],[0,-208],[30,-216],[58,-222],[50,-202],[0,-190],[-50,-202]],2021,.4),C.tom,5.5);
 G(()=>{ctx.translate(0,-290+b);ctx.scale(1,1);catHead(2025,{lid:.36,lx:.2,ly:-.5,tilt:-.24});
  /* a mask, because nobody must know */
 })});

/* ===================== WEIGHT, FOREST, FLAG ===================== */
PR('weight',316,296,()=>{ctx.translate(0,-14);const c='#454E68',d='#333A52';
 I(cs([[[-128,-4],[-150,-10]],[[128,-4],[150,-9]],[[-70,2],[-84,10]],[[64,2],[80,10]]],2101,.4),5);
 const ring=E(0,-216,48,44,2102,.5);G(()=>{ctx.translate(3,-2);ink(ring,34)});ink(ring,21,c);L([[-38,-232],[-24,-252],[-6,-258]],6,'#7D88A6',2103);
 S(bx(-36,-190,36,-164,6,2104),d,6);const P=rp([[-96,-170],[96,-170],[132,-6],[-132,-6]],16,2105);sh(P,c,8,()=>{fill(O([[60,-190],[120,-190],[150,10],[92,10]],2106,.3),d);fill(rects([[-150,-24,300,30]]),d)});speck(P,.2);L([[-84,-148],[-98,-88]],10,'#7D88A6',2107);
 num('100',1,-55,84,C.ink);num('100',-3,-58,84,C.cream)},[0,-244]);
const firP=(id)=>[[[0,-300],[-52,-218],[-30,-222],[-76,-140],[-46,-146],[-98,-54],[0,-40],[98,-54],[46,-146],[76,-140],[30,-222],[52,-218]],id];
const fir=(x,y,s,c,d,id)=>at(x,y,s,Math.sin(T*1.1+id)*.012,()=>{S(bx(-13,-54,13,0,3,id),C.wood,6);const P=O(firP(id)[0],id+1,1);sh(P,c,6.5,()=>{fill(O([[10,-310],[110,-310],[110,-30],[24,-30],[40,-140],[14,-200]],id+2,.4),d);ink(cs([[[-40,-212],[0,-200],[36,-212]],[[-60,-134],[0,-118],[56,-134]]],id+3,.6),6,d)});speck(P,.14)});
PR('forestp',500,440,()=>{const b=blinkAt(T,2211),X=88+Math.sin(T*.6)*3;
 fir(-84,-40,1.2,LD,'#164E38',2210);fir(96,-40,1.16,LD,'#164E38',2220);
 /* the dark between the trunks, and somebody who is at home there */
 fill(B([[-206,-4],[-206,-84],[-120,-124],[0,-130],[120,-124],[206,-84],[208,-4],[0,0]],2250,.5),'#141B30');
 fill(dots([[X-19,-46,15,16*(1-b)+1],[X+19,-46,15,16*(1-b)+1]]),C.yel);fill(dots([[X-17,-45,5,11*(1-b)],[X+21,-45,5,11*(1-b)]]),C.ink);
 fir(-150,-14,.96,LF,LD,2230);fir(154,-14,.94,LF,LD,2240);fir(-6,-10,1.36,GR,LF,2260);
 {const P=O([[-238,2],[-234,-14],[-206,-8],[-196,-26],[-180,-8],[-130,-14],[-116,-6],[-104,-28],[-90,-8],[-50,-12],[0,-8],[40,-12],[60,-6],[74,-24],[88,-8],[130,-12],[196,-8],[210,-26],[222,-8],[238,-12],[240,2]],2280,.6);fill(P,LG);G(()=>{ctx.translate(2,-2);ink(P,5)})}});
PR('usflag',380,404,()=>{ctx.translate(-10,0);const X=i=>-134+i*50,Y=(i,y)=>y+Math.sin(T*4-i*.95)*(2+i*2.4),N=26,k=i=>i/N*6.2,st=(P,a,b,m=6.2)=>{const n=Math.round(N*m/6.2);for(let i=0;i<=n;i++){const q=i/n*m;i?P.lineTo(X(q),Y(q,a)):P.moveTo(X(q),Y(q,a))}for(let i=n;i>=0;i--){const q=i/n*m;P.lineTo(X(q),Y(q,b))}P.closePath();return P};
 const A=st(new Path2D(),-368,-160),h=208/13;fill(A,WHT);const R=new Path2D();for(let i=0;i<13;i+=2)st(R,-368+i*h,-368+(i+1)*h);fill(R,C.tom);
 const U=st(new Path2D(),-368,-368+7*h,2.72);fill(U,'#2F4F8F');const s=new Path2D();for(let r=0;r<5;r++)for(let c=0;c<(r%2?4:5);c++){const q=.3+c*.53+(r%2?.265:0),x=X(q),y=Y(q,-352+r*20);star(x,y,8.5,.45).forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));s.closePath()}fill(s,WHT);speck(A,.1);G(()=>{ctx.translate(3,-3);ink(A,6)});
 {const P=K([[-142,-12],[-142,-372]],2301,.4);G(()=>{ctx.translate(2,-2);ink(P,22)});ink(P,11,C.crust)}S2(dots([[-142,-384,12]]),C.yel)},[-150,-60]);

/* ===================== HALL AND BORDER ===================== */
PR('hall',380,340,()=>card('#F3CF8E',()=>{const f=.5+.5*Math.sin(T*2.2);
 /* side walls, back wall, floor */
 const cor=[[-124,-262],[124,-262],[124,-140],[-124,-140]];fill(O([[-200,-345],[200,-345],[124,-262],[-124,-262]],2301,0),C.cream);fill(O([[-200,-345],[-124,-262],[-124,-140],[-200,-40]],2302,0),'#E3A24F');fill(O([[200,-345],[124,-262],[124,-140],[200,-40]],2303,0),'#E3A24F');
 fill(O([[-124,-140],[124,-140],[220,10],[-220,10]],2304,0),C.wood);{const l=row(9,i=>[-124+i*31,-140,-250+i*62,10]);ink(segs(l),3.5,'#73371C')}
 ink(un(segs([[-200,-345,-124,-262],[200,-345,124,-262],[-124,-140,-200,-46],[124,-140,200,-46]]),rects([[-124,-262,248,122]])),5);
 for(const s of[-1,1]){fill(O([[s*186,-292],[s*146,-250],[s*146,-150],[s*186,-108]],2306+s,.3),SKY);ink(O([[s*186,-292],[s*146,-250],[s*146,-150],[s*186,-108]],2306+s,.3),5);ink(segs([[s*166,-270,s*166,-130],[s*186,-200,s*146,-200]]),3.5)}
 G(()=>{ctx.globalAlpha*=.6+.1*f;fill(E(0,-268,122,50,2320,.5),LITE)});
 /* a little stage with a curtain */
 S2(bx(-84,-240,84,-138,4,2310),C.maroon);for(const s of[-1,1])S2(B([[s*84,-240],[s*20,-240],[s*34,-196],[s*66,-172],[s*62,-140],[s*84,-138]],2311+s,.4),C.tom);fill(E(0,-142,40,8,2314,.3),LITE);S2(rp([[-15,-172],[15,-172],[11,-140],[-11,-140]],3,2315),C.crust,4.5);S2(bx(-94,-142,94,-128,4,2316),C.yel,5);
 /* the chandelier */
I(segs([[0,-345,0,-306]]),7);
 {const a=un(...[[80,-262],[42,-256]].flatMap(([x,y])=>[-1,1].map(s=>K([[0,-272],[s*x*.5,y+18],[s*x,y+4]],2321,.3))));I(a,16);S2(B([[0,-318],[-12,-300],[-8,-284],[-17,-268],[0,-240],[17,-268],[8,-284],[12,-300]],2322,.4),C.yel);I(a,6,C.yel);const X=[-80,-42,42,80];const cn=rects(X.map(x=>[x-6,-284+(Math.abs(x)<50?6:0),12,28]),2);I(cn,8);fill(cn,WHT);const fl=dots(X.map(x=>[x,-294+(Math.abs(x)<50?6:0),6,10+f*2]));I(fl,7);fill(fl,OR);fill(dots([[0,-236,6]]),SKY);I(dots([[0,-236,6]]),4)}
 /* rows of chairs, seen from behind; one is taken */
 const rowC=(y,n,w,g,id)=>{const P=new Path2D(),Q=new Path2D(),R=new Path2D();for(let i=0;i<n;i++){const x=(i-(n-1)/2)*g;P.roundRect(x-w/2,y-w*1.05,w,w*.86,w*.24);R.roundRect(x-w*.28,y-w*.86,w*.56,w*.1,w*.05);Q.moveTo(x-w*.36,y-w*.2);Q.lineTo(x-w*.36,y+w*.14);Q.moveTo(x+w*.36,y-w*.2);Q.lineTo(x+w*.36,y+w*.14)}ink(Q,6);fill(P,C.tom);fill(R,C.tomD);G(()=>{ctx.translate(2,-2);ink(P,w>40?5.5:4.5)})};
 rowC(-98,7,30,37,1);
 at(26,-62,1,0,()=>{S2(B([[-19,-34],[-20,-58],[-14,-72],[-6,-61],[6,-61],[14,-72],[20,-58],[19,-34]],2330,.3),CAT,5);ink(segs([[0,-58,0,-50],[-7,-57,-6,-51],[7,-57,6,-51]]),3.5,CATD)});
 rowC(-62,6,41,52,2);
 rowC(-12,5,56,74,3)}));
PR('barrier',520,304,()=>{ctx.translate(0,-2);const b=Math.sin(T*2)*1.5;
 fill(B([[-246,-6],[-200,-20],[200,-20],[248,-6],[200,2],[-200,2]],2401,.5),'#C9B78E');
 /* the booth and its keeper */
 S(bx(-226,-236,-112,-6,5,2402),C.tealL,7);fill(bx(-220,-56,-118,-12,2,2403),C.teal);
 const W1=bx(-208,-204,-128,-100,5,2404);sh(W1,LITE,5.5,()=>{at(-168,-96,.62,0,()=>{trunk(52,-34,60,C.blueD,2405);head(4,-76+b,{id:2406,sk:SA,jaw:.84,lid:.62,er:14,mouth:'flat',my:40,bw:13,bh:8,ears:1,lx:.6,front(){S(B([[-50,-24],[-66,-50],[-34,-74],[4,-80],[42,-74],[74,-50],[58,-24],[4,-32]],2408,.4),C.blueD);S(B([[-52,-22],[4,-34],[60,-22],[52,-10],[4,-20],[-44,-10]],2409,.3),C.ink,3);fill(O(star(4,-52,11),2410,.2),C.yel)},late(){S(B([[5,22],[-14,20],[-32,28],[-28,37],[4,33],[38,37],[42,28],[24,20]],2411,.4),BRN,4.5,2,-2)}})})},3,-2);
 S2(bx(-216,-104,-120,-90,4,2412),C.cream);S(O([[-240,-232],[-226,-266],[-112,-266],[-98,-232]],2413,.5),C.tom,6.5);S2(rr(-180,-290,24,24,6),f2(),4.5);
 /* the arm: closed */
 S(bx(-92,-140,-58,-4,5,2415),DK,6);S(bx(214,-92,236,-4,4,2416),DK,6);
 const A=bx(-108,-138,248,-104,8,2417);sh(A,WHT,6.5,()=>{const P=new Path2D();for(let i=0;i<7;i++){const x=-124+i*58;P.moveTo(x+18,-145);P.lineTo(x+48,-145);P.lineTo(x+30,-95);P.lineTo(x,-95);P.closePath()}fill(P,C.tom)});S2(dots([[-75,-121,10]]),C.yel);
 at(92,-121,1,Math.sin(T*1.7)*.03,()=>{S(E(0,0,47,47,2418,.4),C.tom,6.5);ink(E(0,0,39,39,2419,.3),4,C.cream);fill(rr(-26,-9,52,18,4),WHT)});
 /* a snail has been waiting for a while */
 at(176,-6,1,0,()=>{S2(B([[-32,0],[-40,-16],[-28,-20],[-16,-8],[26,-10],[38,0]],2420,.3),'#E9B98A',5);S2(E(6,-22,20,18,2421,.3),C.crust,5);ink(K([[6,-22],[12,-26],[8,-32],[-2,-28],[-3,-18],[8,-12]],2422,.2),4);I(cs([[[-36,-18],[-42,-32]],[[-29,-19],[-28,-33]]],2423,.2),3.5)})});
const f2=()=>Math.floor(T*2)%2?C.yel:OR;

/* ===================== LABORATORY ===================== */
/* origin = middle of the flask's bottom */
const flaskP=()=>{const P=new Path2D();P.moveTo(-26,-246);P.lineTo(-26,-164);P.lineTo(-92,-34);P.quadraticCurveTo(-106,0,-72,0);P.lineTo(72,0);P.quadraticCurveTo(106,0,92,-34);P.lineTo(26,-164);P.lineTo(26,-246);P.closePath();return P};
const flask=(liq=GR,liqD=LF,id=2501)=>{const P=flaskP(),y=-104+Math.sin(T*2)*2;sh(P,'#DDF1F4',7,()=>{fill(B([[-130,y+3],[-60,y-4],[0,y+4],[60,y-3],[130,y+3],[130,30],[-130,30]],id,.6),liq);fill(rects([[-130,-24,260,30]]),liqD);
  const p=row(7,i=>{const u=(T*.5+hash(i,3))%1;return[-46+hash(i,5)*92,-14-u*82,5+hash(i,7)*7]});fill(dots(p),'#CFF0A8');I(dots(p),3.5,LD)});
 L([[-20,-150],[-64,-62]],9,WHT,id+2);I(segs([[34,-126,48,-126],[44,-94,62,-94],[60,-62,78,-62]]),5);S(rr(-37,-262,74,22,9),'#DDF1F4',6,3,-2)};
PR('flask',250,360,()=>{ctx.translate(-2,-5);flask();
 const q=[[-10,-286,13],[18,-304,17],[-16,-326,10],[10,-340,7]].map(([x,y,r],i)=>[x+Math.sin(T*3+i*2)*4,y+Math.sin(T*2+i)*3,r]);S2(dots(q),'#A9DB8C',5);fill(dots(q.map(([x,y,r])=>[x-r*.3,y-r*.35,r*.26])),WHT)},[0,-206]);
PR('testtube',230,350,()=>at(0,-172,1,.32,()=>{const t=()=>{const P=new Path2D();P.moveTo(-36,-130);P.lineTo(-36,122);P.arc(0,122,36,Math.PI,0,true);P.lineTo(36,-130);P.closePath();return P},P=t();
 sh(P,'#E4F3F5',7,()=>{ctx.rotate(-.32);fill(rects([[-120,-52+Math.sin(T*1.6)*2,260,260]]),'#D3261F');fill(rects([[-120,-52+Math.sin(T*1.6)*2,260,12]]),'#F0655A');ctx.rotate(.32);fill(rects([[16,-140,30,310]]),'rgba(74,20,32,.28)')});
 L([[-20,-112],[-20,-66]],8,WHT,2511);
 /* label: one drop, a few lines */
 const l=bx(-37,-14,37,88,3,2512);S(l,WHT,5,3,-2);fill(B([[0,-6],[-14,18],[-10,31],[0,35],[10,31],[14,18]],2513,.2),C.tom);I(segs([[-24,50,24,50],[-24,64,24,64],[-24,77,6,77]]),5,C.blueD);
 S(rr(-46,-166,92,44,12),C.tealL,7);I(segs([[-26,-156,-26,-134],[-9,-156,-9,-134],[8,-156,8,-134],[25,-156,25,-134]]),5,C.teal)}),[20,-250]);

/* ===================== TRAY ===================== */
PR('tray',460,270,()=>{const s=(x,i)=>{const w=Math.sin(T*3+i)*6;return[[x,-196],[x+w,-214],[x-w,-232],[x+w*.6,-250]]};
 for(const q of[-1,1])I(E(q*200,-62,24,22,2601+q,.3),25);for(const q of[-1,1])I(E(q*200,-62,24,22,2601+q,.3),12,C.crust);
 const P=rp([[-176,-116],[176,-116],[216,-20],[-216,-20]],34,2603);S(rp([[-178,-104],[178,-104],[218,-6],[-218,-6]],34,2604),C.wood,7);sh(P,C.crust,6.5,()=>0,3,-2);fill(rp([[-160,-104],[160,-104],[192,-34],[-192,-34]],26,2605),'#DB9A50');speck(P,.12);
 /* bread on a little plate */
 S2(E(-128,-64,64,22,2610,.4),C.cream);at(-132,-66,1,-.08,()=>{for(const [x,y] of[[14,-10],[-4,0]]){const b=B([[x-42,y-4],[x-48,y-36],[x-34,y-54],[x,y-60],[x+34,y-54],[x+48,y-36],[x+42,y-4],[x,y]],2611+x,.4);S2(b,C.crust,5.5);fill(B([[x-33,y-9],[x-38,y-34],[x-26,y-46],[x,y-50],[x+26,y-46],[x+38,y-34],[x+33,y-9],[x,y-7]],2612+x,.3),'#F7DDA6')}fill(dots([[-18,-22,3],[4,-34,3],[14,-18,3],[-8,-40,2.5]]),C.crust)});
 /* soup */
 S2(E(16,-42,64,14,2620,.3),C.wall2,0);const bw=new Path2D();bw.moveTo(-66,-124);bw.bezierCurveTo(-62,-66,-34,-42,-22,-40);bw.lineTo(54,-40);bw.bezierCurveTo(66,-42,94,-66,98,-124);bw.closePath();sh(bw,C.tom,6.5,()=>{fill(rects([[-80,-100,200,12]]),C.cream);fill(dots(row(8,i=>[-60+i*22,-78,5])),C.yel)});
 S(E(16,-124,83,25,2621,.4),C.cream,6,3,-2);const so=E(16,-122,68,18,2622,.4);sh(so,OR,4.5,()=>{ink(cs([[[-30,-122],[-10,-128],[8,-118],[26,-126]],[[10,-112],[28,-116],[48,-110]]],2623,.4),6,C.yel);fill(dots([[42,-124,8,5],[-26,-114,7,5]]),C.tom);fill(dots([[24,-134,5,3],[-6,-108,5,3],[60,-114,5,3]]),LF)},2,-1);
 const st=cs([s(-14,0),s(16,1),s(46,2)],2625,.4);ink(st,14,C.cream);ink(st,6);
 /* apple and spoon */
 at(142,-46,1,.06,()=>{const a=B([[0,-66],[-26,-76],[-46,-54],[-40,-20],[-16,0],[0,-5],[18,0],[40,-20],[46,-54],[26,-76]],2630,.5);S(a,C.tom);speck(a,.12);I(K([[-30,-56],[-34,-42],[-30,-28]],2631,.2),6,'#FF9A86');I(K([[0,-64],[4,-88]],2632,.2),7);S2(B([[4,-78],[20,-94],[38,-88],[24,-74]],2633,.3),LF,4.5)});
 {const h=K([[108,-30],[176,-27]],2640,.2);I(h,16);const e=E(92,-31,18,11,2641,.2);I(e,10);I(h,6,STEEL);fill(e,STEEL)}});

/* ===================== PEOPLE AGAIN ===================== */
PR('oldman',290,394,()=>{const b=br(2701),W='#FFF9EC';ctx.translate(-8,0);
 legs({id:2701,y:-142,lx:24,w:36,c:C.blueD,sc:C.tomD,k:.56});
 G(()=>{ctx.translate(0,8);ctx.rotate(.045);
 arm([[-58,-224+b],[-84,-178],[-50,-150]],{id:2711,w:31,c:'#8A6A4A',sk:SB,kind:'fist',k:.58});
 neck(-244,SB,28);trunk(66,-240+b,-118,'#8A6A4A',2721,.98,()=>{fill(O([[-22,-262],[26,-262],[2,-166]],2722,.4),C.cream);I(K([[2,-166],[2,-110]],2723,.3),5);fill(dots([[14,-154,5],[14,-132,5]]),C.yel);I(cs([[[-50,-138],[-26,-138]],[[30,-138],[54,-138]]],2724,.2),5,BRN)});I(cs([[[-24,-248],[2,-166],[28,-248]]],2725,.3),5);
 head(0,-296+b*.6,{id:2731,sk:SB,jaw:.8,rx:50,ry:57,nk:1.45,nc:'#E88E6C',ny:14,ey:-6,lid:.34,er:13.5,mouth:'smile',brow:0,cheek:.6,
  back(){for(const s of[-1,1])S(dots([[s*50,-6,17,20],[s*52,16,13,14]]),W,5.5)},
  front(){I(cs([[[-18,-46],[2,-50],[22,-46]],[[-12,-36],[2,-39],[16,-36]]],2733,.3),3.5,SKD);const g=dots([[-15,-6,19],[24,-6,19]]);I(g,5,C.tealD);I(K([[4,-8],[7,-8]],2734,.1),5,C.tealD)},
  late(){const D=B([[-50,6],[-58,36],[-46,68],[-22,92],[2,108],[28,92],[52,68],[62,36],[54,6],[38,22],[20,24],[4,20],[-14,24],[-32,22]],2735,.7);S(D,W);speck(D,.08);I(cs([[[-30,56],[-22,74],[-10,82]],[[36,56],[28,74],[16,82]],[[3,66],[4,84]]],2736),4,C.blueL);
   fill(B([[-8,38],[5,41],[19,38],[15,49],[5,53],[-4,49]],2737,.3),C.maroon);S(B([[4,24],[-8,19],[-30,28],[-42,22],[-32,40],[4,35],[40,40],[52,22],[40,28],[17,19]],2738,.4),W,4.5,2,-2);const e=cs([[[-30,-34],[-15,-41],[-2,-34]],[[12,-34],[26,-41],[40,-34]]],2739,.3);I(e,14);I(e,7,W)}})});
 /* stick */
 {const P=K([[112,-3],[112,-150],[110,-178],[94,-192],[76,-184]],2741,.4);G(()=>{ctx.translate(2,-2);ink(P,23)});ink(P,11,C.crust);S2(rr(103,-14,18,14,4),C.ink,0)}
 arm([[52,-216+b],[78,-176],[96,-188]],{id:2745,w:31,c:'#8A6A4A',sk:SB,kind:'none'});mitt(100,-190,.2,SB,2747)});
PR('circle',260,260,()=>{const P=E(0,-130,106,106,2801,1.2);G(()=>{ctx.translate(2,-2);ink(P,37)});ink(P,24,C.tom)});
PR('teacher',520,440,()=>{const b=br(2901);
 /* the board */
 S(bx(-92,-420,248,-150,6,2911),C.wood,7);const Q=bx(-76,-404,232,-166,3,2912);sh(Q,'#25624F',5.5,()=>{G(()=>{ctx.globalAlpha*=.16;ink(cs([[[-60,-210],[40,-226],[140,-206]],[[60,-300],[140,-312],[240,-296]]],2913),26,WHT)})},3,-2);speck(Q,.14);
 ctx.font='800 56px Sh';ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.fillStyle=C.cream;ctx.fillText('2+2=4',30,-340);ctx.fillText('3×3=9',30,-266);ctx.fillText('7−5=',30,-192);{const x=42+ctx.measureText('7−5=').width;ink(rr(x,-233,36,42,6),5,C.yel)}
 S2(bx(30,-156,120,-142,3,2914),C.crust);S2(rr(46,-168,26,13,4),WHT,4);S2(rr(80,-168,18,13,4),C.pink,4);
 /* teacher */
 G(()=>{ctx.translate(-146,0);legs({id:2901,y:-120,lx:18,w:20,c:SB,shoe:'heel',sc:C.maroon,k:.54});
  S(B([[-34,-190],[-44,-140],[-52,-76],[0,-68],[52,-76],[44,-140],[34,-190]],2921,.6),C.maroon);neck(-262,SB,22);
  trunk(46,-254+b,-172,C.tealL,2922,.84,()=>fill(dots(row(12,i=>[-40+(i%4)*27,-236+Math.floor(i/4)*24,3.6])),C.aqua));S(O([[-22,-262],[-30,-240],[-4,-234],[2,-246],[8,-234],[32,-240],[24,-262]],2923,.4),C.cream,5);
  arm([[-42,-238+b],[-76,-198],[-42,-166]],{id:2925,w:23,c:C.tealL,sk:SB,kind:'fist',k:.5});
  head(0,-316+b*.6,{id:2931,sk:SB,jaw:.62,rx:47,ry:53,lash:1,lip:C.tom,bw:12,bh:5,er:13,lx:.5,ly:-.1,cheek:.4,ears:0,back(){S(dots([[-6,-86,27,24]]),'#8A3B22')},
   front(){S(B([[2,-78],[44,-68],[60,-26],[52,14],[46,-8],[30,-36],[8,-48]],2933),'#8A3B22');S(B([[14,-78],[-34,-72],[-60,-28],[-52,16],[-46,-8],[-32,-32],[-2,-44],[12,-56]],2934),'#8A3B22');I(cs([[[2,-68],[-32,-56],[-48,-20]],[[-18,-90],[-6,-98],[6,-88]]],2935),4,'#D98A5A');const g=dots([[-15,-2,18],[23,-2,18]]);I(g,5,C.ink);I(K([[3,-5],[5,-5]],2936,.1),5)}});
  /* pointer */
  const w=Math.sin(T*2.6)*.03;G(()=>{ctx.translate(92,-250);ctx.rotate(w);const P=K([[-14,16],[86,-54]],2941,.2);I(P,16);I(P,6,C.crust);S2(dots([[88,-56,6]]),C.tom,3.5)});
  arm([[42,-238+b],[70,-218],[92,-246]],{id:2945,w:23,c:C.tealL,sk:SB,kind:'fist',k:.52,flip:1})})});

/* ===================== RING, SCARF, SEATS, WELL ===================== */
PR('doorbell',450,330,()=>{const u=T%1.6,k=u<.9?1:0,q=k*4,z=k?Math.sin(T*50)*1.5:0;ctx.translate(-30,-10);
 G(()=>{ctx.translate(z,0);S(bx(-82,-300,82,-14,26,3001),C.cream,7);speck(bx(-82,-300,82,-14,26,3001),.1);I(bx(-68,-286,68,-28,18,3002),4,C.wall2);
  fill(dots([[0,-274,6],[0,-40,6]]),C.crust);I(segs([[-4,-274,4,-274],[-4,-40,4,-40]]),2.5);
  /* a little bell shows what it does */
  at(0,-216,1,Math.sin(T*22)*.16*k,()=>{S2(dots([[0,28,9]]),C.tom,5);S2(B([[0,-36],[-18,-28],[-24,2],[-38,22],[0,27],[38,22],[24,2],[18,-28]],3003,.4),C.yel,5.5);L([[-11,-16],[-14,2]],5,WHT,3004)});
  S(dots([[0,-106,47]]),C.yel,6);S(dots([[q*.3,-106+q*.4,33]]),C.tom,6);I(K([[-18,-112],[-13,-123],[-3,-128]],3005,.3),6,'#FF9A86')});
 /* sound */
 {const P=new Path2D();for(const [r,a] of[[110,.36],[138,.42],[166,.47]]){const R=r+(k?Math.sin(T*18+r)*4:0);for(const [c,y0] of[[Math.PI,-176],[-.12,-206]]){P.moveTo(Math.cos(c-a)*R,y0+Math.sin(c-a)*R);P.arc(0,y0,R,c-a,c+a)}}I(P,21);I(P,9,C.yel)}
 /* the finger */
 G(()=>{ctx.translate(k?0:14,k?0:10);const f=K([[42,-94],[96,-76],[132,-64]],3011,.4),P=B([[112,-104],[104,-60],[116,-18],[160,-4],[204,-14],[222,-60],[214,-104],[170,-116]],3012,.6);merged([[f,42],[P,0]],SA,6);speck(P,.12);
  fill(B([[24,-108],[36,-114],[46,-106],[42,-94],[28,-92]],3013,.3),'#FBE0CC');I(cs([[[88,-90],[92,-78],[86,-68]]],3014,.2),4.5,SKD);
  for(const [x,y,i] of[[112,-46,0],[122,-24,1]])S(rr(x-12,y-13,52,25,12),SA,5.5,3,-2);I(cs([[[136,-98],[158,-86],[172,-88]]],3016,.3),5);
  S(B([[196,-122],[230,-116],[244,-60],[230,2],[190,0],[200,-60]],3017,.5),C.tealL)})});
PR('longscarf',660,240,()=>{const w=i=>Math.sin(T*2.2-i*.8)*5,p=row(9,i=>[-262+i*65.5,-150+Math.sin(i*.9+.4)*17+w(i)]),P=K(p,3101,.4),e=(i,s)=>{const [x,y]=p[i],q=p[i+(s<0?1:-1)],a=Math.atan2(y-q[1],x-q[0]);return[x,y,a]};
 /* fringe at both ends */
 for(const [i,s] of[[0,-1],[8,1]]){const [x,y,a]=e(i,s);at(x,y,1,a,()=>{const f=cs(row(5,j=>[[2,-25+j*12.5],[20,-28+j*14+w(j)*.3],[42,-28+j*14+w(j)*.6]]),3103,.4);I(f,15);I(f,7,C.yel)})}
 const but=(Q,W1,c)=>G(()=>{ctx.lineCap='butt';ctx.lineJoin='round';ctx.lineWidth=W1;ctx.strokeStyle=c;ctx.stroke(Q)});
 G(()=>{ctx.translate(3,-2);but(P,76,C.ink)});{const [x,y,a]=e(0,-1),[X,Y,b]=e(8,1);const m=un(zig([[x+Math.sin(a)*-32,y+Math.cos(a)*32],[x+Math.sin(a)*32,y-Math.cos(a)*32]]),zig([[X+Math.sin(b)*-32,Y+Math.cos(b)*32],[X+Math.sin(b)*32,Y-Math.cos(b)*32]]));ink(m,12)}
 but(P,64,C.tom);G(()=>{ctx.setLineDash([22,44]);ctx.lineDashOffset=-22;but(P,64,C.cream)});G(()=>{ctx.setLineDash([7,59]);ctx.lineDashOffset=-29.5;but(P,64,C.tealL)});
 G(()=>{ctx.globalAlpha*=.8;for(const o of[-19,-6,6,19]){const q=K(p.map(([x,y])=>[x,y+o]),3107,.2);G(()=>{ctx.setLineDash([5,9]);ctx.lineDashOffset=o;ink(q,2.5,'rgba(74,20,32,.35)')})}});
 /* and this is how long it is */
 {const y=-42,a=un(segs([[-276,y,276,y]]),zig([[-268+18,y-22],[-284,y],[-268+18,y+22]]),zig([[250,y-22],[284,y],[250,y+22]]));I(a,22,C.cream);I(a,11,C.tom)}
 /* somebody measures it on foot */
 at(-30+Math.sin(T*.35)*90,-182+Math.sin((-30+Math.sin(T*.35)*90+262)/65.5*.9+.4)*17+w((232+Math.sin(T*.35)*90)/65.5),1,0,()=>{I(cs(row(3,i=>[[-14+i*13,-4],[-17+i*13,3]]),3111,.2),5);sh(B([[-26,-2],[-24,-22],[-4,-34],[18,-26],[26,-2]],3112,.4),C.yel,5.5,()=>{ink(K([[2,-40],[4,0]],3113,.2),4);fill(dots([[-10,-20,5],[-14,-7,4],[13,-20,5],[16,-7,4]]),C.ink)},3,-2);S2(E(-27,-12,11,12,3114,.3),DK,4);fill(dots([[-30,-14,4]]),C.cream);I(cs([[[-30,-23],[-38,-34]],[[-24,-24],[-26,-36]]],3115,.2),3.5)})});
PR('seatsrow',600,230,()=>{const n=6,g=94,X=i=>(i-2.5)*g;
 S2(bx(-272,-26,272,-6,5,3201),DK,5);
 for(let i=0;i<n;i++){const x=X(i),up=i===4;const P=B([[x-34,-60],[x-40,-150],[x-30,-198],[x,-208],[x+30,-198],[x+40,-150],[x+34,-60]],3203+i,.5);sh(P,C.tom,6,()=>{fill(B([[x+14,-210],[x+50,-190],[x+46,-60],[x+20,-60],[x+26,-140]],3210+i,.3),C.tomD)});I(K([[x-20,-182],[x-4,-189],[x+12,-187]],3217+i,.3),5,'#FF9A86');
  if(up)S(rr(x-34,-118,68,46,12),C.tomD,5.5,3,-2);else S(B([[x-38,-74],[x-34,-92],[x,-97],[x+34,-92],[x+38,-74],[x+36,-44],[x,-38],[x-36,-44]],3224+i,.4),'#F2704F',5.5)}
 for(let i=0;i<=n;i++){const x=X(i)-g/2;S(rp([[x-8,-96],[x+8,-96],[x+8,-6],[x-8,-6]],4,3231+i),DK,4.5,2,-2);S2(rr(x-12,-112,24,19,7),C.wood,5)}
 /* popcorn has a ticket */
 at(X(1),-86,1,0,()=>{S2(dots([[-16,-58,12],[0,-66,14],[16,-58,12],[-7,-54,11],[9,-52,11]]),LITE,4.5);const P=O([[-25,-48],[25,-48],[18,0],[-18,0]],3241,.4);sh(P,WHT,5.5,()=>fill(rects([[-24,-60,9,70],[-5,-60,10,70],[15,-60,10,70]]),C.tom),3,-2)})});
PR('well',330,560,()=>{const w=Math.sin(T*1.4)*3,GX=-352;
 /* the earth, cut like a cake */
 const P=rp([[-152,GX],[152,GX],[152,-6],[-152,-6]],22,3301,.8);sh(P,'#A8683F',7,()=>{fill(B([[-170,-250],[-60,-262],[60,-244],[170,-256],[170,20],[-170,20]],3302,.5),'#8A4A2C');fill(B([[-170,-140],[-40,-128],[60,-146],[170,-132],[170,20],[-170,20]],3303,.5),'#6B3520');fill(rects([[-170,GX-20,340,46]]),GR);ink(K([[-170,GX+27],[-60,GX+22],[60,GX+30],[170,GX+25]],3304,.4),5);
  fill(dots([[-118,-290,9,6],[-92,-206,7,5],[112,-300,8,6],[126,-196,10,7],[-122,-76,9,6],[98,-60,8,6]]),'#D9A06A');
  /* somebody's old bone */
  at(-108,-172,1,.6,()=>{const q=un(dots([[-20,-6,8],[-20,6,8],[20,-6,8],[20,6,8]]),rects([[-20,-5,40,10]]));I(q,8);fill(q,C.cream)});at(116,-120,1,-.4,()=>{const q=K([[0,0],[4,-8],[12,-4],[10,8],[-4,12],[-14,2],[-8,-14],[8,-18]],3305,.3);I(q,5,C.cream)})});speck(P,.16);
 /* shaft with stone lining, darker and darker */
 fill(rects([[-56,GX-6,112,326]]),'#141B30');fill(rects([[-56,GX-6,112,90]]),'#39476A');fill(rects([[-56,GX+84,112,90]]),'#253052');
 {const q=[];for(let i=0;i<11;i++)for(const s of[-1,1])q.push([s*56-(s<0?22:0),GX+4+i*28.6,22,25]);const R=rects(q,6);fill(R,C.blueL);ink(R,4.5)}
 /* water at the very bottom */
 fill(rects([[-54,-60,108,34]]),'#4F8DB5');ink(K([[-54,-60],[-20,-57],[20,-62],[54,-59]],3307,.4),5);S(rects([[-80,-28,160,14]],5),C.blueL,5);
 /* rope and bucket, still going down */
 I(segs([[0,-470,w,-120]]),12);I(segs([[0,-470,w,-120]]),4.5,C.cheese);
 at(w,-70,1,w*.02,()=>{I(K([[-20,-36],[0,-56],[20,-36]],3308,.2),5);sh(O([[-24,-38],[24,-38],[18,2],[-18,2]],3309,.3),C.crust,5.5,()=>fill(rects([[-30,-28,60,7],[-30,-10,60,7]]),STD),3,-2)});
 /* stone ring, posts, winch, roof */
 for(const s of[-1,1])S(bx(s*70-9,-490,s*70+9,-380,3,3311+s),C.wood,6);S(bx(-86,-476,86,-456,8,3313),C.crust,6);I(segs([[-8,-476,-8,-456],[0,-476,0,-456],[8,-476,8,-456]]),4,C.cheese);I(zig([[88,-466],[108,-466],[108,-442],[124,-442]]),16);I(zig([[88,-466],[108,-466],[108,-442],[124,-442]]),6,STD);
 {const R=bx(-92,-402,92,GX+2,9,3315);sh(R,C.blueL,7,()=>{const q=[];for(let j=0;j<2;j++)for(let i=0;i<6;i++)q.push([-100+i*40-(j%2)*20,-402+j*27,36,23]);ink(rects(q,7),4.5,C.blueD)});fill(rects([[-54,GX-9,108,9]]),'#39476A')}
 const R=O([[-122,-484],[0,-552],[122,-484],[104,-470],[0,-526],[-104,-470]],3317,.5);sh(R,C.tom,7,()=>ink(segs(row(9,i=>[-120+i*30,-560,-120+i*30,-450])),4,C.tomD));});

/* ===================== PAPER AND BRAID ===================== */
PR('magazine',256,318,()=>at(0,-152,1,-.05,()=>{S(bx(-94,-136,110,144,5,3401),C.cream,6);I(segs([[100,-128,100,138],[105,-124,105,140]]),2.5,STD);
 const P=bx(-106,-142,96,138,5,3402);sh(P,'#F28FA0',7,()=>{fill(dots([[-4,16,96]]),'#F9B9BE');
  /* cover star: chin up, shades, pearls */
  G(()=>{ctx.translate(-4,26);const z=Z;ctx.scale(.86,.86);Z=1/.86;S(B([[-78,140],[-70,74],[-36,46],[36,46],[70,74],[78,140]],3403,.5),CAT);fill(E(0,112,30,44,3404,.4),WHT);catHead(3405,{lid:.4});
   const g=un(B([[-68,-20],[-62,-34],[-14,-30],[-6,-18],[-16,12],[-42,18],[-64,6]],3411,.3),B([[68,-20],[62,-34],[14,-30],[6,-18],[16,12],[42,18],[64,6]],3412,.3));I(segs([[-10,-22,10,-22]]),8);fill(g,C.ink);I(g,8);I(cs([[[-52,-20],[-40,4]],[[-38,-22],[-28,-2]],[[22,-20],[34,4]]],3413,.2),6,'#7D88A6');
   const n=dots(row(7,i=>{const a=.5+i*.36;return[Math.cos(a)*56,34+Math.sin(a)*42,9]}));I(n,8);fill(n,WHT);S2(B([[46,-66],[24,-88],[26,-52]],3414,.3),C.tom);S2(B([[50,-66],[76,-88],[72,-50]],3415,.3),C.tom);S2(dots([[49,-68,8]]),C.yel,4.5);Z=z});
  /* where the name would be: a row of paws */
  fill(rects([[-120,-150,240,50]]),C.yel);ink(segs([[-120,-100,120,-100]]),5);for(const x of[-74,-28,18,64])fill(dots([[x,-114,9,8],[x-10,-127,4.4],[x-3,-133,4.4],[x+5,-133,4.4],[x+11,-126,4.4]]),C.tom);
  fill(rects([[-94,72,40,7],[-94,86,30,7],[-94,100,36,7]],3),C.tomD);S2(bx(52,104,90,130,2,3417),WHT,3.5);ink(segs(row(7,i=>[58+i*4.6,109,58+i*4.6,125])),2.4);
  /* it shines */
  G(()=>{ctx.globalAlpha*=.3;fill(un(O([[30,-150],[66,-150],[-70,150],[-106,150]],1,0),O([[82,-150],[94,-150],[-42,150],[-54,150]],1,0)),'#FFFFFF')})});gleam([[92,-136,20,0]])}),[-60,-30]);
PR('generalcap',320,240,()=>{const G1='#6B7F3A',G2='#526329';
 const t=B([[-146,-140],[-138,-172],[-84,-206],[-34,-230],[34,-230],[84,-206],[138,-172],[146,-140],[116,-104],[92,-92],[-92,-92],[-116,-104]],3501);sh(t,G1,7,()=>{fill(B([[-160,-130],[-70,-112],[70,-112],[160,-130],[120,-70],[-120,-70]],3502),G2);ink(cs([[[-116,-158],[-70,-186],[-34,-198]]],3503),8,'#93A85A')});speck(t,.12);G(()=>{ctx.translate(2,-3);const e=K([[-142,-146],[-108,-118],[0,-108],[108,-118],[142,-146]],3504,.4);ink(e,14);ink(e,6,C.yel)});
 const b=rp([[-96,-108],[96,-108],[100,-54],[-100,-54]],5,3505);sh(b,C.tom,6,()=>{const lf=new Path2D();for(const s of[-1,1])for(let i=0;i<4;i++){const x=s*(44+i*15),y=-80;for(const q of[-1,1]){lf.moveTo(x,y);lf.ellipse(x+s*3,y+q*7,9,4,s*q*.6,0,6.2832)}}fill(lf,C.yel)});
 const v=B([[-104,-60],[-50,-51],[0,-48],[50,-51],[104,-60],[106,-30],[64,-10],[0,-2],[-64,-10],[-106,-30]],3506);sh(v,DK,7,()=>{ink(K([[-100,-28],[-60,-16],[0,-9],[60,-16],[100,-28]],3507,.3),9,C.yel);const lf=new Path2D();for(const s of[-1,1])for(let i=0;i<5;i++){const x=s*(14+i*16),y=-31-i*i*.7;for(const q of[-1,1]){lf.moveTo(x,y);lf.ellipse(x+s*3,y+q*5,8.5,3.8,s*q*.6,0,6.2832)}}fill(lf,C.yel)});
 /* gold cord */
 {const e=K([[-98,-64],[-50,-54],[0,-51],[50,-54],[98,-64]],3508,.4);G(()=>{ctx.translate(2,-1);ink(e,21)});ink(e,11,C.yel);ink(segs(row(17,i=>{const x=-88+i*11,y=-52-Math.pow(x/98,2)*12;return[x-3,y+4,x+3,y-4]})),3,C.crust)}for(const s of[-1,1])S2(dots([[s*99,-66,11]]),C.yel,4.5);
 S(O(star(0,-126,52,.5),3510,.5),C.yel,6);fill(O(star(0,-126,25,.5),3511,.3),C.wall2);gleam([[118,-206,20,1]])},[-110,-60]);
PR('envelope',300,220,()=>at(0,-106,1,-.045,()=>{const P=bx(-136,-90,136,92,7,3601);sh(P,'#E8C48C',7,()=>{ink(segs([[-140,96,-20,-6],[140,96,20,-6]]),4,'#D9AE6E')});speck(P,.12);
 I(segs([[-118,-70,-62,-70],[-118,-56,-74,-56]]),5,C.blueD);I(segs([[-44,34,86,34],[-44,53,86,53],[-44,72,26,72]]),7);
 /* the stamp with its teeth */
 at(84,-36,1.25,.06,()=>{const e=[];for(let i=0;i<5;i++)for(const q of[-1,1])e.push([-24+i*12,q*34,4]);for(let i=0;i<6;i++)for(const q of[-1,1])e.push([q*30,-28+i*11.2,4]);const a=un(rects([[-30,-34,60,68]]),dots(e));G(()=>{ctx.translate(1,-1);I(a,9)});fill(a,WHT);const q=rects([[-23,-27,46,54]],3);fill(q,SKY);G(()=>{ctx.clip(q);fill(dots([[13,-16,7]]),C.yel);fill(rects([[-30,12,60,20]]),COB)});fill(un(O([[-2,-20],[-2,6],[-18,6]],1,0),O([[3,-14],[3,6],[15,6]],1,0)),WHT);I(un(O([[-2,-20],[-2,6],[-18,6]],1,0),O([[3,-14],[3,6],[15,6]],1,0)),2.5);fill(O([[-19,9],[18,9],[11,20],[-13,20]],1,0),C.tom);I(O([[-19,9],[18,9],[11,20],[-13,20]],1,0),2.5)});
 /* postmark */
 G(()=>{ctx.globalAlpha*=.85;const x=-10,y=-42;ink(un(E(x,y,31,31,3607,.4),E(x,y,21,21,3608,.4)),4,DK);ink(cs(row(3,i=>[[x+32,y-15+i*14],[x+44,y-20+i*14],[x+56,y-12+i*14],[x+68,y-17+i*14]]),3609,.3),4,DK);fill(O(star(x,y,11),3610,.2),DK)})}),[-100,-40]);

/* ===================== CHEST, LADY, SCIENTIST ===================== */
PR('chestmark',360,430,()=>{const b=br(3701);
 for(const s of[-1,1]){const P=B([[s*96,-226],[s*140,-206],[s*160,-140],[s*164,-60],[s*150,-6],[s*112,-6],[s*106,-80]],3701+s,.6);S(P,C.tealL,7);speck(P,.12)}
 neck(-246,SA,44);S(O([[-24,-262],[24,-262],[30,-230],[-30,-230]],3703,.4),SA,5);
 const P=B(mir([[0,-232],[-40,-240+b],[-96,-226+b],[-118,-180],[-112,-90],[-106,-6],[0,-4]]),3704,.7);S(P,WHT,7);speck(P,.12);
 I(cs([[[-108,-150],[-104,-90],[-104,-20]],[[108,-150],[104,-90],[104,-20]]],3706,.4),6);
 S(B([[-46,-246],[-36,-220],[0,-198],[36,-220],[46,-246],[26,-230],[0,-220],[-26,-230]],3707,.4),C.tealL,5.5);
 head(0,-318+b*.6,{id:3711,sk:SA,jaw:.8,rx:52,ry:58,er:15,ex:20,my:38,mouth:'smile',ly:1.1,lid:.42,bw:14,bh:8,front:H.part('#C6702B','#F0A55A',3713)},1.1);
 marker(0,-140,92,62,3715)});
PR('lady',330,450,()=>{const b=br(3801),V='#7A3F78',VD='#5A2A5C',w=Math.sin(T*2.6)*.05;ctx.translate(-18,0);
 /* gown */
 const D=B([[-30,-196],[-44,-150],[-56,-90],[-86,-20],[-60,-6],[0,-2],[70,-6],[106,-14],[62,-90],[44,-150],[30,-196]],3801,.7);sh(D,V,6.5,()=>{I(cs([[[-14,-180],[-26,-90],[-44,-6]],[[12,-180],[22,-90],[40,-6]]],3803),5,VD);fill(B([[-100,-30],[-30,-18],[40,-24],[120,-34],[120,20],[-100,20]],3804,.4),VD)});speck(D,.12);I(K([[-80,-32],[-30,-20],[36,-26],[92,-36]],3805,.4),6,C.yel);
 {/* hair behind */S(B([[0,-372],[-48,-352],[-60,-306],[-50,-268],[50,-268],[60,-306],[48,-352]],3806,.5),BLK)}
 neck(-262,SB,20);const T1=trunk(43,-252+b,-184,V,3807,.76);S(B([[-26,-262],[-28,-246],[0,-222],[28,-246],[26,-262]],3808,.4),SB,5);
 {const n=dots(row(7,i=>{const a=.35+i*.41;return[Math.cos(a)*23,-258+Math.sin(a)*22,5]}));I(n,6);fill(n,WHT)}
 /* one hand on the hip, long glove */
 arm([[-40,-236+b],[-86,-200],[-44,-166]],{id:3811,w:21,c:WHT,sk:WHT,kind:'fist',k:.48});tube([[-40,-236+b],[-58,-222]],22,V,3814);
 head(0,-312+b*.6,{id:3821,sk:SB,jaw:.58,rx:44,ry:52,lash:1,lip:C.tomD,lid:.44,lx:.6,bw:12,bh:5,by:-3,cheek:.45,ears:0,front(){S(B([[2,-60],[40,-50],[56,-18],[50,18],[42,-6],[26,-32],[6,-40]],3823),BLK);S(B([[12,-60],[-34,-54],[-56,-18],[-50,20],[-42,-6],[-28,-30],[0,-40]],3824),BLK);S2(dots([[-46,26,6,9]]),C.yel,4);S2(dots([[47,26,6,9]]),C.yel,4)}});
 /* the hat, as wide as a table */
 at(0,-354+b*.6,1,-.1,()=>{const h=B([[-136,10],[-100,-8],[-40,-18],[40,-18],[104,-8],[140,10],[90,18],[0,8],[-90,20]],3831,.6);S(h,C.cream,6.5);speck(h,.12);S(B([[-50,-10],[-48,-52],[-20,-68],[24,-68],[50,-52],[52,-10],[0,-4]],3832,.5),C.cream,6.5);I(K([[-46,-18],[0,-10],[48,-18]],3833,.3),17,V);
  S2(B([[36,-16],[66,-48],[108,-62],[142,-46],[128,-30],[98,-26],[62,-8]],3834,.5),C.tealL,5.5);I(K([[46,-18],[86,-44],[126,-46]],3835,.3),4,C.teal);S(dots([[40,-28,11],[24,-22,11],[34,-10,11],[50,-14,11]]),C.tom,4.5,2,-2);fill(dots([[37,-19,7]]),C.yel)});
 /* fan */
 arm([[40,-236+b],[80,-196],[102,-222]],{id:3841,w:21,c:WHT,sk:WHT,kind:'none'});tube([[40,-236+b],[56,-218]],22,V,3844);
 at(106,-226,1,.28+w,()=>{const n=8,a0=-2.45,da=.23,R=96,pt=(i,r)=>[Math.cos(a0+i*da)*r,Math.sin(a0+i*da)*r],F=[[0,0]];for(let i=0;i<=n;i++){F.push(pt(i,R-(i%2?7:0)))}const P=O(F,3846,.5);sh(P,C.tom,6,()=>{ink(dash0(R),15,C.yel);const A=[];for(let i=0;i<=n;i++)A.push([0,0,...pt(i,R)]);ink(segs(A),3.5,C.tomD)});fill(dots(row(4,i=>[...pt(1+i*2,60),6])),C.cream);S2(dots([[0,0,8]]),C.yel,4.5)});
 at(103,-222,.5,.2,()=>{S(B(HAND.fist,3848,.4),WHT,5,3,-2);I(cs(HL.fist,3849,.2),3.5)})});
const dash0=R=>{const P=new Path2D();P.arc(0,0,R-4,-2.6,-.4);return P};
PR('scientist',320,430,()=>{const b=br(3901);ctx.translate(-26,0);
 legs({id:3901,y:-128,lx:19,w:26,c:C.blueD,sc:C.maroon,k:.52});
 S(dots([[-46,-318+b*.6,24,34]]),'#C6502B');I(K([[-52,-336],[-58,-314],[-50,-296]],3903,.3),4,'#F08A52');
 neck(-262,SCc,22);trunk(44,-252+b,-130,C.tealL,3905,.9);
 /* the coat, open */
 for(const s of[-1,1]){const P=B([[s*16,-262],[s*48,-248+b],[s*58,-180],[s*70,-84],[s*22,-78],[s*12,-160]],3907+s,.6);S(P,WHT);speck(P,.08);S2(B([[s*14,-264],[s*32,-254],[s*30,-216],[s*13,-190]],3910+s,.3),WHT)}
 S2(bx(26,-156,54,-126,4,3913),WHT,4.5);I(segs([[34,-166,34,-148]]),7);I(segs([[34,-166,34,-148]]),3,C.tom);I(segs([[44,-164,44,-148]]),5,COB);
 arm([[-46,-236+b],[-78,-192],[-46,-154]],{id:3915,w:27,c:WHT,sk:SCc,kind:'fist',k:.52});
 head(0,-314+b*.6,{id:3921,sk:SCc,jaw:.62,rx:47,ry:54,lash:0,lip:C.tomD,lx:.6,ly:-.1,er:13,bw:12,bh:5,by:-3,cheek:.4,mouth:'smile',
  front(){const c='#C6502B',P=B([[4,-80],[-36,-74],[-58,-36],[-50,2],[-44,-18],[-28,-34],[0,-42],[26,-36],[44,-18],[50,0],[60,-36],[42,-74]],3923);S(P,c);I(cs([[[0,-68],[-28,-60],[-46,-34]],[[14,-66],[36,-56],[48,-32]]],3924),4,'#F08A52');
   const g=rr(-39,-21,86,38,17);G(()=>{ctx.globalAlpha*=.16;fill(g,'#BFE9F2')});I(g,13);I(g,6,C.yel);I(cs([[[-41,-6],[-50,-9]],[[49,-6],[56,-9]]],3925,.2),6);I(segs([[-26,-12,-32,0]]),4,WHT)}});
 /* the discovery */
 arm([[46,-236+b],[92,-214],[118,-238]],{id:3931,w:27,c:WHT,sk:SCc,kind:'none',cuff:C.cream});
 at(122,-236,.4,.1+Math.sin(T*2)*.04,()=>{flask(GR,LF,3935)});at(122,-276,.55,-1.5,()=>{S(B(HAND.fist,3941,.4),SCc,5,3,-2);I(cs(HL.fist,3942,.2),3.5)});
 {const q=[[124,-362,8],[136,-380,11],[116,-394,7]].map(([x,y,r],i)=>[x+Math.sin(T*3+i*2)*3,y+Math.sin(T*2+i)*3,r]);S2(dots(q),'#A9DB8C',4.5)}});

/* ===================== THE YARD ===================== */
PR('courtyard',380,340,()=>card(SKY,()=>{const s1=Math.sin(T*1.8)*.16,w=Math.sin(T*2.4)*3;
 const win=(l,c=C.cream)=>{const P=rects(l,3);fill(P,'#5F86A5');ink(P,4);const q=new Path2D();for(const[x,y,W1,h]of l){q.moveTo(x+W1/2,y+2);q.lineTo(x+W1/2,y+h-2)}ink(q,2.5,c)};
 /* back block */
 const A=bx(-120,-292,120,-120,2,4001);sh(A,'#F2A98C',5,()=>{fill(rects([[-130,-160,260,60]]),'#E08E72')});S2(bx(-128,-302,128,-286,3,4002),C.cream,4.5);win([].concat(...[-272,-222].map(y=>row(5,i=>[-88+i*40-6,y,22,30]))));S2(rp([[-16,-168],[0,-178],[16,-168],[16,-118],[-16,-118]],4,4003),C.tealL,4.5);win([[-84,-168,24,28],[60,-168,24,28],[-50,-168,20,28],[30,-168,20,28]]);
 /* the ground */
 fill(rects([[-200,-122,400,140]]),LG);fill(O([[-60,-122],[60,-122],[140,10],[-120,10]],4004,.5),'#EBC98D');ink(segs([[-200,-122,200,-122]]),5);
 /* side blocks in perspective */
 for(const s of[-1,1]){const P=O([[s*200,-345],[s*106,-318],[s*106,-108],[s*200,-60]],4005+s,.4);sh(P,s<0?C.yel:'#A8C8C0',5.5,()=>{const q=new Path2D(),r=new Path2D();for(let j=0;j<4;j++)for(let i=0;i<2;i++){const u=i*.44+.12,v=u+.26,x=k=>s*(106+94*k),y=(k,f)=>lerp(lerp(-318,-108,f),lerp(-345,-60,f),k),a=.08+j*.24,b=a+.14;q.moveTo(x(u),y(u,a));q.lineTo(x(v),y(v,a));q.lineTo(x(v),y(v,b));q.lineTo(x(u),y(u,b));q.closePath()}fill(q,'#5F86A5');ink(q,4)})}
 /* washing line from window to window */
 {const l=K([[-108,-238],[-50,-218],[0,-212],[50,-218],[108,-238]],4010,.3);ink(l,4);const y=x=>-212-Math.pow(x/108,2)*26;
  S2(B([[-84,y(-84)],[-52,y(-52)],[-52+w,y(-52)+40],[-66+w,y(-60)+36],[-84+w,y(-84)+42]],4011,.3),C.cream,4.5);at(-16,y(-16),1,w*.02,()=>S2(O([[-22,2],[-10,0],[0,6],[10,0],[22,2],[28,18],[17,22],[16,48],[-16,48],[-17,22],[-28,18]],4012,.4),C.tom,4.5));at(36,y(36),1,w*.02,()=>S2(O([[-14,0],[14,-3],[17,44],[4,44],[1,16],[-3,44],[-16,44]],4013,.4),COB,4.5));at(74,y(74),1,w*.03,()=>S2(B([[-7,0],[7,-3],[8,20],[18,30],[12,38],[-4,32]],4014,.3),C.yel,4.5))}
 /* tree */
 {ink(K([[92,-92],[92,-126]],4016,.2),12);ink(K([[92,-92],[92,-126]],4016,.2),5,C.wood);const P=puff([[74,-136,18],[110,-136,18],[92,-156,21]],4017);G(()=>{ctx.translate(2,-2);ink(P,9)});fill(P,LF)}
 /* the swing, still moving */
 {const f=un(segs([[-150,-24,-128,-132],[-106,-24,-128,-132],[-46,-24,-24,-132],[-2,-24,-24,-132],[-134,-132,-18,-132]]));I(f,16);I(f,7,C.tom);at(-76,-130,1,s1,()=>{I(segs([[-16,0,-16,78],[16,0,16,78]]),4);S2(bx(-24,74,24,86,4,4020),C.wood,4.5)})}
 /* the bench and its owner */
 at(98,-14,1,0,()=>{I(segs([[-48,0,-48,-26],[48,0,48,-26]]),9);S2(bx(-62,-36,62,-22,4,4021),C.crust);I(segs([[-48,-36,-48,-64],[48,-36,48,-64]]),7);S2(bx(-62,-72,62,-52,4,4022),C.crust);at(16,-34,.24,0,catSit)})}));
})();
