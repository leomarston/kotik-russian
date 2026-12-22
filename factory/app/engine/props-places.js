/* props-places.js — places as vocabulary pictures: towns, buildings, rooms. Origin = bottom centre, y goes up into the negative. No words except the hotel sign. */
(()=>{
const LF='#2F8F62',LD='#1F6B4B',GR='#5FB56A',SKY='#BFE0E6',WHT='#FFFAEE',OR='#EE8A33',SK='#F3BC93',SKD='#D98F6A',STEEL='#E9EEF0',SD='#9DB0B8',DK='#2B3350',TC='#D9643A',TCD='#B4482A',OC='#E8B04A',ST='#D9D2BF',STD='#B9B19E',SOIL='#6B3A24',GLOW='#FFE89A';
/* --- small kit: many details go into ONE path */
const un=(...a)=>{const P=new Path2D();for(const q of a)P.addPath(q);return P};
const cs=(l,id=1,a=.4)=>{const P=new Path2D();l.forEach((p,i)=>P.addPath(curve(p,id+i*3,a)));return P};
const segs=l=>{const P=new Path2D();for(const s of l){P.moveTo(s[0],s[1]);for(let i=2;i<s.length;i+=2)P.lineTo(s[i],s[i+1])}return P};
const rects=(l,r=0)=>{const P=new Path2D();for(const [x,y,w,h] of l)r?P.roundRect(x,y,w,h,r):P.rect(x,y,w,h);return P};
const dots=l=>{const P=new Path2D();for(const [x,y,r] of l){P.moveTo(x+r,y);P.arc(x,y,r,0,6.2832)}return P};
const polys=l=>{const P=new Path2D();for(const q of l){P.moveTo(...q[0]);for(let i=1;i<q.length;i++)P.lineTo(...q[i]);P.closePath()}return P};
const puff=(l,id=1)=>dots(l.map(([x,y,r],i)=>[x+(hash(id+i,BF)-.5)*2,y+(hash(id+i,BF+9)-.5)*2,r]));
const row=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const box=(x0,y0,x1,y1,id=1,a=.6)=>poly([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],id,a);
const S2=(P,c,w=5)=>shape(P,c,w,2,-2);
/* fill + clipped inner colours + ink on top */
const sh=(P,c,w,inner,dx=4,dy=-3)=>{fill(P,c);if(inner)G(()=>{ctx.clip(P);inner()});if(w)G(()=>{ctx.translate(dx,dy);ink(P,w)})};
/* merged silhouette: ink only round the outside of overlapping parts */
const merged=(P,c,w=6,inner)=>{G(()=>{ctx.translate(2,-2);ink(P,w*2)});fill(P,c);if(inner)G(()=>{ctx.clip(P);inner()})};
const limb=(p,w,c,id=1,o=11)=>{const P=curve(p,id,.4);G(()=>{ctx.translate(2,-2);ink(P,w+o)});ink(P,w,c)};
const at=(x,y,r,f,s=1)=>G(()=>{ctx.translate(x,y);if(r)ctx.rotate(r);if(s!==1)ctx.scale(s,s);f()});
const txt=(s,x,y,px,c=C.ink,max=1e4)=>{ctx.font=`400 ${px}px Dela`;ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle=c;ctx.fillText(s,x,y,max)};
const arch=(x,y,w,h)=>{const P=new Path2D();P.moveTo(x-w/2,y);P.lineTo(x-w/2,y-h+w/2);P.arc(x,y-h+w/2,w/2,Math.PI,0);P.lineTo(x+w/2,y);P.closePath();return P};
const grid=(x,y,nx,ny,w,h,gx,gy,id=1,k=.62)=>{const lit=[],off=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)(hash(id+i*3,j+2)>k?lit:off).push([x+i*gx,y+j*gy,w,h]);return[off,lit]};
const wins=(g,a,b=C.yel,w=3)=>{fill(rects(g[0]),a);fill(rects(g[1]),b);if(w)ink(rects([...g[0],...g[1]]),w)};
const awning=(x0,x1,y,h,n,c1=C.tom,c2=C.cream,k=.93,w=5)=>{const q=(x1-x0)/n,A=new Path2D(),B=new Path2D(),O=new Path2D(),m=(x0+x1)/2,t=v=>m+(v-m)*k;for(let i=0;i<n;i++){const P=i%2?B:A,a=x0+i*q;for(const Q of[P,O]){Q.moveTo(t(a),y);Q.lineTo(t(a+q),y);Q.lineTo(a+q,y+h);Q.arc(a+q/2,y+h,q/2,0,Math.PI);Q.closePath()}}fill(A,c1);fill(B,c2);G(()=>{ctx.translate(2,-2);ink(O,w)})};
const smoke=(x,y,s,n=4,c=C.cream,id=1)=>{const P=new Path2D();for(let i=0;i<n;i++){const u=(T*.16+i/n+hash(id,3))%1,k=Math.min(1,u*5+.35)*Math.min(1,(1-u)*4),X=x+(u*u*70+u*16)*s+Math.sin(T*1.3+i*2)*3*s,Y=y-u*92*s;P.addPath(puff([[X,Y,(12+u*20)*s*k],[X+(15+u*10)*s,Y+7*s,(8+u*13)*s*k]],id+i))}ink(P,Math.max(6,10*s));fill(P,c)};
const cypress=(x,y,s,id)=>S2(blob([[x-13*s,y],[x-17*s,y-40*s],[x-9*s,y-84*s],[x,y-112*s],[x+9*s,y-84*s],[x+17*s,y-40*s],[x+13*s,y]],id,.5),LF,5);
/* little face for a tiny onlooker */
const dotface=(x,y,s)=>{fill(dots([[x-5*s,y,2.4*s],[x+5*s,y,2.4*s]]),C.ink)};

/* ===================== TOWN ===================== */
PROPS['city']={w:496,h:442,d(){
 G(()=>{ctx.beginPath();ctx.rect(-300,-500,600,494);ctx.clip();
 /* back row: pale silhouettes */
 const bk=un(rects([[-204,-300,62,300],[-96,-352,58,352],[78,-330,56,330],[150,-268,60,268]]),polys([[[-96,-350],[-67,-388],[-38,-350]]]));G(()=>{ctx.translate(2,-2);ink(bk,9)});fill(bk,C.blue);
 fill(rects([...row(6,i=>[-194,-284+i*30,42,9]),...row(6,i=>[-86,-332+i*30,38,9]),...row(6,i=>[88,-312+i*30,36,9]),...row(4,i=>[160,-250+i*30,40,9])]),C.blueL);
 /* the tall one with a mast */
 ink(segs([[16,-400,16,-436]]),7);fill(dots([[16,-436,7]]),Math.floor(T*1.5)%2?C.yel:C.tom);
 shape(box(-4,-404,36,-372,701),C.tealL,5);shape(box(-22,-374,54,0,702),C.tealL,6);wins(grid(-12,-358,3,10,16,20,20,32,7,.55),C.tealD,C.yel,0);
 /* striped tower, dome, gables */
 const s=box(-152,-262,-84,0,703);sh(s,C.cream,6,()=>fill(rects(row(9,i=>[-160,-250+i*28,90,11])),C.blueD));S2(box(-134,-278,-104,-262,704),C.tom,5);
 shape(box(-236,-196,-146,0,705),C.tom,6);wins(grid(-224,-180,3,5,17,21,25,33,11,.5),C.maroon,C.yel,0);S2(box(-242,-206,-140,-192,706),C.cream,5);
 const dm=new Path2D();dm.moveTo(54,-234);dm.arc(98,-234,44,Math.PI,0);dm.closePath();ink(segs([[98,-278,98,-306]]),6);shape(dm,C.yel,6);ink(cs([[[98,-276],[98,-236]],[[80,-270],[72,-236]],[[116,-270],[124,-236]]],707,.2),4,C.wall2);
 shape(box(50,-236,146,0,708),C.pink,6);const a=un(...row(3,i=>arch(70+i*28,-172,17,38)),...row(3,i=>arch(70+i*28,-114,17,38)));fill(a,C.maroon);
 shape(poly([[140,0],[140,-222],[208,-176],[208,0]],709,.6),C.yel,6);wins(grid(152,-160,2,4,17,20,26,32,19,.7),C.teal,C.cream,0);
 shape(box(196,-122,238,0,710),C.blueL,6);fill(rects(row(3,i=>[206,-108+i*28,22,12])),C.blueD);
 shape(poly([[-98,0],[-98,-138],[-62,-172],[-26,-138],[-26,0]],711,.6),C.crust,6);wins(grid(-86,-126,2,3,17,20,30,30,23,.4),C.maroon,C.yel,0);
 });
 /* trees and a street with a small bus */
 const t=puff([[-206,-52,24],[-182,-60,28],[-156,-48,22],[22,-46,22],[46,-54,26],[186,-50,24],[212,-42,20]],712);merged(t,LF,5,()=>fill(puff([[-190,-70,18],[42,-64,16],[184,-62,14]],720),GR));
 shape(poly([[-242,0],[-240,-36],[240,-36],[242,0]],713,.6),DK,6);ink(segs(row(8,i=>[-216+i*62,-12,-190+i*62,-12])),4,C.cream);
 const x=((T*38+150)%560)-280,cx=cl(x,-188,188);at(cx,-14,0,()=>{shape(rr(-46,-52,92,46,9),C.tom,5,2,-2);const w=rects(row(4,i=>[-39+i*20,-45,15,16]),2);fill(w,GLOW);ink(w,3);fill(dots([[-26,-5,9],[26,-5,9]]),C.ink);fill(dots([[-26,-5,4],[26,-5,4]]),STEEL)})}};

/* a white house with a terracotta roof seen from the corner */
const vhouse=(x,y,s,id,o={})=>at(x,y,0,()=>{if(o.flip)ctx.scale(-1,1);const W=o.wall||WHT;
 if(o.chim)S2(box(30,-132,46,-96,id+7),W,5);
 shape(poly([[4,0],[4,-66],[74,-66],[74,0]],id,.5),C.blueL,5,2,-2);
 shape(poly([[-62,0],[-62,-64],[-28,-102],[6,-64],[6,0]],id+1,.5),W,5,2,-2);
 const r=poly([[-30,-112],[48,-112],[84,-60],[8,-60]],id+2,.5);sh(r,TC,5,()=>ink(segs([[-8,-116,30,-56],[12,-116,50,-56],[32,-116,70,-56]]),4,TCD),2,-2);
 const e=segs([[-68,-58,-29,-106,10,-58]]);G(()=>{ctx.translate(2,-2);ink(e,17)});ink(e,8,TC);
 const d=arch(-40,0,22,42);fill(d,o.door||C.blueD);ink(d,4);const w=rects([[-20,-46,16,20],[24,-46,14,20],[50,-46,14,20]]);fill(w,o.lit?C.yel:C.tealD);ink(w,4)},s);
PROPS['village']={w:524,h:420,d(){
 const H=blob([[-236,2],[-226,-60],[-150,-128],[-60,-186],[30,-206],[120,-172],[196,-92],[236,-40],[236,2],[0,8]],730,.8);
 G(()=>{ctx.beginPath();ctx.rect(-300,-500,600,502);ctx.clip();
 cypress(-86,-164,.8,745);
 /* church on the top */
 ink(segs([[26,-388,26,-418],[15,-406,37,-406]]),6);
 shape(poly([[60,-170],[60,-246],[132,-246],[132,-160]],731,.5),WHT,5,2,-2);S2(poly([[52,-240],[70,-280],[132,-280],[146,-240]],732,.5),TC,5);
 shape(box(-10,-330,62,-160,733),WHT,6);S2(poly([[-20,-328],[26,-392],[72,-328]],734,.5),TC,6);const b=arch(26,-262,34,48);fill(b,C.ink);
 at(26,-302,Math.sin(T*3)*.3,()=>{S2(blob([[0,0],[-9,8],[-12,26],[12,26],[9,8]],735,.2),C.yel,4)});S2(dots([[26,-232,14]]),C.cream,4);ink(segs([[26,-232,26,-241],[26,-232,33,-229]]),3);
 sh(H,GR,6,()=>{fill(blob([[-250,10],[-190,-50],[-60,-40],[60,-20],[260,-70],[260,20]],736,.5),LF);
  const p=blob([[-30,14],[-14,-34],[52,-66],[60,-96],[14,-126],[20,-160],[30,-176],[34,-160],[36,-130],[92,-100],[84,-52],[36,-22],[44,14]],737,.5);fill(p,C.cream);
  ink(segs([[-200,-72,-194,-84],[-188,-70,-186,-84],[120,-22,124,-34],[132,-22,132,-36],[-90,-24,-86,-36],[-78,-24,-78,-38],[-36,-170,-32,-180]]),5,C.green)});
 cypress(176,-92,.78,746);
 vhouse(-126,-122,.72,750,{chim:1,door:C.tom});vhouse(132,-112,.74,760,{flip:1,door:C.tealL,lit:1});
 smoke(-98,-226,.42,3,WHT,747);
 cypress(-206,-52,.8,747);
 vhouse(-112,-34,1,770,{door:C.tealL,lit:1});vhouse(156,-22,.98,780,{flip:1,chim:1,door:C.tom});
 cypress(-14,-22,.62,748);
 /* one sheep that lives here too */
 at(34,-6,0,()=>{ink(segs([[-10,-6,-10,4],[10,-6,10,4]]),5);const w=puff([[-12,-16,10],[0,-22,11],[12,-16,10],[0,-12,10]],749);merged(w,WHT,4);fill(ell(-21,-20,8,7,750,.3),C.ink)})})}};

/* a street in perspective: k=1 is at the front, k->0 far away */
const VY=-150,PX=(k,s)=>s*232*k,PY=(k,h)=>VY-VY*k-h*k;
PROPS['streetview']={w:480,h:430,d(){
 fill(dots([[0,-216,196]]),SKY);fill(puff([[-34,-346,20],[-8,-356,26],[22,-344,19],[56,-300,12],[72,-304,15],[88,-299,11]],801),WHT);
 fill(dots([[0,-196,40]]),C.yel);
 fill(blob([[-60,-140],[-44,-172],[-14,-182],[20,-172],[60,-176],[70,-140]],802,.4),LF);
 /* ground */
 fill(polys([[[-232,0],[232,0],[PX(.14,1),PY(.14,0)],[PX(.14,-1),PY(.14,0)]]]),C.cream);const road=polys([[[-140,0],[140,0],[10,VY+8],[-10,VY+8]]]);fill(road,DK);
 G(()=>{ctx.translate(2,-2);ink(segs([[-140,0,-10,VY+8],[140,0,10,VY+8]]),5)});fill(polys([.9,.62,.42,.28,.19].map(k=>{const y=VY*(1-k),e=k*.78,y2=VY*(1-e);return[[-7*k,y],[7*k,y],[7*e,y2],[-7*e,y2]]})),C.cream);
 /* facades far to near; [k far, k near, height, wall, shutter, roof] */
 const F=[[-1,.15,.22,330,C.pink,C.teal],[1,.15,.23,300,C.cream,C.tom],[-1,.22,.35,400,C.aqua,C.tealD],[1,.23,.37,390,C.tom,C.cream],[-1,.35,.59,340,C.cheese,LF],[1,.37,.6,322,C.aqua,C.tealD],[-1,.59,1,400,C.tom,C.cream],[1,.6,1,390,C.cheese,LF]];
 F.forEach(([s,a,b,h,c,c2],i)=>{const q=(u,v)=>{const k=lerp(a,b,u);return[PX(k,s),PY(k,h*v)]},Q=(u0,v0,u1,v1)=>[q(u0,v0),q(u1,v0),q(u1,v1),q(u0,v1)],w=lerp(3,5,b);
  shape(poly(Q(0,0,1,1),810+i,.5),c,w+1,2,-2);fill(polys([Q(0,0,1,.045)]),C.ink);
  const W=[],U=[];for(const v of h>350?[.36,.58,.79]:[.4,.7])for(const u of[.14,.58]){W.push(Q(u+.06,v,u+.22,v+.13));U.push(Q(u-.03,v-.005,u+.06,v+.135),Q(u+.22,v-.005,u+.31,v+.135))}
  fill(polys(U),c2);fill(polys(W),i%3?C.tealD:GLOW);ink(polys([...U,...W]),w*.6);
  /* door and shop */
  const D=polys([Q(.62,.03,.86,.26)]);fill(D,i%2?C.wood:C.tealD);ink(D,w*.7);const V=polys([Q(.1,.09,.52,.25)]);fill(V,SKY);ink(V,w*.7);
  const o=u=>{const k=lerp(a,b,u);return[PX(k,s)-s*30*k,PY(k,h*.235)]};const A=polys([[q(.06,.3),q(.56,.3),o(.58),o(.04)]]);fill(A,i%2?C.tom:C.tealL);ink(A,w*.8);
  S2(poly([q(-.02,1),q(1.02,1),q(1.02,1.045),q(-.02,1.045)],820+i,.3),TC,w*.9)});
 /* lamps, both sides */
 for(const k of[.24,.38,.6,.92])for(const s of[-1,1]){const x=s*170*k,y=PY(k,0),H=236*k;at(x,y,0,()=>{ink(segs([[0,0,0,-H]]),15*k);ink(segs([[0,0,0,-H]]),6*k,C.teal);G(()=>{ctx.globalAlpha*=.5;fill(dots([[0,-H-16*k,38*k]]),GLOW)});const L=polys([[[-12*k,-H],[12*k,-H],[19*k,-H-34*k],[-19*k,-H-34*k]]]);fill(L,C.yel);ink(L,Math.max(2.5,5.5*k));ink(segs([[-20*k,-H-36*k,0,-H-52*k,20*k,-H-36*k]]),Math.max(3,8*k))})}
 /* a cat crosses, unhurried */
 at(4+Math.sin(T*.5)*16,-26,0,()=>{const w=Math.sin(T*7)*4;const c=un(ell(0,-20,23,11,830,.4),dots([[-26,-31,11]]),polys([[[-36,-34],[-35,-50],[-26,-41]],[[-26,-41],[-18,-50],[-16,-34]]]));ink(segs([[-14,-14,-14-w,0],[-7,-14,-7+w,0],[12,-14,12-w,0],[18,-14,18+w,0]]),6);ink(curve([[20,-24],[34,-34],[32,-56],[40,-62]],831,.3),7);fill(c,C.ink);fill(dots([[-31,-32,2.6],[-23,-32,2.6]]),C.green)})}};

PROPS['stationclock']={w:496,h:440,d(){
 /* canopy with a valance on an iron post */
 limb([[212,-50],[212,-392]],13,C.tealD,841);limb([[212,-300],[196,-350],[150,-384]],8,C.tealD,842,9);S2(box(192,-76,232,-50,843),C.tealD,5);
 /* the train slides its nose in */
 const N=poly([[-240,-40],[-240,-256],[-86,-256],[-34,-240],[8,-176],[34,-118],[40,-84],[28,-40]],844,.7);
 sh(N,WHT,6,()=>{fill(polys([[[-250,-106],[60,-106],[60,-80],[-250,-80]]]),C.tom);fill(polys([[[-250,-80],[60,-80],[60,-30],[-250,-30]]]),C.blueD);fill(polys([[[-250,-262],[-20,-262],[-34,-238],[-250,-238]]]),C.blueL)});speck(N,.1);
 const g=poly([[-84,-226],[-46,-226],[-12,-172],[2,-146],[-84,-146]],845,.4);sh(g,DK,5,()=>fill(polys([[[-70,-140],[-40,-232],[-24,-232],[-54,-140]]]),C.blueD),2,-2);
 const w=rects([[-228,-216,44,56],[-170,-216,44,56]],7);fill(w,GLOW);ink(w,5);S2(dots([[16,-120,11]]),C.yel,5);ink(segs([[-104,-234,-104,-46]]),4,C.blue);
 /* somebody looks out, already late */
 at(-148,-160,0,()=>{fill(dots([[0,-22,13]]),SK);fill(rects([[-18,-9,36,9]],4),C.tom);ink(dots([[0,-22,13]]),3.5);fill(polys([[[-14,-24],[-12,-37],[12,-37],[14,-24]]]),C.wood);dotface(0,-19,.8)});
 /* roof edge */
 shape(poly([[-242,-384],[-242,-432],[242,-432],[242,-384]],846,.6),C.tealL,6);const v=polys(row(16,i=>[[-240+i*30,-386],[-210+i*30,-386],[-213+i*30,-362],[-225+i*30,-352],[-237+i*30,-362]]));fill(v,C.cream);G(()=>{ctx.translate(2,-1);ink(v,4.5)});ink(segs([[-236,-410,238,-410]]),5,C.teal);
 /* platform */
 shape(poly([[-242,0],[-242,-54],[242,-54],[242,0]],847,.6),C.blueL,6);fill(rects([[-240,-53,480,13]]),C.yel);ink(segs([[-240,-39,240,-39]]),4);ink(segs(row(7,i=>[-196+i*66,-36,-196+i*66,-3])),3.5,C.blue);
 /* the clock */
 ink(segs([[118,-350,118,-330]]),15);S2(dots([[118,-226,106]]),C.tealD,6);S2(dots([[118,-226,89]]),WHT,5);
 ink(segs(row(12,i=>{const a=i*Math.PI/6,r=i%3?72:64;return[118+Math.cos(a)*r,-226+Math.sin(a)*r,118+Math.cos(a)*78,-226+Math.sin(a)*78]})),7);
 const hd=(a,r,w,c=C.ink)=>ink(segs([[118-Math.sin(a)*10,-226+Math.cos(a)*10,118+Math.sin(a)*r,-226-Math.cos(a)*r]]),w,c);hd(-1.02,42,12);hd(1.05,62,8);hd(Math.floor(T)*Math.PI/30+3.6,64,4,C.tom);fill(dots([[118,-226,9]]),C.tom);
 /* a suitcase waits */
 G(()=>{ctx.translate(118,-14);const h=rr(-14,-74,28,20,7);ink(h,8);shape(rr(-38,-60,76,56,9),C.crust,5,2,-2);ink(segs([[-20,-58,-20,-8],[20,-58,20,-8]]),6,C.wood);fill(ell(2,-32,11,9,848,.3),C.tom)})}};

const heap=(x,y,n,rows,r,c,id,hi=C.cream,sq=.86)=>{for(let j=rows-1;j>=0;j--){const m=n-j,P=dots(row(m,i=>[x+(i-(m-1)/2)*r*1.9,y-j*r*1.45,r]));fill(P,c);ink(P,4);fill(dots(row(m,i=>[x+(i-(m-1)/2)*r*1.9-r*.35,y-j*r*1.45-r*.4,r*.2])),hi)}};
PROPS['marketstall']={w:480,h:440,d(){
 fill(polys([[[-196,-330],[196,-330],[196,-190],[-196,-190]]]),C.maroon);
 for(const s of[-1,1])limb([[s*202,-20],[s*202,-340]],13,C.wood,851+s);
 /* hanging things: bananas and a scale */
 ink(segs([[-120,-330,-120,-296],[118,-330,118,-292]]),5,C.cream);
 {const B=[[[-124,-298],[-154,-276],[-160,-244],[-150,-222]],[[-121,-298],[-134,-268],[-130,-236],[-116,-216]],[[-117,-298],[-104,-272],[-94,-244],[-76,-230]],[[-114,-300],[-86,-290],[-68,-270],[-58,-250]]];for(const b of B){const P=curve(b,853,.4);G(()=>{ctx.translate(2,-2);ink(P,27)});ink(P,18,C.yel);ink(curve([b[2],b[3]].map(q=>[q[0]-3,q[1]]),854,.2),3.5,C.wall2)}fill(dots([[-150,-222,5],[-116,-216,5],[-76,-230,5],[-58,-250,5]]),C.ink);S2(rr(-130,-312,22,20,6),C.wood,4.5)}
 S2(dots([[118,-292,20]]),C.cream,5);ink(segs([[118,-292,127,-303]]),5,C.tom);ink(segs([[118,-272,82,-240],[118,-272,154,-240]]),4,C.cream);S2(poly([[74,-242],[162,-242],[146,-222],[90,-222]],855,.4),SD,5);
 /* upper row of crates */
 heap(-140,-184,4,2,16,C.tom,860);heap(-46,-184,4,2,16,OR,861);heap(48,-184,4,2,16,C.yel,862,WHT);heap(142,-184,4,2,16,GR,863);
 const cr=[[-188,-178,92,44],[-94,-178,92,44],[0,-178,92,44],[94,-178,92,44]],P=rects(cr);fill(P,C.crust);ink(segs(cr.map(([x,y])=>[x+4,y+22,x+88,y+22])),4,C.wood);G(()=>{ctx.translate(2,-2);ink(P,5)});
 /* lower row: grapes, strawberries, melons */
 const gr=(x,y,c)=>{const l=[];for(let j=0;j<4;j++)for(let i=0;i<4-j;i++)l.push([x-24+i*16+j*8,y+j*12,9.5]);const Q=dots(l);G(()=>{ctx.translate(2,-1);ink(Q,8)});fill(Q,c);fill(dots(l.map(([a,b])=>[a-3,b-3,2.2])),C.cream)};
 const base=box(-216,-134,216,0,864);sh(base,C.crust,6,()=>{ink(segs([[-220,-90,220,-90],[-220,-46,220,-46]]),5,C.wood)});
 const tr=box(-204,-124,204,-96,865);S2(tr,C.wood,5);
 S2(ell(-138,-54,58,48,866,.6),LF,6);G(()=>{ctx.clip(ell(-138,-54,58,48,866,.6));ink(cs([[[-166,-106],[-180,-54],[-166,0]],[[-138,-106],[-140,-54],[-138,0]],[[-110,-106],[-96,-54],[-110,0]]],867),9,LD)});
 const ml=new Path2D();ml.moveTo(-74,-60);ml.arc(-18,-60,56,0,Math.PI);ml.closePath();shape(ml,LF,6,2,-2);const m2=new Path2D();m2.moveTo(-62,-60);m2.arc(-18,-60,44,0,Math.PI);m2.closePath();fill(m2,C.cream);const m3=new Path2D();m3.moveTo(-57,-61);m3.arc(-18,-61,39,0,Math.PI);m3.closePath();fill(m3,C.tom);fill(dots([[-38,-48,3.5],[-18,-42,3.5],[2,-48,3.5],[-28,-32,3.5],[-8,-32,3.5]]),C.ink);
 S2(poly([[62,-4],[52,-66],[190,-66],[180,-4]],869,.5),'#CF9458',5);
 heap(121,-66,5,2,14,C.pink,870);ink(segs([[56,-46,186,-46],[60,-26,184,-26]]),4,C.wood);
 gr(-60,-122,'#7A3B6B');gr(24,-122,C.green);
 /* awning */
 awning(-236,236,-432,88,9,LF,WHT,.86,6)}};

/* ===================== BUILDINGS ===================== */
const euro=(x,y,r)=>{S2(dots([[x,y,r]]),C.yel,6);ink(dots([[x,y,r*.78]]),4,C.wall2);if(RU())ink(rubP(x+r*.06,y,r*.5),r*.15);else{const P=new Path2D();P.arc(x+r*.08,y,r*.42,.85,-.85);ink(P,r*.2);ink(segs([[x-r*.58,y-r*.13,x+r*.12,y-r*.13],[x-r*.58,y+r*.13,x+r*.06,y+r*.13]]),r*.13)}ink(cs([[[x-r*.62,y-r*.62],[x-r*.4,y-r*.78]]],871,.2),5,WHT)};
PROPS['bank']={w:492,h:442,d(){
 shape(box(-196,-290,196,-40,872),C.blue,6);
 /* door like a safe */
 const D=box(-54,-214,54,-52,873);S2(box(-66,-228,66,-52,874),C.cream,6);S2(D,C.tealL,5);ink(segs([[0,-212,0,-54]]),5);fill(rects([[-42,-200,32,50],[10,-200,32,50],[-42,-92,32,30],[10,-92,32,30]]),C.teal);
 at(0,-122,T*.25,()=>{S2(dots([[0,0,25]]),C.yel,5);ink(segs(row(3,i=>{const a=i*Math.PI/3;return[Math.cos(a)*30,Math.sin(a)*30,-Math.cos(a)*30,-Math.sin(a)*30]})),6);fill(dots([[0,0,8]]),C.tom)});
 /* columns */
 const X=[-174,-104,104,174];for(const x of X){const P=box(x-21,-270,x+21,-50,875+x,.4);sh(P,WHT,6,()=>{fill(rects([[x+7,-280,20,240]]),C.blueL);ink(segs([[x-9,-262,x-9,-58],[x+1,-262,x+1,-58]]),4,C.blueL)},3,-2)}
 const cap=rects([...X.map(x=>[x-31,-284,62,20]),...X.map(x=>[x-31,-64,62,16])],4);fill(cap,WHT);G(()=>{ctx.translate(2,-2);ink(cap,5)});
 /* beam and pediment */
 shape(box(-222,-318,222,-282,880),WHT,6);ink(segs([[-214,-292,218,-292]]),4,C.blueL);const tr=poly([[-236,-316],[0,-434],[236,-316]],881,.7);shape(tr,WHT,6);fill(polys([[[-168,-330],[0,-414],[168,-330]]]),C.blueL);
 for(const s of[-1,1])ink(curve([[s*62,-336],[s*88,-344],[s*112,-336]],882+s,.3),6,C.blueD);
 euro(0,-352,62);
 /* steps */
 for(const [w,y] of[[208,-36],[224,-18],[240,0]])shape(box(-w,y-20,w,y,884+w),C.cream,6);
 /* pigeon with savings */
 at(186,-342,0,()=>{const b=Math.max(0,Math.sin(T*2.1)-.6)*8;S2(blob([[-22,-16],[-10,-30],[10,-24],[34,-14],[14,-4],[-10,-4]],888,.3),C.blueD,4.5);S2(dots([[-20,-32+b,10]]),C.blueD,4.5);fill(polys([[[-29,-34+b],[-40,-29+b],[-28,-27+b]]]),OR);fill(dots([[-22,-34+b,2.6]]),WHT)})}};

PROPS['hotelb']={w:336,h:518,d(){
 /* HOTEL on the roof */
 ink(segs([[-110,-400,-110,-430],[110,-400,110,-430],[-40,-400,-40,-430],[40,-400,40,-430]]),7);
 shape(box(-158,-512,158,-420,890),C.tealD,7);txt('HOTEL',2,-442,76,C.yel,272);
 const bl=[];for(let i=0;i<14;i++)for(const y of[-501,-431])bl.push([-146+i*22.6,y,4.6]);const k=Math.floor(T*3)%2;fill(dots(bl.filter((_,i)=>(i>>1)%2===k)),WHT);fill(dots(bl.filter((_,i)=>(i>>1)%2!==k)),C.tom);
 /* facade */
 shape(box(-148,-398,148,0,891),C.pink,6);S2(box(-162,-408,162,-388,892),WHT,6);S2(box(-154,-134,154,-120,893),WHT,5);
 const w=[];for(let j=0;j<4;j++)for(let i=0;i<4;i++)w.push([-128+i*70,-374+j*61,46,42]);const F=rects(w);ink(F,13,WHT);fill(F,C.tealD);const L=[1,3,4,10,13,15].map(i=>w[i]);fill(rects(L),GLOW);
 fill(polys(w.flatMap(([x,y,a,b])=>[[[x,y],[x+16,y],[x+5,y+b],[x,y+b]],[[x+a,y],[x+a-16,y],[x+a-5,y+b],[x+a,y+b]]])),C.tom);ink(F,4.5);
 /* a guest is asleep already, another has only just arrived */
 at(-35,-333,0,()=>{fill(dots([[0,-13,10]]),SK);fill(polys([[[-10,-16],[3,-31],[10,-15]]]),C.blue);ink(polys([[[-10,-16],[3,-31],[10,-15]]]),3);ink(segs([[-6,-11,-2,-11],[3,-11,7,-11]]),2.5)});
 const b=rects(w.map(([x,y])=>[x-5,y+38,56,7]));fill(b,C.cream);ink(b,4);
 /* entrance: revolving door, awning, carpet, bay trees */
 S2(box(-64,-104,64,0,894),C.cream,5);const g=rects([[-52,-96,104,96]]);fill(g,GLOW);const a=Math.sin(T*.9)*18;ink(segs([[0,-96,0,0],[-26+a,-94,-26+a,-2],[26+a,-94,26+a,-2]]),5,C.teal);ink(g,5);
 awning(-92,92,-150,40,7,C.tom,WHT,.86,5.5);
 shape(poly([[-46,-5],[46,-5],[66,6],[-66,6]],895,.4),C.tom,5,2,-2);
 for(const x of[-112,112]){ink(segs([[x,-30,x,-60]]),8,C.wood);S2(dots([[x,-72,24]]),LF,5);ink(cs([[[x-12,-78],[x-4,-72],[x+4,-78]],[[x-2,-62],[x+6,-57],[x+13,-63]]],896+x),4,GR);S2(poly([[x-19,-34],[x+19,-34],[x+14,0],[x-14,0]],897+x,.4),C.cream,5)}}};

PROPS['flats']={w:414,h:500,d(){
 S2(box(96,-486,126,-440,900),WHT,5);S2(box(90,-494,132,-482,901),TC,5);ink(segs([[-110,-440,-110,-484],[-132,-480,-88,-480],[-126,-468,-94,-468]]),5);
 const W=box(-178,-424,178,0,902);sh(W,OC,6,()=>{fill(rects([[-190,-72,380,76]]),C.wall2);fill(rects([[-190,-80,380,9],...row(4,i=>[-190,-164+3-i*84+84-84,380,0])]),C.cream)});speck(W,.08);
 const R=poly([[-168,-462],[168,-462],[200,-418],[-200,-418]],903,.6);sh(R,TC,6,()=>ink(segs(row(15,i=>[-154+i*22,-466,-182+i*26,-414])),4,TCD));
 /* four floors of windows with green shutters, some still shut */
 const w=[],sh1=[],shut=[];for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=-135+i*90,y=-404+j*82,c=[2,7,12].includes(j*4+i);if(c)shut.push([x-19,y,18,56],[x+1,y,18,56]);else{w.push([x-16,y,32,56]);sh1.push([x-37,y-2,19,60],[x+18,y-2,19,60])}}
 const P=rects(w);fill(P,C.tealD);fill(rects([w[1],w[6],w[9]]),GLOW);ink(P,4);ink(segs(w.map(([x,y,a,b])=>[x+a/2,y,x+a/2,y+b])),3.5,C.cream);
 const Q=rects([...sh1,...shut]);fill(Q,LF);ink(segs([...sh1,...shut].flatMap(([x,y,a,b])=>row(5,k=>[x+4,y+10+k*10,x+a-4,y+10+k*10]))),3,LD);ink(Q,4);
 fill(rects(row(4,j=>0).flatMap((_,j)=>row(4,i=>[-155+i*90,-346+j*82,40,6]))),C.cream);ink(rects(row(4,j=>0).flatMap((_,j)=>row(4,i=>[-155+i*90,-346+j*82,40,6]))),3);
 /* balconies with pots */
 for(const [i,j] of[[0,1],[3,2]]){const x=-135+i*90,y=-346+j*82;fill(dots([[x-22,y-32,9],[x-8,y-36,10],[x+20,y-33,9]]),GR);fill(dots([[x-22,y-38,4.5],[x-6,y-42,4.5],[x+22,y-39,4.5]]),C.tom);const b=segs([[x-38,y-26,x+38,y-26],...row(8,k=>[x-36+k*10.3,y-26,x-36+k*10.3,y+4])]);ink(b,4.5);S2(box(x-42,y+2,x+42,y+10,905+i),C.cream,4)}
 /* washing */
 ink(curve([[-26,-306],[45,-298],[116,-306]],906,.3),3.5);const v=Math.sin(T*2)*2;S2(poly([[-14,-303],[10,-301],[8+v,-270],[-14+v,-270]],907,.4),WHT,4);S2(poly([[22,-300],[52,-299],[50+v,-280],[40+v,-280],[38+v,-262],[24+v,-262]],908,.4),C.tom,4);S2(poly([[66,-300],[74,-300],[74+v,-276],[82+v,-270],[66+v,-268]],909,.4),C.blue,4);S2(poly([[88,-301],[96,-302],[96+v,-278],[104+v,-272],[88+v,-270]],910,.4),C.blue,4);
 /* front door and a shop shutter */
 S2(arch(0,0,58,62),C.cream,5);const d=arch(0,0,42,54);fill(d,C.tealD);ink(d,4.5);ink(segs([[0,-52,0,0]]),4);fill(dots([[-6,-24,3],[6,-24,3]]),C.yel);
 for(const x of[-122,112]){const q=rects([[x-36,-54,72,54]]);fill(q,x<0?SKY:SD);if(x>0)ink(segs(row(5,k=>[x-34,-44+k*10,x+34,-44+k*10])),3,C.blueD);else{fill(polys([[[x-30,0],[x-10,-54],[x+6,-54],[x-14,0]]]),WHT);S2(poly([[x-44,-54],[x+44,-54],[x+50,-36],[x-50,-36]],912,.3),C.tom,4.5)}ink(q,4.5)}
 /* granny lowers the basket for the bread */
 at(-45,-104,0,()=>{const y=42+Math.sin(T*.8)*12;ink(segs([[0,-14,0,y-8],[-12,y,0,y-12,12,y]]),3);S2(poly([[-15,y],[15,y],[11,y+20],[-11,y+20]],911,.3),C.crust,4);ink(segs([[-11,y+9,11,y+9]]),3,C.wood);fill(rects([[-15,-22,30,14]],5),C.blue);fill(dots([[0,-33,11]]),SK);const h=new Path2D();h.arc(0,-35,12,Math.PI,0);h.closePath();fill(h,WHT);fill(dots([[0,-49,6]]),WHT);ink(un(h,dots([[0,-49,6]])),3);dotface(0,-31,.8);ink(segs([[-15,-10,15,-10]]),4)});
 ink(segs([[-196,0,196,0]]),7)}};

