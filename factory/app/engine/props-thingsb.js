/* PROPS, group "things b": uniforms, party, shopping, money, tools. Origin = bottom centre, y goes up into the negative. */
(()=>{
const leaf='#2F8F62',grass='#5FB56A',sky='#BFE0E6',steel='#E9EEF0',steelD='#9DB0B8',cob='#3F68A6',kraft='#CF9458',kraftL='#E3B27B',woodD='#73371C',navy='#2C3557',police='#34529A',policeD='#243B78',wht='#FFFAEE';
// --- tiny drawing kit
const rp=(pts,r=8,id=1,a=.6)=>{const p=jit(pts,id,a),n=p.length,P=new Path2D(),m=(u,v)=>[(u[0]+v[0])/2,(u[1]+v[1])/2];P.moveTo(...m(p[n-1],p[0]));
 for(let i=0;i<n;i++){const a=p[(i-1+n)%n],b=p[i],c=p[(i+1)%n],q=m(b,c),ax=a[0]-b[0],ay=a[1]-b[1],cx=c[0]-b[0],cy=c[1]-b[1],la=Math.hypot(ax,ay)||1,lc=Math.hypot(cx,cy)||1;
  const t=Math.tan(Math.acos(cl((ax*cx+ay*cy)/(la*lc),-1,1))/2);P.arcTo(b[0],b[1],c[0],c[1],Math.min(r,t*Math.min(la,lc)*.47));P.lineTo(q[0],q[1])}P.closePath();return P};
const bx=(x0,y0,x1,y1,r=8,id=1,a=.6)=>rp([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],r,id,a);
const B=(p,id=1,a=.6)=>blob(p,id,a),E=(x,y,rx,ry,id=1,a=.4)=>ell(x,y,rx,ry,id,a);
const L=(pts,w=5,c=C.ink,id=1)=>ink(curve(pts,id,.4),w,c);
const segs=a=>{const P=new Path2D();for(const s of a){P.moveTo(s[0],s[1]);P.lineTo(s[2],s[3])}return P};
const dots=(a,r)=>{const P=new Path2D();for(const [x,y,q] of a){const k=q||r;P.moveTo(x+k,y);P.arc(x,y,k,0,6.2832)}return P};
const tubes=(list,w,c,o=10)=>{G(()=>{ctx.translate(3,-2);for(const P of list)ink(P,w+o)});for(const P of list)ink(P,w,c)};
const tube=(pts,w,c,id=1,o)=>tubes([curve(pts,id,.4)],w,c,o);
const pat=(P,c,f,w=6,dx=4,dy=-3)=>{fill(P,c);G(()=>{ctx.clip(P);f()});if(w)G(()=>{ctx.translate(dx,dy);ink(P,w)})};
const S2=(P,c,w=5)=>shape(P,c,w,3,-2);
const txt=(s,x,y,px,c=C.ink,f='800',ff='Sh')=>{ctx.font=`${f} ${px}px ${ff}`;ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle=c;ctx.fillText(s,x,y)};
const at=(x,y,r,f,s=1)=>G(()=>{ctx.translate(x,y);if(r)ctx.rotate(r);if(s!==1)ctx.scale(s,s);f()});
const row=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const petals=(x,y,r,n,k=.36,w=0)=>{const P=new Path2D();for(let i=0;i<n;i++){const u=i/n*6.2832-Math.PI/2,q=r*(1-k),cx=x+Math.cos(u)*q,cy=y+Math.sin(u)*q;P.moveTo(cx+Math.cos(u)*r*k,cy+Math.sin(u)*r*k);P.ellipse(cx,cy,r*k,w||r*k*(n>6?.8:1),u,0,6.2832)}P.moveTo(x+r*.6,y);P.arc(x,y,r*.6,0,6.2832);return P};
const bloom=(x,y,r,n,c,c2,id)=>{fill(petals(x,y,r,n),c);if(c2)fill(E(x,y,r*.3,r*.3,id+1,.2),c2)};
const star=(x,y,R,q=.46,r=0,n=5)=>row(n*2,i=>{const u=-Math.PI/2+i*Math.PI/n+r,k=i%2?R*q:R;return[x+Math.cos(u)*k,y+Math.sin(u)*k]});
const stars=(l,R)=>{const P=new Path2D();for(const [x,y] of l)star(x,y,R).forEach((p,i)=>i?P.lineTo(...p):P.moveTo(...p));return P};
const spark=(x,y,r,c=wht)=>{const P=new Path2D();P.moveTo(x,y-r);P.quadraticCurveTo(x,y,x+r*.8,y);P.quadraticCurveTo(x,y,x,y+r);P.quadraticCurveTo(x,y,x-r*.8,y);P.quadraticCurveTo(x,y,x,y-r);P.closePath();G(()=>{ctx.translate(1.5,-1);ink(P,9)});fill(P,c)}; // glint
const cyl=(x,y0,y1,rx,ry,rb=rx)=>{const P=new Path2D();P.moveTo(x-rx,y0);P.lineTo(x-rb,y1);P.ellipse(x,y1,rb,ry*rb/rx,0,Math.PI,0,true);P.lineTo(x+rx,y0);P.ellipse(x,y0,rx,ry,0,0,Math.PI,true);P.closePath();return P};
const heart=(x,y,s,id=1)=>{const P=new Path2D();P.moveTo(x,y+s*.9);P.bezierCurveTo(x-s*1.5,y-s*.1,x-s*.9,y-s*1.15,x,y-s*.4);P.bezierCurveTo(x+s*.9,y-s*1.15,x+s*1.5,y-s*.1,x,y+s*.9);P.closePath();return P};
const eur=(x,y,s,c,w)=>{if(RU()){ink(rubP(x,y,s),w,c);return}const P=new Path2D();P.arc(x+s*.18,y,s*.82,-.85,.85,true);P.moveTo(x-s*1,y-s*.24);P.lineTo(x+s*.3,y-s*.24);P.moveTo(x-s*1,y+s*.24);P.lineTo(x+s*.2,y+s*.24);ink(P,w,c)};
const gear=(R,n,a,q=.78)=>{const p=[],d=6.2832/n;for(let i=0;i<n;i++)for(const [k,r] of[[-.32,q],[-.2,1],[.2,1],[.32,q]])p.push([Math.cos(a+(i+k)*d)*R*r,Math.sin(a+(i+k)*d)*R*r]);return rp(p,4,1,0)};

// ================= LAW, UNIFORMS, OLD TIMES =================
PROPS.gavel={w:310,h:236,grip:[-48,-24],d(o){const k=Math.max(0,Math.sin(T*3.4)-.2);
 const b=cyl(-48,-46,-24,98,20);shape(b,C.wood,7);fill(cyl(-48,-26,-22,96,19),woodD);shape(cyl(-48,-46,-24,98,20),'rgba(0,0,0,0)',7);S2(E(-48,-46,97,20,3001),C.crust,5);ink(E(-48,-46,66,12,3002),4,C.wood);
 if(k<.2)ink(segs([[-134,-88,-154,-102],[-140,-68,-160,-70],[44,-84,64,-94],[46,-64,68,-62]]),7);
 G(()=>{ctx.translate(130,-206);ctx.rotate(k*.24);ctx.translate(-130,206);at(-46,-146,-.3,()=>{
  tubes([curve([[34,0],[110,-3],[186,0]],3003,.3)],18,C.crust);S2(E(188,0,16,16,3004),C.wood);L([[60,-5],[150,-5]],4,kraftL,3005);
  shape(bx(-36,-56,38,56,6,3006),C.crust,6);fill(bx(-34,-54,-16,54,4,3007),kraftL);for(const s of[-1,1])S2(bx(-39,s*36-6,41,s*36+6,3,3008+s),C.yel,4.5);
  for(const s of[-1,1])shape(bx(-48,s*60-15,50,s*60+15,8,3010+s),C.wood,6)})})}};

PROPS.waterpistol={w:350,h:216,grip:[-104,-52],d(o){const u=T*1.6;G(()=>{ctx.translate(-20,0);
 for(let i=0;i<3;i++){const v=(u+i/3)%1,x=134+v*56,y=-134+v*v*44,r=9.5-v*2;S2(B([[x+r*1.5,y],[x-r*.2,y-r],[x-r*1.5,y],[x-r*.2,y+r]],3020+i,.2),'#8CC7E8',4)}
 S2(bx(-118,-212,20,-160,22,3024),sky,6);G(()=>{ctx.clip(bx(-118,-212,20,-160,22,3024));fill(B([[-130,-190+Math.sin(T*3)*3],[-80,-184],[-30,-190],[30,-186-Math.sin(T*3)*3],[30,-150],[-130,-150]],3025),'#6FB2DA');fill(dots([[-90,-172],[-40,-176],[-60,-166]],5),wht)});ink(segs([[-96,-203,-60,-203]]),6,wht);G(()=>{ctx.translate(3,-2);ink(bx(-118,-212,20,-160,22,3024),5)});S2(bx(-88,-226+10,-56,-206,5,3026),C.yel,5);
 tube([[-60,-100],[-44,-58],[-4,-54],[14,-100]],9,grass,3027,9);S2(B([[-44,-104],[-18,-104],[-18,-88],[-30,-70],[-38,-72],[-34,-90]],3028),C.tom,5);
 shape(rp([[-128,-112],[-58,-112],[-72,-6],[-146,-10]],14,3029),grass,6);ink(segs([[-122,-76,-84,-73],[-125,-56,-87,-53],[-128,-36,-90,-33]]),6,leaf);
 shape(bx(92,-150,122,-114,6,3030),C.tom,6);
 const P=rp([[-142,-168],[66,-168],[98,-152],[98,-108],[4,-98],[-142,-98]],18,3031);pat(P,grass,()=>{ctx.fillStyle=leaf;ctx.fillRect(-150,-112,260,24);L([[-122,-156],[40,-156]],7,C.green,3032)},7);
 ink(segs([[50,-146,50,-118],[64,-146,64,-118],[78,-144,78,-118]]),5,leaf);fill(poly(star(-94,-134,20,.48),3033,.3),C.yel)})}};

PROPS.swordshield={w:310,h:330,grip:[-110,-120],d(o){
 at(86,-160,.17,()=>{ // sword, point down, nicked and rusty
  const b=poly([[-19,-76],[19,-76],[18,-22],[11,-14],[18,-4],[17,60],[9,66],[16,76],[14,128],[0,156],[-14,128],[-19,-10]],3041,.4);pat(b,steel,()=>{ctx.fillStyle=steelD;ctx.fillRect(1,-90,30,260);fill(dots([[-10,-34,6],[10,30,7],[-9,56,5],[8,104,6],[-4,118,4],[-12,10,3]]),kraft)},6);
  tube([[0,-96],[0,-138]],17,C.wood,3042);ink(segs([[-8,-104,8,-110],[-8,-118,8,-124],[-8,-132,8,-138]]),4,C.crust);S2(E(0,-152,15,15,3043),C.yel);
  shape(rp([[-54,-94],[54,-94],[58,-74],[-58,-74]],9,3044),C.yel,6);S2(E(0,-84,9,9,3045),C.tom,4)});
 G(()=>{const s=Math.sin(T*1.3)*8;ink(segs([[146,-232,146+s*.2,-150+s]]),2.5);const x=146+s*.2,y=-140+s;ink(segs([[x-16,y-10,x+16,y+10],[x-18,y,x+18,y],[x-16,y+10,x+16,y-10]]),3);fill(E(x,y,10,11,3046),C.ink);fill(dots([[x-3,y+3],[x+4,y+3]],2.4),wht)});
 const S=[[-140,-240],[-96,-232],[-50,-250],[-4,-232],[40,-240],[44,-150],[26,-76],[-50,-4],[-126,-76],[-144,-150]];
 const P=rp(S,10,3047);pat(P,C.tom,()=>{ctx.fillStyle=C.cream;ctx.fillRect(-50,-260,120,130);ctx.fillRect(-160,-130,110,140);
  at(-50,-130,0,()=>{ // the heraldic beast is a snail
   shape(B([[-62,34],[-50,16],[-10,18],[24,14],[34,-20],[44,-34],[60,-30],[62,-14],[52,4],[46,34],[20,42],[-40,42]],3048),C.yel,5,2,-2);L([[44,-32],[40,-54]],5,C.ink,3049);L([[56,-32],[62,-52]],5,C.ink,3050);fill(dots([[40,-55],[62,-53]],5),C.ink);
   shape(E(-10,-14,38,36,3051),C.cheese,5,2,-2);L([[-34,8],[-40,-20],[-10,-40],[16,-18],[2,4],[-18,-2],[-16,-18],[-4,-16]],5,C.wood,3052)})},0);
 G(()=>{ctx.clip(P);ink(P,30,C.crust);fill(dots([[-128,-222],[-50,-236],[28,-222],[30,-150],[-130,-150],[10,-78],[-110,-78],[-50,-22]],5),C.yel)});G(()=>{ctx.translate(4,-3);ink(P,7)});
 ink(segs([[-104,-206,-88,-190],[-96,-190,-80,-206],[10,-54,-6,-68]]),5,C.tomD)}};

const badge=(x,y,s)=>at(x,y,0,()=>{S2(rp([[-30,-34],[0,-42],[30,-34],[30,4],[0,36],[-30,4]],7,3060),C.yel,5);fill(poly(star(0,-6,19,.46),3061,.3),policeD)},s);
PROPS.policecap={w:290,h:206,grip:[-104,-58],d(o){
 const t=B([[-132,-138],[-104,-168],[-40,-194],[40,-194],[104,-168],[132,-138],[112,-104],[88,-88],[-88,-88],[-112,-104]],3062);pat(t,police,()=>{fill(B([[-140,-126],[-60,-106],[60,-106],[140,-126],[120,-70],[-120,-70]],3063),policeD);L([[-104,-152],[-60,-172],[-20,-180]],8,'#6C8AD0',3064)},7);
 const b=rp([[-92,-102],[92,-102],[96,-50],[-96,-50]],5,3065);pat(b,C.cream,()=>{const P=new Path2D();for(let i=0;i<12;i++)for(let j=0;j<3;j++)if((i+j)%2)P.rect(-102+i*17,-103+j*17,17,17);fill(P,navy)},6);
 const v=B([[-100,-56],[-50,-48],[0,-45],[50,-48],[100,-56],[98,-30],[60,-10],[0,-3],[-60,-10],[-98,-30]],3066);pat(v,'#2B3350',()=>L([[-70,-32],[-30,-22],[14,-20]],7,'#6B7796',3067),7);
 tube([[-94,-60],[-50,-50],[0,-47],[50,-50],[94,-60]],6,C.yel,3068,7);for(const s of[-1,1])S2(E(s*95,-62,9,9,3069),C.yel,4.5);
 badge(0,-124,1.12)}};

const un=(...a)=>{const P=new Path2D();for(const q of a)P.addPath(q);return P};
PROPS.policecar={w:520,h:304,d(o={}){const m=o&&o.moving,f=Math.floor(T*4)%2;G(()=>{if(m)ctx.translate(0,Math.abs(Math.sin(T*13))*-3);
 // blue lamp
 S2(bx(-38,-254,82,-238,4,3701),C.ink,0);S2(rp([[-32,-288],[20,-288],[20,-250],[-36,-250]],12,3702),f?'#8FD0F2':cob,6);S2(rp([[24,-288],[74,-288],[78,-250],[24,-250]],12,3703),f?cob:'#8FD0F2',6);ink(segs([[-20,-278,-20,-266],[38,-278,38,-266]]),5,wht);
 if(f)ink(segs([[-50,-290,-66,-300],[92,-290,108,-300],[-54,-268,-74,-268],[96,-268,116,-268]]),6,cob);
 shape(B([[-132,-138],[-84,-206],[-58,-234],[-10,-240],[80,-238],[118,-222],[150,-178],[176,-138]],3704),wht,6);
 const w=un(poly([[-96,-146],[-60,-212],[0,-218],[0,-146]],3705,.4),poly([[20,-146],[20,-218],[84,-217],[106,-204],[134,-146]],3706,.4));fill(w,sky);G(()=>{ctx.clip(w);fill(un(poly([[-60,-140],[-20,-230],[0,-230],[-40,-140]],3707,.2),poly([[44,-140],[84,-230],[112,-230],[72,-140]],3708,.2)),wht)});G(()=>{ctx.translate(2,-2);ink(w,5)});
 const b=B([[-244,-62],[-244,-112],[-226,-136],[-160,-148],[-60,-152],[60,-152],[180,-150],[234,-138],[246,-112],[244,-62],[200,-48],[-200,-48]],3709,.7);pat(b,wht,()=>{ctx.fillStyle=police;ctx.fillRect(-260,-118,520,40);ctx.fillStyle=C.blueL;ctx.fillRect(-260,-66,520,30)});speck(b,.07);
 ink(un(curve([[10,-148],[10,-62]],3710,.3),curve([[-72,-146],[-84,-100],[-76,-62]],3711,.3),segs([[28,-130,50,-130]])),5);
 at(-34,-98,0,()=>{S2(rp([[-25,-29],[0,-36],[25,-29],[25,4],[0,30],[-25,4]],7,3712),C.yel,5);fill(poly(star(0,-5,16,.46),3713,.2),policeD)});
 const a=new Path2D();for(const x of[-140,142]){a.moveTo(x+58,-44);a.arc(x,-46,58,0,Math.PI,true);a.lineTo(x-58,-44);a.closePath()}fill(a,C.ink);
 S2(E(-222,-112,17,17,3714),C.yel,5);S2(rr(228,-124,18,28,5),C.tom,5);S2(rr(-258,-72,64,20,8),steel,5);S2(rr(200,-72,56,20,8),steel,5)});
 const W=[[-140,-46],[142,-46]],q=k=>dots(W.map(([x,y])=>[x,y,46*k])),a0=m?-T*9:0,P=new Path2D();for(const [x,y] of W)for(let i=0;i<5;i++){const a=i*1.2566+.4+a0;P.moveTo(x,y);P.lineTo(x+Math.cos(a)*19,y+Math.sin(a)*19)}fill(q(1),C.ink);ink(q(.79),3.2,C.blueD);fill(q(.56),steel);ink(P,4.5)}};

const anchor=(x,y,s,c,w)=>at(x,y,0,()=>{const P=new Path2D();P.moveTo(8,-31);P.arc(0,-31,8,0,6.2832);P.moveTo(0,-22);P.lineTo(0,32);P.moveTo(-15,-11);P.lineTo(15,-11);P.moveTo(-29,6);P.bezierCurveTo(-26,26,-12,32,0,33);P.bezierCurveTo(12,32,26,26,29,6);P.moveTo(-36,15);P.lineTo(-29,4);P.lineTo(-19,12);P.moveTo(36,15);P.lineTo(29,4);P.lineTo(19,12);ink(P,w,c)},s);
PROPS.captainhat={w:300,h:214,grip:[-106,-62],d(o){
 const t=B([[-138,-132],[-126,-166],[-70,-194],[0,-204],[70,-194],[126,-166],[138,-132],[116,-102],[90,-92],[-90,-92],[-116,-102]],3080);pat(t,wht,()=>{fill(B([[-150,-128],[-70,-112],[70,-112],[150,-128],[120,-80],[-120,-80]],3081),C.blueL);ink(segs([[-100,-128,-84,-150],[100,-128,84,-150],[-68,-116,-60,-138],[68,-116,60,-138]]),5,C.blueL)},7);
 shape(rp([[-94,-106],[94,-106],[98,-54],[-98,-54]],5,3082),navy,6);
 const v=B([[-102,-60],[-50,-52],[0,-49],[50,-52],[102,-60],[100,-32],[62,-12],[0,-4],[-62,-12],[-100,-32]],3083);pat(v,'#2B3350',()=>0,7);
 const lf=new Path2D();for(const s of[-1,1])for(let i=0;i<5;i++){const x=s*(16+i*15),y=-24-i*i*.9;lf.moveTo(x,y);lf.ellipse(x,y-5,9,4,s*-.7,0,6.2832);lf.moveTo(x,y);lf.ellipse(x+s*3,y+4,9,4,s*.4,0,6.2832)}fill(lf,C.yel);
 tube([[-96,-66],[-50,-56],[0,-53],[50,-56],[96,-66]],8,C.yel,3084,7);ink(segs(row(15,i=>{const x=-84+i*12,y=-54-Math.pow(x/96,2)*11;return[x-3,y+3,x+3,y-3]})),3,C.crust);for(const s of[-1,1])S2(E(s*97,-68,10,10,3085),C.yel,4.5);
 S2(E(0,-122,47,49,3086),navy,6);ink(E(0,-122,40,42,3087),4,C.yel);anchor(0,-122,.86,C.yel,8)}};

PROPS.crown={w:290,h:226,grip:[-96,-44],d(o){at(0,0,-.05,()=>{
 for(const s of[-1,1])S2(B([[s*4,-60],[s*6,-116],[s*40,-140],[s*82,-128],[s*102,-96],[s*96,-60]],3100+s),C.tomD,6);
 const P=new Path2D();P.moveTo(-98,-24);P.lineTo(-124,-150);P.quadraticCurveTo(-90,-112,-62,-92);P.quadraticCurveTo(-30,-130,0,-186);P.quadraticCurveTo(30,-130,62,-92);P.quadraticCurveTo(90,-112,124,-150);P.lineTo(98,-24);P.quadraticCurveTo(0,4,-98,-24);P.closePath();
 pat(P,C.yel,()=>{fill(poly([[50,-100],[124,-160],[110,0],[34,0]],3102,.4),C.cheese);fill(poly([[0,-190],[34,-130],[18,-70],[0,-70]],3103,.4),C.cheese);L([[-106,-128],[-96,-76]],7,wht,3104)},7);
 const b=new Path2D();b.moveTo(-108,-66);b.quadraticCurveTo(0,-34,108,-66);b.lineTo(100,-18);b.quadraticCurveTo(0,14,-100,-18);b.closePath();shape(b,C.wall2,6);
 S2(E(0,-22,22,17,3105),C.tom,5);for(const s of[-1,1]){S2(rp([[s*54-14,-30],[s*54,-45],[s*54+14,-30],[s*54,-15]],3,3106+s),s<0?C.tealL:C.tealL,5);S2(E(s*88,-42,8,9,3108+s),C.blueL,4.5)}ink(segs([[-10,-28,-3,-31]]),5,'#FFB3A3');
 S2(rp([[0,-138],[17,-112],[0,-86],[-17,-112]],4,3110),cob,5);ink(segs([[-6,-112,0,-122]]),4,C.blueL);
 for(const [x,y,r,c] of[[-124,-156,15,C.tom],[0,-196,19,C.tom],[124,-156,15,C.tom]]){S2(E(x,y,r,r,3112+x),c,6);fill(dots([[x-r*.35,y-r*.35]],r*.24),wht)}});
 const g=Math.abs(Math.sin(T*1.7));spark(-70,-170,14+g*8);spark(96,-196+8,10+(1-g)*8)}};

PROPS.stethoscope={w:250,h:310,grip:[-30,-150],d(o){G(()=>{ctx.translate(-14,0);
 const a=[-1,1].map(s=>curve([[-30+s*42,-288],[-30+s*66,-262],[-30+s*62,-206],[-30+s*28,-166],[-30,-150]],3120+s,.3));
 tubes(a,10,steelD,9);tubes([curve([[-30,-150],[-32,-96],[-14,-36],[34,-16],[80,-36],[90,-96]],3123,.3),curve([[-30-46,-186],[-30,-150]],3125,.2),curve([[-30+46,-186],[-30,-150]],3126,.2)],17,C.tealL);L([[-36,-108],[-18,-46],[30,-22]],4,C.aqua,3124);
 for(const s of[-1,1])at(-30+s*36,-292,s*.9,()=>S2(E(0,0,11,16,3127+s),C.ink,0));
 S2(bx(76,-116,106,-94,5,3129),steelD);const b=1+Math.pow(Math.max(0,Math.sin(T*5)),6)*.16;
 shape(E(88,-152,44,44,3130),steel,7);S2(E(88,-152,31,31,3131),wht,4.5);at(88,-151,0,()=>fill(heart(0,0,17),C.tom),b);L([[58,-172],[70,-184]],6,wht,3132)})}};

// ================= GADGETS =================
PROPS.radio={w:300,h:290,grip:[0,-218],d(o){
 tubes([curve([[84,-180],[126,-276]],3140,.3)],5,steelD,7);S2(E(127,-278,9,9,3141),C.yel,4.5);
 const w=Math.floor(T*3)%3;ink(((P)=>{for(let i=0;i<=1;i++){P.moveTo(127-Math.cos(.5)*(22+i*15),-278-Math.sin(.5)*(22+i*15));P.arc(127,-278,22+i*15,Math.PI+.5,Math.PI-.7,true)}return P})(new Path2D()),w?5:4,C.tom);
 tube([[-74,-178],[-68,-214],[0,-222],[60,-214],[66,-178]],14,C.wood,3142);for(const s of[-1,1])S2(bx(s*92-16,-20,s*92+16,0,4,3143+s),C.ink,0);
 const b=bx(-138,-186,138,-12,34,3144);pat(b,C.tealL,()=>{ctx.fillStyle=C.teal;ctx.fillRect(-150,-34,300,30);L([[-108,-174],[80,-174]],6,C.aqua,3145)},7);
 S2(E(-66,-98,58,58,3146),C.cream,6);const g=[];for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(i*i+j*j<11)g.push([-66+i*14,-98+j*14]);fill(dots(g,4.4),C.wood);
 S2(bx(10,-160,122,-104,8,3147),'#FFE9A8',5);ink(segs(row(9,i=>[22+i*11,-146,22+i*11,i%2?-138:-132])),3.5);ink(segs([[22,-120,110,-120]]),4,C.crust);const n=66+Math.sin(T*.8)*22;ink(segs([[n,-152,n,-112]]),6,C.tom);
 for(const [x,r] of[[38,-.6],[94,.5]])at(x,-66,r,()=>{S2(E(0,0,23,23,3148+x),C.tom,5);ink(segs([[0,-4,0,-17]]),6,C.cream)})}};

const puff=(l)=>{const P=dots(l);G(()=>{ctx.translate(2,-2);ink(P,11)});fill(P,wht)};
PROPS.machine={w:400,h:420,d(o){const sh=Math.sin(T*22)*.8;
 const pf=[];for(let i=0;i<4;i++){const u=(T*.35+i/4)%1,x=84+u*52,y=-330-u*56,r=(12+u*18)*cl((1-u)*4);pf.push([x,y,r],[x+r*.9,y+r*.3,r*.7],[x-r*.8,y+r*.35,r*.65])}puff(pf);
 for(const x of[-118,92])S2(bx(x-20,-32,x+20,0,5,3150+x),C.ink,0);
 G(()=>{ctx.translate(sh,0);
 // chimney, funnel with a sock going in
 tube([[34,-226],[34,-286],[66,-310]],26,C.blue,3152);S2(rp([[48,-322],[70,-342],[96,-312],[74,-294]],4,3153),C.blueD,6);S2(bx(12,-246,58,-226,4,3154),steelD,5);
 at(-88,-284+Math.sin(T*3)*6,.1,()=>pat(rp([[-19,30],[19,30],[19,-74],[4,-92],[-52,-92],[-60,-72],[-50,-56],[-19,-54]],14,3155),C.pink,()=>{ctx.fillStyle=C.tom;ctx.fillRect(-60,-14,90,12);ctx.fillRect(-60,-38,90,12);fill(E(-56,-74,20,26,3156),C.tom);fill(E(20,-88,18,18,3151),C.tom)},6));
 shape(rp([[-150,-292],[-34,-292],[-70,-236],[-74,-214],[-110,-214],[-114,-236]],6,3157),C.yel,6);
 // body
 const b=bx(-150,-222,122,-24,20,3158);pat(b,C.tealL,()=>{ctx.fillStyle=C.teal;ctx.fillRect(-160,-62,300,50);L([[-122,-208],[60,-208]],6,C.aqua,3159)},7);fill(dots([[-134,-204],[104,-204],[-134,-42],[104,-42]],5),C.ink);
 // gauge
 S2(E(-88,-148,44,44,3160),C.cream,6);ink(segs(row(7,i=>{const a=Math.PI+i*Math.PI/6;return[-88+Math.cos(a)*34,-140+Math.sin(a)*34,-88+Math.cos(a)*26,-140+Math.sin(a)*26]})),4.5);G(()=>{ctx.beginPath();ctx.arc(-88,-140,30,-.55,0);ctx.lineWidth=8;ctx.strokeStyle=C.tom;ctx.stroke()});const a=-.7+Math.sin(T*9)*.16+Math.sin(T*2.3)*.2;ink(segs([[-88,-140,-88+Math.cos(a)*32,-140+Math.sin(a)*32]]),6,C.tom);fill(dots([[-88,-140]],7),C.ink);
 // buttons
 const on=Math.floor(T*3)%3;[[C.tom,0],[C.yel,1],[C.green,2]].forEach(([c,i])=>{S2(E(-22+i*36,-190,13,13,3162+i),on===i?wht:c,5)});
 S2(bx(-128,-88,-34,-46,8,3166),C.maroon,5);fill(rr(-120,-81,78,26,4),C.ink);G(()=>{ctx.beginPath();ctx.rect(-118,-80,76,24);ctx.clip();const P=new Path2D();for(let x=-124;x<=-36;x+=4)P.lineTo(x,-68+Math.sin(x*.22+T*8)*7);ink(P,4,C.green)})});
 // gears
 const g=(x,y,R,n,s,c,c2,ph)=>at(x,y,0,()=>{const P=gear(R,n,T*s+ph);shape(P,c,6);const q=T*s+ph,h=dots(row(4,i=>[Math.cos(q+i*1.571)*R*.45,Math.sin(q+i*1.571)*R*.45]),R*.14);fill(h,c2);ink(h,3.5);S2(E(0,0,R*.18,R*.18,3170+R),C.cream,4.5)});
 g(120,-118,70,10,.8,C.tom,C.tomD,0);g(34,-78,44,7,-1.143,C.yel,C.crust,.4);g(10,-140,28,6,1.6,C.cream,C.blue,.2);
 // lever
 at(-150,-120,-.75+Math.sin(T*2)*.12,()=>{tube([[0,0],[0,-52]],9,steelD,3180,8);S2(E(0,-58,14,14,3181),C.tom,5)})}};

const die=(x,y,s,c,cs,cd,pc,f,id,r=0)=>at(x,y,r,()=>{const a=s*.87,b=s/2,H=rp([[0,-s],[a,-b],[a,b],[0,s],[-a,b],[-a,-b]],s*.17,id,.5);
 pat(H,c,()=>{fill(poly([[-a-3,-b],[0,0],[0,s+3],[-a-3,b]],id+1,0),cs);fill(poly([[a+3,-b],[0,0],[0,s+3],[a+3,b]],id+2,0),cd);ink(segs([[0,0,-a+4,-b+2],[0,0,a-4,-b+2],[0,0,0,s-5]]),4,wht)},7);
 const D=[[],[[.5,.5]],[[.27,.27],[.73,.73]],[[.24,.24],[.5,.5],[.76,.76]],[[.27,.27],[.73,.73],[.27,.73],[.73,.27]],[[.25,.25],[.75,.75],[.25,.75],[.75,.25],[.5,.5]],[[.27,.22],[.27,.5],[.27,.78],[.73,.22],[.73,.5],[.73,.78]]];
 [[a,b,-a,b,0,-s],[a,b,0,s,-a,-b],[a,-b,0,s,0,0]].forEach((m,i)=>G(()=>{ctx.transform(...m);fill(dots(D[f[i]],.105),pc)}))});
PROPS.dice={w:310,h:234,grip:[-78,-22],d(o){
 // pawn
 at(98,0,0,()=>{shape(B([[-46,-14],[-40,-34],[-24,-46],[-15,-92],[-20,-108],[20,-108],[15,-92],[24,-46],[40,-34],[46,-14],[30,-3],[-30,-3]],3190),C.tealL,7);L([[-34,-28],[0,-22],[34,-28]],5,C.teal,3191);shape(E(0,-126,32,31,3192),C.tealL,7);L([[-16,-134],[-6,-146]],7,C.aqua,3193)});
 die(-78,-72,68,wht,'#EADFC6','#D3C6AC',C.ink,[5,3,1],3194,-.06);
 die(12,-150,56,'#F2704F',C.tom,C.tomD,wht,[6,2,4],3200,.26);ink(segs([[-46,-204,-58,-218],[-52,-176,-70,-182]]),6)}};

PROPS.phonemsg={w:310,h:290,grip:[-90,-60],d(o){G(()=>{ctx.translate(-12,0);
 at(-66,-112,-.06,()=>{shape(bx(-58,-106,58,106,20,3210),navy,7);const q=bx(-47,-86,47,84,8,3211);fill(q,sky);L([[-12,-96],[12,-96]],5,steelD,3212);fill(E(0,95,6,6,3213),steelD);
  fill(rr(-40,-6,54,24,10),wht);fill(rr(-14,26,54,24,10),C.green);fill(rr(-40,58,40,18,9),wht)});
 const k=1+Math.pow(Math.max(0,Math.sin(T*2.6)),8)*.05;G(()=>{ctx.translate(-44,-150);ctx.scale(k,k);ctx.translate(44,150);
  const P=new Path2D();P.moveTo(-14,-272);P.lineTo(112,-272);P.quadraticCurveTo(138,-270,138,-246);P.lineTo(138,-186);P.quadraticCurveTo(136,-162,112,-162);P.lineTo(24,-162);P.lineTo(-52,-124);P.lineTo(-24,-166);P.quadraticCurveTo(-42,-170,-42,-188);P.lineTo(-42,-246);P.quadraticCurveTo(-40,-270,-14,-272);P.closePath();shape(P,wht,7);
  ink(segs([[-16,-240,108,-240],[-16,-216,64,-216],[-16,-192,40,-192]]),9,C.blue);fill(heart(96,-196,20),C.tom);
  S2(E(132,-262,19,19,3216),C.tom,5);txt('1',133,-252,28,wht)})})}};

// ================= MUSIC AND PARTY =================
PROPS.notes={w:380,h:270,d(o){const Y=(x,y)=>y-126+Math.sin(x*.017+.5+T*1.4)*19,sp=23;
 const st=new Path2D();for(let i=-2;i<=2;i++)for(let x=-178;x<=178;x+=12)x<-170?st.moveTo(x,Y(x,i*sp)):st.lineTo(x,Y(x,i*sp));ink(st,5);
 at(-126,Y(-126,sp*.9),.02,()=>{const c=curve([[2,12],[-9,4],[-6,-12],[12,-15],[25,0],[18,22],[-6,30],[-31,14],[-32,-16],[-8,-48],[14,-78],[15,-108],[3,-118],[-8,-98],[-3,-50],[9,30],[8,58],[-8,68],[-20,58]],3220,.3);ink(c,10);fill(dots([[-15,58]],10),C.ink)},1.02);
 const hd=(x,y,c,id)=>at(x,y,-.38,()=>S2(E(0,0,24,17,id),c,6));
 const y1=Y(-34,sp),y2=Y(40,0),b1=-104,b2=-100;const N=(x0,ya,x1,yb,c,id)=>{const P=new Path2D();P.moveTo(x0+20,ya-4);P.lineTo(x0+20,ya-94);P.lineTo(x1+20,yb-94);P.lineTo(x1+20,yb-4);ink(P,8);const q=poly([[x0+18,ya-98],[x1+22,yb-98],[x1+22,yb-74],[x0+18,ya-74]],id,.4);S2(q,c,6);hd(x0,ya,c,id+1);hd(x1,yb,c,id+2)};
 N(-48,Y(-48,sp),34,Y(34,sp*.5)-0,C.tom,3224);
 const x=116,y=Y(116,sp*1.5);L([[x+20,y-4],[x+20,y-96]],8,C.ink,3230);shape(B([[x+20,y-104],[x+30,y-82],[x+54,y-62],[x+52,y-34],[x+44,y-52],[x+20,y-66]],3231),C.tealL,5,2,-1);hd(x,y,C.tealL,3232)}};

const ribbon=(x,y,r,n,w,c,id)=>at(x,y,r,()=>{const p=row(n,i=>[(i%2?1:-1)*w,-i*15]);tubes([curve(p,id,.4)],8,c,8)});
PROPS.partyhat={w:320,h:300,grip:[-100,-40],d(o){
 ribbon(-128,-40,-.16,9,13,C.tealL,3240);ribbon(62,-184,.42,8,12,C.pink,3241);
 L([[-116,-34],[-104,-8],[-50,0],[10,-8],[30,-30]],4,C.ink,3242);
 at(-44,-28,-.07,()=>{const P=new Path2D();P.moveTo(-86,0);P.lineTo(-4,-206);P.lineTo(6,-206);P.lineTo(86,0);P.quadraticCurveTo(0,30,-86,0);P.closePath();
  pat(P,C.tom,()=>{for(let i=0;i<4;i++){const y=-20-i*58;fill(poly([[-110,y+26],[110,y-20],[110,y-46],[-110,y]],3243+i,.4),i%2?C.cream:C.yel)}fill(dots([[-40,-44],[18,-58],[-16,-100],[22,-112],[2,-158]],7),C.tealD);fill(dots([[56,-20]],8),C.tealD)},7);
  const f=Math.sin(T*6)*2,p=row(30,i=>{const u=i/30*6.2832,k=i%2?23:37+(i%4?f:-f);return[Math.cos(u)*k,-214+Math.sin(u)*k]});shape(poly(p,3248,.6),C.yel,5.5)});
 // blower: mouthpiece, striped paper tube, curled end
 const e=Math.sin(T*3)*3;tubes([curve([[30,-22],[62,-44]],3250,.2)],15,C.cream);
 const c=curve([[62,-44],[96,-68],[126,-96+e],[142,-130+e],[126,-154+e],[104,-142+e],[108,-122+e],[122,-126+e]],3251,.2);tubes([c],19,C.blue);G(()=>{ctx.setLineDash([12,14]);ctx.lineCap='butt';ctx.strokeStyle=C.yel;ctx.lineWidth=19;ctx.stroke(c);ctx.setLineDash([])});
 fill(dots([[-134,-196],[34,-214],[-122,-246],[24,-262],[146,-30]],7),C.tom);fill(dots([[-150,-150],[66,-268],[142,-206],[106,-14]],7),C.tealL);fill(poly([[-106,-286],[-92,-292],[-88,-278],[-102,-272]],3252,.3),C.blue);fill(poly([[136,-264],[150,-260],[144,-246],[130,-250]],3253,.3),C.yel);fill(poly([[-148,-226+12],[-136,-222+12],[-142,-208+12],[-154,-214+12]],3254,.3),C.pink)}};

const loon=(x,y,c,cl2,id,r=0)=>at(x,y,r,()=>{shape(poly([[-9,56],[9,56],[0,42]],id+1,.3),c,5);shape(B([[0,-52],[-32,-40],[-44,-6],[-32,28],[0,46],[32,28],[44,-6],[32,-40]],id),c,6);L([[-27,-6],[-22,-24],[-10,-34]],7,cl2,id+2)});
PROPS.bunting={w:500,h:290,grip:[-188,-160],d(o){const y=u=>-196+76*(1-Math.pow(2*u-1,2)),X=u=>-184+368*u,s=Math.sin(T*1.6)*.05;
 for(const k of[-1,1]){L([[k*184,-196],[k*192,-130],[k*180,-80],[k*190,-34]],4,C.ink,3260+k);L([[k*184,-196],[k*206,-150],[k*212,-100],[k*204,-60]],4,C.ink,3262+k)}
 ink(curve(row(9,i=>[X(i/8),y(i/8)]),3264,.4),7);
 const cs=[C.tom,C.yel,C.tealL,C.pink,cob];cs.forEach((c,i)=>{const u=.13+i*.185,a=Math.atan2(y(u+.05)-y(u-.05),X(u+.05)-X(u-.05));at(X(u),y(u),a*.8+Math.sin(T*2.4+i)*.07,()=>{const P=poly([[-31,0],[31,0],[0,98]],3265+i,.5);pat(P,c,()=>{if(i%3===1)fill(dots([[-13,16],[13,16],[0,42]],7.5),i===1?C.tom:C.cream);else if(i%3===0)ink(segs([[-36,18,36,18],[-36,44,36,44]]),10,C.cream);else fill(dots([[0,28]],13),C.cream)},6)})});
 loon(-164,-214,C.yel,wht,3280,.2+s);loon(170,-218,C.tealL,C.aqua,3283,-.24-s);loon(-212,-206+4,C.tom,'#FF9C84',3286,-.22+s);loon(212,-196,C.pink,wht,3289,.18-s);loon(-196,-240,cob,C.blueL,3292,-.02+s);loon(204,-240,C.tom,'#FF9C84',3295,.02-s);
 for(const k of[-1,1])S2(E(k*188,-162,9,9,3298+k),C.cream,4.5)}};

const band=(id)=>{const rx=62,ry=72,d=24,t=9,a=rx-t,b=ry-t,yq=b*Math.sqrt(1-Math.pow(d/2/a,2)),q=Math.asin(yq/b);
 const H=new Path2D();H.moveTo(0,-ry);H.lineTo(d,-ry);H.ellipse(d,0,rx,ry,0,-Math.PI/2,Math.PI/2);H.lineTo(0,ry);H.ellipse(0,0,rx,ry,0,Math.PI/2,Math.PI*1.5);H.closePath();
 const hole=P=>{P.moveTo(d/2,-yq);P.ellipse(0,0,a,b,0,-q,q);P.ellipse(d,0,a,b,0,Math.PI-q,Math.PI+q);P.closePath();return P};
 const F=new Path2D();F.addPath(H);hole(F);ctx.fillStyle=C.yel;ctx.fill(F,'evenodd');
 const I=new Path2D();I.ellipse(0,0,a,b,0,0,6.2832);hole(I);ctx.fillStyle=C.crust;ctx.fill(I,'evenodd');
 G(()=>{const R=new Path2D();R.ellipse(0,0,rx,ry,0,0,6.2832);R.ellipse(0,0,a,b,0,0,6.2832);ctx.fillStyle=C.cheese;ctx.fill(R,'evenodd')});
 G(()=>{ctx.translate(2,-2);const e=new Path2D();e.ellipse(0,0,rx,ry,0,-Math.PI/2,Math.PI/2);ink(e,4,C.wall2);const w=new Path2D();w.ellipse(0,0,a,b,0,0,6.2832);w.moveTo(d+a*Math.cos(Math.PI-q),b*Math.sin(Math.PI-q));w.ellipse(d,0,a,b,0,Math.PI-q,Math.PI+q);ink(w,5);ink(H,7)});
 const h=new Path2D();h.ellipse(d*.55,0,rx,ry,0,-.95,-.45);ink(h,8,wht);const h2=new Path2D();h2.ellipse(d*.55,0,rx,ry,0,.5,.7);ink(h2,6,wht)};
PROPS.rings={w:290,h:216,grip:[-104,-70],d(o){const A=()=>at(-46,-92,-.2,()=>band(1)),Z=()=>at(48,-86,.26,()=>G(()=>{ctx.scale(-1,1);band(2)}));
 A();Z();G(()=>{ctx.beginPath();ctx.rect(-62,-260,140,172);ctx.clip();A()});
 const g=Math.abs(Math.sin(T*1.8));spark(-4,-190,16+g*8);spark(124,-172,9+(1-g)*8);spark(-126,-26,7+g*6)}};

PROPS.palette={w:344,h:262,grip:[-80,-46],d(o){
 const P=B([[-146,-96],[-128,-160],[-70,-204],[10,-214],[86,-196],[134,-146],[136,-92],[104,-64],[62,-66],[40,-44],[34,-14],[-10,-4],[-80,-18],[-130,-50]],3310),h=E(-14,-46,24,16,3311),F=new Path2D();F.addPath(P);F.addPath(h);
 ctx.fillStyle=kraftL;ctx.fill(F,'evenodd');G(()=>{ctx.clip(F,'evenodd');ink(curve([[-140,-70],[-80,-30],[-10,-16],[40,-24]],3312,.3),12,kraft);L([[-116,-172],[-60,-190]],4,kraft,3313)});G(()=>{ctx.translate(4,-3);ink(P,7);ink(h,6)});
 const pb=(x,y,r,c,c2,id)=>{const q=row(9,i=>{const u=i/9*6.2832,k=r*(.86+hash(id,i)*.3);return[x+Math.cos(u)*k*1.12,y+Math.sin(u)*k]});S2(B(q,id),c,5);L([[x-r*.5,y-r*.1],[x-r*.15,y-r*.5]],5,c2,id+1)};
 pb(-104,-92,20,C.tom,'#FF9C84',3315);pb(-88,-142,20,C.yel,wht,3320);pb(-38,-172,20,grass,C.green,3325);pb(20,-180,20,cob,C.blueL,3330);pb(-40,-112,19,C.pink,wht,3335);pb(98,-104,20,'#8A5AA8','#C9A6DE',3340);pb(-74,-48,17,wht,C.blueL,3345);
 at(80,-158,.84,()=>{const y=Math.sin(T*2)*3;ctx.translate(0,y);tubes([curve([[0,-112],[1,-50],[0,10]],3350,.3)],13,C.tealL);S2(rp([[-10,8],[10,8],[13,40],[-13,40]],3,3351),steel,5);const b=B([[-13,40],[13,40],[18,60],[8,80],[0,98],[-8,80],[-18,60]],3352);pat(b,C.wood,()=>{ctx.fillStyle=C.tom;ctx.fillRect(-30,60,60,60)},5,3,-2)})}};

// ================= SHOPPING =================
PROPS.hanger={w:290,h:310,grip:[4,-292],d(o){const s=Math.sin(T*1.5)*.02;G(()=>{ctx.translate(4,-292);ctx.rotate(s);ctx.translate(-4,292);
 const hk=curve([[0,-232],[0,-254],[18,-268],[20,-288],[2,-300],[-16,-290]],3360,.2);tubes([hk],8,steelD,9);
 fill(B([[-46,-212],[0,-222],[46,-212],[34,-168],[0,-150],[-34,-168]],3361),C.tealD);
 tubes([curve([[-104,-186],[-40,-218],[0,-232],[40,-218],[104,-186]],3362,.2)],17,C.crust);L([[-60,-212],[0,-236],[50,-216]],4,kraftL,3363);
 const pt=()=>{for(const [x,y,c] of[[-52,-150,C.yel],[46,-142,C.tom],[-36,-84,C.tom],[56,-76,C.yel],[-58,-30,C.yel],[30,-26,C.tom],[108,-128,C.yel],[-108,-128,C.tom]])bloom(x,y,20,5,c,C.cream,3364);fill(dots([[-20,-118],[20,-110],[70,-110],[-70,-112],[-20,-50],[62,-40],[24,-66],[-64,-62]],5),C.aqua)};
 for(const k of[-1,1])G(()=>{ctx.scale(k,1);const P=rp([[52,-206],[92,-184],[136,-116],[98,-92],[62,-134]],10,3370+k);pat(P,C.tealL,pt,6,4*k);ink(segs([[126,-114,98,-98]]),5,C.teal)});
 const P=rp([[-60,-204],[-30,-212],[0,-150],[30,-212],[60,-204],[82,-180],[78,-10],[0,-4],[-78,-10],[-82,-180]],9,3372);pat(P,C.tealL,pt,7);L([[2,-148],[4,-8]],5,C.ink,3373);fill(dots([[-9,-126],[-9,-94],[-9,-62],[-9,-30]],6),C.cream);
 for(const k of[-1,1])G(()=>{ctx.scale(k,1);S2(poly([[2,-148],[26,-222],[54,-212],[48,-166],[30,-174]],3374+k,.4),C.aqua,5)})})}};

PROPS.shoppingbag={w:260,h:310,grip:[-16,-234],d(o){
 // what did not fit: gift, bear, scarf
 at(-62,-176,-.14,()=>{S2(bx(-40,-66,36,60,4,3380),C.tealL,6);ctx.fillStyle=C.yel;ctx.fillRect(-10,-64,16,120);S2(B([[-2,-68],[-34,-96],[-38,-70]],3381),C.yel,5);S2(B([[-2,-68],[28,-98],[36,-72]],3382),C.yel,5)});
 at(48,-210,.1,()=>{for(const k of[-1,1]){shape(E(k*36,-58,17,17,3383+k),C.crust,6);fill(E(k*36,-57,8,8,3385),C.pink)}shape(E(0,-20,54,50,3386),C.crust,7);fill(E(0,-4,24,18,3387),C.cream);fill(dots([[-22,-28],[22,-28]],6.5),C.ink);fill(B([[-10,-14],[0,-16],[10,-14],[0,-4]],3388),C.ink)});
 fill(poly([[80,-188],[112,-172],[108,-22],[78,-4]],3390,.4),C.tomD);G(()=>{ctx.translate(4,-3);ink(poly([[80,-188],[112,-172],[108,-22],[78,-4]],3390,.4),7)});L([[95,-172],[94,-20]],4,C.maroon,3391);
 const P=rp([[-106,-188],[80,-188],[78,-4],[-104,-4]],4,3392);pat(P,C.tom,()=>{ctx.fillStyle=C.tomD;ctx.fillRect(-120,-200,220,24);fill(dots([[-13,-84]],54),C.cream);fill(petals(-13,-84,42,7,.34),C.tom);fill(dots([[-13,-84]],13),C.yel)},7);
 at(-74,-190,.03,()=>{const q=bx(-22,-10,22,98,5,3393);ink(segs(row(4,i=>[-16+i*11,96,-16+i*11,112])),7);ink(segs(row(4,i=>[-16+i*11,96,-16+i*11,112])),3,C.yel);pat(q,C.yel,()=>{ctx.fillStyle=cob;for(const y of[8,38,68])ctx.fillRect(-40,y,80,13)},6)});
 tube([[-58,-166],[-58,-214],[-16,-238],[26,-214],[28,-166]],8,C.cream,3394,9);fill(dots([[-58,-164],[28,-164]],8),C.ink);
 L([[28,-166],[58,-140]],4,C.ink,3395);at(62,-120,-.35+Math.sin(T*2)*.06,()=>{S2(rp([[0,-28],[21,-12],[21,32],[-21,32],[-21,-12]],5,3396),C.green,5);fill(dots([[0,-13]],4),C.ink);txt('%',0,24,32)})}};

PROPS.trashbin={w:270,h:350,grip:[-96,-120],d(o){
 // lid pushed up by the rubbish
 at(18,-268,.2,()=>{tube([[-16,-22],[-12,-40],[16,-40],[20,-22]],9,steelD,3400,9);shape(B([[-104,2],[-84,-16],[0,-28],[84,-16],[104,2],[60,14],[0,18],[-60,14]],3401),steelD,7);L([[-74,-8],[-20,-17]],6,wht,3402)});
 at(-58,-236,-.3,()=>{S2(bx(-20,-44,24,44,8,3403),C.tom,6);fill(bx(-19,-16,23,14,2,3404),C.cream);S2(E(2,-44,22,8,3405),steel,5)}); // squashed can
 S2(B([[4,-190],[-8,-226],[12,-254],[42,-250],[64,-262],[88,-240],[84,-206],[70,-186]],3406),wht,6);ink(segs([[16,-226,36,-236],[36,-236,48,-218],[48,-218,68,-228]]),4,C.blue); // paper ball
 const bn=B([[-60,-196],[-30,-228],[-8,-232],[2,-216],[24,-196]],3407);
 const b=cyl(0,-186,-22,92,20,74);pat(b,C.blue,()=>{ink(segs(row(7,i=>[-75+i*25,-160,-60+i*20,-6])),6,C.blueD);ctx.fillStyle=C.blueL;ctx.fillRect(-72,-150,10,130)},7);
 tubes([curve([[-92,-184],[-50,-168],[0,-164],[50,-168],[92,-184]],3409,.3)],13,C.blueL,9);for(const k of[-1,1])tube([[k*88,-140],[k*108,-136],[k*102,-104],[k*84,-104]],7,steelD,3410+k,8);
 // banana skin over the rim, fish bone
 for(const p of[[[-40,-196],[-66,-170],[-66,-132]],[[-36,-196],[-34,-158],[-22,-126]],[[-32,-198],[-2,-176],[12,-146]]])tube(p,15,C.yel,3412);S2(bx(-44,-214,-28,-190,4,3413),C.wood,5);
 at(58,-206,.5,()=>{const f=new Path2D();f.moveTo(0,-30);f.lineTo(0,52);for(const [y,w] of[[-6,17],[10,15],[26,12]]){f.moveTo(-w,y-5);f.lineTo(0,y);f.lineTo(w,y-5)}ink(f,13);ink(f,5.5,wht);S2(B([[-20,-34],[0,-70],[20,-34],[0,-26]],3414),wht,5);ink(segs([[-7,-49,1,-41],[1,-49,-7,-41]]),3.5);S2(poly([[0,44],[18,68],[0,60],[-18,68]],3415,.3),wht,5)});
 // the fly and its loops
 const u=T*2.2,fx=-88+Math.cos(u)*12,fy=-312+Math.sin(u*2)*7;G(()=>{ctx.setLineDash([3,12]);L([[-126,-208],[-132,-256],[-112,-276],[-98,-258],[-114,-246],[-124,-276],[-100,-306]],5,C.ink,3416);ctx.setLineDash([])});
 at(fx,fy,.3,()=>{const w=Math.sin(T*40)*.3;for(const k of[-1,1])at(0,-6,k*(.7+w),()=>S2(E(0,-15,9,15,3417),sky,4));fill(E(0,2,15,12,3418),C.ink);fill(dots([[12,-3],[14,5]],5),C.tom)});}};

PROPS.groceries={w:260,h:360,grip:[-78,-50],d(o){
 at(-64,-176,-.2,()=>{const p=B([[-23,100],[-27,-60],[-22,-130],[0,-166],[22,-130],[27,-60],[23,100]],3420);pat(p,C.crust,()=>{L([[-16,-120],[-18,60]],9,kraftL,3421);for(const y of[-112,-66,-20])fill(B([[-18,y+16],[-4,y-12],[18,y-20],[6,y+8]],3422+y),'#F5D9A0')},7)}); // baguette
 at(46,-196,.22,()=>{for(const [r,h] of[[-.5,104],[.45,108],[-.2,124],[.16,128]])at(0,-20,r,()=>S2(B([[-10,10],[-17,-50],[0,-h],[17,-50],[10,10]],3430+h),r*r>.1?leaf:grass,5.5));shape(bx(-15,-34,15,60,6,3435),wht,6);ink(segs([[-5,-24,-5,30],[5,-24,5,30]]),3.5,C.green)}); // leek
 at(-4,-200,0,()=>{S2(rp([[-30,-46],[-18,-74],[26,-74],[36,-46]],3,3436),C.blueL,6);S2(bx(-32,-48,38,60,4,3437),wht,6);ctx.fillStyle=cob;ctx.fillRect(-30,-30,66,18);S2(bx(-10,-90,14,-74,4,3438),C.tom,5)}); // milk
 shape(E(76,-180,31,29,3439),C.tom,6);S2(poly(star(78,-206,17,.4,.2),3440,.4),leaf,4);L([[60,-186],[66,-196]],6,'#FF9C84',3441); // tomato
 const z=[];for(let i=0;i<=10;i++)z.push([104-i*20.8,-168+(i%2?-13:0)]);
 const P=poly([[-100,-4],...z.reverse(),[100,-4]],3442,.5);pat(P,kraft,()=>{fill(poly([[62,-200],[120,-200],[120,10],[80,10]],3443,.4),'#B97E45');L([[-78,-140],[-76,-30]],5,kraftL,3444)},7);
 ink(segs([[66,-150,82,-8]]),4.5,C.wood);L([[-104,-44],[-40,-38],[30,-46]],4,'#B97E45',3445);
 at(-14,-84,0,()=>{L([[-20,10],[-6,-22],[14,-40]],6,C.tomD,3446);L([[22,14],[20,-14],[14,-40]],6,C.tomD,3447);fill(dots([[-22,16],[24,20]],19),C.tomD);fill(B([[14,-40],[34,-54],[56,-46],[36,-32]],3448),C.tomD);fill(dots([[-28,10],[18,14]],5),kraftL)});
 at(94,-24,0,()=>{shape(E(0,0,26,25,3450),'#EE8A33',6);fill(dots([[8,-8],[-8,6],[10,8]],2.5),C.crust);S2(B([[2,-22],[18,-36],[24,-26],[12,-20]],3451),leaf,4)})}}; // an orange got away

// ================= MONEY =================
PROPS.bankcard={w:290,h:220,grip:[-104,-40],d(o){at(0,-108,-.12,()=>{
 const P=bx(-130,-82,130,82,18,3460);pat(P,C.tealL,()=>{fill(E(120,96,150,140,3461),C.teal);fill(E(136,110,96,92,3462),C.tealD);L([[-112,-68],[60,-68]],5,C.aqua,3463)},7);
 S2(bx(-104,-40,-52,0,8,3464),C.yel,5);ink(segs([[-104,-20,-88,-20],[-68,-20,-52,-20],[-88,-38,-88,-2],[-68,-38,-68,-2]]),3.5);
 const w=new Path2D();for(const r of[12,23,34]){w.moveTo(-40+Math.cos(-.75)*r+6,-20+Math.sin(-.75)*r);w.arc(-34,-20,r,-.75,.75)}ink(w,6,C.cream);
 const n=[];for(let g=0;g<4;g++)for(let i=0;i<4;i++)n.push([-98+g*56+i*11.5,26]);fill(dots(n,4.6),C.cream);ink(segs([[-100,54,-26,54]]),8,C.cream);ink(segs([[2,54,34,54]]),8,C.cream);
 S2(E(94,-46,21,21,3466),C.yel,4.5);fill(poly(star(94,-46,14,.46),3467,.2),C.tom)});const g=Math.abs(Math.sin(T*1.8));spark(-116,-176,10+g*9)}};

const coinS=(x,y,r,c,c2,s,id)=>{shape(E(x,y,r,r,id),c,6);if(c2)fill(E(x,y,r*.68,r*.68,id+1,.2),c2);else ink(E(x,y,r*.74,r*.74,id+1,.2),4,C.crust);if(s)txt(s,x,y+r*.36,r*1.02,C.ink,'400','Dela')};
PROPS.banknotes={w:350,h:276,grip:[0,-60],d(o){const s=Math.sin(T*1.6)*.012;
 [[5,'#B9C1C4','#6D7B82'],[10,'#F0917E',C.tomD],[20,'#93B8DE',cob],[50,'#F4B25A','#A85414'],[100,'#8FCBA6','#1F6B4B']].forEach(([v,c,d],i)=>at(0,-44,(i-2)*(.35+s),()=>{const P=bx(-44,-218,44,0,5,3480+i);pat(P,c,()=>{ink(bx(-34,-208,34,-6,3,3486),4,wht);if(v===100){fill(E(0,-104,24,30,3487),wht);ink(E(0,-104,24,30,3487),4,d)}},6);
  txt(v,v===100?0:-5,-172,v===100?37:42,d);eur(v===100?1:-13,v===100?-104:-140,13,d,6)}));
 coinS(-62,-40,37,C.yel,0,'',3490);eur(-63,-41,16,C.ink,8);coinS(70,-38,35,steel,C.yel,'1',3494);coinS(5,-32,29,C.crust,0,'5',3498)}};

const usd=(x,y,s,c,w)=>{const P=new Path2D();P.moveTo(x+s*.62,y-s*.5);P.bezierCurveTo(x+s*.4,y-s*1.02,x-s*.7,y-s*.98,x-s*.62,y-s*.42);P.bezierCurveTo(x-s*.54,y+s*.1,x+s*.66,y-s*.1,x+s*.64,y+s*.46);P.bezierCurveTo(x+s*.6,y+s*1.02,x-s*.5,y+s*1,x-s*.68,y+s*.5);P.moveTo(x,y-s*1.25);P.lineTo(x,y+s*1.25);ink(P,w,c)};
PROPS.dollar={w:320,h:190,grip:[-128,-46],d(o){at(0,-92,-.08,()=>{const w=Math.sin(T*2)*2;
 const P=new Path2D();P.moveTo(-146,-64);P.bezierCurveTo(-90,-84-w,-40,-50,0,-64);P.bezierCurveTo(50,-82-w,100,-50,146,-68);P.lineTo(146,64);P.bezierCurveTo(100,82,50,50-w,0,68);P.bezierCurveTo(-40,82,-90,50-w,-146,68);P.closePath();
 pat(P,'#8CCB9B',()=>{G(()=>{ctx.translate(0,1);ctx.scale(.915,.82);ink(P,6,leaf)});for(const [x,y] of[[-126,-46],[124,-46],[-126,50],[124,50]]){fill(E(x,y,17,15,3500),leaf);txt('1',x,y+9,24,wht)}},7);
 usd(-80,0,26,'#1F6B4B',10);usd(82,0,26,'#1F6B4B',10);
 const e=E(0,0,40,50,3502);S2(e,'#DDF0D2',5);G(()=>{ctx.clip(e);ctx.lineWidth=1; // a gentleman in a wig, winking
  fill(B([[-34,60],[-26,34],[0,28],[26,34],[34,60]],3503),leaf);fill(B([[-8,28],[8,28],[12,44],[0,56],[-12,44]],3504),wht);
  const wg=dots([[-22,-14,11],[-24,2,10],[-23,16,9],[22,-14,11],[24,2,10],[23,16,9],[0,-26,16],[-13,-24,14],[13,-24,14]]);ink(wg,6);fill(wg,wht);
  fill(E(0,2,18,24,3505),'#B9DDB0');ink(curve([[-12,-14],[0,-21],[12,-14]],3506,.2),3);ink(segs([[-11,-7,-4,-8],[4,-8,11,-7]]),3);fill(dots([[-7,-1]],3),C.ink);ink(curve([[4,-1],[8,1],[12,-1]],3507,.1),3);ink(curve([[0,0],[-3,8],[2,9]],3508,.1),3);ink(curve([[-6,16],[1,18],[8,13]],3509,.1),3)})})}};

PROPS.eurocoin={w:200,h:200,grip:[-66,-46],d(o){
 fill(E(6,-95,92,92,3520),C.ink);shape(E(-2,-98,90,90,3521,.8),'#D3DCE0',7);
 fill(stars(row(12,i=>{const u=i/12*6.2832;return[-2+Math.sin(u)*74,-98-Math.cos(u)*74]}),9),C.blueD);
 S2(E(-2,-98,58,58,3522,.5),C.yel,6);G(()=>{const P=E(-2,-98,58,58,3522,.5);ctx.clip(P);fill(E(20,-76,60,60,3523),C.cheese);txt('2',-18,-67,86);eur(28,-96,15,C.ink,7.5)});
 const a=new Path2D();a.arc(-2,-98,85,Math.PI*1.08,Math.PI*1.3);ink(a,6,wht)}};

// ================= SPORT, WORK, DESK =================
PROPS.goalnet={w:470,h:310,d(o){const bxx=46,by=-136,D=(x,y)=>{const dx=x-bxx,dy=y-by,r=Math.hypot(dx,dy)||1,k=46*Math.exp(-r*r/11000);return[x+dx/r*k,y+dy/r*k]};
 const N=poly([[-204,-10],[-204,-262],[204,-262],[204,-10]],3540,.3);fill(N,leaf);fill(poly([[-204,-10],[-164,-52],[164,-52],[204,-10]],3541,.3),grass);
 const n=new Path2D(),ln=(x0,y0,x1,y1)=>{for(let i=0;i<=16;i++){const p=D(lerp(x0,x1,i/16),lerp(y0,y1,i/16));i?n.lineTo(...p):n.moveTo(...p)}};
 for(let i=0;i<=11;i++){const u=i/11;ln(-200+400*u,-258,-164+328*u,-52)}for(let i=1;i<=7;i++){const v=i/7,h=lerp(200,164,v);ln(-h,lerp(-258,-52,v),h,lerp(-258,-52,v))}
 ink(n,4,C.cream);ink(segs([[-164,-52,-200,-10],[164,-52,200,-10]]),4,C.cream);
 at(bxx,by,T*.0+.25,()=>{const R=55,b=E(0,0,R,R,3545);pat(b,wht,()=>{const P=new Path2D(),S=new Path2D(),pg=(x,y,r,a)=>{for(let i=0;i<5;i++){const u=a+i*1.2566;P[i?'lineTo':'moveTo'](x+Math.cos(u)*r,y+Math.sin(u)*r)}P.closePath()};pg(0,0,20,-Math.PI/2);for(let i=0;i<5;i++){const u=-Math.PI/2+i*1.2566;pg(Math.cos(u)*55,Math.sin(u)*55,20,u+Math.PI);S.moveTo(Math.cos(u)*19,Math.sin(u)*19);S.lineTo(Math.cos(u)*38,Math.sin(u)*38)}fill(P,C.ink);ink(S,4.5)},7)});
 const F=new Path2D();F.moveTo(-206,-18);F.lineTo(-206,-268);F.lineTo(206,-268);F.lineTo(206,-18);tubes([F],19,wht,12);
 const g=[[-232,-2],[-226,-20]];for(let i=0;i<9;i++){const x=-200+i*50;g.push([x-12,-22],[x-8,-36],[x,-25],[x+6,-42],[x+12,-24])}g.push([226,-20],[232,-2]);shape(poly(g,3547,.4),leaf,6)}};

PROPS.paper={w:210,h:266,grip:[-66,-46],d(o){at(0,0,.045,()=>{
 const P=rp([[-92,-256],[44,-256],[92,-208],[90,-8],[-90,-8]],3,3561);pat(P,wht,()=>{ink(segs(row(7,i=>[-100,-196+i*26,100,-196+i*26])),3.5,C.blueL);ink(segs([[-62,-270,-62,0]]),3.5,C.pink)},7);
 S2(rp([[44,-256],[92,-208],[50,-204],[42,-212]],5,3562),C.blueL,6)})}};

PROPS.tools={w:320,h:310,grip:[0,-36],d(o){
 at(0,-10,-.5,()=>{ // spanner
  const h=new Path2D();h.addPath(segs([[0,-20,0,-216]]));G(()=>{ctx.translate(3,-2);ink(h,38);ink(E(0,-24,17,17,3570),30)});ink(h,26,C.blue);ink(E(0,-24,17,17,3570),19,C.blue);L([[-5,-70],[-5,-180]],5,C.blueL,3571);
  const j=rp([[-17,-206],[-42,-232],[-42,-270],[-20,-288],[-17,-254],[0,-242],[17,-254],[20,-288],[42,-270],[42,-232],[17,-206]],8,3572);shape(j,C.blue,7);L([[-31,-262],[-30,-238]],5,C.blueL,3573)});
 at(4,-10,.5,()=>{ // screwdriver
  tubes([segs([[0,-110,0,-254]])],13,steel);S2(poly([[-10,-250],[10,-250],[14,-272],[8,-288],[-8,-288],[-14,-272]],3575,.3),steel,6);
  const g=rp([[-16,-124],[16,-124],[26,-104],[26,-16],[14,0],[-14,0],[-26,-16],[-26,-104]],8,3576);shape(g,C.yel,7);ink(segs([[-10,-96,-10,-16],[10,-96,10,-16]]),7,C.wall2);S2(bx(-15,-138,15,-120,3,3577),C.tom,5)});
 at(0,-4,0,()=>{ // hammer
  tubes([curve([[0,-10],[2,-120],[0,-250]],3578,.3)],25,C.crust,12);L([[-6,-70],[-6,-210]],5,kraftL,3579);const g=bx(-17,-92,17,2,9,3580);shape(g,C.tom,7);ink(segs([[-8,-72,10,-72],[-8,-52,10,-52],[-8,-32,10,-32]]),5,C.tomD);
  shape(B([[-20,-286],[-20,-246],[-46,-250],[-84,-226],[-96,-232],[-80,-264],[-50,-284]],3581),steelD,7);L([[-82,-242],[-58,-262]],5,steelD,3582);
  shape(bx(-26,-294,28,-238,7,3583),steelD,7);shape(rp([[26,-282],[50,-282],[54,-292],[78,-292],[78,-238],[54,-238],[50,-250],[26,-250]],4,3584),steelD,7);L([[-14,-282],[18,-282]],6,wht,3585);L([[64,-282],[64,-262]],6,wht,3586)})}};

PROPS.laptop={w:360,h:256,grip:[-136,-14],d(o){
 shape(bx(-130,-250,130,-54,16,3600),steelD,7);const q=bx(-114,-234,114,-70,6,3601);
 pat(q,C.tealL,()=>{ // a cat video, of course
  fill(poly([[-120,-60],[-120,-110],[120,-110],[120,-60]],3602,.3),C.yel);const t=Math.sin(T*3)*.05;
  at(0,-92,t,()=>{shape(B([[-56,30],[-60,-30],[-52,-60],[-54,-98],[-26,-80],[0,-84],[26,-80],[54,-98],[52,-60],[60,-30],[56,30]],3603),C.tom,6,3,-2);fill(E(0,-26,24,17,3604),C.cream);for(const s of[-1,1]){fill(E(s*24,-48,11,12,3605),C.cream);fill(E(s*24-2,-46,5,8*(1-blinkAt(T,7)*.9),3606,.2),C.ink)}fill(B([[-7,-36],[7,-36],[0,-28]],3607,.2),C.ink);L([[-10,-20],[0,-26],[10,-20]],4,C.ink,3608);ink(segs([[-34,-28,-58,-34],[-34,-22,-58,-20],[34,-28,58,-34],[34,-22,58,-20],[-10,-76,-8,-66],[2,-78,2,-68],[14,-76,12,-66]]),4)});
  ctx.fillStyle=C.ink;ctx.fillRect(-120,-88,240,20);ink(segs([[-72,-78,96,-78]]),5,C.blueD);const p=-72+(T*8%150);ink(segs([[-72,-78,p,-78]]),5,C.tom);fill(dots([[p,-78]],6),C.cream);fill(poly([[-100,-86],[-100,-70],[-87,-78]],1,0),C.cream)},5,3,-2);
 fill(dots([[0,-242]],3.5),C.ink);
 S2(bx(-108,-60,108,-46,3,3609),C.ink,0);
 const b=rp([[-134,-54],[134,-54],[170,-14],[170,-4],[-170,-4],[-170,-14]],6,3610);pat(b,steel,()=>{ctx.fillStyle=steelD;ctx.fillRect(-180,-15,360,14);
  const k=new Path2D();for(let j=0;j<3;j++){const y=-48+j*8.4,h=lerp(118,136,j/2);for(let i=0;i<11;i++){if(j===2&&i>2&&i<8)continue;const x0=lerp(-h,h,i/11)+2,w=h*2/11-4;k.rect(x0,y,w,6)}}k.rect(-60,-31.2,122,6);fill(k,navy)},7);
 S2(bx(-30,-23,30,-14,2,3611),C.blueL,0)}};

PROPS.headphones={w:290,h:262,grip:[0,-236],d(o){const b=1+Math.pow(Math.max(0,Math.sin(T*6)),4)*.03;
 const a=curve([[-92,-96],[-96,-170],[-58,-228],[0,-244],[58,-228],[96,-170],[92,-96]],3620,.4);tubes([a],24,C.tom,13);G(()=>{ctx.lineCap='butt';ink(curve([[-52,-214],[0,-230],[52,-214]],3621,.3),11,C.cream)});L([[-90,-168],[-60,-216]],5,'#FF9C84',3622);
 for(const s of[-1,1])G(()=>{ctx.translate(s*92,-76);ctx.scale(s*b,b);ctx.translate(-92,76);
  tube([[94,-150],[94,-120]],12,steelD,3623+s,9);
  shape(rp([[48,-136],[78,-142],[84,-16],[52,-20]],15,3625+s),navy,7,4*s);L([[60,-122],[62,-38]],5,C.blueD,3627);
  shape(rp([[76,-146],[110,-142],[134,-112],[134,-48],[110,-16],[76,-12]],24,3629+s),C.tom,7,4*s);S2(E(104,-76,13,30,3631),C.yel,5)});
 const v=Math.sin(T*3)*4;const nt=(x,y,c)=>{L([[x+9,y],[x+9,y-40],[x+26,y-32]],6,C.ink,3634);at(x,y,-.35,()=>S2(E(0,0,12,9,3633),c,4.5))};nt(-26,-96+v,C.tealL);nt(14,-52-v,C.tom)}};

PROPS.ladder={w:210,h:490,grip:[-66,-240],d(o){at(-12,0,.07,()=>{
 const r=row(7,i=>-52-i*62),X=(s,y)=>s*lerp(74,56,-y/470);
 r.forEach((y,i)=>{const a=X(-1,y),b=X(1,y);if(i===3){ // the mended rung
   tubes([segs([[a,y,-4,y+7],[4,y+5,b,y]])],14,kraftL);at(0,y+4,.1,()=>{S2(bx(-24,-13,24,13,8,3640),C.pink,5);fill(bx(-9,-9,9,9,2,3641),C.cream);fill(dots([[-17,-4],[-17,5],[17,-4],[17,5]],2.2),C.tomD)})}
  else tubes([segs([[a,y,b,y]])],14,kraftL)});
 for(const s of[-1,1]){const P=rp([[X(s,0)-13,-2],[X(s,0)+13,-2],[X(s,-480)+12,-476],[X(s,-480)-12,-476]],5,3642+s);pat(P,C.crust,()=>{L([[X(s,0)-5,-20],[X(s,-470)-5,-460]],5,kraft,3644)},7);fill(dots(r.map(y=>[X(s,y)+2,y]),4.5),C.maroon)}})}};

PROPS.rope={w:320,h:236,grip:[0,-150],d(o){G(()=>{ctx.translate(0,-18);const c=C.crust,w=25,
 tw=(f,n,ww=w)=>{const P=new Path2D();for(let i=0;i<n;i++){const u=i/n,p=f(u),q=f(u+.004),a=Math.atan2(q[1]-p[1],q[0]-p[0]),k=ww*.42,A=a+1.05;P.moveTo(p[0]-Math.cos(A)*k,p[1]-Math.sin(A)*k);P.quadraticCurveTo(p[0]+Math.cos(a)*4,p[1]+Math.sin(a)*4,p[0]+Math.cos(A)*k,p[1]+Math.sin(A)*k)}ink(P,4.5,C.wood)};
 const line=(f,n,m=26,cc=c)=>{const P=new Path2D();for(let i=0;i<=m;i++){const p=f(i/m);i?P.lineTo(...p):P.moveTo(...p)}tubes([P],w,cc,12);tw(f,n)};
 fill(E(-8,-66,100,34,3650),C.maroon);
 const lp=[[-40,118,42,kraft],[-64,114,42,kraftL],[-88,118,42,kraft],[-112,112,41,kraftL],[-136,116,42,kraft]];
 // back halves first, then the front ones from the bottom up
 lp.forEach(([y,rx,ry,cc],i)=>line(u=>[-8+Math.cos(Math.PI+u*Math.PI)*rx,y+Math.sin(Math.PI+u*Math.PI)*ry],18,26,cc));
 fill(E(-8,-134,92,28,3651),C.maroon);
 lp.forEach(([y,rx,ry,cc],i)=>line(u=>[-8+Math.cos(Math.PI-u*Math.PI)*rx,y+Math.sin(Math.PI-u*Math.PI)*ry-(i<1?4:0)],18,26,cc));
 // loose end over the coil
 const e=u=>{const p=[[-20,-177],[24,-176],[54,-150],[62,-104],[66,-52],[88,-14],[128,-2]],n=p.length-1,k=Math.min(n-1,Math.floor(u*n)),t=u*n-k,a=p[Math.max(0,k-1)],b=p[k],q=p[k+1],d=p[Math.min(n,k+2)];return[0,1].map(j=>.5*(2*b[j]+(q[j]-a[j])*t+(2*a[j]-5*b[j]+4*q[j]-d[j])*t*t+(3*b[j]-a[j]-3*q[j]+d[j])*t*t*t))};
 line(e,19,40,kraftL);line(u=>[-8+Math.cos(Math.PI+u*1.5)*116,-136+Math.sin(Math.PI+u*1.5)*42],9,14,kraft);G(()=>{ctx.translate(0,16);ink(segs([[132,-18,148,-30],[134,-17,152,-18],[132,-15,148,-5]]),7);ink(segs([[132,-18,147,-29],[134,-17,151,-18],[132,-15,147,-6]]),3.5,kraftL);S2(bx(112,-34,128,-2,4,3653),C.tom,5)})})}};

PROPS.needle={w:300,h:290,grip:[96,-226],d(o){
 at(-54,-84,-.12,()=>{fill(E(5,5,76,76,3660),C.ink);shape(E(0,0,74,74,3661,.8),C.tealL,7);ink(E(0,0,53,53,3662),6,C.teal);const P=new Path2D();P.arc(0,0,63,Math.PI*1.08,Math.PI*1.36);ink(P,7,C.aqua);S2(dots([[-18,-18],[18,-18],[-18,18],[18,18]],10),C.ink,0);ink(segs([[-18,-18,18,18]]),18);ink(segs([[-18,-18,18,18]]),8,C.tom);});
 const th=[[-38,-102],[-10,-150],[-50,-196],[-96,-222],[-70,-264],[-6,-262],[60,-262],[116,-268],[134,-236],[118,-228]];
 at(62,-128,.52,()=>{const n=new Path2D();n.moveTo(-3,128);n.lineTo(-12,-60);n.bezierCurveTo(-15,-132,15,-132,12,-60);n.lineTo(3,128);n.closePath();n.moveTo(5.5,-66);n.bezierCurveTo(6,-108,-6,-108,-5.5,-66);n.bezierCurveTo(-5,-56,5,-56,5.5,-66);n.closePath();ctx.fillStyle=steel;ctx.fill(n,'evenodd');G(()=>{ctx.translate(3,-2);ink(n,6)});L([[-6,-40],[-2,70]],4,steelD,3664)});
 const t=curve([[-38,-104],[2,-140],[-6,-196],[-62,-204],[-104,-232],[-84,-272],[-26,-268],[30,-240],[66,-238],[104,-204]],3665,.6);ink(t,17);ink(t,8,C.tom)}};
})();