PROPS['flatcut']={w:482,h:370,d(){
 /* neighbours above and below, cut away */
 const cut=box(-226,-346,226,-10,920);
 shape(poly([[-232,-360],[-190,-352],[-150,-362],[-100,-353],[-40,-364],[20,-354],[80,-363],[140,-352],[190,-362],[232,-354],[232,0],[-232,0]],921,.6),TC,6);
 ink(segs([...row(2,j=>0).flatMap((_,j)=>row(9,i=>[-212+i*52+j*26,-352+j*14,-212+i*52+j*26,-340+j*14])),[-228,-338,228,-338],[-228,-14,228,-14]]),4,TCD);
 const L=rects([[-208,-314,204,276]]),R=rects([[14,-314,194,276]]);
 /* bedroom */
 fill(L,C.aqua);G(()=>{ctx.clip(L);fill(rects(row(9,i=>[-200+i*24,-320,8,250])),'#D3ECE5');fill(rects([[-210,-66,210,30]]),C.wood);
  const w=rects([[-150,-284,64,74]]);S2(rects([[-157,-291,78,88]]),WHT,5);fill(w,C.blueD);fill(dots([[-112,-258,14]]),C.yel);ink(segs([[-118,-284,-118,-210]]),5,WHT);ink(w,4);
  /* bed with somebody in it */
  S2(box(-204,-142,-190,-50,922),C.wood,5);S2(box(-32,-108,-18,-50,923),C.wood,5);S2(box(-194,-92,-26,-58,924),WHT,5);S2(rr(-190,-116,50,28,10),C.cream,5);
  const br=Math.sin(T*1.6)*3;fill(dots([[-156,-118,16]]),SK);ink(dots([[-156,-118,16]]),4);fill(blob([[-172,-120],[-168,-136],[-152,-138],[-142,-126],[-156,-128]],925,.3),C.ink);ink(segs([[-159,-114,-152,-114],[-149,-114,-144,-114]]),3);
  S2(blob([[-144,-70],[-140,-114-br],[-100,-122-br],[-50,-108],[-26,-98],[-26,-66]],926,.5),C.tom,5);fill(dots([[-112,-96,7],[-80,-92,7],[-50,-84,6],[-96,-76,6]]),C.yel)});
 /* living room */
 fill(R,C.yel);G(()=>{ctx.clip(R);fill(dots(row(5,j=>0).flatMap((_,j)=>row(7,i=>[26+i*30+(j%2)*15,-296+j*40,4.5]))),C.wall2);fill(rects([[14,-66,200,30]]),C.crust);
  ink(segs([[104,-314,104,-284]]),4);S2(poly([[92,-284],[116,-284],[134,-258],[74,-258]],927,.4),C.tom,5);
  S2(box(130,-248,192,-200,928),WHT,5);fill(polys([[[136,-206],[152,-230],[162,-216],[170,-224],[186,-206]]]),LF);
  /* sofa */
  S2(rr(32,-134,126,70,16),C.tealL,5);S2(rr(44,-96,102,34,8),C.teal,5);S2(rr(22,-110,26,58,11),C.tealL,5);S2(rr(142,-110,26,58,11),C.tealL,5);
  /* the cat has the whole sofa */
  S2(blob([[66,-98],[72,-116],[98,-120],[122,-112],[124,-98]],929,.4),C.ink,3);fill(un(dots([[70,-112,10]]),polys([[[60,-116],[62,-130],[70,-120]],[[70,-121],[78,-130],[80,-114]]])),C.ink);ink(cs([[[122,-100],[134,-98],[134,-84]]],930),6);ink(segs([[64,-111,68,-111],[73,-111,77,-111]]),2.5,C.green);
  /* plant */
  ink(cs([[[188,-80],[184,-110],[172,-128]],[[188,-80],[190,-118],[188,-144]],[[188,-80],[194,-108],[206,-122]]],931),8,LF);S2(poly([[172,-82],[204,-82],[200,-52],[176,-52]],932,.4),C.tom,5)});
 G(()=>{ctx.translate(2,-2);ink(L,6);ink(R,6)});
 /* open doorway between the two rooms */
 const D=rects([[-6,-184,22,142]]);fill(D,'#F7E3AE');fill(rects([[-6,-66,22,26]]),C.wood);S2(rects([[-12,-192,34,10]]),WHT,4);ink(segs([[-6,-184,-6,-40],[16,-184,16,-40]]),4)}};

/* ===================== ROOMS AND FRONTS ===================== */
PROPS['office']={w:480,h:420,d(){
 const y=-178;
 /* leaning tower of files */
 let sx=0;const F=[[C.tom,24],[C.cream,18],[C.tealL,26],[C.yel,20],[C.blue,24],[C.cream,16],[C.pink,24],[C.tealL,18],[C.tom,22]];let fy=y;F.forEach(([c,h],i)=>{const w=50+hash(i,4)*10,x=-162+(hash(i,7)-.5)*18+i*1.6+Math.sin(T*1.4)*i*.45;S2(poly([[x-w,fy],[x+w,fy],[x+w+1,fy-h],[x-w+1,fy-h]],940+i,.6),c,5);if(c===C.cream)ink(segs([[x-w+8,fy-h/2,x+w-8,fy-h/2]]),3,C.blue);else fill(rects([[x-14,fy-h*.72,30,h*.42]]),WHT);fy-=h});
 S2(rr(-196,fy-24,34,24,6),C.yel,5);{const h=new Path2D();h.arc(-196,fy-13,8,Math.PI*.5,Math.PI*1.5);ink(h,5)}ink(cs([[[-186,fy-32],[-190,fy-42],[-184,fy-50]],[[-174,fy-32],[-178,fy-42],[-172,fy-50]]],952),4,WHT);
 /* computer */
 S2(poly([[2,y],[62,y],[52,y-34],[12,y-34]],953,.4),SD,5);S2(box(-10,y-10,74,y,954),SD,5);shape(rr(-74,y-176,212,146,13),C.cream,6);const q=rr(-60,y-162,184,116,6);sh(q,C.tealL,5,()=>{fill(rects([[-44,y-146,70,48],[36,y-146,74,10],[36,y-128,56,10],[-44,y-86,154,10],[-44,y-68,104,10]],3),C.aqua);fill(polys([[[-38,y-102],[-22,y-126],[-6,y-112],[18,y-140],[18,y-102]]]),C.tom)},2,-2);
 fill(rects([[102,y-190,28,28]]),C.yel);fill(rects([[-82,y-116,24,24]]),C.pink);ink(rects([[102,y-190,28,28],[-82,y-116,24,24]]),3.5);ink(segs([[107,y-180,124,y-180],[107,y-172,119,y-172]]),2.5);
 /* desk lamp */
 S2(dots([[150,y-112,17]]),GLOW,5);
 ink(segs([[204,y-8,214,y-92,166,y-158]]),13);ink(segs([[204,y-8,214,y-92,166,y-158]]),5,C.tom);fill(dots([[214,y-92,9]]),C.ink);S2(poly([[178,y-10],[230,y-10],[232,y],[176,y]],955,.4),C.tom,5);S2(poly([[156,y-176],[178,y-162],[186,y-108],[118,y-124]],956,.5),C.tom,5.5);
 /* keyboard, mouse */
 /* desk */
 for(const [x0,x1] of[[-218,-96],[182,212]])shape(box(x0,y+18,x1,0,957+x0),C.crust,6);
 shape(box(-92,y+20,184,-96,959),C.wood,5);
 const d=rects([[-206,y+34,98,40],[-206,y+80,98,40],[-206,y+126,98,40]],3);fill(d,'#DB8E45');ink(d,4.5);fill(dots([[-157,y+54,7],[-157,y+100,7],[-157,y+146,7]]),C.yel);
 shape(box(-234,y,234,y+22,960),C.crust,6);
 /* the chair turns a little, nobody is in it */
 const t=Math.sin(T*.8)*4;ink(segs([[60,-62,60,-24],[60,-24,16,-8],[60,-24,104,-8],[60,-24,60,-8]]),12);fill(dots([[14,-7,9],[60,-7,9],[106,-7,9]]),C.ink);ink(segs([[60,-62,60,-28]]),4,SD);
 S2(rr(8,-88,106,26,12),C.teal,6);ink(segs([[60,-88,60,-104]]),12);S2(blob([[6+t,-108],[2+t,-150],[14+t,-196],[60+t,-204],[106+t,-196],[118+t,-150],[114+t,-108],[60+t,-100]],961,.7),C.tealL,6);ink(cs([[[24+t,-128],[60+t,-122],[96+t,-128]],[[24+t,-172],[60+t,-178],[96+t,-172]]],962),4,C.tealD)}};

PROPS['bathroom']={w:488,h:436,d(){
 const W=box(-222,-428,222,-70,970);sh(W,C.aqua,6,()=>{fill(rects([[-230,-250,460,190]]),'#8FCBC2');ink(segs([...row(8,i=>[-184+i*52,-250,-184+i*52,-60]),...row(4,j=>[-230,-206+j*46,230,-206+j*46])]),4,C.aqua);fill(rects([[-230,-262,460,14]]),C.tealL)});
 const Fl=poly([[-222,-70],[222,-70],[238,0],[-238,0]],971,.5);sh(Fl,WHT,6,()=>{const l=[];for(let j=0;j<3;j++)for(let i=0;i<12;i++)if((i+j)%2){const a=u=>(u-6)*(37+j*1.4),b=u=>(u-6)*(37+(j+1)*1.4);l.push([[a(i),-70+j*24],[a(i+1),-70+j*24],[b(i+1),-46+j*24],[b(i),-46+j*24]])}fill(polys(l),C.tealD)});
 /* mirror with a shine, shelf */
 S2(ell(112,-336,68,76,972,.6),C.yel,6);const m=ell(112,-336,54,62,973,.4);sh(m,SKY,4.5,()=>fill(polys([[[60,-300],[130,-410],[154,-410],[84,-290]],[[98,-280],[170,-390],[178,-376],[112,-272]]]),WHT),2,-2);
 /* washbasin */
 S2(poly([[92,-160],[134,-160],[142,-34],[84,-34]],974,.4),C.cream,6);S2(rr(74,-42,78,16,6),C.cream,5);
 limb([[112,-206],[112,-236],[92,-240],[84,-226]],9,SD,975,10);S2(rr(118,-218,24,10,4),C.tom,4);
 const dr=(T*.9)%1;if(dr<.5)fill(dots([[84,-220+dr*40,4.5]]),C.blueD);
 shape(blob([[14,-204],[22,-172],[60,-144],[112,-138],[164,-144],[202,-172],[210,-204],[112,-206]],976,.5),WHT,6);shape(rr(6,-216,212,22,10),WHT,6);
 /* duck off duty */
 at(184,-216,0,()=>{S2(blob([[-22,-10],[-18,-22],[-6,-20],[14,-26],[22,-20],[16,-4],[0,0],[-16,-2]],977,.3),C.yel,4.5);S2(dots([[-9,-30,12]]),C.yel,4.5);S2(poly([[-20,-32],[-33,-28],[-20,-24]],978,.2),OR,3.5);fill(dots([[-11,-33,2.6]]),C.ink)});
 /* toothbrushes in a glass */
 ink(segs([[34,-226,24,-262],[44,-226,52,-264]]),9);ink(segs([[34,-226,24,-262]]),4,C.tom);ink(segs([[44,-226,52,-264]]),4,C.yel);S2(poly([[24,-240],[54,-240],[50,-216],[28,-216]],979,.3),SKY,4.5);
 /* toilet, side view */
 S2(poly([[-150,-24],[-140,-86],[-60,-86],[-78,-24]],980,.5),WHT,6);S2(rr(-160,-32,96,18,7),WHT,5.5);
 shape(poly([[-206,-250],[-140,-250],[-144,-140],[-202,-140]],981,.5),WHT,6);shape(rr(-212,-266,80,20,7),WHT,6);S2(rr(-182,-278,22,12,4),C.yel,4.5);
 S2(blob([[-148,-148],[-152,-190],[-140,-240],[-126,-246],[-122,-220],[-130,-150]],982,.4),C.wood,5.5);
 shape(blob([[-196,-142],[-190,-104],[-140,-70],[-82,-76],[-42,-106],[-30,-142],[-110,-146]],983,.5),WHT,6);shape(rr(-150,-158,128,19,9),C.wood,6);
 /* paper: the end is near */
 at(-52,-226,0,()=>{S2(rr(-24,-18,48,36,8),WHT,5);fill(ell(-18,0,6,13,984,.2),C.crust);const s=Math.sin(T*1.8)*2;S2(poly([[4,14],[24,14],[25+s,56],[5+s,53]],985,.4),WHT,4.5);ink(segs([[-34,-26,34,-26,34,0,26,0]]),5,C.ink)});}};

const hand4=(x,y,id)=>{ // a fist round a vertical bar, seen from outside
 const P=rects(row(4,i=>[x-22+(i===0||i===3?3:0),y-40+i*20,44-(i===0||i===3?5:0),21]),10);G(()=>{ctx.translate(2,-2);ink(P,10)});fill(P,SK);ink(segs(row(3,i=>[x-14,y-20+i*20,x+18,y-20+i*20])),3.5,SKD)};
PROPS['prison']={w:420,h:420,d(){
 const W=poly([[-200,0],[-200,-400],[-160,-412],[-60,-404],[60,-412],[150,-403],[200,-410],[200,0]],990,.8);
 sh(W,STD,7,()=>{const a=[],b=[];for(let j=0;j<8;j++){let x=-214-hash(j,1)*50;let i=0;while(x<210){const w=62+hash(j*9+i,2)*46;(hash(j*5+i,6)>.6?a:b).push([x+3,-412+j*52+3,w-6,46]);x+=w;i++}}fill(rects(b,10),ST);fill(rects(a,10),C.blueL);ink(rects([...a,...b],10),3.5)});speck(W,.16);
 /* window */
 S2(box(-134,-342,134,-112,991),C.blueL,6);const g=rects([[-110,-318,220,186]]);sh(g,C.ink,6,()=>{
  /* two eyes that count the days */
  const b=blinkAt(T,991),e=dots([[-37,-262,25],[37,-262,25]]);fill(e,C.cream);const X=Math.sin(T*.7)*6+5;fill(dots([[-37+X,-256,12],[37+X,-256,12]]),C.ink);fill(dots([[-41+X,-261,4],[33+X,-261,4]]),WHT);G(()=>{ctx.clip(e);fill(rects([[-70,-290,140,16+b*46]]),SKD)});ink(segs([[-62,-274+b*46,-14,-274+b*46],[14,-274+b*46,62,-274+b*46]]),5);ink(cs([[[-62,-294],[-40,-300],[-22,-310]],[[22,-310],[40,-300],[62,-294]]],992),8,SKD);
  for(const s of[-1,1]){const A=poly([[s*82-23,-168],[s*82+23,-168],[s*66+34,-112],[s*66-34,-112]],993+s,.4);fill(A,C.cream);G(()=>{ctx.clip(A);fill(rects([[-120,-162,240,12],[-120,-138,240,12]]),C.blueD)})}},2,-2);
 const br=segs([-82,0,82].map(x=>[x,-322,x,-128]));G(()=>{ctx.translate(2,-1);ink(br,22)});ink(br,12,SD);
 G(()=>{ctx.translate(2,-1);ink(segs([[-110,-318,110,-318]]),6)});
 hand4(-82,-198,994);hand4(82,-198,995);
 shape(box(-148,-134,148,-106,996),C.cream,6);
 /* a free bird on the sill */
 at(26,-134,0,()=>{const h=Math.abs(Math.sin(T*2.2))>.95?-3:0;ink(segs([[-4,-8,-5,0],[6,-8,7,0]]),4);S2(blob([[-20,-20+h],[-6,-34+h],[14,-24],[36,-24],[16,-6],[-6,-4]],997,.3),C.tom,4.5);S2(dots([[-15,-34+h,13]]),C.tom,4.5);S2(poly([[-27,-36+h],[-40,-31+h],[-26,-28+h]],998,.2),C.yel,3.5);fill(dots([[-18,-37+h,3]]),C.ink)});
 /* weeds */
 ink(cs([[[-168,-2],[-172,-22],[-184,-34]],[[-164,-2],[-162,-28],[-156,-40]],[[-160,-2],[-150,-18],[-142,-22]],[[150,-2],[146,-20],[136,-28]],[[154,-2],[158,-24],[168,-32]]],999),7,LF)}};

PROPS['cinema']={w:486,h:468,d(){
 /* crown with an old film camera */
 shape(box(-150,-392,150,-300,1001),C.tealL,6);shape(poly([[-104,-300],[-104,-440],[-74,-462],[74,-462],[104,-440],[104,-300]],1002,.6),C.tom,6);
 at(-6,-372,0,()=>{const r=T*1.2,R=(x,y,q)=>{S2(dots([[x,y,q]]),C.yel,5);fill(dots(row(4,i=>[x+Math.cos(r+i*1.571)*q*.52,y+Math.sin(r+i*1.571)*q*.52,q*.2])),C.ink)};R(-32,-38,29);R(26,-34,23);S2(rr(-56,-12,96,54,8),C.yel,5);S2(poly([[42,8],[72,-8],[72,38],[42,24]],1003,.3),C.yel,5);fill(rects([[-42,4,40,12]],4),C.tomD)});
 /* facade */
 shape(box(-206,-300,206,0,1004),C.maroon,6);
 /* doors full of light */
 const D=rects([[-72,-168,144,168]]);S2(box(-86,-184,86,0,1005),C.yel,5);fill(D,GLOW);fill(rects([[-60,-156,54,100],[6,-156,54,100],[-60,-44,54,34],[6,-44,54,34]]),C.tom);ink(rects([[-60,-156,54,100],[6,-156,54,100]]),4);fill(rects([[-52,-148,38,84],[14,-148,38,84]]),WHT);ink(segs([[0,-168,0,0]]),5);ink(D,5);ink(segs([[-12,-60,-12,-38],[12,-60,12,-38]]),6,C.ink);
 /* posters: a monster film and a love film */
 for(const s of[-1,1]){const x=s*146;S2(box(x-48,-180,x+48,-44,1007+s),C.yel,5);const q=rects([[x-39,-171,78,118]]);G(()=>{ctx.clip(q);
   if(s<0){fill(q,C.blueD);fill(dots([[x+22,-150,12]]),C.cream);fill(blob([[x-34,-50],[x-32,-104],[x-20,-140],[x+6,-142],[x+18,-104],[x+30,-50]],1010,.4),GR);S2(dots([[x-6,-116,15]]),C.cream,4);fill(dots([[x-4,-114,6]]),C.ink);const t=polys([[[x-24,-92],[x+12,-92],[x+8,-78],[x+2,-90],[x-4,-78],[x-10,-90],[x-16,-78]]]);fill(rects([[x-26,-94,40,20]],6),C.ink);fill(t,WHT);fill(rects([[x-39,-66,14,20],[x-24,-60,12,14],[x+18,-68,14,22]]),C.ink)}
   else{fill(q,C.pink);const h=blob([[x,-74],[x-32,-106],[x-32,-136],[x-14,-146],[x,-132],[x+14,-146],[x+32,-136],[x+32,-106]],1011,.4);S2(h,C.tom,5);ink(cs([[[x-14,-116],[x-9,-110],[x-4,-116]],[[x+4,-116],[x+9,-110],[x+14,-116]],[[x-6,-100],[x,-96],[x+6,-100]]],1012),3.5)}});ink(q,4)}
 /* marquee with running bulbs */
 shape(poly([[-236,-318],[236,-318],[236,-204],[-236,-204]],1006,.6),C.tealD,7);const P=rects([[-204,-290,408,58]]);fill(P,WHT);
 G(()=>{ctx.clip(P);fill(rects([[-204,-290,408,58]]),C.ink);const o=(T*16)%34;fill(rects(row(14,i=>[-240+i*34+o,-286,18,8]),2),WHT);fill(rects(row(14,i=>[-240+i*34+o,-244,18,8]),2),WHT);
  fill(rects([[-196,-272,92,24],[-96,-272,92,24],[4,-272,92,24],[104,-272,92,24]]),GLOW)});
 const st=(x,y,R,n=5,q=.46)=>row(n*2,i=>{const u=-Math.PI/2+i*Math.PI/n,k=i%2?R*q:R;return[x+Math.cos(u)*k,y+Math.sin(u)*k]});
 fill(polys([st(-150,-259,13),st(150,-259,13)]),C.tom);fill(blob([[-50,-248],[-62,-260],[-57,-271],[-50,-266],[-43,-271],[-38,-260]],1013,.2),C.tom);fill(un(ell(41,-258,10,5,1014,.2),ell(59,-258,10,5,1015,.2),polys([[[30,-262],[24,-268],[36,-262]],[[70,-262],[76,-268],[64,-262]]])),C.ink);
 ink(P,5);const b=[];for(let i=0;i<20;i++)b.push([-222+i*23.4,-304]);for(let i=0;i<3;i++)b.push([222,-282+i*21]);for(let i=0;i<20;i++)b.push([222-i*23.4,-218]);for(let i=0;i<3;i++)b.push([-222,-240-i*21]);const k=Math.floor(T*6);
 const on=[],off=[];b.forEach(([x,y],i)=>((i+k)%3?on:off).push([x,y,7]));fill(dots(on),C.yel);fill(dots(off),C.crust);fill(dots(on.map(([x,y])=>[x-2,y-2,2.4])),WHT);
 shape(poly([[-60,-6],[60,-6],[92,8],[-92,8]],1016,.4),C.tom,5,2,-2)}};

PROPS['stage']={w:504,h:420,d(){
 /* dark house behind, the beam and its pool */
 fill(box(-204,-372,204,-60,1021),C.ink);fill(rects([[-204,-372,408,312]]),'#2A2350');
 G(()=>{ctx.beginPath();ctx.rect(-204,-372,408,312);ctx.clip();ctx.globalAlpha*=.16;fill(polys([[[-60,-372],[-22,-372],[108,-60],[-96,-60]]]),GLOW);fill(polys([[[-50,-372],[-30,-372],[78,-60],[-66,-60]]]),GLOW)});
 /* boards */
 const F=poly([[-206,-120],[206,-120],[240,-52],[-240,-52]],1022,.6);sh(F,C.crust,6,()=>{ink(segs(row(13,i=>[(i-6)*34,-124,(i-6)*42,-48])),4,C.wood);G(()=>{ctx.globalAlpha*=.92;fill(ell(4,-86,96,22,1023,.6),C.yel);fill(ell(4,-86,78,16,1024,.6),GLOW)})});
 /* a microphone, no: one brave rose */
 at(8,-84,0,()=>{ink(curve([[-34,0],[0,-5],[30,-2]],1025,.3),9);ink(curve([[-34,0],[0,-5],[30,-2]],1025,.3),4,GR);S2(ell(4,-10,10,5,1026,.2),GR,3.5);S2(dots([[-42,-2,13]]),C.tom,4.5);ink(cs([[[-49,-3],[-42,-9],[-36,-2],[-43,2]]],1027,.2),3,C.tomD)});
 /* curtains drawn aside */
 for(const s of[-1,1])at(0,0,0,()=>{ctx.scale(s,1);const w=Math.sin(T*1.1+s)*3;const P=blob([[-214,-372],[-60,-374],[-66,-330],[-104,-262],[-162,-206],[-176,-190],[-168,-170],[-150+w,-120],[-138+w,-74],[-214,-70]],1030+s,.6);sh(P,C.tom,6,()=>{ink(cs([[[-86,-380],[-104,-300],[-178,-200]],[[-122,-380],[-136,-290],[-186,-200]],[[-158,-380],[-166,-280],[-194,-200]],[[-178,-184],[-164,-130],[-160,-66]],[[-190,-184],[-186,-130],[-184,-66]]],1032),7,C.tomD)});
  S2(poly([[-216,-206],[-160,-204],[-156,-182],[-216,-180]],1034,.4),C.yel,5);S2(blob([[-168,-182],[-158,-184],[-150,-150],[-162,-140],[-174,-150]],1035,.3),C.yel,4)});
 /* frame */
 for(const s of[-1,1]){const x=s*222;S2(box(x-20,-382,x+20,-50,1036+s),C.yel,6);ink(segs([[x-6,-360,x-6,-70],[x+7,-360,x+7,-70]]),4,C.wall2)}
 /* scalloped top with fringe */
 const v=new Path2D();v.moveTo(-206,-378);v.lineTo(206,-378);v.lineTo(206,-338);for(let i=0;i<5;i++)v.quadraticCurveTo(206-41-i*82.4,-286,206-82.4*(i+1),-338);v.closePath();
 const fr=new Path2D();for(let i=0;i<5;i++){fr.moveTo(206-i*82.4,-336);fr.quadraticCurveTo(206-41-i*82.4,-284,206-82.4*(i+1),-336)}sh(v,C.tom,0,()=>ink(segs(row(5,i=>i-2).flatMap(i=>[[i*82.4,-380,i*82.4,-300],[i*82.4-20,-380,i*82.4-16,-300],[i*82.4+20,-380,i*82.4+16,-300]])),5,C.tomD));ink(fr,17);ink(fr,8,C.yel);
 S2(box(-248,-408,248,-374,1040),C.yel,6);ink(segs([[-238,-386,240,-386]]),4,C.wall2);
 /* the two old masks */
 for(const s of[-1,1])at(s*27,-374,s*.16,()=>{S2(blob([[-27,-36],[0,-32],[27,-36],[28,-6],[14,20],[0,28],[-14,20],[-28,-6]],1041+s,.4),s<0?WHT:C.tealL,5);ink(cs([[[-17,-12],[-11,-18],[-5,-12]],[[5,-12],[11,-18],[17,-12]]],1043),4.5);const m=s<0?blob([[-14,0],[0,4],[14,0],[8,15],[0,18],[-8,15]],1044,.2):blob([[-13,16],[-8,4],[0,1],[8,4],[13,16],[0,9]],1045,.2);fill(m,C.ink)});
 /* stage front with footlights */
 shape(box(-244,-54,244,0,1046),C.maroon,6);fill(rects([[-240,-20,480,7]]),C.yel);const L=[];for(let i=0;i<7;i++)L.push([-186+i*62,-54,15]);const l=new Path2D();for(const [x,y,r] of L){l.moveTo(x+r,y);l.arc(x,y,r,0,Math.PI,true);l.closePath()}fill(l,Math.sin(T*2)>-.8?C.yel:C.cheese);ink(l,5)}};

PROPS['wall']={w:474,h:386,d(){
 const H=33,BW=74,A=[],B=[],D=[];for(let j=0;j<9;j++){const off=j%2?BW/2:0;for(let i=0;i<6;i++){let x=-222+off+i*BW,w=BW;if(j%2&&i===5)w=BW/2;if(j%2&&i===0){A.push([-222,-j*H-H,BW/2,H])}const q=hash(i*7+j,j*3);(q>.72?B:q<.2?D:A).push([x,-j*H-H,w,H])}}
 const top=[];for(let i=0;i<6;i++)top.push([-230+i*76.7,-9*H-26,76.7,27]);
 fill(rects([[-222,-9*H,444,9*H]]),C.cream);const p=l=>rects(l.map(([x,y,w,h])=>[x+3,y+3,w-6,h-6]),4);
 fill(p(A),C.tom);fill(p(B),TC);fill(p(D),C.tomD);G(()=>{ctx.translate(2,-1);ink(p([...A,...B,...D]),4)});speck(rects([[-222,-9*H,444,9*H]]),.14);
 G(()=>{ctx.translate(4,-3);ink(box(-222,-9*H,222,0,1051,.8),7)});
 const t=rects(top,5);fill(t,C.blueL);G(()=>{ctx.translate(3,-2);ink(t,6)});
 /* a flower that did not ask for permission */
 ink(cs([[[120,-101],[112,-128],[122,-152]],[[118,-108],[100,-116],[92,-130]],[[118,-106],[136,-112],[146,-126]]],1052),12);ink(cs([[[120,-101],[112,-128],[122,-152]],[[118,-108],[100,-116],[92,-130]],[[118,-106],[136,-112],[146,-126]]],1052),6,GR);
 at(122,-160,Math.sin(T*1.7)*.12,()=>{const P=dots([0,1,2,3,4].map(i=>[Math.cos(i*1.257-1.57)*13,Math.sin(i*1.257-1.57)*13,10]));merged(P,WHT,4.5);fill(dots([[0,0,8]]),C.yel)});
 /* a snail that made it to the top */
 at(-118+Math.sin(T*.35)*8,-326,0,()=>{ctx.scale(1.15,1.15);S2(blob([[-36,2],[-28,-10],[10,-9],[24,-26],[36,-24],[38,-8],[26,4]],1053,.3),C.pink,5);ink(segs([[30,-24,29,-40],[37,-22,44,-37]]),4);fill(dots([[29,-42,5],[45,-39,5]]),C.ink);S2(dots([[-6,-24,23]]),C.yel,5);const s=new Path2D();s.arc(-6,-24,13,0,4.8);s.arc(-3,-24,5,4,7);ink(s,4.5,C.wood)});}};

PROPS['fountain']={w:436,h:450,d(){
 const fl=(l,w)=>{const P=cs(l,1061,.8);G(()=>{ctx.translate(1,-1);ink(P,w+9)});ink(P,w,C.aqua);ctx.save();ctx.setLineDash([16,20]);ctx.lineDashOffset=-T*70;ink(P,w*.4,WHT);ctx.restore()};
 /* back half of the pool */
 S2(ell(0,-116,206,38,1062,.6),C.cream,6);fill(ell(0,-114,186,28,1063,.6),C.blue);
 ink(cs([[[-150,-112],[-128,-106],[-106,-112]],[[96,-106],[118,-100],[140,-106]],[[-60,-98],[-40,-93],[-20,-98]]],1064,.8),5,C.aqua);
 /* column */
 shape(poly([[-34,-96],[-22,-150],[-20,-218],[20,-218],[22,-150],[34,-96]],1065,.5),C.cream,6);ink(segs([[-26,-132,26,-132],[-24,-150,24,-150]]),5,STD);
 /* side falls from the upper bowl */
 fl([[[-98,-256],[-128,-226],[-138,-172],[-140,-114]],[[98,-256],[128,-226],[138,-172],[140,-114]]],15);
 fl([[[-56,-240],[-70,-200],[-74,-108]],[[56,-240],[70,-200],[74,-108]]],11);
 /* upper bowl */
 S2(blob([[-104,-262],[-84,-232],[-40,-212],[40,-212],[84,-232],[104,-262],[0,-272]],1066,.5),C.cream,6);S2(ell(0,-266,108,20,1067,.4),C.cream,6);fill(ell(0,-265,92,12,1068,.4),C.blue);
 S2(poly([[-15,-262],[-10,-316],[10,-316],[15,-262]],1069,.4),C.cream,5);S2(ell(0,-320,28,10,1070,.3),C.cream,5);
 /* the jet */
 const j=Math.sin(T*5)*4;fl([[[-2,-326],[-8,-390+j],[-34,-404+j],[-58,-372],[-66,-276]],[[2,-326],[8,-390+j],[34,-404+j],[58,-372],[66,-276]]],12);fl([[[0,-324],[0,-424+j]]],13);
 fill(dots([[-26,-430+j,6],[24,-434+j,5],[2,-442+j,6],[-82,-396,5],[84,-392,5]]),C.blue);
 const sp=dots([[-150,-112,8],[-132,-106,10],[132,-106,10],[150,-112,8],[-76,-102,8],[78,-102,8]]);merged(sp,WHT,3.5);
 /* front of the basin */
 const bs=new Path2D();bs.moveTo(-210,-112);bs.bezierCurveTo(-206,-70,206,-70,210,-112);bs.lineTo(206,-90);bs.bezierCurveTo(190,-54,176,-40,172,-12);bs.lineTo(-172,-12);bs.bezierCurveTo(-176,-40,-190,-54,-206,-90);bs.closePath();
 sh(bs,ST,6,()=>{fill(polys([[[60,-120],[220,-120],[220,0],[110,0]]]),STD);const l=new Path2D();l.moveTo(-210,-88);l.bezierCurveTo(-200,-46,200,-46,210,-88);ink(l,5,C.cream)},2,-2);speck(bs,.16);
 for(const x of[-96,0,96])ink(un(dots([[x,-36,11]]),dots([[x,-36,3]])),4.5,C.wood);
 S2(rr(-190,-16,380,16,5),C.cream,6);
 /* a pigeon takes its bath seriously */
 at(-172,-122,0,()=>{const b=Math.sin(T*3)*2;S2(blob([[-28,-24],[-14,-38],[10,-30],[36,-26],[20,-6],[-10,-4]],1072,.3),C.blueD,5);S2(dots([[-20,-44+b,13]]),C.blueD,5);S2(poly([[-31,-46+b],[-44,-41+b],[-30,-37+b]],1073,.2),OR,3.5);const h=new Path2D();h.arc(-20,-50+b,15,Math.PI,0);h.closePath();S2(h,C.tom,4.5);fill(dots([[-24,-45+b,3]]),WHT)})}};

PROPS['factory']={w:500,h:500,d(){
 /* chimneys */
 smoke(-160,-412,.82,4,WHT,1081);smoke(-76,-366,.74,4,WHT,1086);
 for(const [x,y] of[[-160,-408],[-76,-362]]){const P=poly([[x-32,0],[x-22,y],[x+22,y],[x+32,0]],1090+x,.6);sh(P,WHT,6,()=>fill(rects(row(5,i=>[x-50,y+4+i*66,100,33])),C.tom));S2(box(x-28,y-10,x+28,y+8,1091+x),C.cream,5)}
 /* saw-tooth hall */
 const h=poly([[-34,0],[-34,-214],[-34,-276],[54,-214],[54,-276],[142,-214],[142,-276],[232,-214],[232,0]],1095,.6);sh(h,C.crust,6,()=>{ink(segs(row(9,j=>j).flatMap(j=>row(8,i=>[-30+i*40+(j%2)*18,-206+j*26,-14+i*40+(j%2)*18,-206+j*26]))),3.5,C.wood)});
 const g=polys([0,1,2].map(i=>{const x=-26+i*88;return[[x,-258],[x+50,-222],[x,-222]]}));fill(g,GLOW);ink(g,4.5);
 /* tall block */
 const T1=box(-226,-190,-6,0,1096);sh(T1,C.tealL,6,()=>fill(rects([[-240,-40,240,40]]),C.teal));S2(box(-236,-206,4,-186,1097),C.cream,6);
 const w=rects(row(3,i=>[-206+i*64,-168,48,60]));fill(w,GLOW);fill(rects([[-142,-168,48,60]]),C.yel);ink(w,5);ink(segs(row(3,i=>i).flatMap(i=>[[-182+i*64,-166,-182+i*64,-110],[-204+i*64,-138,-160+i*64,-138]])),4);
 /* gear on the wall */
 at(166,-140,T*.4,()=>{const q=[];for(let i=0;i<8;i++){const a=i*Math.PI/4,c=(r,d)=>[Math.cos(a+d)*r,Math.sin(a+d)*r];q.push(c(30,-.24),c(43,-.17),c(43,.17),c(30,.24))}S2(poly(q,1098,.3),C.yel,5);S2(dots([[0,0,13]]),C.tealD,4.5)});
 /* a chute, a belt and what it makes: boxes, boxes */
 const d=rects([[10,-104,84,104]]);fill(d,C.maroon);ink(d,5);fill(rects([[4,-118,96,16]]),C.yel);G(()=>{ctx.clip(rects([[4,-118,96,16]]));ink(segs(row(7,i=>[-2+i*18,-98,12+i*18,-122])),7,C.ink)});ink(rects([[4,-118,96,16]]),4.5);
 S2(rr(26,-42,214,18,9),DK,5);fill(dots(row(8,i=>[38+i*27,-33,5])),SD);ink(segs([[120,-24,120,0],[214,-24,214,0]]),8);
 G(()=>{ctx.beginPath();ctx.rect(13,-120,230,120);ctx.clip();for(let i=0;i<3;i++){const x=((T*22+i*76)%228)+8;if(x<214)at(x,-46,0,()=>{S2(box(-21,-38,21,0,1100+i),'#CF9458',5);ink(segs([[0,-37,0,-24]]),7,C.cream)})}});
 /* small door */
 const k=rects([[-134,-82,36,82]]);fill(k,C.tom);ink(k,5);fill(dots([[-106,-40,4]]),C.yel);ink(segs([[-240,0,240,0]]),7)}};

/* one line round several boxes: battlements */
const merlon=(x0,x1,y,h,n,cut)=>{const q=(x1-x0)/(n*2-1),l=[];for(let i=0;i<n;i++){const a=x0+i*2*q;if(cut)l.push([a,y],[a,y-h],[a+q/2,y-h*.55],[a+q,y-h],[a+q,y]);else l.push([a,y],[a,y-h],[a+q,y-h],[a+q,y])}return l};
const marks=(l,c=STD)=>ink(segs(l.map(([x,y,w=16])=>[x,y+8,x,y,x+w,y])),4,c);
const flag=(x,y,h,c,s=1,id=1)=>{ink(segs([[x,y,x,y-h]]),6);const f=Math.sin(T*4+id)*4;S2(poly([[x+2*s,y-h],[x+24*s,y-h+4+f],[x+50*s,y-h+10-f],[x+24*s,y-h+20+f],[x+2*s,y-h+28]],1200+id,.4),c,4.5)};
PROPS['farm']={w:506,h:396,d(){
 /* silo */
 const dm=new Path2D();dm.moveTo(92,-296);dm.arc(140,-296,48,Math.PI,0);dm.closePath();S2(dm,C.tom,6);const si=box(96,-298,184,0,1101);sh(si,STEEL,6,()=>{fill(rects([[152,-300,40,300]]),SD);ink(segs(row(6,i=>[90,-256+i*48,190,-256+i*48])),4,SD)});
 /* barn */
 const b=poly([[-206,0],[-206,-196],[-166,-300],[-66,-362],[34,-300],[74,-196],[74,0]],1102,.6);sh(b,C.tom,6,()=>ink(segs(row(14,i=>[-200+i*20,-380,-200+i*20,10])),3.5,C.tomD));
 const rf=segs([[-220,-186,-176,-306,-66,-374,44,-306,88,-186]]);G(()=>{ctx.translate(3,-2);ink(rf,32)});ink(rf,21,C.maroon);ink(segs([[-216,-188,-173,-303,-66,-369]]),4,C.wood);
 /* hay loft */
 const q=box(-104,-296,-28,-226,1103);S2(box(-113,-305,-19,-217,1104),WHT,5);fill(q,C.ink);G(()=>{ctx.clip(q);const h=puff([[-88,-228,20],[-64,-242,24],[-42,-228,20]],1105);merged(h,C.yel,4,()=>ink(segs([[-92,-236,-80,-246],[-72,-252,-60,-244],[-54,-236,-44,-248],[-70,-232,-60,-238]]),3.5,C.wall2))});ink(q,5);
 ink(segs([[-58,-232,-40,-228],[-74,-230,-84,-212],[-52,-228,-50,-206]]),4,C.wall2);
 /* big doors with white crosses */
 for(const x of[-140,-64]){const d=rects([[x,-154,74,154]]);fill(d,C.tomD);ink(segs([[x+6,-148,x+68,-6],[x+68,-148,x+6,-6]]),10,WHT);ink(rects([[x+6,-148,62,142]]),11,WHT);ink(d,5)}
 /* fence, back to front */
 const f=(x0,n,id)=>{const g=28;const r=rects([[x0-8,-62,n*g+4,12],[x0-8,-32,n*g+4,12]],3);fill(r,WHT);ink(r,4.5);const P=polys(row(n,i=>[[x0+i*g,0],[x0+i*g,-74],[x0+8+i*g,-86],[x0+16+i*g,-74],[x0+16+i*g,0]]));fill(P,WHT);G(()=>{ctx.translate(2,-1);ink(P,4.5)})};
 f(-242,3,1);f(100,5,2);
 /* the hen, who runs the place */
 at(74,0,0,()=>{const k=Math.max(0,Math.sin(T*1.7)-.6)*.5;ink(cs([[[-2,-34],[-4,-3],[-16,-1]],[[-4,-3],[8,-1]],[[18,-34],[20,-3],[8,-1]],[[20,-3],[32,-1]]],1110,.2),6,OR);
  S2(blob([[34,-70],[52,-106],[70,-108],[66,-92],[74,-82],[62,-54],[44,-44]],1111,.4),C.tomD,5);
  S2(blob([[-44,-74],[-48,-46],[-30,-26],[6,-20],[42,-30],[56,-58],[44,-74],[16,-70],[-12,-86],[-26,-100]],1112,.5),WHT,5.5);
  at(-34,-88,-k,()=>{S2(dots([[-8,-41,9],[5,-44,10],[17,-36,8]]),C.tom,4.5);S2(poly([[-20,-22],[-42,-12],[-18,-6]],1113,.3),OR,4.5);S2(blob([[-22,-16],[-14,-36],[6,-40],[20,-26],[22,4],[-14,8]],1114,.4),WHT,5);G(()=>{fill(rects([[-13,-6,34,20]]),WHT)});S2(blob([[-18,-8],[-10,-6],[-10,10],[-18,12],[-22,2]],1115,.3),C.tom,4);fill(dots([[-3,-20,4]]),C.ink);ink(segs([[-10,-28,4,-25]]),3.5)});
  S2(blob([[0,-62],[30,-64],[42,-52],[26,-40],[4,-44]],1116,.4),C.cream,4.5)});
 ink(segs([[-246,0,246,0]]),7)}};

PROPS['castle']={w:510,h:498,d(){
 const T0=(x,w,y,c,id,n=3)=>{const o=9,P=poly([[x-w/2,0],[x-w/2,y+22],[x-w/2-o,y+12],...merlon(x-w/2-o,x+w/2+o,y-8,26,n),[x+w/2+o,y+12],[x+w/2,y+22],[x+w/2,0]],id,.5);sh(P,c,6,()=>fill(rects([[x+w*.2,y-60,w,700]]),STD));ink(segs([[x-w/2+3,y+22,x+w/2+3,y+20]]),4.5)};
 /* keep with a pointed roof */
 flag(-10,-440,54,C.tom,1,1);S2(poly([[-66,-318],[-10,-446],[46,-318]],1121,.5),C.tealL,6);T0(-10,88,-318,ST,1122,4);const w=un(arch(-10,-226,28,50));fill(w,C.ink);
 /* a ghost, very bored */
 G(()=>{ctx.clip(w);const y=Math.sin(T*1.2)*4;fill(blob([[-20,-216+y],[-20,-244+y],[-10,-256+y],[0,-244+y],[0,-216+y]],1123,.3),WHT);fill(dots([[-14,-242+y,2.6],[-6,-242+y,2.6]]),C.ink)});ink(w,4.5);
 /* side towers of the back */
 flag(92,-322,46,C.yel,1,2);S2(poly([[58,-236],[92,-326],[126,-236]],1124,.5),C.tealL,5.5);T0(92,54,-236,ST,1125,3);fill(arch(92,-176,12,30),C.ink);
 flag(-110,-322,46,C.yel,-1,3);S2(poly([[-144,-236],[-110,-326],[-76,-236]],1126,.5),C.tealL,5.5);T0(-110,54,-236,ST,1127,3);fill(arch(-110,-176,12,30),C.ink);
 /* wall with the gate */
 const W=poly([[-150,0],...merlon(-150,150,-158,24,8),[150,0]],1128,.5);sh(W,ST,6);
 const G1=arch(0,0,104,132);S2(arch(0,0,132,148),STD,5.5);fill(G1,C.maroon);G(()=>{ctx.clip(G1);ink(segs([...row(5,i=>[-40+i*20,-140,-40+i*20,-62]),...row(3,i=>[-60,-118+i*22,60,-118+i*22])]),6,SD);fill(polys(row(5,i=>[[-46+i*20,-64],[-40+i*20,-50],[-34+i*20,-64]])),SD);
  /* something with eyes keeps the gate */
  const b=1-blinkAt(T,1129);fill(un(ell(-13,-32,8,8*b+.5,1130,.1),ell(13,-32,8,8*b+.5,1131,.1)),C.yel);fill(rects([[-15,-38,4,12*b],[11,-38,4,12*b]]),C.ink)});ink(G1,5);
 /* front towers */
 for(const s of[-1,1]){flag(s*184,-270,50,C.tom,s,4+s);T0(s*184,86,-240,WHT,1132+s,4);const a=arch(s*184,-140,16,44);fill(a,C.ink);marks([[s*184-32,-196],[s*184-6,-86],[s*184-34,-60],[s*184+8,-30],[s*184-26,-110]])}
 marks([[-120,-118],[-104,-60],[-132,-36],[88,-122],[104,-70],[78,-34],[-34,-286],[-36,-196]]);
 /* drawbridge and moat */
 shape(poly([[-248,4],[-248,-20],[248,-20],[248,4]],1134,.6),C.blue,6);ink(cs([[[-220,-6],[-204,-11],[-188,-6]],[[-140,-4],[-124,-9],[-108,-4]],[[110,-6],[126,-11],[142,-6]],[[190,-4],[206,-9],[222,-4]]],1135),4,C.aqua);
 shape(poly([[-50,-22],[50,-22],[66,6],[-66,6]],1136,.4),C.wood,5.5,2,-2);ink(segs([[-26,-20,-34,4],[0,-20,0,4],[26,-20,34,4]]),4,C.maroon)}};

PROPS['tower']={w:262,h:514,d(){
 /* a tree grows on the roof */
 const s=Math.sin(T*1.2)*2;ink(segs([[0,-420,0,-452]]),9);merged(puff([[-20+s,-462,20],[4+s,-482,24],[26+s,-460,19],[2+s,-458,22]],1141),LF,5,()=>fill(puff([[-10+s,-482,16],[-22+s,-466,10]],1145),GR));
 /* shaft */
 const P=poly([[-48,0],[-39,-370],[39,-370],[48,0]],1142,.7);sh(P,TC,6,()=>{fill(polys([[[18,-380],[60,-380],[60,10],[22,10]]]),TCD);ink(segs(row(16,j=>j).flatMap(j=>[[-36+hash(j,1)*30,-352+j*22,-22+hash(j,1)*30,-352+j*22],[-4+hash(j,2)*24,-342+j*22,10+hash(j,2)*24,-342+j*22]])),4,C.maroon)});speck(P,.16);
 /* bands and top */
 for(const y of[-120,-240])S2(box(-49,y-9,49,y,1143+y),C.cream,4.5);
 const H=poly([[-39,-352],[-58,-374],[-58,-404],...merlon(-58,58,-404,32,3,1),[58,-374],[39,-352]],1144,.5);sh(H,TC,6,()=>fill(polys([[[22,-460],[70,-460],[70,-340],[22,-340]]]),TCD));ink(segs(row(5,i=>[-46+i*23,-372,-46+i*23,-360])),6,C.maroon);ink(segs([[-54,-384,60,-386]]),4.5);
 /* slits, bell window, door */
 const w=arch(0,-280,30,52);S2(arch(0,-276,42,64),C.cream,4.5);fill(w,C.ink);at(0,-318,Math.sin(T*2)*.2,()=>S2(blob([[0,0],[-7,7],[-10,22],[10,22],[7,7]],1146,.2),C.yel,3.5));
 const sl=un(rects([[-4,-206,9,32],[-4,-164,9,28]],4));fill(sl,C.ink);
 /* ivy */
 ink(cs([[[-46,-2],[-40,-40],[-46,-80],[-34,-112],[-40,-150]]],1147),5,LD);fill(puff([[-44,-22,8],[-36,-40,8],[-48,-56,8],[-40,-76,9],[-44,-94,8],[-32,-108,7],[-42,-126,7],[-36,-146,6]],1148),LF);
 /* the houses only come up to its knees */
 for(const [x,w,h,c,d] of[[-82,62,48,WHT,C.tealL],[84,66,58,C.yel,C.tom]]){S2(box(x-w/2,-h,x+w/2,0,1150+x),c,5);S2(poly([[x-w/2-9,-h+3],[x-w/2+8,-h-26],[x+w/2-8,-h-26],[x+w/2+9,-h+3]],1151+x,.4),TC,5);const k=rects([[x-w/2+8,-h+12,13,15],[x+w/2-21,-h+12,13,15]]);fill(k,C.tealD);ink(k,3.5);const e=rects([[x-7,-26,15,26]]);fill(e,d);ink(e,3.5)}
 const D=arch(0,0,34,56);S2(arch(0,0,48,68),C.cream,4.5);fill(D,C.wood);ink(D,4.5);
 /* swifts */
 for(let i=0;i<3;i++){const a=T*.8+i*2.1,x=Math.cos(a)*92,y=-300-i*34+Math.sin(a)*14,f=Math.sin(T*9+i)*4;ink(cs([[[x-13,y-6-f],[x-5,y-7],[x,y],[x+5,y-7],[x+13,y-6-f]]],1152+i,.2),5)}
 ink(segs([[-124,0,124,0]]),7)}};

PROPS['stairs']={w:510,h:476,d(){
 const N=7,R=49,H=44,X0=-104,DX=-62,DY=-26,sx=i=>X0+i*R,sy=i=>-i*H;
 const q=(x,y,u)=>[x+DX*u,y+DY*u];
 /* far railing */
 ink(segs(row(N,i=>{const a=q(sx(i)+R*.5,sy(i+1),1);return[a[0],a[1],a[0],a[1]-78]})),14);ink(segs(row(N,i=>{const a=q(sx(i)+R*.5,sy(i+1),1);return[a[0],a[1],a[0],a[1]-78]})),6,WHT);
 {const a=q(sx(0)+R*.1,sy(1),1),b=q(sx(N-1)+R*.8,sy(N),1);limb([[a[0]-8,a[1]-62],[b[0],b[1]-94]],13,C.wood,1161,10)}
 /* steps */
 for(let i=0;i<N;i++){const x=sx(i),y=sy(i),r=u=>[q(x,y,u),q(x,y-H,u)],t=u=>[q(x,y-H,u),q(x+R,y-H,u)];
  const f=(a,b)=>[a[0],a[1],b[1],b[0]];
  fill(polys([f(r(0),r(1))]),C.blueL);fill(polys([f(r(.18),r(.82))]),C.tomD);fill(polys([f(t(0),t(1))]),WHT);fill(polys([f(t(.18),t(.82))]),C.tom);
  ink(polys([f(r(0),r(1)),f(t(0),t(1))]),5);ink(segs([[...q(x+5,y-H,.24),...q(x+5,y-H,.76)]]),3.5,C.pink)}
 /* side */
 const l=[[X0,0]];for(let i=0;i<N;i++)l.push([sx(i),sy(i+1)],[sx(i+1),sy(i+1)]);l.push([sx(N),0]);const S=poly(l,1162,.5);sh(S,C.crust,6,()=>{for(let i=2;i<N;i++)ink(rects([[sx(i)+10,sy(i)+18,R-20,-sy(i)-34]],4),4.5,C.wood);fill(rects([[X0-10,-14,400,20]]),C.wood)},2,-2);
 /* newel posts */
 {const a=q(sx(0)-6,0,1);S2(box(a[0]-11,a[1]-112,a[0]+11,a[1],1163),C.wood,5);S2(dots([[a[0],a[1]-122,15]]),C.yel,5)}
 {const a=q(sx(N)-4,sy(N),1);S2(box(a[0]-10,a[1]-112,a[0]+10,a[1],1164),C.wood,5);S2(dots([[a[0],a[1]-122,14]]),C.yel,5)}
 /* a dachshund does the sums */
 at(-196,0,0,()=>{const w=Math.sin(T*6)*.25;at(-32,-34,w,()=>ink(curve([[0,0],[-14,-8],[-18,-22]],1165,.3),8));
  ink(segs([[-26,-16,-26,-3],[-14,-16,-14,-3],[26,-16,26,-3],[14,-16,14,-3]]),12);ink(segs([[-26,-16,-26,-4],[-14,-16,-14,-4],[26,-16,26,-4],[14,-16,14,-4]]),6,C.wood);
  S2(blob([[-38,-28],[-28,-42],[0,-42],[20,-44],[30,-64],[44,-60],[40,-30],[28,-14],[-28,-14]],1166,.4),C.wood,5);
  S2(blob([[24,-66],[34,-82],[48,-84],[66,-92],[70,-84],[56,-68],[42,-56],[28,-56]],1167,.3),C.wood,5);fill(dots([[69,-89,5.5]]),C.ink);fill(dots([[47,-76,3]]),C.ink);S2(blob([[30,-76],[38,-72],[36,-50],[26,-44],[20,-56]],1168,.3),C.maroon,4.5);ink(segs([[22,-42,38,-50]]),6,C.tom)});
 ink(segs([[-240,0,244,0]]),7)}};

PROPS['elevator']={w:400,h:454,d(){
 /* a piece of wall */
 const W=box(-186,-446,186,0,1171);sh(W,C.yel,6,()=>{fill(rects([[-200,-130,400,140]]),C.wall);fill(rects([[-200,-140,400,12]]),C.cream);fill(rects([[-200,-14,400,20]]),C.wood)});
 /* frame and floor dial */
 S2(box(-150,-366,82,0,1172),SD,6);
 {const x=-34,y=-376,P=new Path2D();P.moveTo(x-54,y);P.arc(x,y,54,Math.PI,0);P.closePath();S2(P,WHT,5.5);ink(segs(row(7,i=>{const a=Math.PI+(i+.5)*Math.PI/7;return[x+Math.cos(a)*38,y+Math.sin(a)*38,x+Math.cos(a)*46,y+Math.sin(a)*46]})),4.5);const a=Math.PI*(1.24+.06*Math.sin(T*1.2));ink(segs([[x,y-4,x+Math.cos(a)*40,y-4+Math.sin(a)*40]]),6,C.tom);fill(dots([[x,y-5,7]]),C.ink)}
 /* the cabin */
 const g=rects([[-130,-346,192,346]]);G(()=>{ctx.clip(g);fill(g,C.crust);fill(rects([[-104,-316,140,276]]),'#DB8E45');fill(polys([[[-130,0],[-104,-42],[36,-42],[62,0]]]),C.maroon);fill(polys([[[-130,-346],[62,-346],[36,-316],[-104,-316]]]),C.cream);fill(polys([[[-70,-338],[2,-338],[-8,-324],[-60,-324]]]),C.yel);
  G(()=>{ctx.globalAlpha*=.3;fill(polys([[[-66,-324],[-2,-324],[36,-42],[-104,-42]]]),GLOW)});
  ink(segs([[-104,-316,-104,-42,36,-42,36,-316,-104,-316],[-130,-346,-104,-316],[62,-346,36,-316],[-130,0,-104,-42],[62,0,36,-42]]),4.5);
  /* mirror with the last passenger's nose print, rail */
  const m=rects([[-80,-286,92,122]]);fill(m,SKY);G(()=>{ctx.clip(m);fill(polys([[[-90,-190],[-10,-300],[12,-300],[-76,-164]],[[-54,-160],[30,-276],[30,-258],[-40,-160]]]),WHT)});ink(m,5);ink(segs([[-94,-140,26,-140]]),12);ink(segs([[-94,-140,26,-140]]),5,C.yel)});
 /* doors: they never quite decide */
 const o=6+Math.max(0,Math.sin(T*1.1))*8;G(()=>{ctx.clip(g);for(const [a,b] of[[-130-o,-92-o+6],[24+o-6,62+o]]){const P=rects([[a,-348,b-a,350]]);fill(P,C.tealL);fill(rects([[a+7,-330,b-a-14,150],[a+7,-168,b-a-14,150]]),C.teal);ink(P,5)}});G(()=>{ctx.translate(2,-2);ink(g,6)});
 /* the panel with two buttons */
 S2(rr(100,-262,72,142,12),STEEL,6);
 const up=Math.floor(T*1.2)%4!==3;for(const [y,d,c] of[[-222,-1,up?C.yel:C.cream],[-160,1,C.cream]]){S2(dots([[136,y,25]]),c,5);fill(poly([[136-13,y-8*d*1],[136+13,y-8*d],[136,y+11*d]],1175+d,.3),d<0?C.tom:C.ink)}
 fill(dots([[107,-255,2.5],[165,-255,2.5],[107,-127,2.5],[165,-127,2.5]]),C.ink);
 ink(segs([[-196,0,196,0]]),7)}};

PROPS['kitchenc']={w:490,h:450,d(){
 const W=box(-232,-442,232,-156,1181);sh(W,C.yel,6,()=>{fill(rects([[-240,-300,480,140]]),WHT);ink(segs([...row(10,i=>[-196+i*46,-300,-196+i*46,-160]),[-240,-254,240,-254],[-240,-208,240,-208]]),4,C.aqua);fill(rects([[-240,-306,480,10]]),C.wall2)});
 /* hood */
 shape(box(-42,-442,38,-352,1182),STEEL,6);shape(poly([[-42,-356],[38,-356],[94,-292],[-98,-292]],1183,.5),STEEL,6);S2(box(-102,-296,98,-276,1184),SD,5);fill(dots([[-20,-286,4],[-4,-286,4]]),C.tom);
 /* steam under it */
 ink(cs(row(3,i=>{const x=-66+i*17,w=Math.sin(T*2.4+i)*5;return[[x,-222],[x+w,-236],[x-w,-252],[x+w,-266]]}),1185),6,SKY);
 /* rail with spoons */
 ink(segs([[112,-380,226,-380]]),13);ink(segs([[112,-380,226,-380]]),5,C.yel);
 const sw=Math.sin(T*1.6)*.05,hang=(x,L,f,k)=>at(x,-378,sw*k,()=>{ink(segs([[0,0,0,L]]),12);f(L);ink(segs([[0,2,0,L]]),4.5,k>1?C.crust:SD)});
 hang(130,62,L=>S2(ell(0,L+16,14,19,1186,.3),C.crust,5),1.6);hang(168,58,L=>{S2(rr(-15,L-2,30,40,6),STEEL,5);ink(segs([[-6,L+8,-6,L+28],[6,L+8,6,L+28]]),5)},-1);hang(206,64,L=>{const b=new Path2D();b.moveTo(-18,L);b.arc(0,L,18,Math.PI,0,true);b.closePath();S2(b,C.tom,5)},1);
 /* shelf with jars and a cup */
 S2(box(-226,-366,-116,-354,1187),C.wood,5);for(const [x,h,c] of[[-216,40,C.tom],[-182,50,OR],[-148,36,LF]]){S2(rr(x,-366-h,28,h,5),SKY,4.5);fill(rects([[x+3,-366-h*.62,22,h*.62-3]],3),c);S2(box(x-1,-374-h,x+29,-364-h,1188+x),C.cream,4)}
 /* cupboards left and right */
 for(const [x0,x1] of[[-226,-104],[100,226]]){shape(box(x0,-150,x1,-14,1190+x0),C.tealL,6);fill(rects([[x0+4,-14,x1-x0-8,14]]),C.ink);const q=x0<0?[[x0+12,-136,46,108],[x0+64,-136,46,108]]:[[x0+14,-138,98,32],[x0+14,-98,98,32],[x0+14,-58,98,32]];const P=rects(q,4);fill(P,C.teal);ink(P,4.5);fill(dots(x0<0?[[x0+50,-88,5],[x0+72,-88,5]]:[[x0+63,-122,5],[x0+63,-82,5],[x0+63,-42,5]]),C.yel);S2(box(x0-8,-166,x1+(x0<0?2:8),-148,1192+x0),C.wood,5.5)}
 /* the cooker */
 shape(box(-102,-166,98,-8,1194),C.cream,6);fill(rects([[-94,-8,24,10],[66,-8,24,10]]),C.ink);S2(box(-108,-172,104,-156,1195),SD,5.5);const kn=dots(row(5,i=>[-70+i*34,-138,9]));fill(kn,C.tom);ink(kn,4.5);
 const ov=rr(-76,-108,148,78,10);fill(ov,C.maroon);fill(rr(-70,-70,136,36,6),C.tom);fill(blob([[-34,-56],[-30,-78],[0,-88],[28,-78],[32,-56]],1196,.4),C.crust);ink(segs([[-72,-55,68,-55]]),4);ink(ov,5.5);ink(segs([[-66,-119,62,-119]]),9);
 /* pan with an egg taking off, pot */
 const u=(T*.55)%1,j=u<.45?Math.sin(u/.45*Math.PI):0;
 S2(poly([[-92,-194],[-8,-194],[-18,-172],[-82,-172]],1197,.4),C.ink,5);ink(segs([[-90,-190,-142,-204]]),13);ink(segs([[-104,-194,-140,-204]]),5,C.wood);
 at(-50,-198-j*34,j*.5*Math.sin(T),()=>{S2(blob([[-30,2],[-26,-7],[-8,-8],[6,-11],[26,-7],[31,2],[8,7],[-14,6]],1198,.4),WHT,4.5);S2(ell(2,-8,12,9,1199,.2),C.yel,4)});
 S2(rr(14,-222,74,50,8),C.tom,5.5);S2(rr(8,-232,86,14,6),C.tom,5);fill(dots([[51,-240,7]]),C.ink);ink(segs([[10,-204,2,-204],[92,-204,100,-204]]),8);ink(segs([[28,-208,28,-188]]),5,C.pink);
 /* lemons */
 S2(dots([[136,-178,13],[160,-178,13],[148,-194,13]]),C.yel,4.5);S2(poly([[116,-182],[182,-182],[170,-164],[128,-164]],1200,.4),C.blueL,5);
 ink(segs([[-240,0,240,0]]),7)}};

PROPS['garden']={w:506,h:388,d(){
 const w=Math.sin(T*1.3)*2;
 /* soil */
 const So=poly([[-230,-20],[-222,-84],[-204,-118],[-150,-130],[-60,-126],[40,-132],[140,-126],[204,-118],[222,-84],[230,-20]],1201,1);sh(So,SOIL,6,()=>{ink(cs([[[-240,-96],[0,-106],[240,-96]]],1202,.4),6,C.maroon);fill(dots([[-120,-60,5],[-20,-114,4],[70,-66,5],[180,-80,4],[-190,-110,4],[20,-60,4]]),C.crust)});
 /* back row: sunflower, tomatoes on a stick, tulips */
 const st=(l,c=LF,k=7)=>{const P=cs(l,1203,.3);G(()=>{ctx.translate(2,-1);ink(P,k+8)});ink(P,k,c)};
 st([[[-168,-112],[-172,-200],[-168+w,-300]]]);S2(blob([[-170,-190],[-200,-214],[-222,-204],[-206,-184]],1204,.4),LF,4.5);S2(blob([[-168,-216],[-140,-240],[-120,-230],[-136,-210]],1205,.4),LF,4.5);
 at(-168+w,-318,w*.02,()=>{const P=new Path2D();for(let i=0;i<12;i++){const a=i*Math.PI/6;P.moveTo(Math.cos(a)*30,Math.sin(a)*30);P.ellipse(Math.cos(a)*42,Math.sin(a)*42,19,10,a,0,7)}G(()=>{ctx.translate(2,-1);ink(P,8)});fill(P,C.yel);S2(dots([[0,0,31]]),C.wood,4.5);fill(dots([[-11,-5,4],[11,-5,4]]),C.ink);ink(curve([[-12,7],[0,15],[12,7]],1206,.2),4)});
 ink(segs([[-56,-106,-56,-300]]),11);ink(segs([[-56,-106,-56,-298]]),4,C.crust);st([[[-60,-110],[-46,-160],[-62,-210],[-52,-262]]],LF,6);
 merged(puff([[-78,-176,20],[-34,-164,20],[-76,-228,19],[-34,-218,20],[-56,-262,20]],1207),LF,5,()=>fill(puff([[-84,-184,9],[-40,-226,9],[-62,-270,9]],1213),GR));
 const tm=dots([[-82,-196,14],[-30,-184,15],[-68,-240,13],[-36,-244,12],[-60,-150,14]]);fill(tm,C.tom);ink(tm,4.5);
 const tu=(x,y,c,i)=>{st([[[x,-110],[x+(i%2?3:-3),-160],[x+w,y]]],LF,6);S2(blob([[x-2,-106],[x-10,-140],[x-24,-166],[x-26,-136],[x-14,-110]],1220+i,.3),GR,4);S2(blob([[x+2,-106],[x+8,-134],[x+22,-152],[x+24,-126],[x+14,-108]],1225+i,.3),GR,4);S2(blob([[x-19+w,y-34],[x-9+w,y-24],[x+w,y-40],[x+9+w,y-24],[x+19+w,y-34],[x+17+w,y-6],[x+w,y+4],[x-17+w,y-6]],1230+i,.3),c,5)};
 tu(38,-212,C.pink,0);tu(84,-240,C.tom,1);tu(130,-206,C.yel,2);
 /* front row: carrots, a cabbage */
 for(const x of[-202,-167,-132]){st([[[x,-70],[x-9,-96],[x-15,-108]],[[x,-70],[x,-102],[x+1,-116]],[[x,-70],[x+9,-96],[x+16,-106]]],GR,5);const c=new Path2D();c.moveTo(x-15,-50);c.quadraticCurveTo(x-16,-74,x,-76);c.quadraticCurveTo(x+16,-74,x+15,-50);c.closePath();S2(c,OR,5);ink(segs([[x-7,-64,x+1,-64]]),3.5,C.wood)}
 at(-20,0,0,()=>{S2(blob([[-88,-48],[-94,-78],[-72,-100],[-44,-106],[-16,-98],[2,-76],[-4,-48],[-46,-40]],1240,.6),LF,5);S2(blob([[-70,-52],[-74,-78],[-46,-96],[-20,-80],[-22,-52],[-46,-46]],1241,.5),GR,5);ink(cs([[[-46,-50],[-46,-86]],[[-46,-64],[-62,-76]],[[-46,-64],[-30,-76]]],1242),4,C.green);});
 /* the mole has come up to ask about the noise */
 at(32,-52+Math.max(-1,Math.sin(T*.9)*2-1)*4,0,()=>{const m=new Path2D();m.moveTo(-32,8);m.bezierCurveTo(-36,-58,36,-58,32,8);m.closePath();S2(m,C.blue,5);S2(dots([[-13,-20,9],[13,-20,9]]),C.cream,4);fill(dots([[-13,-19,3.6],[13,-19,3.6]]),C.ink);ink(segs([[-4,-20,4,-20]]),4);S2(ell(0,-9,11,8,1243,.2),C.pink,4)});
 S2(blob([[-18,-34],[-10,-50],[12,-55],[32,-49],[52,-56],[74,-49],[82,-34]],1244,.5),SOIL,5);
 /* board in front */
 const B=box(-238,-42,238,0,1245);sh(B,C.crust,6,()=>ink(segs([[-230,-20,-60,-22],[-20,-14,130,-16]]),4,C.wood));S2(box(-246,-54,-222,0,1246),C.wood,5);
 /* watering can */
 at(174,0,0,()=>{ink(curve([[34,-96],[80,-104],[86,-52],[42,-28]],1247,.4),20);ink(curve([[34,-96],[80,-104],[86,-52],[42,-28]],1247,.4),9,C.tealL);ink(curve([[-28,-98],[-6,-138],[26,-132],[34,-100]],1248,.4),17);ink(curve([[-28,-98],[-6,-138],[26,-132],[34,-100]],1248,.4),7,C.tealL);
  ink(segs([[-34,-34,-84,-104]]),25);ink(segs([[-34,-34,-84,-104]]),14,C.tealL);S2(poly([[-110,-100],[-76,-124],[-70,-110],[-98,-90]],1249,.3),C.yel,5);
  const c=poly([[-42,-104],[42,-104],[50,0],[-50,0]],1250,.6);sh(c,C.tealL,6,()=>{fill(rects([[-60,-74,120,11],[-60,-30,120,8]]),C.yel);fill(rects([[24,-110,40,120]]),C.teal)});S2(ell(-2,-104,44,9,1251,.3),C.tealD,5)},.8);
 {const u=(T*.8)%1;const y=-78+u*30;S2(blob([[92,y-9],[86,y+3],[92,y+8],[98,y+3]],1252,.1),C.aqua,3.5)}}};

PROPS['roof']={w:500,h:456,d(){
 smoke(118,-388,.6,4,WHT,1261);
 /* a bit of the house, so that the roof has something to sit on */
 shape(box(-190,-66,190,0,1262),WHT,6);const w=rects([[-140,-34,64,40],[-32,-34,64,40],[76,-34,64,40]]);G(()=>{ctx.beginPath();ctx.rect(-190,-60,380,57);ctx.clip();fill(w,C.tealD);ink(w,5)});
 /* tiles, row over row */
 const R=poly([[-168,-290],[168,-290],[236,-58],[-236,-58]],1263,.7),n=6,HH=232/n;
 sh(R,TC,7,()=>{for(let j=n-1;j>=0;j--){const y=-290+j*HH,k=(y+HH*.6+290)/232,W=lerp(168,236,k)+20,q=lerp(36,46,k),a=new Path2D(),b=new Path2D(),c=new Path2D(),off=j%2?q/2:0;let i=0;for(let x=-W-q+off;x<W+q;x+=q,i++){const v=hash(i*3+j,j+5),P=v>.76?b:v<.2?c:a;P.moveTo(x,y-6);P.lineTo(x+q,y-6);P.lineTo(x+q,y+HH*.62);P.arc(x+q/2,y+HH*.62,q/2,0,Math.PI);P.closePath()}fill(a,TC);fill(b,OR);fill(c,TCD);ink(un(a,b,c),4.5)}});
 fill(polys([[[-244,-74],[244,-74],[248,-56],[-248,-56]]]),C.blueL);S2(rr(-246,-72,492,18,8),C.blueL,5.5);
 /* ridge */
 const rd=rects(row(8,i=>[-176+i*44,-306,44,24]),9);fill(rd,TCD);G(()=>{ctx.translate(2,-2);ink(rd,5)});
 /* chimney */
 shape(poly([[90,-236],[90,-372],[162,-372],[162,-236]],1264,.6),C.cream,6);ink(segs([[98,-340,118,-340],[132,-316,152,-316],[100,-290,122,-290],[134,-266,154,-266]]),4,STD);S2(box(80,-388,172,-368,1265),TC,5.5);
 /* the owner of the roof */
 at(-72,-300,0,()=>{const t=Math.sin(T*1.5);ink(curve([[24,-6],[46,0],[50+t*3,34],[36+t*9,62],[46+t*13,78]],1266,.3),13);
  fill(blob([[-28,2],[-34,-26],[-24,-62],[-8,-78],[14,-72],[30,-36],[34,2]],1267,.4),C.ink);fill(un(dots([[-14,-92,28]]),polys([[[-41,-96],[-39,-134],[-17,-114]],[[-13,-114],[7,-134],[12,-96]]])),C.ink);
  const b=1-blinkAt(T,1268);fill(un(ell(-25,-94,7.5,8*b+.6,1268,.1),ell(-4,-94,7.5,8*b+.6,1269,.1)),C.green);fill(rects([[-27,-100,4,12*b],[-6,-100,4,12*b]]),C.ink);fill(polys([[[-18,-84],[-11,-84],[-14.5,-79]]]),C.pink);ink(segs([[-34,-82,-52,-86],[-34,-77,-50,-74],[5,-82,22,-86],[5,-77,20,-74]]),2.5,C.cream);
  ink(segs([[-12,-4,-12,-24],[4,-4,4,-24]]),3,DK)})}};

PROPS['pool']={w:500,h:340,d(){
 /* deck */
 const D=poly([[-176,-262],[176,-262],[244,-22],[-244,-22]],1271,.8);fill(poly([[-244,-24],[244,-24],[244,0],[-244,0]],1272,.5),STD);G(()=>{ctx.translate(3,-2);ink(poly([[-244,-24],[244,-24],[244,0],[-244,0]],1272,.5),6)});
 sh(D,WHT,6,()=>ink(segs([...row(11,i=>[(i-5)*36,-270,(i-5)*52,-10]),...[-236,-204,-168,-126,-78,-48].map(y=>[-260,y,260,y])]),4,C.cream),2,-2);
 /* water with the two inner walls that can be seen */
 const wp=[[-140,-232],[140,-232],[186,-62],[-186,-62]],W=rr(0,0,0,0,0),Q=poly(wp,1273,.6);sh(Q,C.aqua,0,()=>{
  const l=[];for(let i=0;i<16;i++)if(i%2)l.push([-150+i*19,-236,19,14]);fill(rects([[-200,-240,400,34]]),WHT);fill(rects([[-200,-222,400,14]]),C.tealL);
  fill(rects([[-240,-204,480,160]]),'#6FC3CF');fill(blob([[-240,-110],[-120,-124],[0,-108],[120,-124],[240,-108],[240,-40],[-240,-40]],1274,.8),'#4FAFC2');
  const s=Math.sin(T*1.1)*5,r=(x,y,k)=>[[x-26*k+s,y],[x-13*k+s,y-7*k],[x+s,y],[x+13*k+s,y+6*k],[x+26*k+s,y]];ink(cs([r(-100,-188,.7),r(20,-190,.7),r(96,-176,.8),r(92,-140,1),r(-140,-92,1.1),r(20,-84,1.2),r(134,-90,1.1),r(-60,-74,1.1)],1275,.8),5,WHT)});
 G(()=>{ctx.translate(2,-2);ink(Q,6)});
 /* ladder: over the edge and down into the water */
 {const ld=x=>curve([[x+26,-242],[x+25,-296],[x+17,-324],[x+6,-322],[x,-300],[x,-182]],1276,.3),a=ld(46),b=ld(112),st=segs([[46,-226,112,-226],[46,-201,112,-201]]);G(()=>{ctx.translate(2,-1);ink(b,20);ink(a,20);ink(st,17)});ink(b,10,STEEL);ink(st,8,STEEL);ink(a,10,STEEL);fill(dots([[72,-242,9],[138,-242,9]]),SD);
 fill(rects([[30,-188,100,21]]),'#6FC3CF');ink(cs([[[26,-184],[40,-189],[56,-184],[72,-189],[88,-184],[104,-189],[130,-184]]],1277,.5),4.5,WHT)}
 /* lane rope */
 {const L=row(19,i=>[-157+i*17.4,-152+Math.sin(T*2+i*.7)*1.6,6.6]);ink(dots(L),4.5);fill(dots(L.filter((_,i)=>i%2)),WHT);fill(dots(L.filter((_,i)=>!(i%2))),C.tom)}
 /* rubber ring with a duck's head */
 at(-64+Math.sin(T*.6)*8,-112+Math.sin(T*1.4)*3,Math.sin(T*1.1)*.04,()=>{
  fill(ell(4,22,84,24,1278,.5),'#3C93A8');const O=ell(0,0,80,40,1279,.6),I=ell(0,-7,34,14,1280,.4);const P=un(O,I);G(()=>{fill(O,WHT);ctx.clip(O);const w=[];for(let i=0;i<4;i++){const a=i*Math.PI/2+.45;w.push([[0,-6],[Math.cos(a)*140,-6+Math.sin(a)*70],[Math.cos(a+.7)*140,-6+Math.sin(a+.7)*70]])}fill(polys(w),C.tom)});fill(I,'#4FAFC2');G(()=>{ctx.translate(2,-2);ink(P,6)});ink(cs([[[-58,-14],[-42,-26],[-20,-32]]],1281,.3),5,WHT)});
 /* slippers left at the edge */
 for(const [x,r] of[[150,.12],[182,-.1]])at(x,-34,r,()=>{S2(rr(-11,-24,22,38,10),C.yel,4.5);ink(segs([[-8,-4,0,-14,8,-4]]),4,C.tom)})}};

PROPS['apothecary']={w:466,h:476,d(){
 shape(box(-212,-346,212,0,1291),WHT,6);S2(box(-228,-362,228,-342,1292),C.cream,6);
 /* green front */
 shape(box(-204,-318,204,-252,1293),LF,6);
 /* small signs: pill, leaf, bottle */
 at(-150,-285,-.5,()=>{const P=rr(-27,-12,54,24,12);fill(P,WHT);G(()=>{ctx.clip(P);fill(rects([[0,-20,40,40]]),C.tom)});ink(P,4.5);ink(segs([[0,-11,0,11]]),4)});
 at(150,-285,0,()=>{S2(rr(-15,-15,30,34,6),C.crust,4.5);S2(rr(-10,-27,20,13,3),WHT,4.5);fill(rects([[-14,-6,28,15]]),WHT)});
 /* the cross: it blinks all night, ask the neighbours */
 const k=Math.floor(T*1.6)%3,X=(r,t)=>{const P=new Path2D();[[t,-r],[t,-t],[r,-t],[r,t],[t,t],[t,r],[-t,r],[-t,t],[-r,t],[-r,-t],[-t,-t],[-t,-r]].forEach((p,i)=>i?P.lineTo(...p):P.moveTo(...p));P.closePath();return P};
 at(0,-354,0,()=>{G(()=>{ctx.globalAlpha*=k?.35:.18;fill(dots([[0,0,122]]),C.green)});shape(X(100,36),WHT,7);fill(X(86,23),LF);ink(X(86,23),4.5);if(k)ink(X(64,k>1?6:12),6,C.green)});
 /* window with jars */
 const W=rects([[-188,-216,216,152]]);fill(W,SKY);G(()=>{ctx.clip(W);fill(polys([[[-190,-60],[-70,-220],[-20,-220],[-140,-56]]]),'#DDF0F2');fill(rects([[-190,-142,220,10],[-190,-74,220,14]]),C.wood);
  const j=(x,y,w,h,c)=>{S2(rr(x,y-h,w,h,6),WHT,4.5);fill(rects([[x+3,y-h*.6,w-6,h*.34]]),c);S2(rr(x+3,y-h-10,w-6,12,3),c,4)};
  j(-176,-142,34,42,C.tom);j(-134,-142,34,42,LF);j(-92,-142,34,42,C.blueD);j(-20,-142,34,42,C.yel)});
 S2(blob([[-49,-142],[-52,-176],[-38,-192],[-38,-204],[-30,-204],[-30,-192],[-25,-176],[-27,-142]],1294,.2),C.crust,4.5);
 /* mortar */
 ink(segs([[-104,-116,-78,-140]]),17);ink(segs([[-104,-116,-78,-140]]),8,C.cream);S2(blob([[-160,-118],[-150,-92],[-134,-84],[-140,-74],[-92,-74],[-98,-84],[-82,-92],[-72,-118],[-116,-114]],1295,.3),C.wall2,5);
 {const p=rr(-52,-94,62,20,10);fill(p,C.tom);fill(rects([[-21,-94,21,20]]),WHT);fill(rr(-14,-94,24,20,10),WHT);ink(p,4.5);ink(segs([[-21,-93,-21,-75]]),4)}
 G(()=>{ctx.translate(2,-2);ink(W,6)});S2(box(-196,-64,36,-48,1296),C.cream,5);fill(rects([[-196,-44,232,42]]),GR);ink(segs(row(4,i=>[-196+(i+1)*46,-44,-196+(i+1)*46,-4])),4,LF);
 /* sliding door */
 shape(rects([[56,-222,136,222]]),LF,6);const d=rects([[68,-208,52,200],[128,-208,52,200]]);fill(d,SKY);G(()=>{ctx.clip(d);fill(polys([[[60,-60],[170,-210],[200,-210],[84,-40]]]),'#DDF0F2')});ink(d,5);at(154,-134,0,()=>{fill(X(18,6),LF)});at(94,-134,0,()=>{fill(X(18,6),LF)});ink(segs([[112,-110,112,-84],[136,-110,136,-84]]),6);
 S2(poly([[-226,0],[-222,-12],[222,-12],[226,0]],1297,.4),C.blueL,5)}};

PROPS['restaurantf']={w:494,h:440,d(){
 shape(box(-206,-418,206,0,1301),C.cream,6);G(()=>{ctx.beginPath();ctx.rect(-204,-416,406,412);ctx.clip();ink(segs(row(14,j=>j).flatMap(j=>[[-196+hash(j,1)*330,-400+j*28,-176+hash(j,1)*330,-400+j*28],[-196+hash(j,2)*330,-390+j*28,-176+hash(j,2)*330,-390+j*28]])),4,ST)});
 S2(box(-222,-432,222,-412,1302),C.maroon,6);
 /* sign: plate, fork, knife */
 S2(rr(-116,-404,232,92,46),C.maroon,6);S2(dots([[0,-358,38]]),WHT,5);ink(dots([[0,-358,24]]),4,C.blueL);
 ink(segs([[-66,-384,-66,-366],[-76,-384,-76,-368],[-56,-384,-56,-368],[-66,-366,-66,-330]]),5.5,C.yel);ink(curve([[-76,-370],[-66,-358],[-56,-370]],1303,.2),5.5,C.yel);ink(segs([[66,-384,66,-330]]),6,C.yel);fill(blob([[63,-388],[72,-380],[75,-362],[73,-350],[63,-350]],1304,.2),C.yel);
 /* door and window full of evening */
 S2(rects([[-184,-228,232,150]]),C.wood,5);const W=rects([[-174,-218,212,130]]);fill(W,GLOW);G(()=>{ctx.clip(W);ink(segs([[-116,-220,-116,-184],[-20,-220,-20,-184]]),4);fill(polys([[[-134,-166],[-124,-186],[-108,-186],[-98,-166]],[[-38,-166],[-28,-186],[-12,-186],[-2,-166]]]),C.tom);
  fill(rects([[-180,-138,230,60]]),C.tom);ink(segs(row(11,i=>[-170+i*21,-138,-172+i*21,-84])),4,C.tomD);ink(segs([[-180,-140,50,-140]]),7,C.yel)});ink(W,5);
 S2(rects([[78,-236,106,236]]),C.wood,6);const g=rects([[92,-222,78,120]]);fill(g,GLOW);ink(g,5);fill(rects([[92,-88,78,70]]),C.maroon);ink(rects([[92,-88,78,70]]),4);fill(dots([[100,-96,6]]),C.yel);
 awning(-222,222,-302,54,8,C.tomD,C.tom,.92,5.5);
 /* two chairs and the table, laid for two */
 for(const s of[-1,1])at(-92+s*104,0,0,()=>{ctx.scale(s,1);ink(segs([[-26,-62,-34,0],[18,-62,24,0],[20,-66,34,-150]]),12);ink(segs([[-26,-62,-34,0],[18,-62,24,0],[20,-66,34,-150]]),4,C.tealL);S2(rr(18,-154,24,54,8),C.tealL,5);S2(rr(-34,-70,62,14,6),C.tealL,5)});
 ink(segs([[-92,-60,-92,-6],[-126,-4,-58,-4]]),13);
 const c=poly([[-164,-116],[-20,-116],[-10,-52],[-36,-62],[-62,-50],[-92,-62],[-122,-50],[-148,-62],[-174,-52]],1306,.5);sh(c,WHT,6,()=>{const l=[],m=[];for(let i=0;i<9;i++)l.push([-180+i*22,-120,11,80]);for(let j=0;j<3;j++)m.push([-190,-112+j*22,200,11]);G(()=>{ctx.globalAlpha*=.62;fill(rects(l),C.tom);fill(rects(m),C.tom)})},2,-2);S2(ell(-92,-118,76,13,1307,.4),WHT,5.5);
 /* spaghetti, a bottle, two glasses */
 S2(ell(-104,-122,36,8,1308,.3),C.aqua,4.5);S2(blob([[-130,-124],[-122,-140],[-104,-147],[-86,-140],[-78,-124],[-104,-119]],1309,.4),C.yel,4.5);ink(cs([[[-120,-130],[-108,-138],[-94,-130]],[[-112,-126],[-100,-132],[-88,-126]]],1310),3,C.wall2);S2(dots([[-104,-146,8]]),C.tom,4);
 S2(blob([[-64,-122],[-65,-154],[-56,-166],[-56,-186],[-44,-186],[-44,-166],[-35,-154],[-36,-122]],1311,.2),LD,5);fill(rects([[-61,-150,22,16]]),WHT);
 for(const x of[-150,-26]){ink(segs([[x,-140,x,-122],[x-7,-121,x+7,-121]]),4);const q=new Path2D();q.moveTo(x-10,-158);q.quadraticCurveTo(x-10,-138,x,-138);q.quadraticCurveTo(x+10,-138,x+10,-158);q.closePath();S2(q,C.tomD,4)}
 /* a bay tree by the door */
 S2(dots([[206,-88,30]]),LF,5.5);ink(cs([[[192,-94],[200,-88],[208,-94]],[[204,-76],[212,-71],[220,-77]],[[204,-106],[211,-101],[218,-107]]],1312),4,GR);ink(segs([[206,-58,206,-40]]),9,C.wood);S2(poly([[186,-44],[226,-44],[220,0],[192,0]],1313,.4),C.tom,5);
 ink(segs([[-242,0,242,0]]),7)}};
})();
