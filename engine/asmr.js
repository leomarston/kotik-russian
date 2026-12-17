/* ASMR cooking series: macro close-up operations. Built from studio/asmr_src/*.js by studio/asmr_preview.py build.
   ASMR.draw(ep,i,u,d) paints 1080x1400 (bleeds 40+ px). Pure function of its arguments: no state between frames. */
const ASMR=(()=>{
const PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs,max=Math.max,min=Math.min,sqrt=Math.sqrt,floor=Math.floor,pow=Math.pow;
const S=shape,B=blob,K=curve,O=poly,E=ell;
const LF='#2F8F62',LFD='#1F6B49',LG='#7DB954',LY='#CFE27A',OR='#EE8A2B',ORD='#C76A1E',ST='#E9EEF0',STD='#9DB0B8',STM='#CBD6DA',BR='#6B3520',WH='#FFFAEC',SKY='#BFE0E6',TAN='#D9A566',CRUMB='#F7DFAE',GOLD='#F0A62A',BEET='#A3224A',CHAR='#3A1A14',CHO='#5B2A1A';
/* ---------- colour ---------- */
const _rgb={};const rgb=c=>_rgb[c]||(_rgb[c]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));
const hex2=v=>(v<16?'0':'')+v.toString(16);
const mixc=(a,b,k)=>{if(k<=0)return a;if(k>=1)return b;const p=rgb(a),q=rgb(b);return'#'+[0,1,2].map(i=>hex2(Math.round(p[i]+(q[i]-p[i])*k))).join('')};
const alpha=(c,a)=>{const p=rgb(c);return`rgba(${p[0]},${p[1]},${p[2]},${a})`};
/* ---------- timing ---------- */
const seg=(u,a,b)=>cl((u-a)/(b-a));
const es=(u,a,b,e='io')=>EZ[e](seg(u,a,b));
const bump=(u,a,b)=>sin(seg(u,a,b)*PI);
// damped squash after an impact: +1 squashed, then rings out
const hit=(u,t0,f=17,k=6.5)=>u<t0?0:Math.exp(-(u-t0)*k)*cos((u-t0)*f);
const last=(u,ts)=>{let r=-9;for(const t of ts)if(t<=u)r=t;return r};
const shk=(u,ts,a=10,d=.28)=>{let x=0,y=0;for(const q of ts){const t0=q.t==null?q:q.t,k=q.a||1;if(u>=t0&&u<t0+d){const v=1-(u-t0)/d;x+=a*k*v*v*sin((u-t0)*88+t0*7);y+=a*k*v*v*cos((u-t0)*73)}}return[x,y]};
// time that slows to rate r between a and b (for droplets)
const slow=(t,a,b,r)=>t<a?t:t<b?a+(t-a)*r:a+(b-a)*r+(t-b);
/* ---------- drawing helpers ---------- */
const cam=(z,x,y,f,r=0,s=[0,0])=>G(()=>{ctx.translate(540+s[0],700+s[1]);if(r)ctx.rotate(r);ctx.scale(z,z);ctx.translate(-x,-y);f()});
const at=(x,y,f,r=0,sx=1,sy=sx)=>G(()=>{ctx.translate(x,y);if(r)ctx.rotate(r);if(sx!==1||sy!==1)ctx.scale(sx,sy);f()});
const cut=(p,c,fn,w=8,dx=5,dy=-4)=>{fill(p,c);G(()=>{ctx.clip(p);fn()});if(w)G(()=>{ctx.translate(dx,dy);ink(p,w)})};
const dots=a=>{const p=new Path2D();for(const [x,y,rx,ry=rx,r=0] of a){p.moveTo(x+cos(r)*rx,y+sin(r)*rx);p.ellipse(x,y,max(.1,rx),max(.1,ry),r,0,TAU)}return p};
const many=(a,id=1,amp=.8)=>{const p=new Path2D();a.forEach((q,i)=>p.addPath(K(q,id+i,amp)));return p};
const hi=(pts,w=14,c=WH)=>ink(K(pts,900,.6),w,c);
const lw=r=>cl(r*.042,3.2,9.5);
const circ=(x,y,r)=>{const p=new Path2D();p.arc(x,y,max(.1,r),0,TAU);return p};
const oval=(x,y,rx,ry,r=0)=>{const p=new Path2D();p.ellipse(x,y,max(.1,rx),max(.1,ry),r,0,TAU);return p};
// multiply thin ink widths while props drawn for 200 px are blown up to 700 px
const LWD=typeof CanvasRenderingContext2D!=='undefined'?Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'lineWidth'):null;
const TRL=typeof CanvasRenderingContext2D!=='undefined'?CanvasRenderingContext2D.prototype.translate:null;
function thin(k,f){const c=ctx,prev=c.__lk||1;c.__lk=prev*k;if(prev===1)(Object.defineProperty(c,'lineWidth',{configurable:true,get(){return LWD.get.call(c)},set(v){LWD.set.call(c,v<=8.5?v*(c.__lk||1):v)}}),c.translate=function(x,y){const m=x>0&&x<=5&&y<0&&y>=-4?(c.__lk||1)*.8:1;TRL.call(c,x*m,y*m)});try{f()}finally{c.__lk=prev;if(prev===1){delete c.lineWidth;delete c.translate}}}
/* one shared scratch picture (1080x1080 units, origin bottom centre at y=0, y -1000..80) for bite marks and browning */
const BUF=[];const BQ=.8;
function scratch(i,fn){const c=BUF[i]||(BUF[i]=(()=>{const e=document.createElement('canvas');e.width=e.height=Math.round(1080*BQ);return e})());const g=c.getContext('2d'),m=ctx;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,c.width,c.height);g.setTransform(BQ,0,0,BQ,540*BQ,1000*BQ);ctx=g;g.save();try{fn()}finally{g.restore();ctx=m}return c}
const stamp=c=>ctx.drawImage(c,-540,-1000,1080,1080);
const tintOver=(c,a)=>{ctx.globalCompositeOperation='source-atop';ctx.globalAlpha=a;ctx.fillStyle=c;ctx.fillRect(-540,-1000,1080,1080);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'};

/* ---------- backdrops ---------- */
const BGS={tom:['#E8492F','#D63E27','#B5311F'],teal:['#1F807A','#1A726D','#0D4A4D'],yel:['#FFD257','#F6C443','#E09A28'],blue:['#8299B8','#748CAD','#5F7798'],pink:['#F2A08C','#E89280','#D87B69'],green:['#A9CFB0','#9AC3A3','#6FA283'],wall:['#EFB23C','#E6A630','#C9802A'],ink:['#26304F','#202944','#141A2E'],cream:['#FBF0D9','#F1E3C4','#DCC69C'],aqua:['#BDE3DB','#AAD6CD','#7FB8AE'],wood:['#9C4F2A','#8F4625','#6E3318'],maroon:['#6A2030','#5E1A29','#4A1420']};
const bgOf=ep=>BGS[ep&&ep.bg]||BGS.tom;
let _dia;const diamonds=()=>{if(_dia)return _dia;const p=_dia=new Path2D();for(let j=0;j<22;j++)for(let i=0;i<20;i++){const x=-900+i*150+(j%2)*75,y=-700+j*130;p.moveTo(x,y-20);p.lineTo(x+14,y);p.lineTo(x,y+20);p.lineTo(x-14,y);p.closePath()}return p};
function back(ep,c){const b=c||bgOf(ep);ctx.fillStyle=b[0];ctx.fillRect(-900,-900,2900,3300);fill(diamonds(),b[1]);return b}
/* light rays from a point */
function rays(x,y,n,rot,c,R=1900,k=.5){const p=new Path2D();for(let i=0;i<n;i++){const a=i/n*TAU+rot,b=a+TAU/n*k;p.moveTo(x,y);p.lineTo(x+cos(a)*R,y+sin(a)*R);p.lineTo(x+cos(b)*R,y+sin(b)*R);p.closePath()}fill(p,c)}
/* chopping board seen from above at an angle: top face y0..y1, thick front edge */
const DARKB=new Set('bread cheese potato honey pancakes butter cookie chicken pasta pie rice porridge egg banana lemon pizza onion mushroom sugar salt pelmeni cake friedfish sandwich sourcream candy'.split(' '));
const BOARD=(n)=>DARKB.has(n)?['#8C4728','#7B3B20','#5E2A18','#A45A34']:['#E9C285','#D9AC6C','#B9803F','#F4D6A2'];
let _grain;const grain=()=>{if(_grain)return _grain;const p=_grain=new Path2D();for(let i=0;i<15;i++){const y=i*52+hash(i,31)*26,x=-700+hash(i,32)*900,l=500+hash(i,33)*900;p.moveTo(x,y);p.bezierCurveTo(x+l*.3,y-16*hash(i,34),x+l*.6,y+18*hash(i,35),x+l,y+4);if(i%4===1){p.moveTo(x+l*.5+46,y-30);p.ellipse(x+l*.5,y-30,46,13,0,0,TAU)}}return p};
function board(n,y0,y1=1330,o={}){const c=BOARD(n),P=O([[-240,y0],[1320,y0],[1400,y1],[-320,y1]],501,1.2);
 fill(O([[-310,y1-6],[1390,y1-6],[1380,y1+90],[-300,y1+90]],502,1),c[2]);
 cut(P,c[0],()=>{G(()=>{ctx.translate(0,y0+20);ink(grain(),6,c[1])});if(o.marks)ink(many(o.marks,505,.4),4,c[1])},9);ink(K([[-320,y1],[540,y1+2],[1400,y1]],503,1),9);ink(K([[-300,y0+14],[540,y0+13],[1330,y0+14]],504,.6),6,c[3])}
const shadow=(x,y,rx,ry=rx*.2,a=.22)=>{fill(oval(x,y,rx,ry),alpha('#1B2138',a))};
/* ---------- particles (all analytic) ---------- */
/* burst from (x,y) at t0. o:{n,v,vs spread of speed,a0 centre angle,as spread,g gravity,c [colours],r size,floor,id,kind:'drop'|'crumb',life,slow:[a,b,rate]} */
function burst(u,t0,x,y,o){let t=u-t0;if(t<0||t>(o.life||2.2))return;if(o.slow)t=slow(t,...o.slow);const n=o.n||14,g=o.g==null?2600:o.g,cs=o.c,id=o.id||1,fade=o.life?cl((o.life-(u-t0))*5):1;
 const P=cs.map(()=>new Path2D()),R=o.r||12;
 for(let i=0;i<n;i++){const a=(o.a0==null?-PI/2:o.a0)+(hash(id*7+i,1)-.5)*(o.as==null?2.4:o.as),v=(o.v||900)*(.35+.65*hash(id*7+i,2));let tt=t,px=x+(hash(id+i,3)-.5)*(o.w||60),py0=y+(hash(id+i,8)-.5)*(o.h||10),vy=sin(a)*v,X,Y,r=R*(.45+hash(id+i,4)*.85)*fade,rest=false;
  if(o.floor!=null){const fl=o.floor+(hash(id+i,5)-.3)*(o.fs||60),tf=(-vy+sqrt(max(0,vy*vy+2*g*(fl-py0))))/g;if(tt>tf){rest=true;const q=tt-tf,vb=min(260,(vy+g*tf)*.22),tb=2*vb/g;X=px+cos(a)*v*(tf+min(q,tb)*.5);Y=q<tb?fl-vb*q+.5*g*q*q:fl}}
  if(!rest){X=px+cos(a)*v*tt;Y=py0+vy*tt+.5*g*tt*tt}
  const p=P[i%cs.length];
  if(o.kind==='crumb'){const rot=hash(id+i,6)*6+(rest?0:t*(hash(id+i,7)-.5)*18);for(let k=0;k<5;k++){const q=rot+k/5*TAU,rr=r*(.7+.5*hash(i*5+k,9));k?p.lineTo(X+cos(q)*rr,Y+sin(q)*rr):p.moveTo(X+cos(q)*rr,Y+sin(q)*rr)}p.closePath()}
  else if(rest){p.moveTo(X+r*1.2,Y);p.ellipse(X,Y,r*1.25,r*.5,0,0,TAU)}
  else{const sp=Math.hypot(cos(a)*v,vy+g*tt),q=Math.atan2(vy+g*tt,cos(a)*v),st=1+min(1.1,sp/1500);p.moveTo(X+cos(q)*r*st,Y+sin(q)*r*st);p.ellipse(X,Y,r*st,r/sqrt(st),q,0,TAU)}}
 P.forEach((p,i)=>{fill(p,cs[i]);if(o.ink!==0)ink(p,o.ink||min(4.5,1.5+R*.16))})}
/* wisps of steam: fat flat S-curves drifting up */
function steam(x,y,u,n=3,o={}){G(()=>{const c=o.c||WH,A=o.a==null?.5:o.a;for(let i=0;i<n;i++){const per=(o.per||2.1)*(.85+.3*hash(i,73)),q=((u/per+hash(i,71)+i/n)%1),h=(o.h||330),k=.7+.7*q,X=x+(i-(n-1)/2)*(o.dx||150)+(hash(i,72)-.5)*60,Y=y-q*h,L=(o.l||230)*k,w=(o.w||46)*sin(q*PI)*k,a=u*1.6+i*2,m=[],r=[];for(let j=0;j<=6;j++){const v=j/6,sx=X+sin(v*5+a)*34*k*(.4+v),yy=Y-v*L,t=w*.5*sin(PI*(v*.86+.1));m.push([sx-t,yy]);r.unshift([sx+t,yy])}ctx.globalAlpha=A*min(1,sin(q*PI)*1.7);fill(B([...m,...r],720+i,1),c)}})}
const star4=(x,y,r,k=.18,rot=0)=>{const p=new Path2D();for(let i=0;i<8;i++){const a=i/8*TAU+rot,q=i%2?r*k:r;i?p.lineTo(x+cos(a)*q,y+sin(a)*q):p.moveTo(x+cos(a)*q,y+sin(a)*q)}p.closePath();return p};
function glint(x,y,r,u,t0,d=.5,c=WH){const k=bump(u,t0,t0+d);if(k<=0)return;const p=star4(x,y,r*k,.16,(u-t0)*1.4);fill(p,c);ink(p,4)}
const speckle=(P,a=.14)=>{G(()=>{ctx.clip(P);ctx.globalAlpha*=a;ctx.fillStyle=SPK;ctx.fillRect(-1300,-1300,2800,3200)})};
/* impact star lines around a point */
function whack(x,y,u,t0,r0=200,r1=420,n=12,c=WH,w=14,dur=.22){const k=(u-t0)/dur;if(k<0||k>1)return;const p=new Path2D();for(let i=0;i<n;i++){const a=i/n*TAU+hash(i,5)*.3,a0=lerp(r0,r1,k*.8)*(.9+hash(i,6)*.3),b=lerp(r0,r1,.3+k*.7)*(.95+hash(i,7)*.35);p.moveTo(x+cos(a)*a0,y+sin(a)*a0);p.lineTo(x+cos(a)*b,y+sin(a)*b)}ink(p,w*1.5*(1-k*.6)+9,C.ink);ink(p,w*1.5*(1-k*.6),c)}

/* ---------- liquids ---------- */
const LQ={water:{c:'#8FD0C9',d:'#6DB9B1',h:'#E9FBF6'},milk:{c:'#FFFAEC',d:'#E9DCBF',h:'#FFFFFF'},oil:{c:'#F5C93C',d:'#DFA521',h:'#FFEFA8',thick:.3},sauce:{c:'#E8492F',d:'#B5311F',h:'#FF9A7C',thick:.8},honey:{c:'#F0A62A',d:'#CB7B1B',h:'#FFE08A',thick:1},juice:{c:'#F59A33',d:'#DB7A1C',h:'#FFD79A'},tea:{c:'#C2691F',d:'#964812',h:'#F2B25E'},coffee:{c:'#5A2E1A',d:'#3D1C10',h:'#B27747'},kefir:{c:'#FBF6E8',d:'#E4DCC4',h:'#FFFFFF',thick:.5},chocolate:{c:'#5F2C1A',d:'#421B10',h:'#B4683F',thick:1},batter:{c:'#F8DF9E',d:'#E2BD6C',h:'#FFF6D6',thick:.8},sourcream:{c:'#FFFAEC',d:'#E6DBC0',h:'#FFFFFF',thick:1},jam:{c:'#B5263F',d:'#84162C',h:'#F08A8E',thick:1},butter:{c:'#FFE38A',d:'#EDC45A',h:'#FFF8D8',thick:1},soup:{c:'#E8923A',d:'#C76A1E',h:'#FFD257'},borscht:{c:'#B02A42',d:'#861B30',h:'#F0808A'},cheese:{c:C.cheese,d:'#DB9A24',h:'#FFEFA8',thick:1},caramel:{c:'#D98A2B',d:'#A65E17',h:'#FFD98F',thick:1}};
const lq=w=>LQ[w]||LQ.sauce;
/* falling stream between y0 and y1, gloss runs down it */
function stream(x,y0,y1,w,L,u,o={}){if(y1-y0<4)return;const n=9,a=[],b=[],am=o.am==null?w*.09:o.am,f=o.f||2.2;for(let i=0;i<=n;i++){const q=i/n,y=lerp(y0,y1,q),ww=w*(o.taper?lerp(1,o.taper,pow(q,.6)):1)*(1+.06*sin(q*9-u*13)),s=am*sin(q*f*3-u*(o.sp||9))+(o.sway||0)*q*q;a.push([x+s-ww/2,y]);b.unshift([x+s+ww/2,y])}
 const P=B([...a,...b],601,.8);fill(P,L.c);G(()=>{ctx.clip(P);const l=[];for(let i=0;i<=n;i++){const q=i/n;l.push([x+am*sin(q*f*3-u*(o.sp||9))+(o.sway||0)*q*q+w*.28,lerp(y0,y1,q)])}ink(K(l,602,.4),w*.3,L.d);const m=l.map(q=>[q[0]-w*.52,q[1]]);ctx.setLineDash([w*2.6,w*.9,w*.7,w*1.1]);ctx.lineDashOffset=-u*(o.v||900);ink(K(m,603,.3),w*.16,L.h);ctx.setLineDash([])});G(()=>{ctx.translate(4,-2);ink(K(a,604,.6),8);ink(K(b,605,.6),8)})}
/* ---------- macro food: main colours ---------- */
/* s skin, d skin shade, f flesh, j juice drop, t land sound, w wetness */
const FD={
cucumber:{s:LF,d:LFD,f:'#E4F0A6',j:'#E4F5C8',wet:1},tomato:{s:C.tom,d:C.tomD,f:'#F4735A',j:'#F4735A',wet:1},onion:{s:'#D98A3D',d:'#B9601C',f:WH,j:WH,wet:.6},carrot:{s:OR,d:ORD,f:'#F7A24A',j:OR},potato:{s:'#C98F4E',d:'#A66E34',f:'#F8E3A2',j:WH},
sausage:{s:'#D9604A',d:C.tomD,f:C.pink,j:C.pink},cheese:{s:C.cheese,d:'#E0A22A',f:C.cheese,j:C.yel},bread:{s:C.crust,d:C.wood,f:CRUMB,j:CRUMB,dry:1},apple:{s:C.tom,d:C.tomD,f:'#FDF3C8',j:'#FDF3C8',wet:1},lemon:{s:C.yel,d:'#E3AE32',f:'#FFE982',j:'#FFF3A8',wet:1},orange:{s:OR,d:ORD,f:'#F9B04C',j:'#FFC66B',wet:1},
watermelon:{s:LF,d:LFD,f:C.tom,j:'#F4735A',wet:1},mushroom:{s:C.wood,d:BR,f:C.cream,j:C.cream},cabbage:{s:LG,d:'#5C9440',f:'#E6F0B0',j:LY},egg:{s:C.cream,d:'#E4CFA6',f:WH,j:C.yel},meat:{s:'#C8402F',d:'#9A2A20',f:C.tom,j:'#E8624A'},cake:{s:WH,d:'#EAD9B4',f:'#F2C879',j:WH,dry:1},pie:{s:C.crust,d:C.wood,f:BEET,j:BEET,dry:1},
banana:{s:C.yel,d:'#E0A22A',f:'#FFF1BE',j:WH},strawberry:{s:C.tom,d:C.tomD,f:'#FBD0BE',j:C.tom,wet:1},butter:{s:'#FFE38A',d:'#EDC45A',f:'#FFF0B4',j:'#FFE38A'},chocolate:{s:CHO,d:'#3F1A10',f:'#7A3A22',j:CHO,dry:1},cookie:{s:'#D99A55',d:'#B0702F',f:'#E8B574',j:'#D99A55',dry:1},chicken:{s:'#C4702C',d:'#8F4A1A',f:'#F6DDB4',j:'#E9A24C'},friedfish:{s:'#D68A36',d:'#A45F1E',f:WH,j:'#F0B45A'},pancakes:{s:'#E9A847',d:'#B9702A',f:'#F8DF9E',j:'#E9A847'},pelmeni:{s:'#F8EBCB',d:'#DCC594',f:'#B5533C',j:WH},pizza:{s:C.crust,d:C.wood,f:C.cheese,j:C.tom,dry:1},sandwich:{s:C.crust,d:C.wood,f:C.cheese,j:CRUMB,dry:1},salad:{s:LG,d:LF,f:LY,j:LY,wet:1},pasta:{s:'#F6CF63',d:'#D9A23A',f:'#FFE79A',j:C.tom},rice:{s:WH,d:'#E2D6BC',f:WH,j:WH},porridge:{s:'#F3E2B8',d:'#D8BE86',f:'#F3E2B8',j:WH},icecream:{s:WH,d:C.pink,f:WH,j:WH},candy:{s:C.tom,d:C.tomD,f:C.pink,j:C.pink,dry:1},soup:{s:C.cream,d:C.tealL,f:OR,j:OR,wet:1},borscht:{s:C.cream,d:BEET,f:'#B02A42',j:'#B02A42',wet:1},honey:{s:GOLD,d:'#CB7B1B',f:GOLD,j:GOLD},jam:{s:BEET,d:'#7B1733',f:BEET,j:BEET},sugar:{s:WH,d:SKY,f:WH,j:WH,dry:1},salt:{s:WH,d:SKY,f:WH,j:WH,dry:1}};
const fd=n=>FD[n]||{s:OR,d:ORD,f:CRUMB,j:CRUMB};
const landSnd=n=>({bread:['thud_soft',1.1],cheese:['squish',.7],cabbage:['rustle',1],salad:['rustle',1],cucumber:['crunch',.45],tomato:['squish',.8],egg:['squish',.9],meat:['squish',1.1],sausage:['squish',.7],onion:['crunch',.4],butter:['squish',.9],cake:['squish',.9],pancakes:['thud_soft',.9],plate:['plate_down',1],cookie:['crunch',.5],glass:['clink',1],bottle:['clink',1],cup:['plate_down',.8],watermelon:['thud_soft',1.5],apple:['thud_soft',1],chicken:['squish',1.1],honey:['squish',.8],jam:['squish',.8],sourcream:['squish',.8],chocolate:['snap',.5]}[n]||['thud_soft',1]);
/* ---------- props blown up ---------- */
const GENERIC=(n,w,h)=>{const f=fd(n),r=min(w,h)/2;S(E(0,-r,r,r,31),f.s,9);hi([[-r*.6,-r*1.4],[-r*.35,-r*1.65]],r*.12)};
// draw prop n inside a box w x h, origin bottom centre; ink stays print-thin
function prop(n,w,h,o={}){const q=PROPS[n];if(!q)return GENERIC(n,w,h);const k=min(w/q.w,h/q.h);G(()=>{ctx.scale(k,k);thin(cl(1.6/k,.36,1),()=>{try{q.d(o)}catch(e){GENERIC(n,w/k,h/k)}})})}
const propSize=(n,w,h)=>{const q=PROPS[n];if(!q)return[min(w,h),min(w,h)];const k=min(w/q.w,h/q.h);return[q.w*k,q.h*k]};

/* ---------- cut faces: FACE[name](r,id) centred on 0,0 ---------- */
const drop=(x,y,a,b,r)=>{const p=new Path2D(),c=cos(r),s=sin(r),q=(u,v)=>[x+u*c-v*s,y+u*s+v*c];p.moveTo(...q(-a,0));p.quadraticCurveTo(...q(-a*.1,-b*1.5),...q(a*.8,-b*.6));p.quadraticCurveTo(...q(a*1.25,0),...q(a*.8,b*.6));p.quadraticCurveTo(...q(-a*.1,b*1.5),...q(-a,0));p.closePath();return p};
const drops=a=>{const p=new Path2D();for(const q of a)p.addPath(drop(...q));return p};
const radial=(n,r,rot,f)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU+rot;return f(cos(a)*r,sin(a)*r,a,i)});
const segs=(r,n,a0,ri,fat=.86)=>{const p=new Path2D();for(let i=0;i<n;i++){const a=i/n*TAU+a0,g=.075,b=a+TAU/n;const m=(a+b)/2;p.moveTo(cos(m)*r*ri,sin(m)*r*ri);p.lineTo(cos(a+g)*r*fat*.93,sin(a+g)*r*fat*.93);p.quadraticCurveTo(cos(m)*r*(fat+.1),sin(m)*r*(fat+.1),cos(b-g)*r*fat*.93,sin(b-g)*r*fat*.93);p.closePath()}return p};
const shine=(r,a=-2.5,b=-1.75,k=.78,c=WH,w)=>{ctx.lineCap='round';const p=new Path2D();p.arc(0,0,r*k,a,b);ctx.strokeStyle=c;ctx.lineWidth=w||r*.07;ctx.stroke(p)};
const citrusF=(rind,flesh,pale)=>(r,id)=>{const l=lw(r);S(E(0,0,r,r,id,.8),rind,l);fill(circ(0,0,r*.9),WH);const p=segs(r,9,hash(id)*.6,.1,.82);fill(p,flesh);const q=[];for(let i=0;i<9;i++){const a=(i+.5)/9*TAU+hash(id)*.6;q.push([[cos(a-.1)*r*.4,sin(a-.1)*r*.4],[cos(a-.16)*r*.66,sin(a-.16)*r*.66]],[[cos(a+.12)*r*.36,sin(a+.12)*r*.36],[cos(a+.1)*r*.56,sin(a+.1)*r*.56]])}ink(many(q,id,.4),r*.035,pale);shine(r,-2.6,-1.9,.95,WH,r*.04)};
const FACE={
cucumber(r,id){S(E(0,0,r,r,id),LF,lw(r));fill(circ(0,0,r*.9),'#F1F6C9');fill(circ(0,0,r*.8),'#DDEB97');fill(B(radial(9,r*.6,id,(x,y,a,i)=>[x*(i%3?1:.8),y*(i%3?1:.8)]),id+1,.6),'#EEF5C2');fill(drops(radial(12,r*.47,.2+id,(x,y,a,i)=>[x,y,r*.105,r*.045,a+(i%2?.25:-.2)])),WH);ink(drops(radial(12,r*.47,.2+id,(x,y,a,i)=>[x,y,r*.105,r*.045,a+(i%2?.25:-.2)])),max(2,r*.013),'#8FB650');shine(r,-2.5,-1.8,.84)},
tomato(r,id){S(E(0,0,r,r*.97,id,1.4),C.tom,lw(r));fill(circ(0,0,r*.87),'#F4735A');const n=5,p=new Path2D();for(let i=0;i<n;i++){const a=i/n*TAU+id*.7,m=a+TAU/n/2;p.addPath(B([[cos(m)*r*.24,sin(m)*r*.24],[cos(a+.22)*r*.5,sin(a+.22)*r*.5],[cos(a+.24)*r*.72,sin(a+.24)*r*.72],[cos(m)*r*.79,sin(m)*r*.79],[cos(a+TAU/n-.24)*r*.72,sin(a+TAU/n-.24)*r*.72],[cos(a+TAU/n-.22)*r*.5,sin(a+TAU/n-.22)*r*.5]],id+i,.5))}fill(p,'#C93322');const s=[];for(let i=0;i<n;i++)for(const [o,q] of[[-.3,.42],[.28,.45],[-.16,.62],[.2,.66],[.02,.52]]){const a=(i+.5)/n*TAU+id*.7+o;s.push([cos(a)*r*q,sin(a)*r*q,r*.052,r*.03,a])}fill(dots(s),C.yel);fill(circ(0,0,r*.12),'#F9B59E');shine(r,-2.55,-1.85,.93)},
onion(r,id){S(E(0,0,r,r*.98,id,1.2),'#C9607E',lw(r));fill(circ(0,0,r*.93),WH);for(const[q,c]of[[.78,'#E3A9C0'],[.62,'#D98DAB'],[.46,'#E3A9C0'],[.3,'#D98DAB'],[.15,'#E3A9C0']])ink(E(r*.015,r*.01,r*q,r*q*.97,id+q*50,1),r*.032,c);shine(r,-2.5,-1.9,.86,'#FFFFFF')},
carrot(r,id){S(E(0,0,r,r,id),OR,lw(r));fill(circ(0,0,r*.88),'#F7A24A');const p=B(radial(14,r*.5,id,(x,y,a,i)=>[x*(i%2?1.12:.78),y*(i%2?1.12:.78)]),id+2,.4);fill(p,'#F3B93E');ink(many(radial(14,1,id,(x,y)=>[[x*r*.62,y*r*.62],[x*r*.78,y*r*.78]]),id,.3),r*.03,OR);fill(circ(0,0,r*.13),'#F7D277');shine(r,-2.5,-1.8,.84)},
potato(r,id){const p=B(radial(8,r,id*.9,(x,y,a,i)=>[x*(1+.06*sin(i*2.2+id)),y*(.95+.05*cos(i*1.7))]),id);S(p,'#B67C3F',lw(r));G(()=>{ctx.scale(.9,.9);fill(p,'#F8E3A2')});G(()=>{ctx.scale(.7,.7);ink(p,r*.03,'#EBCB7B')});fill(dots([[r*.3,-r*.2,r*.04,r*.02,.5],[-r*.28,r*.3,r*.05,r*.02,-.3],[r*.1,r*.5,r*.04,r*.02]]),'#DDB25C');shine(r,-2.5,-1.8,.74)},
sausage(r,id){S(E(0,0,r,r,id),'#B8402F',lw(r));fill(circ(0,0,r*.91),C.pink);const a=[];for(let i=0;i<19;i++){const q=sqrt((i+.5)/19)*r*.8,w=i*2.4+id;a.push([cos(w)*q,sin(w)*q,r*(.04+.05*hash(id+i,3)),r*(.035+.035*hash(id+i,4)),w])}fill(dots(a),C.cream);fill(dots(a.slice(0,7).map(q=>[q[1]*.8+r*.12,-q[0]*.8,r*.03])),'#D9604A');shine(r,-2.5,-1.8,.82)},
cheese(r,id){const p=sq(r,r*.82,r*.1,id);cut(p,C.cheese,()=>{const a=[];for(const[x,y,q]of[[-.52,-.4,.2],[.3,-.5,.13],[.55,.12,.24],[-.12,.2,.16],[-.62,.46,.12],[.2,.66,.1],[-.1,-.2,.07],[.82,-.62,.1]])a.push([r*x,r*y,r*q,r*q*.92]);fill(dots(a),'#DB9A24');fill(dots(a.map(q=>[q[0]+q[2]*.16,q[1]+q[3]*.2,q[2]*.8,q[3]*.76])),'#EDB136')},lw(r));hi([[-r*.82,-r*.4],[-r*.82,-r*.64],[-r*.6,-r*.7]],r*.06)},
bread(r,id){const q=k=>B([[-.8,.86],[-.83,-.1],[-1.0,-.42],[-.78,-.84],[-.34,-.96],[.3,-.96],[.78,-.84],[1.0,-.42],[.83,-.1],[.8,.86],[0,.9]].map(v=>[v[0]*r*k,v[1]*r*k]),id,1);S(q(1),C.crust,lw(r));fill(q(.89),CRUMB);const a=[];for(let i=0;i<22;i++)a.push([(hash(id+i,1)-.5)*r*1.35,(hash(id+i,2)-.5)*r*1.45,r*(.02+.035*hash(i,3)),r*(.015+.022*hash(i,4)),hash(i,5)*3]);fill(dots(a),'#E2BA78');hi([[-r*.62,-r*.5],[-r*.5,-r*.68]],r*.05)},
apple(r,id){S(B([[0,-r*.86],[-r*.45,-r*.98],[-r*.94,-r*.5],[-r*.92,r*.2],[-r*.5,r*.88],[0,r*.8],[r*.5,r*.88],[r*.92,r*.2],[r*.94,-r*.5],[r*.45,-r*.98]],id),C.tom,lw(r));fill(B([[0,-r*.74],[-r*.42,-r*.86],[-r*.83,-r*.45],[-r*.81,r*.17],[-r*.44,r*.76],[0,r*.69],[r*.44,r*.76],[r*.81,r*.17],[r*.83,-r*.45],[r*.42,-r*.86]],id,.8),'#FDF3C8');ink(B([[0,-r*.36],[-r*.34,-r*.16],[-r*.22,r*.28],[0,r*.4],[r*.22,r*.28],[r*.34,-r*.16]],id+3,.7),r*.03,'#E6CF87');fill(drops([[-r*.14,r*.02,r*.13,r*.06,1.9],[r*.14,r*.02,r*.13,r*.06,1.25]]),BR);shine(r,-2.5,-1.9,.76,'#FFFFFF')},
lemon:citrusF(C.yel,'#FFE25E','#FFF6C4'),orange:citrusF(OR,'#F9A63C','#FFD28A'),
watermelon(r,id){S(E(0,0,r,r,id),LF,lw(r));ink(many(radial(16,1,.1,(x,y,a)=>[[x*r*.99,y*r*.99],[x*r*.94,y*r*.94]]),id,.3),r*.07,LFD);fill(circ(0,0,r*.9),'#EAF3C2');fill(circ(0,0,r*.82),C.tom);const a=[];for(let i=0;i<20;i++){const w=i*2.4+id,q=r*(.26+.46*hash(i+id,2));a.push([cos(w)*q,sin(w)*q,r*.062,r*.03,w])}fill(drops(a),C.ink);fill(E(-r*.05,0,r*.2,r*.16,id+4),'#F4735A');shine(r,-2.5,-1.8,.75,'#FF9A86')},
mushroom(r,id){S(B([[-r*.2,-r*.1],[-r*.22,r*.5],[-r*.34,r*.84],[0,r*.94],[r*.34,r*.84],[r*.22,r*.5],[r*.2,-r*.1]],id),WH,lw(r));S(B([[-r*.98,0],[-r*.92,-r*.46],[-r*.46,-r*.86],[0,-r*.93],[r*.46,-r*.86],[r*.92,-r*.46],[r*.98,0],[r*.6,r*.06],[0,-r*.04],[-r*.6,r*.06]],id+1),C.wood,lw(r));fill(B([[-r*.84,-r*.06],[-r*.78,-r*.42],[-r*.4,-r*.74],[0,-r*.8],[r*.4,-r*.74],[r*.78,-r*.42],[r*.84,-r*.06],[r*.5,-r*.04],[0,-r*.14],[-r*.5,-r*.04]],id+2,.8),WH);ink(many([-.68,-.52,-.36,.36,.52,.68].map(q=>[[q*r,-r*.06],[q*r*.8,-r*.26]]),id,.4),r*.045,'#A9744C');shine(r,-2.4,-1.9,.62)},
cabbage(r,id){S(B(radial(13,r,id,(x,y,a,i)=>[x*(i%2?1:.93),y*(i%2?1:.93)]),id,1.4),LG,lw(r));fill(circ(0,0,r*.88),'#F0F5C9');const q=[];for(let k=0;k<5;k++){const rr=r*(.8-.14*k),l=[];for(let i=0;i<=9;i++){const a=i/9*4.9+k*1.9+id;l.push([cos(a)*rr*(1+.07*sin(i*2.6+k)),sin(a)*rr*(1+.07*cos(i*2.2))])}q.push(l)}ink(many(q,id,1),r*.04,'#A9CF6B');ink(K([[0,r*.82],[r*.02,r*.3],[-r*.04,-r*.1]],id+9),r*.12,WH);shine(r,-2.5,-1.9,.82)},
egg(r,id){S(E(0,0,r*.86,r,id,1.2),WH,lw(r));fill(circ(0,r*.1,r*.5),'#F2A52A');fill(circ(-r*.02,r*.07,r*.44),C.yel);shine(r*.4,-2.6,-1.8,.8);hi([[-r*.6,-r*.35],[-r*.42,-r*.64]],r*.06,'#FFFFFF')},
meat(r,id){const p=B([[-r*.96,-r*.1],[-r*.7,-r*.72],[0,-r*.8],[r*.66,-r*.74],[r*.98,-r*.2],[r*.82,r*.52],[r*.2,r*.82],[-r*.5,r*.72],[-r*.9,r*.4]],id,1.4);S(p,'#F8E3C8',lw(r));G(()=>{ctx.translate(0,r*.03);ctx.scale(.88,.86);fill(p,'#C8402F')});const m=[[[-.7,-.2],[-.3,-.34],[.1,-.16],[.5,-.36]],[[-.5,.3],[-.1,.14],[.3,.3],[.7,.1]],[[-.2,-.55],[.05,-.4]],[[.1,.52],[.4,.5]],[[.3,-.05],[.6,-.1]]].map(l=>l.map(q=>[q[0]*r,q[1]*r]));ink(many(m,id,1),r*.06,'#F6C6B0');hi([[-r*.62,-r*.42],[-r*.36,-r*.58]],r*.06,'#FF9A86')},
cake(r,id){const w=r*.98,h=r*.94,p=sq(w,h,r*.09,id);cut(p,WH,()=>{fill(O([[-w*1.1,-h*.66],[w*1.1,-h*.66],[w*1.1,-h*.12],[-w*1.1,-h*.12]],id+1),'#EDB765');fill(O([[-w*1.1,h*.2],[w*1.1,h*.2],[w*1.1,h*1.2],[-w*1.1,h*1.2]],id+2),'#EDB765');fill(dots(Array.from({length:18},(_,i)=>[(hash(i,id)-.5)*w*1.8,(i%2?-.4:.6)*h+(hash(i,id+1)-.5)*h*.4,r*.03,r*.02])),'#C98A3A');fill(dots([[-w*.5,h*.04,r*.16,r*.13],[w*.1,h*.04,r*.15,r*.13],[w*.66,h*.04,r*.15,r*.13]]),C.tom)},lw(r));hi([[-w*.8,-h*.84],[-w*.2,-h*.85]],r*.05,'#FFFFFF')},
pie(r,id){const p=B([[-r,r*.62],[-r*.96,-r*.1],[-r*.6,-r*.6],[0,-r*.74],[r*.6,-r*.6],[r*.96,-r*.1],[r,r*.62],[0,r*.68]],id,1);S(p,C.crust,lw(r));const q=B([[-r*.84,r*.44],[-r*.8,-r*.04],[-r*.5,-r*.42],[0,-r*.54],[r*.5,-r*.42],[r*.8,-r*.04],[r*.84,r*.44],[0,r*.5]],id+1,.8);cut(q,BEET,()=>{fill(dots(Array.from({length:14},(_,i)=>[(hash(i,id+3)-.5)*r*1.5,(hash(i,id+4)-.45)*r*.8,r*.1,r*.09])),'#C8405E');fill(dots(Array.from({length:7},(_,i)=>[(hash(i,id+3)-.5)*r*1.5-r*.03,(hash(i,id+4)-.45)*r*.8-r*.03,r*.025])),C.pink)},lw(r)*.6,2,-1);hi([[-r*.82,-r*.22],[-r*.52,-r*.54]],r*.06,'#F0B468')},
banana(r,id){S(E(0,0,r,r*.97,id),C.yel,lw(r));fill(circ(0,0,r*.88),'#FFF1BE');ink(many(radial(3,1,id,(x,y)=>[[0,0],[x*r*.4,y*r*.4]]),id,.4),r*.05,'#E8C56C');fill(drops(radial(9,r*.36,id,(x,y,a)=>[x,y,r*.07,r*.035,a])),'#A9744C');shine(r,-2.5,-1.8,.78,'#FFFFFF')},
strawberry(r,id){const q=k=>B([[0,-r*.7*k],[-r*.5*k,-r*.86*k],[-r*.94*k,-r*.4*k],[-r*.6*k,r*.36*k],[0,r*.98*k],[r*.6*k,r*.36*k],[r*.94*k,-r*.4*k],[r*.5*k,-r*.86*k]],id,1);S(q(1),C.tom,lw(r));fill(q(.8),'#F4735A');G(()=>{ctx.translate(0,-r*.04);fill(q(.5),'#FDE0D0')});ink(many([[[-r*.1,-r*.1],[-r*.56,-r*.5]],[[r*.1,-r*.1],[r*.56,-r*.5]],[[-r*.08,r*.16],[-r*.42,r*.3]],[[r*.08,r*.16],[r*.42,r*.3]]],id,.5),r*.035,'#FDE0D0');shine(r,-2.5,-2,.82)},
butter(r,id){const p=sq(r,r*.8,r*.14,id);S(p,'#FFE38A',lw(r));G(()=>{ctx.scale(.84,.8);fill(p,'#FFEFB0')});hi([[-r*.7,-r*.5],[r*.1,-r*.54]],r*.07,'#FFFFFF')},
chocolate(r,id){const p=sq(r,r*.82,r*.07,id);S(p,CHO,lw(r));for(const x of[-.5,.5])for(const y of[-.4,.42])G(()=>{ctx.translate(x*r,y*r);fill(O([[-r*.38,-r*.3],[r*.38,-r*.3],[r*.38,r*.3],[-r*.38,r*.3]],id+x*9+y),'#7A3A22');ink(K([[-r*.3,r*.1],[-r*.3,-r*.2],[r*.2,-r*.2]],id+5,.4),r*.045,'#B4683F')})},
generic(r,id,n){const f=fd(n);S(E(0,0,r,r,id),f.s,lw(r));fill(circ(0,0,r*.86),f.f);ink(circ(0,0,r*.55),r*.04,mixc(f.f,f.s,.4));shine(r)}};
const face=(n,r,id=1)=>(FACE[n]||FACE.generic)(r,id,n);
/* outline used for browning overlays */
const FLAT=new Set(['cheese','butter','chocolate','cake']);
const faceP=(n,r,id)=>FLAT.has(n)?sq(r,r*.82,r*.1,id):n==='egg'?E(0,0,r*.86,r,id,1):circ(0,0,r*.97);

/* ---------- pieces as seen from above (frying, boiling, tossing). br 0 raw .. 1 crispy brown ---------- */
const crust=(r,id,br,P)=>{if(br<.02)return;G(()=>{ctx.clip(P);ctx.globalAlpha*=br*.5;fill(circ(0,0,r*1.4),'#A8571E');ctx.globalAlpha=1;if(br>.3){ctx.globalAlpha=cl((br-.3)*1.6);const a=[];for(let i=0;i<10;i++){const w=i*2.4+id,q=r*(.5+.45*hash(i+id,6));a.push([cos(w)*q,sin(w)*q,r*(.07+.1*hash(i,7)),r*(.04+.05*hash(i,8)),w+1])}fill(dots(a),'#7B3A16')}})};
const PIECE={
egg(r,id,br){const p=B(radial(11,r,id,(x,y,a,i)=>[x*(1+.13*sin(i*2.7+id)),y*(.92+.13*cos(i*3.1+id))]),id,1.6);S(p,WH,lw(r));if(br>.05){G(()=>{ctx.globalAlpha=min(1,br*1.6);ink(p,r*.06,'#D9974A')})}fill(B(radial(9,r*.82,id,(x,y,a,i)=>[x*(1+.1*sin(i*2+id)),y*.9]),id+1,1),'#FFFFFF');S(E(r*.04,-r*.02,r*.42,r*.4,id+2,1),mixc(C.yel,'#F5A623',br*.7),lw(r),3,-3);hi([[-r*.22,-r*.1],[-r*.14,-r*.24],[r*.02,-r*.3]],r*.075,WH)},
sausage(r,id,br){const L=r*1.05,h=r*.36,p=B([[-L,0],[-L*.92,-h*.8],[-L*.5,-h*1.15],[L*.5,-h*1.15],[L*.92,-h*.8],[L,0],[L*.92,h*.8],[L*.5,h*1.0],[-L*.5,h*1.0],[-L*.92,h*.8]],id,1);S(p,mixc('#E8775C','#A8401E',br),lw(r));if(br>.15)G(()=>{ctx.globalAlpha=cl(br*1.5);ink(many([-.55,-.2,.15,.5].map(q=>[[L*q-h*.4,-h*.7],[L*q+h*.4,h*.5]]),id,.6),r*.1,'#F7C6A4');ink(many([-.55,-.2,.15,.5].map(q=>[[L*q-h*.42,-h*.7],[L*q+h*.38,h*.5]]),id,.6),r*.03,CHAR)});hi([[-L*.7,-h*.55],[-L*.1,-h*.76]],r*.07,'#FFC9B4')},
meat(r,id,br){const p=B([[-r*.98,-r*.1],[-r*.74,-r*.7],[0,-r*.8],[r*.7,-r*.72],[r*1.0,-r*.2],[r*.84,r*.5],[r*.2,r*.8],[-r*.5,r*.7],[-r*.92,r*.4]],id,1.4);cut(p,mixc('#D4503C','#8A4020',br),()=>{fill(B([[-r*.9,-r*.2],[-r*.6,-r*.66],[0,-r*.74],[r*.6,-r*.66],[r*.4,-r*.3],[-r*.3,-r*.24]],id+1),mixc('#E8705A','#A8562A',br));ink(many([-.6,-.2,.2,.6].map(q=>[[r*(q-.3),r*.9],[r*(q+.34),-r*.9]]),id+2,.8),r*.1,mixc('#F6B6A0',CHAR,cl(br*1.6-.3)))},lw(r));hi([[-r*.66,-r*.4],[-r*.3,-r*.6]],r*.07,mixc('#FFC0AE','#E9A86A',br))},
potato(r,id,br){const p=B([[-r*1.0,r*.1],[-r*.86,-r*.36],[-r*.2,-r*.58],[r*.5,-r*.5],[r*.98,-r*.14],[r*.8,r*.34],[r*.1,r*.56],[-r*.6,r*.44]],id,1.2);S(p,mixc('#F8E3A2','#E2952E',br),lw(r));crust(r,id,br*.7,p);hi([[-r*.66,-r*.2],[-r*.3,-r*.38]],r*.09,WH)},
onion(r,id,br){for(const[q,k]of[[1,0],[.68,1],[.4,2]]){const p=E(k*r*.04,0,r*q,r*q*.9,id+k,1.2);ink(p,r*.16+lw(r)*1.6);ink(p,r*.16,mixc(k%2?'#F3D3DF':WH,'#D98A2E',br*.8))}},
pancakes(r,id,br){const p=E(0,0,r*1.05,r*1.02,id,1.8);S(p,mixc('#FBE7B0','#E7A243',br),lw(r));G(()=>{ctx.clip(p);const a=[];for(let i=0;i<30;i++){const w=i*2.4+id,q=sqrt(i/30)*r*.95;a.push([cos(w)*q,sin(w)*q,r*(.03+.05*hash(i,3)),r*(.025+.04*hash(i,4)),w])}fill(dots(a),mixc('#F0CE84','#B0641E',br));ctx.globalAlpha=br;ink(circ(0,0,r*.97),r*.1,'#A85A1C')})},
friedfish(r,id,br){const c=mixc('#A9C0CC','#D68A36',br),d=mixc(C.blueD,'#9A5518',br);S(B([[r*.8,0],[r*1.36,-r*.42],[r*1.24,0],[r*1.36,r*.4]],id),d,lw(r));const p=B([[-r*1.2,0],[-r*.9,-r*.34],[-r*.2,-r*.52],[r*.5,-r*.32],[r*.92,0],[r*.5,r*.32],[-r*.2,r*.5],[-r*.9,r*.32]],id+1,1.2);S(p,c,lw(r));ink(many([-.3,0,.3].map(q=>[[r*q-r*.08,-r*.3],[r*q+r*.1,r*.3]]),id,.6),r*.06,d);S(circ(-r*.84,-r*.08,r*.12),C.cream,lw(r)*.7,2,-2);ink(many([[[-r*.9,-r*.14],[-r*.78,-r*.02]],[[-r*.78,-r*.14],[-r*.9,-r*.02]]],id,.2),r*.035);hi([[-r*.5,-r*.32],[0,-r*.36]],r*.06,WH)},
chicken(r,id,br){S(B([[r*.5,r*.1],[r*1.2,-r*.06],[r*1.34,-r*.2],[r*1.48,-r*.02],[r*1.36,r*.06],[r*1.42,r*.22],[r*1.24,r*.2],[r*.6,r*.36]],id),WH,lw(r));const p=B([[-r*1.0,0],[-r*.8,-r*.56],[-r*.2,-r*.72],[r*.4,-r*.42],[r*.86,-r*.04],[r*.8,r*.3],[r*.2,r*.6],[-r*.6,r*.6]],id+1,1.4);S(p,mixc('#F3C3A0','#C4702C',br),lw(r));crust(r,id,br*.8,p);hi([[-r*.74,-r*.2],[-r*.4,-r*.5]],r*.09,mixc(WH,'#FFD79A',br))},
pelmeni(r,id,br){const p=B([[-r,r*.12],[-r*.82,-r*.5],[0,-r*.78],[r*.82,-r*.5],[r,r*.12],[r*.56,r*.4],[r*.28,r*.66],[0,r*.5],[-r*.28,r*.66],[-r*.56,r*.4]],id,1.3);S(p,mixc('#FAEFD2','#E6B566',br*.8),lw(r));fill(E(0,-r*.14,r*.5,r*.36,id+1),mixc('#EBD3AC','#D9974A',br*.7));ink(K([[-r*.84,-r*.1],[-r*.5,r*.2],[0,r*.3],[r*.5,r*.2],[r*.84,-r*.1]],id+2),r*.045,'#C9A66A');hi([[-r*.5,-r*.42],[-r*.1,-r*.58]],r*.09,'#FFFFFF')},
pasta(r,id){for(let k=0;k<3;k++){const p=K(Array.from({length:7},(_,i)=>{const a=i*.75+k*2.1+id,rr=r*(.4+.28*k)*(1+.12*sin(i*2+k));return[cos(a)*rr,sin(a)*rr*.85]}),id+k,1.4);ink(p,r*.17+lw(r)*2);ink(p,r*.17,k%2?'#F0BE4E':'#F6CF63')}},
bread(r,id,br){FACE.bread(r,id);crust(r,id,br*.85,B([[-.74,.8],[-.77,-.1],[-.9,-.42],[-.7,-.78],[0,-.86],[.7,-.78],[.9,-.42],[.77,-.1],[.74,.8]].map(v=>[v[0]*r,v[1]*r]),id))},
cabbage(r,id,br){const p=B(radial(12,r,id,(x,y,a,i)=>[x*(i%2?1:.8),y*(i%2?.8:.66)]),id,1.6);S(p,mixc('#B9D86E','#C99A3E',br*.7),lw(r));ink(many([[[-r*.6,r*.2],[0,0],[r*.7,-r*.2]],[[0,0],[r*.2,r*.4]],[[-r*.2,r*.06],[-r*.1,-r*.4]]],id,.8),r*.07,'#F0F5C9')},
salad(r,id){PIECE.cabbage(r,id,0)},rice(r,id){const a=[];for(let i=0;i<16;i++){const w=i*2.4+id,q=sqrt(i/16)*r;a.push([cos(w)*q,sin(w)*q*.8,r*.16,r*.07,w*2])}const p=dots(a);ink(p,7);fill(p,WH)}};
/* any food lying flat: piece(name, radius, id, browning) */
function piece(n,r,id=1,br=0){if(PIECE[n])return PIECE[n](r,id,br);if(FACE[n]){FACE[n](r,id,n);crust(r,id,br*.85,faceP(n,r*.98,id));return}
 if(PROPS[n])at(0,r,()=>{if(br>.05){const c=scratch(1,()=>{prop(n,900,900);tintOver('#A8571E',br*.45)});G(()=>{ctx.scale(r/450,r/450);stamp(c)})}else prop(n,r*2,r*2)});else FACE.generic(r,id,n)}

/* ---------- layers of a tower seen from the side. LAY[name]={h, d(w,rot,id,o)} draws from y=0 up to -h; hangs below 0 are fine ---------- */
// closed band whose lower and upper edges are functions of x
function band(w,h,bot,top,id,n=14,amp=1.2){const a=[];for(let i=0;i<=n;i++){const x=-w/2+w*i/n;a.push([x,-h+(top?top(x):0)])}for(let i=n;i>=0;i--){const x=-w/2+w*i/n;a.push([x,bot?bot(x):0])}return B(a,id,amp)}
const slab=(w,h,r,id,bulge=0)=>{const j=k=>(hash(id*3+k,BF)-.5)*3,x=w/2+j(1)*.5,P=new Path2D(),t=-h+j(2)*.6;r=min(r,h/2-1);P.moveTo(-x+r,t);P.quadraticCurveTo(0,t-bulge*.5+j(3),x-r,t);P.quadraticCurveTo(x,t,x+bulge*.4,t+r);P.quadraticCurveTo(x+bulge+j(4),-h/2,x+bulge*.4,-r);P.quadraticCurveTo(x,0,x-r,0);P.quadraticCurveTo(0,j(5),-x+r,0);P.quadraticCurveTo(-x,0,-x-bulge*.4,-r);P.quadraticCurveTo(-x-bulge+j(6),-h/2,-x-bulge*.4,t+r);P.quadraticCurveTo(-x,t,-x+r,t);P.closePath();return P};
// square-ish cut face: rounded corners, slightly soft sides
const sq=(w,h,r,id)=>{const P=new Path2D(),j=k=>(hash(id*5+k,BF)-.5)*3;P.moveTo(-w+r,-h);P.quadraticCurveTo(0,-h+j(1)-2,w-r,-h);P.quadraticCurveTo(w,-h,w,-h+r);P.quadraticCurveTo(w+j(2)+2,0,w,h-r);P.quadraticCurveTo(w,h,w-r,h);P.quadraticCurveTo(0,h+j(3)+2,-w+r,h);P.quadraticCurveTo(-w,h,-w,h-r);P.quadraticCurveTo(-w+j(4)-2,0,-w,-h+r);P.quadraticCurveTo(-w,-h,-w+r,-h);P.closePath();return P};
// features around a turning cylinder: fn(x, width factor, index)
const around=(n,rot,w,fn)=>{const a=[];for(let i=0;i<n;i++){const t=i/n*TAU+rot,c=cos(t);if(c>.06)a.push([c,sin(t)*w/2,i])}a.sort((p,q)=>p[0]-q[0]);for(const[c,x,i]of a)fn(x,c,i)};
const droop=(list)=>x=>{let y=0;for(const[cx,hw,d]of list){const q=abs(x-cx)/hw;if(q<1)y=max(y,d*(1-q*q)*(1-q*.2))}return y};
const discs=(s,f,o={})=>({h:o.h||54,d(w,rot,id){const h=o.h||54,n=o.n||7;around(n,rot,w*.74,(x,c,i)=>{const W=w*.44*(.45+.55*c),y=(i%2)*-5;G(()=>{ctx.translate(x,y);S(rr(-W/2,-h+6,W,h-8,h*.4),s,8,4,-3);fill(rr(-W/2+9,-h+16,W-18,h-30,h*.25),f);if(o.dot)fill(dots([[-W*.22,-h*.5,7,5],[W*.1,-h*.46,8,5],[W*.28,-h*.55,6,4]]),o.dot);hi([[-W*.32,-h+13],[-W*.05,-h+12]],6,o.hi||WH)})})}});
const goo=(L,o={})=>({h:o.h||34,d(w,rot,id,q={}){const h=o.h||34,l=[];around(o.n||7,rot,w*.95,(x,c,i)=>l.push([x,46*(.4+.6*c)+10,(o.l||90)*(.35+.65*hash(i,id))*(.5+.5*c)*(q.k==null?1:q.k)]));const dr=droop(l),p=band(w*.98,h,x=>dr(x)-2,x=>3*sin(x*.02+id),id,34,.7);fill(p,L.c);G(()=>{ctx.clip(p);for(const[x,hw,d]of l)ink(K([[x-hw*.34,-h*.3],[x-hw*.36,d*.62]],id+x*.1,.4),9,L.h);ink(K([[-w*.44,-h+10],[0,-h+9],[w*.44,-h+10]],id+3,.6),8,L.h)});G(()=>{ctx.translate(4,-3);ink(p,8)})}});
const CHEESE_D={h:50,d(w,rot,id,q={}){const l=[];around(4,rot,w*1.02,(x,c,i)=>l.push([x,120*(.35+.65*c),(62+26*hash(i,id))*(.4+.6*c)]));const dr=droop(l),p=band(w*1.03,50,x=>dr(x),0,id,26,.8);cut(p,C.cheese,()=>{fill(O([[-w,-70],[w,-70],[w,-34],[-w,-34]],id+1),'#FFD968');const a=[];around(9,rot*1+.4,w*.96,(x,c,i)=>a.push([x,-8+(i%3)*9,15*c*(.6+.5*hash(i,3)),9]));fill(dots(a),'#DB9A24')},8,4,-3)}};
const LAY={
bread:{h:104,d(w,rot,id,q={}){if(q.top){const h=150,p=B([[-w*.5,-6],[-w*.53,-44],[-w*.46,-104],[-w*.26,-142],[0,-152],[w*.26,-142],[w*.46,-104],[w*.53,-44],[w*.5,-6],[0,2]],id,1.3);cut(p,C.crust,()=>{fill(B([[-w*.6,-40],[0,-28],[w*.6,-40],[w*.6,20],[-w*.6,20]],id+1),CRUMB);fill(B([[-w*.42,-92],[-w*.22,-128],[0,-136],[w*.22,-128],[w*.1,-112],[-w*.2,-104]],id+2),'#E0984A');const a=[];around(11,rot,w*.8,(x,c,i)=>a.push([x,-150+(1-c)*62+(i%3)*22,10*(.4+.6*c),7,.4]));fill(dots(a),WH)},9);hi([[-w*.36,-92],[-w*.26,-116]],13);return}
 const p=slab(w,100,26,id,4);cut(p,C.crust,()=>{fill(slab(w*.965,66,16,id+1,0),CRUMB);G(()=>{ctx.translate(0,-18);fill(slab(w*.965,62,18,id+1,0),CRUMB)});const a=[];around(22,rot,w*.94,(x,c,i)=>a.push([x,-24-54*hash(i,id+4),11*c*(.4+hash(i,5)),6*(.5+hash(i,6))]));fill(dots(a),'#E0B36C')},9);hi([[-w*.42,-91],[-w*.16,-92]],7,'#F0B468')}},
cheese:CHEESE_D,
cucumber:discs(LF,'#E4F0A6',{n:7,h:72,dot:'#FFFDE2'}),tomato:discs(C.tom,'#F4735A',{n:6,h:78,dot:C.yel}),sausage:discs('#B8402F',C.pink,{n:6,h:66,dot:C.cream}),onion:discs('#C9607E','#FBE9EF',{n:7,h:56,dot:'#E3A9C0'}),potato:discs('#B67C3F','#F8E3A2',{n:6,h:78}),carrot:discs(ORD,'#F7A24A',{n:8,h:66}),apple:discs(C.tom,'#FDF3C8',{n:6,h:76}),banana:discs('#E0A22A','#FFF1BE',{n:8,h:76}),lemon:discs(C.yel,'#FFF3A0',{n:7,h:64}),orange:discs(OR,'#FFC66B',{n:6,h:74}),mushroom:discs(C.wood,C.cream,{n:8,h:72}),strawberry:discs(C.tom,'#FBB7A4',{n:8,h:84,dot:C.yel}),watermelon:discs(LF,C.tom,{n:7,h:110,dot:C.ink,hi:'#FF9A86'}),
cabbage:{h:54,d(w,rot,id){for(const k of[0,1]){const p=band(w*(1.1-.06*k),44,x=>(k?4:22)+14*sin(x*.045+rot*3+k*2),x=>-(k?16:2)+11*sin(x*.05+rot*3+k),id+k,30,1);cut(p,k?'#A6CF62':LG,()=>ink(many(Array.from({length:9},(_,i)=>{const x=-w*.5+w*(i+.5)/9;return[[x,-60],[x+10*sin(i+rot*3),30]]}),id,1),7,k?'#DDEB97':'#A6CF62'),8,4,-3)}}},
egg:{h:58,d(w,rot,id){const l=[];around(6,rot,w*.95,(x,c,i)=>l.push([x,80,40*(.5+.5*hash(i,id))*(.4+.6*c)]));const dr=droop(l),p=band(w*1.0,34,x=>dr(x),0,id,24,1);S(p,WH,8,4,-3);hi([[-w*.4,-20],[-w*.1,-22]],8,'#FFFFFF');const y=sin(rot)*w*.2;G(()=>{ctx.translate(y,-28);S(B([[-104,4],[-86,-34],[0,-56],[86,-34],[104,4],[0,12]],id+2,1),C.yel,8,4,-3);hi([[-60,-20],[-36,-36]],11);const k=.5+.5*hash(id,3);S(B([[-18,0],[-20,40+40*k],[0,62+46*k],[20,40+40*k],[18,0]],id+3,.8),'#F5B32A',6,3,-2)})}},
butter:goo(LQ.butter,{h:44,l:80,n:6}),meat:{h:92,d(w,rot,id){const p=B([[-w*.52,-40],[-w*.47,-82],[-w*.26,-94],[0,-90],[w*.26,-96],[w*.47,-82],[w*.52,-40],[w*.46,-4],[w*.2,4],[-w*.1,0],[-w*.3,6],[-w*.47,-6]],id,2);cut(p,'#7A3A1C',()=>{fill(B([[-w*.5,-70],[-w*.2,-90],[w*.3,-92],[w*.5,-70],[w*.2,-62],[-w*.2,-66]],id+1),'#9C5226');const a=[];around(20,rot,w,(x,c,i)=>a.push([x,-14-62*hash(i,id+1),18*c*(.5+hash(i,2)),9*(.5+hash(i,3)),.3]));fill(dots(a),'#53230F')},9);hi([[-w*.4,-70],[-w*.28,-80]],11,'#E0A063');hi([[-w*.2,-82],[-w*.16,-83]],11,'#E0A063')}},
pancakes:{h:96,d(w,rot,id){for(let k=0;k<3;k++)G(()=>{ctx.translate(8*sin(id+k*2),-k*30);const p=slab(w*(1-.03*k),36,17,id+k,6);cut(p,'#F8DF9E',()=>{ink(K([[-w*.6,-34],[0,-36],[w*.6,-34]],id+k,1),20,'#D98E35');const a=[];around(8,rot+k,w,(x,c,i)=>a.push([x,-34,22*c,8]));fill(dots(a),'#A9602060'.slice(0,7))},8,4,-3)})}},
cake:{h:150,d(w,rot,id){const p=slab(w,146,14,id,3);cut(p,'#EDB765',()=>{const a=[];around(24,rot,w,(x,c,i)=>a.push([x,-20-110*hash(i,id+1),9*c,6]));fill(dots(a),'#C98A3A');fill(band(w*1.1,26,x=>4*sin(x*.05+rot*4),x=>4*sin(x*.06+rot*4),id+1,24),WH)},9);G(()=>{ctx.translate(0,-62);const q=band(w*1.0,26,x=>5*sin(x*.05+rot*4),x=>4*sin(x*.06),id+2,24);S(q,WH,7,4,-3);around(7,rot,w*.96,(x,c)=>S(E(x,-12,30*(.3+.7*c),22,id+3,.6),C.tom,6,3,-2))});G(()=>{ctx.translate(0,-128);goo(LQ.sourcream,{h:30,l:70,n:8}).d(w*1.02,rot,id+7)})}},
chocolate:{h:62,d(w,rot,id){const p=slab(w*.98,60,9,id);cut(p,CHO,()=>{around(9,rot,w*.98,(x,c)=>{fill(rr(x-34*c,-50,60*c,36,6),'#7A3A22');ink(K([[x-26*c,-22],[x-26*c,-42],[x+12*c,-42]],id,.3),5,'#B4683F')})},8)}},
cookie:{h:66,d(w,rot,id){const p=slab(w*.98,62,26,id,6);cut(p,'#D99A55',()=>{const a=[];around(13,rot,w,(x,c,i)=>a.push([x,-14-38*hash(i,id+1),22*c,13]));fill(dots(a),CHO)},8);hi([[-w*.4,-50],[-w*.24,-54]],8,'#F2C48A')}},
pizza:{h:70,d(w,rot,id){S(slab(w*1.04,50,22,id,6),C.crust,8);G(()=>{ctx.translate(0,-34);CHEESE_D.d(w*.96,rot,id+1);around(6,rot+.3,w*.8,(x,c)=>S(E(x,-38,46*c+6,15,id+4,.8),C.tom,6,3,-2))})}},
chicken:{h:96,d(w,rot,id){const n=16,p=B(Array.from({length:n},(_,i)=>{const a=i/n*TAU;return[cos(a)*w*.53*(1+.03*sin(i*5+id)),-46+sin(a)*50*(1+.12*sin(i*4))]}),id,2);cut(p,'#C4702C',()=>{const a=[];around(18,rot,w,(x,c,i)=>a.push([x,-10-74*hash(i,id+1),24*c,13,.4]));fill(dots(a),'#E39A45');fill(dots(a.map(q=>[q[0]+26,q[1]+16,12,7])),'#8F4A1A')},9);hi([[-w*.36,-74],[-w*.2,-84]],10,'#FFD79A')}},
friedfish:{h:96,d(w,rot,id){S(B([[w*.46,-44],[w*.66,-116],[w*.63,-46],[w*.68,16]],id),'#A45F1E',9);const p=B([[-w*.62,-44],[-w*.5,-84],[0,-100],[w*.4,-76],[w*.52,-44],[w*.4,-14],[0,4],[-w*.5,-8]],id+1,1.6);cut(p,'#D68A36',()=>ink(many([-.2,0,.2].map(q=>[[w*q-16,-100],[w*q+16,10]]),id,1),12,'#A45F1E'),9);S(circ(-w*.5,-56,17),C.cream,6);ink(many([[[-w*.5-7,-63],[-w*.5+7,-49]],[[-w*.5+7,-63],[-w*.5-7,-49]]],id,.2),5);hi([[-w*.3,-78],[-w*.08,-84]],10,'#FFD79A')}},
pasta:{h:80,d(w,rot,id){const q=[];for(let k=0;k<7;k++)q.push(Array.from({length:9},(_,i)=>[-w*.5+w*i/8,-40+30*sin(i*1.9+k*1.4+rot*2)]));const p=many(q,id,1.4);ink(p,34);ink(p,20,'#F6CF63')}},
rice:{h:70,d(w,rot,id){const p=band(w*.96,56,x=>3*sin(x*.06),x=>-10*cos(x/w*3)+5*sin(x*.08),id,22,1.4);cut(p,WH,()=>{const a=[];around(34,rot,w,(x,c,i)=>a.push([x,-6-52*hash(i,id+2),15*c+3,6,hash(i,3)*3]));ink(dots(a),4,'#D8C79C')},8)}},
porridge:goo({c:'#F3E2B8',h:WH},{h:54,l:50}),honey:goo(LQ.honey,{h:30,l:130}),jam:goo(LQ.jam,{h:34,l:100}),sourcream:goo(LQ.sourcream,{h:38,l:110}),sauce:goo(LQ.sauce,{h:30,l:100}),
pelmeni:{h:84,d(w,rot,id){around(7,rot,w*.8,(x,c,i)=>at(x,-40,()=>PIECE.pelmeni(62*(.5+.5*c),id+i,0)))}},
generic:{h:120,d(w,rot,id,q){const n=q&&q.n,s=propSize(n,w*.8,230);prop(n,w*.8,230)}}};
LAY.salad=LAY.cabbage;LAY.icecream=LAY.sourcream;LAY.pie={h:120,d(w,rot,id){S(slab(w,74,20,id,8),C.crust,9);G(()=>{ctx.translate(0,-62);goo(LQ.jam,{h:22,l:46}).d(w*.96,rot,id+1);ctx.translate(0,-16);const p=band(w*1.04,40,x=>9*sin(x*.07+rot*3),x=>-12*cos(x/w*3),id+2,28);S(p,'#DE8E3C',8);hi([[-w*.4,-32],[-w*.1,-42]],9,'#F7C683')})}};
const layH=n=>LAY[n]?(LAY[n].h):(PROPS[n]?propSize(n,500,230)[1]*.94:110);
function layer(n,w,rot,id,o={}){(LAY[n]||LAY.generic).d(w,rot,id,{...o,n})}
/* a whole tower, origin bottom centre. Returns its height. w = width, o.rot turns it, o.wob sways it */
const towerH=p=>p.reduce((a,n,i)=>a+(n==='bread'&&i===p.length-1&&i>0?150:layH(n)),0);
function tower(p,w=640,o={}){let y=0;const H=towerH(p);p.forEach((n,i)=>{const top=i===p.length-1&&i>0,q=y/max(1,H);G(()=>{ctx.translate((o.wob||0)*pow(q,1.4)*w*.4,-y);ctx.rotate((o.wob||0)*q*.18);layer(n,w*(1+.03*sin(i*2.1)),(o.rot||0)+i*1.3,200+i*17,{top})});y+=top&&n==='bread'?150:layH(n)});return H}
/* ---------- paws, fins, hands (macro) ---------- */
const LIMB={boris:{a:C.blue,h:C.blueL,k:'paw'},misha:{a:'#9C5A32',h:'#C08650',k:'paw'},sharik:{a:C.crust,h:C.cream,k:'paw'},mysh:{a:'#D9C3A5',h:C.pink,k:'paw',thin:.72},ryba:{a:C.tom,h:C.tomD,k:'fin'},gosha:{a:'#236B47',h:C.yel,k:'wing'},anya:{a:C.tealL,h:'#FBD2B4',c:C.teal},dima:{a:'#D98E1F',h:'#F6C6A2',c:'#B8720F'},mama:{a:'#F5C19B',h:'#F5C19B'},papa:{a:'#3C9A5B',h:'#F2B68F',c:'#1E6B4B'},baba:{a:'#8299B8',h:'#F3C6A4',c:C.cream},ded:{a:'#5F7798',h:'#F3C6A4',c:C.cream},vrach:{a:C.cream,h:'#F6C6A2',c:'#E1D5BC'},prodavets:{a:C.teal,h:'#FBD2B4',c:C.cream}};
const limbOf=w=>LIMB[w]||LIMB.boris;
/* hand centre at 0,0; pointing along +x; s = half size in px (about 110 for a macro paw). open 0 fist .. 1 spread */
function hand(who,s,open=0,id=800){const L=limbOf(who),k=s/100;G(()=>{ctx.scale(k,k);const t=(p,c,w=9)=>S(p,c,w/k,5/k,-4/k);
 if(L.k==='fin'){t(B([[-70,-34],[0,-58],[70,-78-open*20],[118,-66-open*24],[104,-34],[136,-10],[108,14],[130,44+open*14],[78,74+open*18],[0,58],[-70,36]],id),L.h);ink(many([[[10,-18],[84,-36]],[[14,2],[96,0]],[[10,22],[80,42]]],id,.8),7/k,C.tom);return}
 if(L.k==='wing'){for(const[a,c]of[[.42+open*.3,C.blue],[-.42-open*.3,C.tom],[0,C.yel]])G(()=>{ctx.rotate(a);t(B([[-40,-22],[40,-40],[120,-26],[150,0],[120,26],[40,38],[-40,22]],id),c)});return}
 if(L.k==='paw'){const o=open*26;t(B([[-84,-58],[-20,-84],[56,-82-o*.4],[112+o*.6,-58-o*.6],[122+o,-8],[110+o*.6,48+o*.5],[52,80+o*.4],[-24,82],[-84,58]],id),L.h);ink(many([[[70+o*.4,-30],[122+o*.7,-34-o*.2]],[[74+o*.4,18],[124+o*.8,20+o*.2]]],id,.8),9/k);hi([[-30,-58],[26,-60]],9/k,mixc(L.h,'#FFFFFF',.55));return}
 // human: four fingers + thumb
 const o=open*16;for(let i=3;i>=0;i--){const y=-54+i*34+(i-1.5)*o*.7,l=96+(i===1||i===2?16:0)+open*44;t(B([[0,y-19],[l-16,y-19],[l+6,y],[l-16,y+18],[0,y+18]],id+i,.8),L.h,8)}t(B([[-86,-62],[-10,-76],[38,-62],[46,0],[38,66],[-20,74],[-86,58]],id+5),L.h);t(B([[-30,-50],[10,-84-o],[58,-92-o],[70,-74-o],[20,-46],[-6,-20]],id+6,.8),L.h,8);
})}
/* arm from (ax,ay) to a hand at (hx,hy) */
function limb(who,ax,ay,hx,hy,s=110,o={}){const L=limbOf(who),a=Math.atan2(hy-ay,hx-ax),w=s*1.28*(L.thin||1),d=Math.hypot(hx-ax,hy-ay);
 const bx=(ax+hx)/2-sin(a)*(o.bend||0),by=(ay+hy)/2+cos(a)*(o.bend||0),P=K([[ax,ay],[bx,by],[hx-cos(a)*s*.35,hy-sin(a)*s*.35]],820,1);
 if(L.k!=='fin'||d>s*2){ctx.lineCap='butt';G(()=>{ctx.translate(4,-3);ink(P,w+18)});ink(P,w,L.a);if(L.k==='paw'&&!o.plain){ink(K([[ax+(hx-ax)*.5-sin(a)*w*.36+(bx-(ax+hx)/2),ay+(hy-ay)*.5+cos(a)*w*.36+(by-(ay+hy)/2)],[lerp(ax,hx,.75)-sin(a)*w*.36,lerp(ay,hy,.75)+cos(a)*w*.36]],821),8,mixc(L.a,C.ink,.25))}}
 if(L.c)at(hx-cos(a)*s*.95,hy-sin(a)*s*.95,()=>S(rr(-s*.28,-w*.6,s*.56,w*1.2,18),L.c,9,4,-3),a);
 at(hx,hy,()=>hand(who,s,o.open||0,830),a+(o.rot||0))}
/* =====================================================================  OPS  ===================================================================== */
const ops={};
const push=(u,d,a=1,b=1.07)=>lerp(a,b,EZ.s(cl(u/d)));
/* ---------- DROP ---------- */
const pile=n=>{const L=[[[0,0]],[[-.5,0],[.5,.06]],[[-.52,.02],[.52,.04],[0,.8]],[[-.98,.0],[0,.08],[.98,.0],[0,.86]],[[-1,0],[0,.08],[1,0],[-.5,.84],[.5,.84]],[[-1,0],[0,.08],[1,0],[-.5,.84],[.5,.84],[0,1.62]],[[-1.4,0],[-.46,.08],[.48,.08],[1.42,0],[-.92,.84],[0,.9],[.94,.84]],[[-1.4,0],[-.46,.08],[.48,.08],[1.42,0],[-.92,.84],[0,.9],[.94,.84],[-.45,1.66]],[[-1.4,0],[-.46,.08],[.48,.08],[1.42,0],[-.92,.84],[0,.9],[.94,.84],[-.45,1.66],[.48,1.66]],[[-1.4,0],[-.46,.08],[.48,.08],[1.42,0],[-.92,.84],[0,.9],[.94,.84],[-.45,1.66],[.48,1.66],[0,2.42]]];return L[cl(n,1,10)-1]};
const solo=(n,w,h)=>{if(n==='egg'){const P=B([[0,-h],[-w*.3,-h*.8],[-w*.47,-h*.38],[-w*.3,-h*.06],[0,0],[w*.3,-h*.06],[w*.47,-h*.38],[w*.3,-h*.8]],31);cut(P,C.cream,()=>fill(B([[w*.6,-h],[w*.24,-h*.7],[w*.2,-h*.26],[-w*.2,-h*.02],[w*.6,20]],32),'#E9D3AC'),9);hi([[-w*.24,-h*.46],[-w*.14,-h*.74]],15,'#FFFFFF')}else prop(n,w,h)};
const dropT=n=>Array.from({length:n},(_,k)=>.36+k*(n>5?.17:.24));
ops.drop={dur:st=>+(1.65+(cl(st.n||1,1,10)-1)*((st.n||1)>5?.17:.24)).toFixed(2),
 cues:st=>{const n=cl(st.n||1,1,10),[s,g]=landSnd(st.p),r=[[.06,'whoosh',.45]];dropT(n).forEach((t,k)=>r.push([+t.toFixed(2),s,+(g*(n>1?.85:1)).toFixed(2)]));if(n===1)r.push([.68,s,.4]);return r},
 draw(st,u,d,ep){const n=cl(st.n||1,1,10),f=fd(st.p),ts=dropT(n),L=pile(n),yb=n>1?1130:1080;back(ep);
  const box=n===1?[760,700]:n===2?[500,520]:n<=6?[350,370]:[270,290],[w,h]=st.p==='egg'?(n>1?[box[0]*.72,box[0]*.9]:[430,560]):propSize(st.p,...box);
  const s=shk(u,ts.map(t=>({t,a:n>1?.7:1})),16);
  cam(push(u,d,1.02,1.12),540,n===1?yb-h*.45:yb-260,()=>{
   board(st.p,640,1330);
   // dust ring of flour / water under the first landing
   ts.forEach((t,k)=>{const x=540+L[k][0]*w*.94,y=yb+L[k][1]*-h*.8+(L[k][1]<.2?L[k][1]*200:0);if(L[k][1]<.3){const q=seg(u,t-.34,t);shadow(x,y-4,w*.52*(.4+.6*q),w*.11*(.4+.6*q),.26*q)}});
   const order=L.map((q,k)=>k).sort((a,b)=>L[a][1]-L[b][1]||a-b);
   for(const k of order){const t=ts[k],x=540+L[k][0]*w*.94,y=yb-L[k][1]*h*.8+(L[k][1]<.2?L[k][1]*200:0);let Y=y,sx=1,sy=1,r=(hash(k,3)-.5)*(n>1?.3:.06);
    if(u<t-.36)continue;if(u<t){const q=(u-t+.36)/.36;Y=y-1300*(1-q*q);sy=1.16;sx=.88;r+=(1-q)*(k%2?.7:-.7)}
    else{const q=u-t,H=hit(u,t,19,6);sx=1+.26*H;sy=1-.3*H;const b=q>.1&&q<.32?sin((q-.1)/.22*PI)*60*(n>1?.5:1):0;Y=y-b;r+=b*.0009*(k%2?1:-1);sy*=1+.02*sin(u*5+k);sx*=1-.015*sin(u*5+k)}
    at(x,Y,()=>solo(st.p,w,h),r,sx,sy)}
   ts.forEach((t,k)=>{const x=540+L[k][0]*w*.94,y=yb-L[k][1]*h*.8;burst(u,t,x,y-10,{n:n>1?9:22,v:n>1?700:1050,as:f.dry?2.6:2.3,c:f.dry?[f.f,f.s]:f.wet?['#BDE3DB','#E9FBF6',f.j]:[f.j,f.s],r:f.dry?11:14,w:w*.7,floor:yb+30,fs:130,g:3000,id:k*40+3,kind:f.dry?'crumb':'drop',slow:[.07,.34,.42]});whack(x,y-h*.35,u,t,w*.5,w*.86,12,WH,n>1?9:14)});
   if(n===1){glint(540+w*.3,yb-h*.8,90,u,.95,.6);glint(540-w*.36,yb-h*.5,56,u,1.2,.5)}
  },0,s)}};

/* ---------- CHOP ---------- */
const LONG={cucumber:1,carrot:1,sausage:1,banana:1,friedfish:1,chicken:1};
const BLOCK={cheese:['#FFDF86','#E0A22A'],butter:['#FFF0B4','#EDC45A'],chocolate:['#7A3A22','#3F1A10'],cake:[WH,'#E2A955'],pie:['#DE8E3C','#A05A22'],meat:['#E8705A','#9A2A20'],bread:['#D98E3C',C.wood]};
const CUTS=[.44,.72,1.0,1.28,1.56,1.84,2.5];
const cutSnd=n=>n==='cabbage'||n==='carrot'||n==='onion'||n==='apple'||n==='cookie'?'crunch':n==='chocolate'?'snap':n==='bread'||n==='pie'?'crunch':n==='tomato'||n==='strawberry'||n==='orange'||n==='lemon'||n==='watermelon'?'squish':null;
const faceDY=(n,r)=>({pie:r*.0,mushroom:0}[n]||0);
ops.chop={dur:3.2,cues:st=>{const x=cutSnd(st.p),r=[[.06,'knife_shing',.8]];CUTS.forEach((t,k)=>{r.push([+(t+.02).toFixed(2),'cut',k===6?1.25:1]);if(x)r.push([+(t+.02).toFixed(2),x,k===6?.7:.4])});r.push([2.12,'knife_shing',.45]);return r},
 draw(st,u,d,ep){const n=st.p,f=fd(n),blk=BLOCK[n],lg=LONG[n],N=CUTS.length,R=lg?186:blk?205:n==='watermelon'||n==='cabbage'?232:214,F=[385,545],ax=[-.84,-.542],L=lg?1150:blk?760:R*1.75,th=lg?66:blk?64:L/(N+1.6);
  const yc=F[1]+R*(blk?.84:1)+14,nk=CUTS.filter(t=>u>=t).length;
  const rad=a=>{const q=a/L;if(a<=0&&!blk)return .0;if(blk)return 1;if(lg)return(n==='carrot'?.52+.6*q:n==='banana'?.8+.2*sin(q*3):1)*sqrt(1-pow(1-min(1,a/(n==='sausage'?70:56)),2))*(a>L?0:1);return pow(max(0,1-pow(2*q-1,2)),.46)};
  back(ep);
  const sh=shk(u,CUTS.map((t,k)=>({t:t+.045,a:k===6?2.2:1})),13,.2);
  cam(lerp(1.2,1,es(u,.3,1.2))+.07*es(u,1.9,2.5)+.07*es(u,2.6,3.15),lerp(lerp(470,540,es(u,.3,1.2)),600,es(u,1.9,3.1)),lerp(lerp(600,700,es(u,.3,1.2)),810,es(u,1.9,3.1)),()=>{
   board(n,330,1420,{marks:CUTS.map((t,k)=>[[120+k*9,yc+14+k*26],[300+k*80,yc+8+k*26]]).slice(0,nk)});
   // how far the food has slid forward past the knife plane since the last cut
   const prevT=nk?CUTS[nk-1]:-1,nextT=CUTS[nk]||99,adv=nk===0?1:nk>=N?.0:es(u,prevT+.11,min(prevT+.24,nextT-.05),'io'),a0=nk*th;
   const pos=a=>{const q=(a-a0)-th*adv;return[F[0]+ax[0]*q,F[1]+ax[1]*q]};
   const sway=1+.03*hit(u,prevT+.04,20,9);
   shadow(F[0]-190,yc-70,520,120,.2);
   // ---- uncut body, running away to the upper left
   const body=(a1)=>{const aE=lg?980:blk?560:L;if(a1>=aE-4)return;
    if(blk){const r=R,h=n==='bread'?R*.92:n==='cake'?R*.94:n==='pie'?R*.62:n==='meat'?R*.78:R*.82,top=n==='bread'?R*.96:n==='pie'?R*.7:n==='meat'?R*.8:h,p=pos(a1),q=pos(aE);const P=O([[p[0]-r,p[1]+h],[p[0]-r,p[1]-top*.7],[p[0]-r*.7,p[1]-top],[p[0]+r*.72,p[1]-top],[q[0]+r*.72,q[1]-top],[q[0]-r*.7,q[1]-top],[q[0]-r,q[1]+h]],301);
     cut(P,blk[0],()=>{fill(O([[p[0]-r,p[1]+h+20],[p[0]-r*.94,p[1]-top*.72],[q[0]-r*.94,q[1]-top*.72],[q[0]-r*2,q[1]+h]],302),blk[1]);
      if(n==='cheese'){const z=[];for(let i=0;i<9;i++){const g=pos(i*64+30);z.push([g[0]-r*.45+hash(i,2)*r*1.0,g[1]-top+2+14*(i%2),24,9])}fill(dots(z),'#DB9A24')}
      if(n==='bread')ink(many([1,2,3,4].map(i=>{const g=pos(i*120);return[[g[0]-r*.6,g[1]-top*.94],[g[0]+10,g[1]-top*1.0],[g[0]+r*.6,g[1]-top*.94]]}),303),13,'#F0B468');
      if(n==='chocolate')ink(many([1,2,3,4].map(i=>{const g=pos(i*110);return[[g[0]-r*.94,g[1]-top*.8],[g[0]-r*.7,g[1]-top],[g[0]+r*.7,g[1]-top]]}),303),9,'#3F1A10');
      if(n==='cake'){ink(many([.35,-.12].map(v=>{return[[p[0]-r*1.02,p[1]+v*h],[q[0]-r*1.02,q[1]+v*h]]}),303),22,WH);for(let i=0;i<4;i++){const g=pos(60+i*130);S(E(g[0],g[1]-top-12,36,30,304+i),C.tom,8)}}
      if(n==='pie')ink(many([0,1,2,3,4].map(i=>{const g=pos(i*110+20);return[[g[0]-r*.6,g[1]-top*.98],[g[0]+r*.4,g[1]-top*1.02-40]]}),303),12,'#A05A22');
      if(n==='meat')ink(many([0,1,2].map(i=>{const g=pos(i*150+40);return[[g[0]-r*.5,g[1]-top*.98],[g[0]-30,g[1]-top*1.0-30],[g[0]+r*.3,g[1]-top*.95-60]]}),303),12,'#F6C6B0')},9);
     return}
    const A=[],Bb=[],nrm=[.542,-.84],m=12;for(let i=0;i<=m;i++){const a=lerp(a1,aE,lg?i/m:1-cos(i/m*PI/2)*1),p=pos(a),r=max(.02,rad(a))*R*(n==='cabbage'||n==='onion'?1:.985);A.push([p[0]+nrm[0]*r,p[1]+nrm[1]*r]);Bb.unshift([p[0]-nrm[0]*r,p[1]-nrm[1]*r])}
    const pE=pos(aE),re=max(.02,rad(aE))*R,cap=lg?[[pE[0]-.84*re,pE[1]-.54*re]]:[],p0=pos(a1),r0=max(.02,rad(a1))*R;
    // front part: if the natural end is still there show it as a rounded nose
    const nose=lg&&natural?[[-.35,-.9],[.45,-.62],[.62,.1],[.2,.8]].map(([v,w])=>[p0[0]+r0*(.84*v-.0)-nrm[0]*r0*-w*.6,p0[1]+r0*(.54*v)+r0*w*.0-nrm[1]*r0*-w*.6]).reverse():[];
    const P=B([...A,...cap,...Bb,...nose],300,1.3);cut(P,f.s,()=>{
     fill(B([...Bb.map((q,i)=>[q[0],q[1]]),...Bb.map(q=>[q[0]+nrm[0]*R*.34,q[1]+nrm[1]*R*.34]).reverse()],305),f.d);
     if(n==='cucumber'){ink(many([.62,.25,-.2,-.6].map((v,j)=>Array.from({length:5},(_,i)=>{const a=a1+(i+.3*j)*190,p=pos(a),r=rad(a)*R;return[p[0]+nrm[0]*r*v,p[1]+nrm[1]*r*v]})),306),12,LG);const z=[];for(let i=0;i<14;i++){const a=a1+60+i*58,p=pos(a),v=.8*(hash(i,9)-.5)*1.6*R;z.push([p[0]+nrm[0]*v,p[1]+nrm[1]*v,9,7])}fill(dots(z),LY)}
     if(n==='carrot')ink(many([0,1,2,3,4,5,6].map(i=>{const p=pos(a1+70+i*110),r=rad(a1+70+i*110)*R,s=i%2?-1:1;return[[p[0]+nrm[0]*r*s,p[1]+nrm[1]*r*s],[p[0]+nrm[0]*r*s*.5+14,p[1]+nrm[1]*r*s*.5+8]]}),306),11,ORD);
     if(n==='watermelon')ink(many([.75,.3,-.15,-.6].map(v=>Array.from({length:7},(_,i)=>{const a=a1+(aE-a1)*i/6,p=pos(a),r=rad(a)*R,w=v+(i%2?.06:-.06);return[p[0]+nrm[0]*r*w,p[1]+nrm[1]*r*w]})),306),22,LFD);
     if(n==='onion')ink(many([.7,.3,-.1,-.5].map(v=>Array.from({length:6},(_,i)=>{const a=a1+(aE-a1)*i/5,p=pos(a),r=rad(a)*R;return[p[0]+nrm[0]*r*v,p[1]+nrm[1]*r*v]})),306),7,'#93481C');
     if(n==='cabbage')ink(many([.8,.45,.0,-.4].map(v=>Array.from({length:6},(_,i)=>{const a=a1+(aE-a1)*i/5,p=pos(a),r=rad(a)*R;return[p[0]+nrm[0]*r*(v+(i%2?.1:-.05)),p[1]+nrm[1]*r*v]})),306),10,'#CFE27A');
     {const q=lg?[.06,.6]:[.2,.62],z=Array.from({length:4},(_,i)=>{const a=lerp(a1,aE,lerp(q[0],q[1],i/3)),p=pos(a),r=rad(a)*R*.66;return[p[0]+nrm[0]*r,p[1]+nrm[1]*r]});ink(K(z,307),18,mixc(f.s,'#FFFFFF',.55))}
    },9);
    if(n==='tomato'||n==='apple'||n==='strawberry'){/* stem end peeks out behind */}
   };
   const front=(a1)=>{const r=rad(a1)*R;if(r>24||blk){const p=pos(a1);at(p[0],p[1],()=>face(n,blk?R:r,300+Math.round(a1/th)))}};
   const natural=nk===0;
   const planeA=a0;// everything behind the knife
   G(()=>{if(natural)body(blk?0:lg?30:3);else body(planeA)});if(!natural)front(planeA);else if(blk)front(0);
   // ---- knife
   const pre=CUTS[nk],lst=prevT,up=F[1]-R-90,dn=yc;let ky,kr=0,kx=0;
   {const tc=pre||99,sl=nk===6;const lift=nk?es(u,lst+.1,lst+(sl?.45:.2)):1;ky=lerp(dn,up-(sl?60*es(u,1.95,2.3):0),lift);kr=-.1*lift;
    if(nk===0){const q=es(u,0,.3,'o');ky=up-(1-q)*700;kr=-.1-(1-q)*.3}
    if(u>tc-.05&&u<tc)ky=lerp(ky,F[1]-R*.86,EZ.i(seg(u,tc-.05,tc)));
    if(nk&&u<lst+.045){ky=lerp(F[1]-R*.86,dn,seg(u,lst,lst+.045));kr=-.1*(1-seg(u,lst,lst+.045))}
    if(nk>=N&&u>2.72){const q=es(u,2.72,3.08,'i');ky=lerp(ky,-700,q);kx=q*500;kr=-.1-q*.5}
    if(sl&&u>2.0&&u<2.5)kx=sin(u*60)*2}
   at(F[0]+20+kx,ky,()=>{const P=B([[-345,-26],[-300,-66],[-190,-150],[-40,-206],[180,-226],[400,-230],[402,-120],[398,-6],[200,0],[-60,0],[-230,-6],[-320,-14]],320,.9);
    cut(P,ST,()=>{fill(O([[-400,-230],[440,-262],[440,-176],[60,-168],[-160,-120],[-330,-30]],321),STM);const g=((u*.9)%1)*1100-560;fill(O([[g,20],[g+90,20],[g+230,-260],[g+140,-260]],322),'#FFFFFF');fill(O([[g+120,20],[g+150,20],[g+290,-260],[g+260,-260]],323),'#FFFFFF');ink(K([[-330,-16],[-60,-22],[400,-24]],324,.4),5,STD);
     if(nk>0){ctx.globalAlpha=.9;const z=[];for(let i=0;i<7;i++)z.push([-90+hash(i+nk,2)*240,-40-hash(i+nk,3)*110,5+7*hash(i,4),6+8*hash(i,5)]);fill(dots(z),f.j)}},10);
    S(rr(396,-226,58,150,14),STD,9);S(B([[450,-222],[640,-236],[900,-240],[900,-96],[640,-92],[450,-84]],325),C.tomD,10);fill(dots([[520,-156,14],[820,-160,14]]),C.yel);hi([[470,-200],[600,-208]],12,'#E06A52');
    limb(ep.star||'boris',1150,-30,690,-150,128,{plain:1,bend:30})},kr);
   // ---- slices: fall towards us, shingled
   for(let k=0;k<nk;k++){const t0=CUTS[k]+.05,fr=rad(k*th)*R,bk=blk?R:rad((k+1)*th)*R,sl=k===6?.62:.34,q=seg(u,t0,t0+sl);let shift=0;for(let j=k+1;j<nk;j++)shift+=es(u,CUTS[j]+.17,CUTS[j]+.33,'b');
    const rx=430+shift*100+(hash(k,8)-.5)*16,ry=yc+152+shift*54-min(0,(R-bk)*0);const e=q,th0=e*e*(3-2*e)*PI*.86,c=cos(th0),big=1+.1*sin(q*PI);
    const land=hit(u,t0+sl,22,9),x=lerp(F[0]+16,rx,EZ.s(q)),y=lerp(F[1]+10,ry,q*q),r=(c>0?(blk?R:max(fr,bk*.82)):bk)*big;
    const sy=q<1?max(.1,abs(c)):.76*(1-.12*land),sx=1+.06*land*(q>=1),showBack=c<=0||q>=1;
    if(q>=1)shadow(x+12,y+r*.5,r*1.02,r*.42,.2);
    at(x,y,()=>{const id=400+k*7;G(()=>{ctx.translate(0,(q<1?14:22)/max(.3,sy));if(FLAT.has(n)||n==='bread'||n==='pie'||n==='meat'||n==='egg'||n==='mushroom'||n==='strawberry'||n==='apple'){const P=n==='bread'?B([[-.8,.86],[-.83,-.1],[-1,-.42],[-.78,-.84],[0,-.97],[.78,-.84],[1,-.42],[.83,-.1],[.8,.86]].map(v=>[v[0]*r,v[1]*r]),id,1):FLAT.has(n)?sq(r,r*.82,r*.1,id):E(0,0,r*(n==='egg'?.86:.97),r*(n==='pie'?.68:n==='meat'?.8:.95),id);S(P,blk?blk[1]:f.d,lw(r))}else S(E(0,0,r,r,id),f.d,lw(r))});
     if(!showBack&&k===0&&!blk){S(E(0,0,r,r,id),f.s,9);shine(r,-2.5,-1.8,.7,mixc(f.s,'#FFFFFF',.6),16)}else face(n,r,id)},(hash(k,5)-.5)*.5*(q),sx,sy)}
   CUTS.forEach((t,k)=>burst(u,t+.03,F[0]+30,yc-R*.7,{n:k===6?20:6,v:k===6?1250:820,as:3.0,c:f.dry?[f.f,f.s]:[f.j,f.wet?'#E9FBF6':f.s],r:f.dry?13:k===6?19:15,w:420,floor:yc+240,fs:330,g:2700,id:k*30+5,kind:f.dry||blk?'crumb':'drop',slow:k===6?[.06,.42,.3]:[.04,.1,.6],life:k===6?3:1.6}));
   whack(F[0]+20,F[1],u,2.53,R*1.05,R*1.75,16,WH,16,.26);
   glint(930,yc+150,80,u,2.85,.5)
  },0,sh)}};
/* ---------- what is the star going to eat? ---------- */
const arr=p=>p==null?[]:Array.isArray(p)?p:[p];
function mainFood(st,ep,i){if(st.p!=null&&!['empty','swipe','look'].includes(st.op))return Array.isArray(st.p)?(st.p.length>1?{k:'tower',p:st.p}:{k:'prop',n:st.p[0]}):{k:'prop',n:st.p};
 const S0=ep.steps||[],i0=i==null?S0.indexOf(st):i,pr={};for(let j=i0-1;j>=0;j--){const s=S0[j];if(pr[s.op]==null)pr[s.op]=s}
 if(st.p!=null)return{k:'prop',n:arr(st.p)[0]};
 if(pr.stack)return{k:'tower',p:arr(pr.stack.p)};if(pr.roll)return{k:'roll',w:pr.roll.with};if(pr.bake)return{k:'prop',n:arr(pr.bake.p)[0]};if(pr.pull)return{k:'prop',n:pr.pull.p||'pizza'};
 if(pr.drizzle&&pr.drizzle.on)return topped(pr.drizzle.on,pr.drizzle.what);if(pr.fry)return{k:'plate',p:arr(pr.fry.p),br:1};if(pr.boil)return arr(pr.boil.p)[0]==='soup'||arr(pr.boil.p)[0]==='borscht'?{k:'prop',n:arr(pr.boil.p)[0]}:{k:'plate',p:arr(pr.boil.p),br:0};if(pr.mix&&arr(pr.mix.p).length)return{k:'prop',n:'salad'};
 if(pr.spread)return{k:'tower',p:[pr.spread.on||'bread',pr.spread.with||'butter']};if(pr.dip)return{k:'prop',n:arr(pr.dip.p)[0]};if(pr.crack)return{k:'plate',p:['egg'],br:1};
 const any=pr.reveal||pr.bite||pr.drop||pr.chop||pr.peel;return{k:'prop',n:any&&any.p?arr(any.p)[0]:'bread'}}
const topped=(on,w)=>LAY[on]&&on!=='bread'&&['pancakes','cake','meat','pizza','cookie'].includes(on)?{k:'tower',p:on==='pancakes'?['pancakes','pancakes','pancakes',w||'honey']:[on,w||'sauce']}:{k:'prop',n:on,w};
/* plate in 3/4 view with the pieces on it */
function plate3(w,o={}){const ry=w*.2;shadow(0,10,w*.54,ry*1.02,.22);S(E(0,-18,w/2,ry,40,1.2),o.d||'#E3D2AE',9);S(E(0,-30,w/2,ry,41,1.2),o.c||C.cream,9);ink(E(0,-32,w*.4,ry*.74,42,1),7,o.r||C.tealL);const p=[];for(let i=0;i<16;i++){const a=i/16*TAU+(o.rot||0);p.push([cos(a)*w*.452,-31+sin(a)*ry*.88,9*(1+.2*sin(a)),6])}fill(dots(p),o.r2||C.tom);fill(E(0,-30,w*.34,ry*.6,43,1),mixc(o.c||C.cream,'#E3D2AE',.4))}
function rollBlin(w,h,wth,rot=0,id=60){const L=lq(wth||'jam');const one=(x,y,k)=>at(x,y,()=>{const W=w*.94,H=h*.5;cut(B([[-W/2,-H*.5],[-W*.46,-H*.94],[0,-H*1.0],[W*.44,-H*.94],[W/2,-H*.5],[W*.44,-H*.04],[0,0],[-W*.46,-H*.04]],id+k,1.4),'#E9A847',()=>{const a=[];for(let i=0;i<22;i++)a.push([((hash(i,k+1)+rot*.16)%1-.5)*W,-H*hash(i,k+2),10+16*hash(i,3),6+8*hash(i,4)]);fill(dots(a),'#C5782A');ink(K([[-W*.5,-H*.3],[0,-H*.2],[W*.5,-H*.3]],id+k),8,'#B9702A');hi([[-W*.3,-H*.8],[W*.1,-H*.85]],13,'#FFE0A0')},9);
  const r=H*.47;at(W*.46,-H*.5,()=>{S(E(0,0,r*.62,r,id+k+4),'#F8DF9E',8);ink(K(Array.from({length:12},(_,i)=>{const a=i*.75,q=r*(.82-.066*i);return[cos(a)*q*.6,sin(a)*q]}),id+5,.8),15,L.c);ink(K(Array.from({length:12},(_,i)=>{const a=i*.75+.12,q=r*(.92-.07*i);return[cos(a)*q*.6,sin(a)*q]}),id+6,.6),5,'#C5782A')})});
 one(-w*.03,0,0);one(w*.03,-h*.0-h*.36,1)}
/* draw the main dish inside w x h, origin bottom centre. o.rot turns it, o.sq allows squeezing a tall tower */
function dish(F,w,h,o={}){const rot=o.rot||0;
 if(F.k==='tower'){const H=towerH(F.p),k=min(w/660,o.sq?max(h/H,w/660*.0+h/H):h/H),kx=o.sq?max(k,min(w/660,k*1.5)):k;G(()=>{ctx.scale(kx,k);thin(cl(1/k,.5,1.6),()=>tower(F.p,640,{rot,wob:o.wob||0}))});return[640*kx,H*k]}
 if(F.k==='roll'){const H=min(h,w*.62);rollBlin(w*.94,H,F.w,rot);return[w,H*.86]}
 if(F.k==='plate'){const k=w/820;G(()=>{ctx.scale(k,k);plate3(820,{rot});const n=F.p.length,L=n===1?(F.p[0]==='egg'||F.p[0]==='meat'||F.p[0]==='friedfish'||F.p[0]==='pancakes'||F.p[0]==='chicken'?[[0,-6,190]]:[[-150,10,104],[140,14,104],[0,-64,104],[10,44,104],[-4,-10,110]]):[[-150,-36,120],[140,-40,120],[-40,50,120],[170,44,112],[-200,36,96],[10,-30,112]];L.forEach(([x,y,r],j)=>at(x,-60+y,()=>{G(()=>{ctx.translate(0,r*.2);piece(F.p[j%n],r,j*3+1,1)})},(j%2?.1:-.12),1,.82))});return[w,w*.42]}
 let sz=propSize(F.n,w,h);prop(F.n,w,h);if(F.w)G(()=>{ctx.translate(0,-sz[1]*.8);ctx.scale(sz[0]*.62/640,sz[0]*.62/640);goo(lq(F.w),{h:40,l:150}).d(640,rot,77)});return sz}

/* ---------- vessels in 3/4 view ---------- */
const VS={pan:{x:540,y:1010,rx:560,ry:232,dep:86,in:'#3A4258'},pot:{x:540,y:610,rx:480,ry:235,dep:620,in:'#E3D2AE'},bowl:{x:540,y:740,rx:480,ry:205,dep:430,in:'#EAD9B4'},cup:{x:500,y:660,rx:330,ry:112,dep:480,in:'#EAD9B4'},plate:{x:540,y:980,rx:540,ry:212,dep:40,in:C.cream},glass:{x:540,y:420,rx:265,ry:62,dep:820,in:'#DDF1EC'}};
const openP=(v,k=1,dy=0)=>oval(v.x,v.y+dy,v.rx*k,v.ry*k);
function vessel(kind){const v=VS[kind],{x,y,rx,ry,dep}=v;shadow(x+10,y+dep+(kind==='pan'||kind==='plate'?ry*.86:20),rx*1.06,(kind==='pan'||kind==='plate'?ry*.6:70),.24);
 if(kind==='pan'){S(B([[x-rx,y],[x-rx*.93,y+dep*.9],[x-rx*.6,y+dep+ry*.7],[x,y+dep+ry*.92],[x+rx*.6,y+dep+ry*.7],[x+rx*.93,y+dep*.9],[x+rx,y],[x,y-ry]],520),'#262D44',10)}
 if(kind==='plate'){S(E(x,y+dep,rx*.98,ry,520,1.4),'#E3D2AE',10)}
 if(kind==='pot'){for(const s of[-1,1])G(()=>{const p=K([[x+s*rx*.96,y+200],[x+s*(rx+110),y+210],[x+s*(rx+110),y+290],[x+s*rx*.96,y+290]],522+s);ink(p,62);ink(p,44,C.tealD)});
  cut(B([[x-rx,y],[x-rx*.985,y+dep*.5],[x-rx*.94,y+dep*.86],[x-rx*.5,y+dep*.99],[x,y+dep+16],[x+rx*.5,y+dep*.99],[x+rx*.94,y+dep*.86],[x+rx*.985,y+dep*.5],[x+rx,y],[x,y-ry]],520),C.tealL,()=>{fill(B([[x+rx*.5,y],[x+rx*.62,y+dep*.5],[x+rx*.4,y+dep*1.1],[x+rx*1.2,y+dep],[x+rx*1.2,y]],521),C.teal);const p=[];for(let j=0;j<4;j++)for(let i=0;i<8;i++)p.push([x-rx*.84+i*rx*.25+(j%2)*rx*.125,y+300+j*92,15,15]);fill(dots(p),C.cream)},10);hi([[x-rx*.86,y+200],[x-rx*.84,y+400]],22,'#7CC9BC')}
 if(kind==='bowl'){S(O([[x-170,y+dep-26],[x+170,y+dep-26],[x+150,y+dep+30],[x-150,y+dep+30]],523),'#EAD9B4',10);cut(B([[x-rx,y],[x-rx*.93,y+dep*.38],[x-rx*.66,y+dep*.78],[x-rx*.3,y+dep],[x+rx*.3,y+dep],[x+rx*.66,y+dep*.78],[x+rx*.93,y+dep*.38],[x+rx,y],[x,y-ry]],520),C.cream,()=>{const q=k=>Array.from({length:9},(_,i)=>{const t=-1+i/4;return[x+t*rx*(1-.16*k),y+ry*.9*(1-t*t)+ (60+k*96)*(1-.12*abs(t))]});ink(K(q(1),524,1),26,C.tealL);ink(K(q(1.75),525,1),12,C.tom);const p=[];for(let i=1;i<8;i++){const a=q(2.5)[i];p.push([a[0],a[1],17,17])}fill(dots(p),C.yel)},10);hi([[x-rx*.84,y+150],[x-rx*.62,y+280]],20,'#FFFFFF')}
 if(kind==='cup'){const p=K([[x+rx*.9,y+110],[x+rx+150,y+90],[x+rx+150,y+300],[x+rx*.72,y+330]],522);ink(p,76);ink(p,56,C.tom);cut(B([[x-rx,y],[x-rx*.97,y+dep*.5],[x-rx*.8,y+dep*.88],[x-rx*.4,y+dep],[x+rx*.4,y+dep],[x+rx*.8,y+dep*.88],[x+rx*.97,y+dep*.5],[x+rx,y],[x,y-ry]],520),C.tom,()=>{fill(B([[x+rx*.5,y],[x+rx*.66,y+dep*.5],[x+rx*.3,y+dep*1.1],[x+rx*1.2,y+dep],[x+rx*1.2,y]],521),C.tomD);const q=[];for(let j=0;j<3;j++)for(let i=0;i<6;i++)q.push([x-rx*.86+i*rx*.34+(j%2)*rx*.17,y+190+j*112,20,20]);fill(dots(q),C.cream)},10);hi([[x-rx*.82,y+150],[x-rx*.78,y+310]],20,'#FF9A86')}
 if(kind==='pan'){fill(E(x,y,rx,ry,526,1.4),'#4A546E');S(E(x,y+6,rx*.94,ry*.92,527,1.2),v.in,7,2,-2)}
 else if(kind==='plate'){S(E(x,y,rx,ry,526,1.4),C.cream,10);ink(E(x,y+2,rx*.8,ry*.78,527,1),9,C.tealL);fill(E(x,y+4,rx*.72,ry*.68,528,1),'#F3E4C2')}
 else{fill(E(x,y,rx,ry,526,1.2),kind==='pot'?'#1F807A':kind==='cup'?C.tomD:WH);fill(E(x,y+5,rx*.93,ry*.9,527,1),v.in);fill(B([[x-rx*.93,y],[x-rx*.6,y+ry*.6],[x,y+ry*.86],[x+rx*.6,y+ry*.6],[x+rx*.93,y],[x+rx*.5,y+ry*.3],[x,y+ry*.45],[x-rx*.5,y+ry*.3]],528),mixc(v.in,'#B9803F',.16))}}
const vesselRim=kind=>{const v=VS[kind];if(kind==='pan'||kind==='plate')return;G(()=>{ctx.translate(5,-4);ink(E(v.x,v.y,v.rx,v.ry,526,1.2),10)})};
/* liquid surface at fill level 0..1 inside an opaque vessel, clipped to the opening. f() draws floating things in surface coordinates (origin surface centre) */
function surface(kind,L,lev,u,f,o={}){const v=VS[kind],dd=(kind==='pan'?16:kind==='plate'?10:v.dep*.52)*(1-lev)+10,k=(kind==='pan'?.9:.7+.2*lev)*(o.k||1),y=v.y+dd,rx=v.rx*k,ry=v.ry*k;G(()=>{ctx.clip(openP(v,.935,5));const P=E(v.x,y,rx,ry,530,2.2);fill(P,L.d);const Q=E(v.x,y+ (kind==='pan'?4:10),rx*.985,ry*.97,531,2);fill(Q,L.c);G(()=>{ctx.clip(P);G(()=>{ctx.translate(v.x,y);ctx.beginPath();if(f)f(rx,ry)})});ink(P,7,mixc(L.d,C.ink,.35))});return[v.x,y,rx,ry]}
const ring3=(x,y,r,k,c,w)=>ink(oval(x,y,r,r*k),w,c);

/* ---------- PEEL ---------- */
ops.peel={dur:3.2,cues:st=>st.p==='banana'?[[.4,'peel',1],[1.05,'peel',1],[1.7,'peel',1.1],[2.5,'sparkle',.6]]:[[.1,'knife_shing',.5],[.36,'peel',1],[1.0,'peel',1],[1.64,'peel',1],[2.28,'peel',.9],[2.86,'thud_soft',.8],[2.7,'sparkle',.6]],
 draw(st,u,d,ep){const n=st.p,f=fd(n),bg=back(ep);rays(540,620,12,u*.12,bg[1]);
  if(n==='banana')return peelBanana(st,u,d,ep);
  const lg=n==='carrot'||n==='cucumber',rx=lg?215:n==='potato'?320:n==='lemon'?300:330,ry=lg?450:n==='potato'?350:330,cx=500,cy=lg?600:560,t0=.36,t1=2.62;
  const p=es(u,t0,t1,'s'),pk=cl((u-t0)/(t1-t0)),yb=cy-ry*.99+p*2*ry*1.0,q=cl((yb-cy)/ry,-1,1),hw=rx*sqrt(max(0,1-q*q)),sag=ry*.15*sqrt(max(0,1-q*q))+4,rot=u*2.6;
  const sh=shk(u,[{t:2.66,a:.8}],10);
  cam(push(u,d,1.0,1.1),540,640,()=>{
   const bob=sin(u*7)*5*(u<t1),body=()=>lg?B(radial(12,1,0,(x,y)=>[cx+Math.sign(x)*pow(abs(x),.8)*rx*(n==='carrot'?(1-.22*y):1),cy+y*ry]),701,1.6):n==='apple'?B([[cx,cy-ry*.86],[cx-rx*.5,cy-ry*1.0],[cx-rx*.98,cy-ry*.5],[cx-rx*.96,cy+ry*.2],[cx-rx*.52,cy+ry*.92],[cx,cy+ry*.86],[cx+rx*.52,cy+ry*.92],[cx+rx*.96,cy+ry*.2],[cx+rx*.98,cy-ry*.5],[cx+rx*.5,cy-ry*1.0]],701,1.6):n==='lemon'?B([[cx,cy-ry*1.16],[cx-rx*.3,cy-ry*.95],[cx-rx,cy-ry*.1],[cx-rx*.36,cy+ry*.93],[cx,cy+ry*1.1],[cx+rx*.36,cy+ry*.93],[cx+rx,cy-ry*.1],[cx+rx*.3,cy-ry*.95]],701,1.6):E(cx,cy,rx,ry,701,2);
   G(()=>{ctx.translate(0,bob+ (u>2.66?24*hit(u,2.66,20,6):0));
    const P=body(),fl=n==='cucumber'?'#CFE68A':n==='orange'?'#F9B45A':n==='lemon'?'#FFF0A6':n==='carrot'?'#F9AE5E':n==='egg'?'#FFFFFF':f.f;
    limb(ep.star||'boris',-160,cy+420,cx-rx*.86,cy+ry*.36,120,{bend:-40});
    cut(P,fl,()=>{ // flesh: facets left by the knife, turning
     const dk=mixc(fl,f.s,.22);const a=[];for(let j=0;j<7;j++){const y=cy-ry+j*ry*.3+26;a.push([[cx-rx,y-10],[cx,y+ry*.13],[cx+rx,y-10]])}ink(many(a,702,1.2),9,dk);
     const b=[];for(let j=0;j<7;j++){const t=j/7*TAU+rot,c=cos(t);if(c>.1)b.push([[cx+sin(t)*rx*.9,cy-ry*.7+hash(j,2)*ry],[cx+sin(t)*rx*.96,cy-ry*.5+hash(j,2)*ry]])}if(b.length)ink(many(b,703,.6),10,dk);
     if(n==='orange'||n==='lemon'){const z=[];for(let j=0;j<9;j++){const t=j/9*TAU+rot;if(cos(t)>0)z.push([[cx,cy-ry],[cx+sin(t)*rx*.98,cy],[cx,cy+ry]])}ink(many(z,704,1),9,WH)}
     // skin that is still on
     if(p<1){const y0=yb-(sag+26),edge=[];for(let j=0;j<=8;j++){const x=-1.15+j/8*2.3;edge.push([cx+x*rx,yb+(1-min(1,x*x))*sag*1.5+x*22-sag*.5-6])}const Q=new Path2D(K(edge,705,1.4));Q.lineTo(cx+rx*2,cy+ry*1.6);Q.lineTo(cx-rx*2,cy+ry*1.6);Q.closePath();
      fill(Q,f.s);G(()=>{ctx.clip(Q);fill(B([[cx+rx*.5,cy-ry*1.2],[cx+rx*.62,cy],[cx+rx*.2,cy+ry*1.1],[cx+rx*1.4,cy+ry],[cx+rx*1.4,cy-ry]],706),f.d);
       const z=[];for(let j=0;j<26;j++){const t=hash(j,4)*TAU+rot,c=cos(t);if(c>.05)z.push([cx+sin(t)*rx*sqrt(max(0,1-pow(hash(j,5)*1.8-.9,2))),cy+(hash(j,5)*1.8-.9)*ry,n==='potato'?13*c:9*c,n==='potato'?8:9])}fill(dots(z),n==='cucumber'?LG:n==='apple'?'#F9A08A':n==='potato'?BR:mixc(f.s,f.d,.7));
       if(n==='cucumber'||n==='onion'||n==='carrot'){const w=[];for(let j=0;j<9;j++){const t=j/9*TAU+rot;if(cos(t)>.05)w.push(lg?[[cx+sin(t)*rx*.94,cy-ry],[cx+sin(t)*rx*.98,cy+ry]]:[[cx,cy-ry],[cx+sin(t)*rx,cy],[cx,cy+ry]])}ink(many(w,707,1),n==='cucumber'?14:7,n==='cucumber'?LG:'#93481C')}
       ink(K([[cx-rx*.74,cy+ry*.1],[cx-rx*.66,cy+ry*.42],[cx-rx*.42,cy+ry*.7]],708),22,mixc(f.s,'#FFFFFF',.5))});
      ink(K(edge.map(e=>[e[0],e[1]+4]),705,1.4),17,mixc(f.f,'#FFFFFF',.35));ink(K(edge,705,1.4),8)}
     ink(K([[cx-rx*.5,cy-ry*.78],[cx-rx*.74,cy-ry*.46],[cx-rx*.82,cy-ry*.12]],709),22,'#FFFFFF')},10);
    if(n==='apple'){ink(K([[cx,cy-ry*.84],[cx+10,cy-ry*1.06],[cx+40,cy-ry*1.2]],711),20);ink(K([[cx,cy-ry*.86],[cx+10,cy-ry*1.06],[cx+38,cy-ry*1.18]],711),8,C.wood)}
    // ribbon: a corkscrew hanging from the knife
    const kx=cx+hw*.97+6,ky=yb+12,loops=.4+pk*5.2,fall=max(0,u-t1-.04),gy=fall*fall*3800,A=lg?88:112,pit=lerp(96,128,pk)+12*sin(u*6)*(1-pk*.4)+fall*160,wd=lg?58:74;
    if(gy<1500&&u>t0-.02){const pt=s=>{const a=-PI*.5+s*TAU+PI*.5,k=min(1,.15+s*1.6);return[kx-A*.55*min(1,s)+A*k*cos(a)+sin(u*2.2)*26*s/4,ky+gy+s*pit+sin(a)*30*k]};
     const bk=[],fr=[];for(let j=0;j<loops*2;j++){const s0=j/2,s1=min(loops,(j+1)/2);if(s1-s0<.02)break;const l=[];for(let i=0;i<=6;i++)l.push(pt(lerp(s0,s1,i/6)));(j%2?bk:fr).push(l)}
     ctx.lineCap='round';if(bk.length){const p1=many(bk,712,1);ink(p1,wd*.86+18);ink(p1,wd*.86,mixc(f.f,'#FFFFFF',.2));}
     if(fr.length){const p2=many(fr,713,1);ink(p2,wd+18);ink(p2,wd,f.s);G(()=>{ctx.translate(-4,-wd*.24);ink(p2,9,mixc(f.s,'#FFFFFF',.5))});G(()=>{ctx.translate(2,wd*.36);ink(p2,10,f.d)})}}
    // paring knife
    const out=es(u,t1,t1+.3,'i'),inn=1-es(u,0,.3,'o');at(kx+out*700+inn*700,ky-4-out*200+sin(u*34)*2*(u>t0&&u<t1),()=>{S(B([[-74,12],[-20,-26],[90,-46],[250,-50],[250,22],[60,24]],714),ST,9);hi([[0,-14],[120,-28]],9,'#FFFFFF');S(B([[240,-58],[360,-66],[520,-58],[520,26],[360,34],[240,30]],715),C.tomD,9);limb(ep.star||'boris',980,160,400,-14,104,{plain:1})},-.12)});
   for(let j=0;j<4;j++)burst(u,t0+.2+j*.62,cx+rx*.9,yb,{n:6,v:620,as:2.2,c:[f.j,'#E9FBF6'],r:13,id:j*20+9,life:1});
   if(u>2.62){glint(cx-rx*.5,cy-ry*.6,130,u,2.66,.6);glint(cx+rx*.6,cy-ry*.2,80,u,2.84,.5);whack(cx,cy,u,2.64,rx*1.1,rx*1.6,14,WH,12,.3)}
  },0,sh)}};
function peelBanana(st,u,d,ep){const cx=540,yb=1240,ts=[.4,1.05,1.7];const sh=shk(u,ts.map(t=>t+.1),9);cam(push(u,d,1,1.1),540,690,()=>{ctx.translate(540,700);ctx.rotate(.1);ctx.translate(-540,-700);
 
 const pet=(k,q)=>{const a=[-1.15,1.15,.1][k],Q=EZ.b(q),L=760;return G(()=>{ctx.translate(cx+[-48,52,0][k],yb-330);const pts=(w)=>{const l=[];for(let i=0;i<=6;i++){const s=i/6,th=-PI/2+(a*1.95*Q)*pow(s,.8)+(k===2?(Q*2.6*s):0),x=0;l.push(s)}let X=0,Y=0;const r=[],m=[];for(let i=0;i<=6;i++){const s=i/6,th=-PI/2+(k===2?PI*.0+Q*2.75*s*(s>.1):a*2.1*Q*s)+[.1,-.06,.02][k]*(1-Q)*(s*2-.6)+(1-Q)*s*.26;if(i){X+=cos(th)*L/6*(k===2?1-Q*.25:1);Y+=sin(th)*L/6*(k===2?1-Q*.25:1)}const ww=w*(i===6?.12:1-.28*s*s);r.push([X-sin(th)*ww,Y+cos(th)*ww]);m.unshift([X+sin(th)*ww,Y-cos(th)*ww])}return[...r,...m]};const P=B(pts(98),730+k,1.4);S(P,Q>.5?'#FFF1BE':C.yel,10);if(Q<.5)hi([[-30,-200],[-34,-420]],16,WH);else ink(B(pts(50),733+k,1),7,'#E8C56C')})};
 // flesh
 const fl=B([[cx-96,yb-240],[cx-118,yb-520],[cx-92,yb-800],[cx-6,yb-990],[cx+84,yb-1056],[cx+124,yb-1044],[cx+128,yb-980],[cx+116,yb-760],[cx+120,yb-520],[cx+100,yb-240]],740,1.6);
 const q=ts.map(t=>es(u,t,t+.5,'s'));cut(fl,'#FFF1BE',()=>{ink(many([[[cx-30,yb-240],[cx-44,yb-600],[cx+40,yb-940]],[[cx+46,yb-240],[cx+50,yb-600],[cx+84,yb-920]]],741,1),9,'#EBD08A');hi([[cx-78,yb-500],[cx-58,yb-760]],20,'#FFFFFF');fill(dots([[cx+112,yb-1034,14,10]]),'#A9744C')},10);
 pet(0,q[0]);pet(1,q[1]);pet(2,q[2]);
 cut(B([[cx-150,yb-360],[cx-120,yb-150],[cx-60,yb-20],[cx-30,yb+90],[cx+30,yb+90],[cx+60,yb-20],[cx+124,yb-150],[cx+156,yb-360],[cx+80,yb-300],[cx,yb-330],[cx-80,yb-300]],742,1.5),C.yel,()=>fill(B([[cx+40,yb-400],[cx+70,yb-150],[cx+10,yb+100],[cx+200,yb+60],[cx+200,yb-400]],743),'#E6AE35'),10);
 limb(ep.star||'boris',cx-760,yb+260,cx-60,yb-40,140,{bend:60});glint(cx-30,yb-900,130,u,2.4,.6);glint(cx+90,yb-640,80,u,2.65,.5)},0,sh)}

/* ---------- GRATE ---------- */
const GR=[.32,.72,1.12,1.52,1.92,2.3];
ops.grate={dur:3.0,cues:st=>GR.map((t,i)=>[t,'grate',+(.9+.05*i).toFixed(2)]),
 draw(st,u,d,ep){const n=st.p||'cheese',f=fd(n),sc=n==='cheese'?[C.cheese,'#FFD968']:n==='carrot'?[OR,'#F7A24A']:n==='chocolate'?[CHO,'#7A3A22']:n==='cucumber'?['#CFE27A',LG]:[f.f,mixc(f.f,f.s,.35)];back(ep);
  const nx=GR.filter(t=>u>=t).length,k=nx-1,prog=GR.reduce((a,t)=>a+es(u,t,t+.24,'l'),0)/GR.length;
  let y=0;if(k<0)y=0;else y=es(u,GR[k],GR[k]+.22,'s')*(1-es(u,GR[k]+.24,(GR[k+1]||9)-.02>GR[k]+.5?GR[k]+.5:GR[k+1]-.02,'s'));
  const sh=shk(u,GR.map(t=>t+.1),6,.2);
  cam(lerp(1.0,1.13,es(u,1.2,3.0)),540,lerp(680,800,es(u,1.2,3.0)),()=>{board(n,900,1420);shadow(560,1180,470,80,.22);
   at(540,1180,()=>{const P=O([[-250,-1060],[250,-1060],[370,0],[-370,0]],750,1.6);cut(P,STM,()=>{fill(O([[-250,-1060],[-196,-1060],[-300,0],[-370,0]],751),'#FFFFFF');fill(O([[190,-1060],[260,-1060],[380,0],[290,0]],752),STD);
     const dk=[],lt=[];for(let j=0;j<9;j++)for(let i=0;i<5;i++){const s=(j+.5)/9,w=lerp(200,285,s),x=(i-2)/2*w*.78+(j%2?w*.14:0)-10,Y=-960+j*104;dk.push([x,Y,27,17]);lt.push([[x-26,Y+10],[x,Y+25],[x+26,Y+10]])}fill(dots(dk),'#4A546E');ink(many(lt,753,.4),9,'#FFFFFF')},10);
    S(rr(-282,-1120,564,74,22),C.tomD,10);const h=K([[-190,-1120],[-160,-1260],[160,-1260],[190,-1120]],754);ink(h,64);ink(h,46,C.tom)});
   // food pressed against the steel, getting shorter
   const fy=lerp(330,800,y),size=lerp(1,.62,prog);at(548+sin(u*30)*3*(y>0&&y<1),fy,()=>{G(()=>{ctx.scale(1,size);if(n==='cheese'){S(O([[-190,-120],[150,-150],[212,-96],[212,150],[-190,150]],756),'#E0A22A',10);at(-4,24,()=>face('cheese',186,44))}else if(n==='chocolate')at(0,20,()=>face(n,180,44));else{S(E(0,-16,186,186,756),f.s,10);at(0,20,()=>face(n,170,44))}});limb(ep.star||'boris',620,-860,40,-120*size-30,128,{bend:60})},.05+.04*y);
   // shreds
   const shr=(x,y,a,id,s=1)=>[[x-36*cos(a)*s,y-36*sin(a)*s],[x-10*sin(a)*s+8*s,y+14*cos(a)*s-8*s],[x+36*cos(a)*s,y+36*sin(a)*s]];
   const N=78,A=[[],[],[]],pw=lerp(150,470,sqrt(prog)),ph=lerp(20,250,prog);
   const pile=(prog>0)&&B([[-pw,14],[-pw*.82,-ph*.34],[-pw*.45,-ph*.8],[0,-ph],[pw*.45,-ph*.8],[pw*.82,-ph*.34],[pw,14],[pw*.5,40],[0,48],[-pw*.5,40]].map(q=>[q[0]+560,q[1]+1190]),757,2);if(pile){shadow(560,1226,pw*1.05,44,.2);S(pile,sc[0],10)}
   for(let i=0;i<N;i++){const s=floor(i/13),t0=GR[min(5,s)]+.03+(i%13)*.018,q=u-t0;if(q<0)continue;const tf=.34+.1*hash(i,3),X0=560+(hash(i,1)-.5)*560,nrm=(hash(i,2)-.5)*2,ly=1190-ph*(1-nrm*nrm)*hash(i,6)*.96+10,X1=560+nrm*pw*.86;if(q<tf){const e=q/tf;A[2].push(shr(lerp(X0,X1,e),lerp(900,ly,e*e)+0,q*14+i,i,1.15))}else A[i%2].push(shr(X1,ly,hash(i,5)*PI,i,1.15))}
   for(const j of[0,1,2])if(A[j].length){const p=many(A[j],760+j*100,.8);ink(p,27);ink(p,15,sc[j?1:0])}
   GR.forEach((t,j)=>burst(u,t+.06,560,960,{n:5,v:640,as:2.6,c:sc,r:11,w:500,kind:'crumb',floor:1230,fs:110,id:j*9+2,life:1.2}));
   glint(560+pw*.3,1190-ph*.7,80,u,2.55,.45)
  },0,sh)}};

/* ---------- CRACK ---------- */
ops.crack={dur:3.1,cues:st=>{const pan=(st.into||'pan')==='pan';return[[.5,'crack_egg',1.1],[.62,'stretch',.35],[1.5,'squish',1],...(pan?[[1.5,'sizzle_burst',1],[1.75,'sizzle',.9]]:[[1.5,'splash',.35]])]},
 draw(st,u,d,ep){const tap=.5,kind=st.into==='bowl'?'bowl':'pan',v=VS[kind],b=back(ep),tl=1.5,yL=kind==='pan'?v.y+6:v.y+96;rays(540,v.y,14,u*.08,b[1]);
  const foc=es(u,.95,1.7,'s');
  cam(lerp(1.06,1.0,es(u,.4,1))+.24*es(u,1.7,d),540,lerp(560,kind==='pan'?860:830,foc),()=>{
   if(kind==='pan'){fill(O([[-300,900],[1400,900],[1400,2000],[-300,2000]],770),b[2]);const hd=K([[1050,1060],[1300,1130],[1500,1190]],771);ink(hd,120);ink(hd,100,C.wood)}else fill(O([[-300,1000],[1400,1000],[1400,2000],[-300,2000]],770),b[2]);
   vessel(kind);
   if(kind==='pan')surface('pan',LQ.oil,1,u,(rx,ry)=>{const p=[];for(let i=0;i<26;i++){const a=i*2.4,q=((u*(1.4+hash(i,2))+hash(i,3))%1),r=.35+.6*hash(i,4);p.push([cos(a)*rx*r,sin(a)*ry*r,16*q+4,11*q+3])}ink(dots(p),5,LQ.oil.h)});
   const imp=u-tl,Rr=(kind==='pan'?330:250);
   if(imp>=0){const k=EZ.o(cl(imp/.5)),w=hit(u,tl,16,4.2);at(540,yL,()=>{const r=Rr*(.34+.66*k)*(1+.05*w),P=B(radial(13,1,0,(x,y,a,i)=>{const z=1+.1*sin(i*2.7)+.05*sin(u*9+i*2)*Math.exp(-imp*1.2);return[x*r*z*1.12,y*r*z*.5]}),772,2.2);if(kind==='pan')ink(P,34,LQ.oil.h);S(P,WH,10);if(kind==='pan')G(()=>{ctx.globalAlpha=cl(imp*1.1);ink(P,12,'#E9B869')});fill(B(radial(9,r*.8,1,(x,y,a,i)=>[x*(1+.1*sin(i*2)),y*.46]),773,1.6),'#FFFFFF');
     if(kind==='pan'){const z=[];for(let i=0;i<22;i++){const a=i/22*TAU,q=((u*2.4+hash(i,6))%1);z.push([cos(a)*r*1.1,sin(a)*r*.5,20*q+4,14*q+3])}const p=dots(z);fill(p,'#FFFFFF');ink(p,4.5,'#E0A845')}
     const yr=150*(1-.0*k),sy=.74*(1-.34*w),sx=1+.22*w;at(6,-20,()=>{S(B([[-yr,10],[-yr*.86,-yr*.5],[0,-yr*.78],[yr*.86,-yr*.5],[yr,10],[yr*.7,yr*.42],[0,yr*.56],[-yr*.7,yr*.42]],774,1.6),C.yel,10);fill(B([[-yr*.8,yr*.2],[0,yr*.44],[yr*.86,yr*.1],[yr*.66,yr*.38],[0,yr*.5],[-yr*.64,yr*.38]],775),'#F2A52A');hi([[-yr*.6,-yr*.14],[-yr*.46,-yr*.4],[-yr*.1,-yr*.58]],24,WH);fill(oval(yr*.42,-yr*.34,15,11,.4),WH)},0,sx,sy/.74)})}
   else{ // falling yolk in slow motion
    const t0=.88;if(u>t0-.2){const q=seg(u,t0,tl),Y=lerp(420,yL-30,q*q*.82+q*.18),st2=1+.34*sin(q*PI);if(u>t0-.15)G(()=>{const k=seg(u,t0-.15,t0);ctx.translate(540,Y);ctx.scale(k/sqrt(st2),k*st2);const tail=280*(1-q*.3);S(B([[-46,-tail],[-70,-tail*.5],[-168,-20],[-150,96],[0,150],[150,96],[168,-20],[70,-tail*.5],[46,-tail]],776,2.4),WH,10);S(E(0,16,116,112,777,1.6),C.yel,9);hi([[-70,-4],[-52,-44],[-16,-64]],20,WH)})}}
   // the shell
   const yT=kind==='pan'?565:430,yE=u<tap?lerp(lerp(60,yT-170,es(u,0,.26,'o')),yT,EZ.i(seg(u,.36,tap))):lerp(yT,400,es(u,tap+.05,tap+.42,'o')),op=es(u,.66,1.0,'io'),aw=es(u,1.42,1.8,'i'),cr=seg(u,tap,tap+.14);
   if(aw<1)G(()=>{ctx.translate(540,yE);const z=[];for(let i=0;i<=10;i++)z.push([-230+i*46,(i%2?-26:24)+6*hash(i,4)]);
    const half=(sd)=>G(()=>{const s=sd<0?-1:1;ctx.translate(s*(op*210+aw*620),-op*90-aw*300);ctx.rotate(s*(op*.95+aw*.6));const R=215,top=[],K0=new Path2D();// vertical halves: crack runs top to bottom
     K0.moveTo(z[0][1],-300);for(let i=0;i<=10;i++)K0.lineTo(z[i][1]*1.1,-280+i*54);K0.lineTo(z[10][1],300);K0.lineTo(s*400,300);K0.lineTo(s*400,-300);K0.closePath();
     const eg=B([[0,-262],[-118,-196],[-196,-40],[-176,120],[-96,206],[0,226],[96,206],[176,120],[196,-40],[118,-196]],778,1.2);
     G(()=>{ctx.clip(K0);fill(eg,C.cream);G(()=>{ctx.clip(eg);fill(B([[60,-280],[96,-60],[40,240],[300,240],[300,-280]],779),'#E9D3AC');if(sd<0)hi([[-126,-60],[-92,-160]],20,'#FFFFFF')});G(()=>{ctx.translate(5,-4);ink(eg,10)})});
     if(op>.02){const l=[];for(let i=0;i<=10;i++){const y=-280+i*54;if(y>-262&&y<228)l.push([z[i][1]*1.1,y])}const pp=new Path2D();l.forEach((q,i)=>i?pp.lineTo(...q):pp.moveTo(...q));ink(pp,26,'#E9D3AC');ink(pp,9)}});
    if(op<.01){const eg=B([[0,-262],[-118,-196],[-196,-40],[-176,120],[-96,206],[0,226],[96,206],[176,120],[196,-40],[118,-196]],778,1.2),H=1-.12*hit(u,tap,24,14);ctx.translate(0,226);ctx.scale(1/H,H);ctx.translate(0,-226);cut(eg,C.cream,()=>{fill(B([[60,-280],[96,-60],[40,240],[300,240],[300,-280]],779),'#E9D3AC');hi([[-126,-60],[-92,-160]],20,'#FFFFFF')},10)}else{half(-1);half(1)}
    if(cr>0&&op<.02){const pp=new Path2D();for(let i=0;i<=10*cr;i++){const j=10-i,y=-280+j*54;i?pp.lineTo(z[j][1]*1.1,y):pp.moveTo(z[j][1]*1.1,y)}ink(pp,10);const b2=new Path2D();b2.moveTo(10,90);b2.lineTo(60,60);b2.lineTo(84,86);b2.moveTo(-8,20);b2.lineTo(-58,0);b2.lineTo(-84,24);if(cr>.6)ink(b2,8)}});
   if(u<.75)whack(540,yT+200,u,tap,110,320,12,WH,14,.2);
   burst(u,tap,540,yT+190,{n:12,v:820,as:2.8,c:[C.cream,'#E9D3AC'],r:17,kind:'crumb',id:71,life:1,slow:[.05,.3,.4]});
   burst(u,tl,540,yL-20,{n:kind==='pan'?20:14,v:1150,as:2.3,c:kind==='pan'?[LQ.oil.c,LQ.oil.h]:[WH,'#FFFFFF'],r:16,w:420,id:81,life:1.5,slow:[.06,.5,.36]});
   if(kind==='pan')steam(540,yL-80,max(0,u-1.4),u>1.55?4:0,{h:560,dx:190,a:.5*cl((u-1.55)*2)});
   glint(470,yL-120,110,u,2.3,.6)
  },0,shk(u,[{t:tap,a:1.2},{t:tl,a:1}],14))}};
/* ---------- POUR ---------- */
const THICK=w=>(lq(w).thick||0)>=.7;
ops.pour={dur:3.1,cues:st=>{const k=THICK(st.what),pan=st.into==='pan';const r=[[.3,k?'pour_thick':'pour',1],[2.62,'drip',.8],[2.86,'drip',.6]];if(st.what==='juice'||st.what==='water')r.push([.75,'fizz',.3]);if(st.what==='milk'||st.what==='kefir')r.push([1.6,'bubble',.4]);if(pan)r.push([.5,'sizzle',.6]);return r},
 draw(st,u,d,ep){const L=lq(st.what),kind=VS[st.into]?st.into:'glass',v=VS[kind],th=THICK(st.what),b=back(ep),w=kind==='glass'?(th?84:104):th?112:120,t1=.34,tE=2.4,lev=es(u,t1+.06,tE+.05,'s');
  const z=kind==='glass'?1.22:kind==='pan'||kind==='plate'?1.1:1.12,fy=kind==='glass'?lerp(1010,800,es(u,.6,2.4)):kind==='pan'||kind==='plate'?850:lerp(760,700,es(u,.5,2.3));
  cam(lerp(z*.94,z,es(u,0,.9))+.12*es(u,1.2,d),540,fy,()=>{
   rays(540,kind==='glass'?800:v.y,14,u*.06,b[1]);const ty=kind==='glass'?1130:kind==='pan'||kind==='plate'?860:v.y+v.dep*.62;fill(O([[-300,ty],[1400,ty],[1400,2100],[-300,2100]],790),b[2]);ink(K([[-300,ty],[1400,ty]],791),8);
   const yTop=u>tE?-260+pow((u-tE)/.22,2)*700:-260,tip=u<t1?lerp(-260,1,EZ.i(seg(u,.06,t1))):1;
   const str=(yb,sx)=>{const y1=u<t1?lerp(-260,yb,EZ.i(seg(u,.06,t1))):yb;if(yTop<y1)stream(sx,yTop,y1,w*(u>tE?1-.5*seg(u,tE,tE+.2):.96+.04*sin(u*11)),L,u,{am:th?5:7,taper:th?.6:.82,v:th?520:1150,sp:th?4:9,f:th?1.4:2.2});
     [2.62,2.86].forEach((t,k)=>{const q=seg(u,t-.3,t);if(q>0&&q<1)at(sx+(k?6:-4),lerp(-200,yb,q*q),()=>S(B([[0,-46],[-20,4],[0,26],[20,4]],792,.8),L.c,8))})};
   // thick liquids fold into a coil where they land
   const coil=(x,y,k)=>{if(!th||u<t1||u>tE+.15)return;for(let j=0;j<4;j++){const q=((u*3.2+j/4)%1),r=lerp(74,122,1-q)*k;const a=u*20+j*1.6;S(E(x+cos(a)*8,y+12-(q)*74*k,r,r*.34,793+j,1),j%2?L.c:mixc(L.c,L.h,.35),7)}};
   const rip=(x,y,k)=>{for(let j=0;j<3;j++){const q=((u*1.7+j/3)%1);if(u>t1&&u<tE+.5)G(()=>{ctx.globalAlpha=1-q;ring3(x,y,(60+q*210)*k,.34,L.h,9*(1-q)+3)})}[2.62,2.86].forEach(t=>{const q=seg(u,t,t+.5);if(q>0&&q<1)G(()=>{ctx.globalAlpha=1-q;ring3(x,y,(20+q*190)*k,.34,L.h,10*(1-q)+3)})})};
   const spl=(x,y,fl)=>{if(th)return;for(let j=0;j<11;j++)burst(u,t1+j*.18,x,y-6,{n:j?5:14,v:j?560:980,as:1.9,c:[L.c,L.h],r:j?13:18,w:60,id:j*13+4,life:.8,g:2900})};
   if(kind==='glass'){const x=v.x,y0=v.y,y1=v.y+v.dep,r0=v.rx,r1=205,yL=lerp(y1-30,y0+118,lev)+sin(u*9)*5*(u<tE),rr0=y=>lerp(r0,r1,(y-y0)/(y1-y0))-16;
     shadow(x+20,y1+16,330,60,.25);const gp=B([[x-r0,y0],[x-lerp(r0,r1,.5),(y0+y1)/2],[x-r1,y1-30],[x-r1*.8,y1+16],[x,y1+30],[x+r1*.8,y1+16],[x+r1,y1-30],[x+lerp(r0,r1,.5),(y0+y1)/2],[x+r0,y0],[x,y0-60]],794,1);
     fill(gp,alpha('#E9FBF6',.42));ink(oval(x,y0,r0,v.ry),8,'#E9FBF6');
     if(lev>0)G(()=>{const r=rr0(yL),q=B([[x-r,yL],[x-rr0((yL+y1)/2),(yL+y1)/2],[x-r1+14,y1-44],[x-r1*.74,y1-12],[x,y1-2],[x+r1*.74,y1-12],[x+r1-14,y1-44],[x+rr0((yL+y1)/2),(yL+y1)/2],[x+r,yL],[x,yL+52]],795,1);fill(q,L.c);G(()=>{ctx.clip(q);fill(B([[x+r*.5,yL-40],[x+r*.62,(yL+y1)/2],[x+r1*.3,y1+20],[x+r*1.3,y1],[x+r*1.3,yL-40]],796),L.d);
        if(u<tE+.1&&!th){S(B([[x-40,yL],[x-56,yL+120],[x-90,min(y1,yL+250)],[x,min(y1+10,yL+330)],[x+80,min(y1,yL+240)],[x+50,yL+110],[x+40,yL]],797,4),mixc(L.c,L.h,.45),0)}
        const z=[];for(let j=0;j<20;j++){const q2=((u*(.7+.5*hash(j,3))+hash(j,4))%1),yy=y1-q2*(y1-yL);z.push([x+(hash(j,5)-.5)*r1*1.6+sin(u*5+j)*10,yy,5+9*hash(j,6),5+9*hash(j,6)])}ink(dots(z),5,L.h)});
        S(E(x,yL,r,r*.2,798,2),mixc(L.c,L.h,.3),8);G(()=>{ctx.clip(oval(x,yL,r,r*.2));rip(x,yL,.8)})});
     coil(x,yL,.8);str(yL+8,x);spl(x,yL);
     G(()=>{ctx.globalAlpha=.85;ink(K([[x-r0+34,y0+90],[x-r0+56,y0+340],[x-r0+74,y0+560]],799),22,'#FFFFFF');ink(K([[x-r0+80,y0+640],[x-r0+84,y0+680]],800),20,'#FFFFFF')});G(()=>{ctx.translate(5,-4);ink(gp,10)});G(()=>{const p=new Path2D();p.ellipse(x,y0,r0,v.ry,0,0,PI);ink(p,18);ink(p,9,'#E9FBF6')})
   }else{vessel(kind);let sy;
     if(kind==='pan'||kind==='plate'){const k=sqrt(max(.0,lev))*(kind==='plate'?.74:st.what==='oil'?1:.9);sy=v.y+10;if(u>t1)G(()=>{ctx.clip(openP(v,.935,5));const rx=v.rx*.93*k+20,ry=v.ry*.93*k+10,P=B(radial(14,1,0,(x,y,a,i)=>{const q=1+(1-lev)*.1*sin(i*2.3+1)+.015*sin(u*6+i);return[v.x+x*rx*q,v.y+10+y*ry*q]}),801,2);ink(P,20,L.d);fill(P,L.c);G(()=>{ctx.clip(P);hi([[v.x-rx*.8,v.y],[v.x-rx*.5,v.y-ry*.52],[v.x-rx*.1,v.y-ry*.72]],18,L.h);hi([[v.x+rx*.3,v.y+ry*.7],[v.x+rx*.66,v.y+ry*.42]],13,L.h);if(kind==='pan'&&st.what!=='oil'){const z=[];for(let j=0;j<30;j++){const a=j*2.4,rr=sqrt(hash(j,4)),q=seg(u,1.1+hash(j,5)*1.6,1.5+hash(j,5)*1.6);if(q>0)z.push([v.x+cos(a)*rx*rr,v.y+10+sin(a)*ry*rr,12*q,8*q])}fill(dots(z),L.d)}rip(v.x,sy,1)});ink(P,7,mixc(L.d,C.ink,.4));if(kind==='pan'){const z=[];for(let j=0;j<26;j++){const a=j/26*TAU,q=((u*2.2+hash(j,6))%1);z.push([v.x+cos(a)*rx*1.02,v.y+10+sin(a)*ry*1.03,15*q+3,10*q+3])}const p=dots(z);ink(p,5,L.h)}})}
     else{const[sx,y,rx,ry]=(u<t1?(()=>[0,v.y+v.dep*.4]):surface)(kind,L,max(.02,lev),u,(rx,ry)=>{if(u>t1){hi([[-rx*.8,0],[-rx*.5,ry*.55]],14,L.h);hi([[rx*.4,-ry*.5],[rx*.7,-ry*.16]],10,L.h);rip(0,6,1.1)}});sy=y+8}
     const cl2=new Path2D();cl2.rect(-900,-2000,3000,2000+v.y);cl2.addPath(openP(v,.95,5));G(()=>{ctx.clip(cl2);coil(v.x,sy,1);str(sy,v.x)});spl(v.x,sy);vesselRim(kind);
     if(['tea','coffee'].includes(st.what)||kind==='pan')steam(v.x,v.y-60,u,u>.8?3:0,{h:420,dx:190,a:.5*cl((u-.8)*2)})}
   glint(v.x-v.rx*.6,(kind==='glass'?v.y+80:v.y),100,u,2.5,.5)
  },0,shk(u,[{t:t1,a:.6}],8))}};

/* ---------- SPRINKLE ---------- */
const SPR={salt:{c:['#FFFFFF','#DDF1EC'],k:'cube',r:17},sugar:{c:['#FFFFFF','#FBE9EF'],k:'cube',r:19},pepper:{c:['#3A2A2A','#6B3520','#1B2138'],k:'bit',r:15},cheese:{c:[C.cheese,'#FFE08A'],k:'curl',r:30},herbs:{c:[LF,LG],k:'leaf',r:30},flour:{c:['#FFFFFF','#FBF0D9'],k:'dust',r:26},chocolate:{c:[CHO,'#8A4A2A'],k:'curl',r:30}};
const sprSnd=w=>w==='flour'?['sprinkle',.8]:['sprinkle',1];
ops.sprinkle={dur:2.8,cues:st=>[[.28,'sprinkle',1],[1.15,'sprinkle',.85],[.6,'sparkle',.4],...(st.what==='herbs'?[[.2,'rustle',.5]]:[])],
 draw(st,u,d,ep,i){const q0=SPR[st.what]||SPR.salt,b=back(ep),F=mainFood(st.on?{...st,p:st.on}:st,ep,i),yb=1260;rays(540,200,16,.1+u*.05,b[1]);
  // time runs slowly in the middle
  const tt=u<.5?u:u<1.6?.5+(u-.5)*.55:1.105+(u-1.6)*1.1;
  cam(push(u,d,1,1.12),540,760,()=>{fill(O([[-300,1120],[1400,1120],[1400,2000],[-300,2000]],810),b[2]);ink(K([[-300,1120],[1400,1120]],811),8);
   let sz;at(540,yb,()=>{if(F.k==='plate'||F.k==='roll'){sz=dish(F,900,560)}else{const H=F.k==='tower'?560:540;plate3(900,{rot:u*.1});ctx.translate(0,-46);sz=dish(F,700,H);sz=[sz[0],sz[1]+46]}},0,1+.0*u,1);
   const tw=sz[0],thh=sz[1],top=yb-thh*(F.k==='plate'?.55:.9),paths=q0.c.map(()=>new Path2D()),big=q0.c.map(()=>new Path2D());
   const put=(P,x,y,r,a,fl)=>{const c=cos(a),s=sin(a),t=(X,Y)=>[x+X*c-Y*s*fl,y+(X*s+Y*c)*fl];
     if(q0.k==='cube'){P.moveTo(...t(-r,-r));P.lineTo(...t(r,-r));P.lineTo(...t(r,r));P.lineTo(...t(-r,r));P.closePath()}
     else if(q0.k==='bit'){for(let j=0;j<5;j++){const z=j/5*TAU,m=r*(.6+.6*hash(j+floor(r*9),5));j?P.lineTo(...t(cos(z)*m,sin(z)*m)):P.moveTo(...t(cos(z)*m,sin(z)*m))}P.closePath()}
     else if(q0.k==='leaf'){P.moveTo(...t(-r,0));P.quadraticCurveTo(...t(0,-r*.85),...t(r,0));P.quadraticCurveTo(...t(0,r*.85),...t(-r,0));P.closePath()}
     else if(q0.k==='curl'){P.moveTo(...t(-r,-r*.1));P.quadraticCurveTo(...t(0,-r*.8),...t(r,-r*.1));P.lineTo(...t(r*.96,r*.28));P.quadraticCurveTo(...t(0,-r*.34),...t(-r*.96,r*.28));P.closePath()}
     else P.addPath(oval(x,y,r*(1.1),r*.85*fl))};
   const N=70,hx=540+sin(u*8)*46*(u<2.1);for(let j=0;j<N;j++){const t0=.2+j/N*1.45,t=tt-t0;if(t<0)continue;const z=hash(j,1),r=q0.r*(.6+.7*z),x0=540+sin((t0*1.3)*8)*40+(hash(j,2)-.5)*90,x1=540+(hash(j,3)+hash(j,4)-1)*tw*.82,on=abs(x1-540)<tw*.36,yy=on?top+abs(x1-540)/tw*thh*.5+hash(j,5)*thh*(F.k==='plate'?.3:.22):yb-20+hash(j,5)*60,y0=330,tf=.62+.16*hash(j,6);const e=t/tf;if(e<1)put(paths[j%q0.c.length],lerp(x0,x1,sqrt(e)),y0+(yy-y0)*(.35*e+.65*e*e),r*1.1,hash(j,7)*6+u*(4+5*hash(j,8))*(j%2?1:-1),1);else put(paths[j%q0.c.length],x1,yy-(e<1.16?sin((e-1)/.16*PI)*20:0),r,hash(j,7)*6,.72)}
   paths.forEach((p,k)=>{ink(p,9);fill(p,q0.c[k])});
   // huge ones sail past the lens
   for(let j=0;j<7;j++){const t=tt-.35-j*.2;if(t<0||t>.8)continue;const e=t/.8;put(big[j%q0.c.length],130+hash(j,21)*820+(hash(j,22)-.5)*260*e,-120+1800*e*(.5+.5*e),q0.r*(2.6+1.6*hash(j,23)),u*2.4+j,1)}big.forEach((p,k)=>{ink(p,14);fill(p,q0.c[k])});
   // pinching fingers
   const out=es(u,2.05,2.4,'i');limb(ep.star||'boris',1260,-420-out*700,hx+60,236-out*700+sin(u*30)*7*(u<1.8),140,{bend:-40,rot:.5+.12*sin(u*26)*(u<1.8),plain:1});
   if(st.what==='flour')for(let j=0;j<6;j++){const q=((u*.5+j/6)%1);G(()=>{ctx.globalAlpha=.4*(1-q);fill(circ(540+(hash(j,31)-.5)*760,top+60-q*160,70+110*q),WH)})}
   glint(540+tw*.2,top+30,90,u,2.15,.5);glint(540-tw*.28,top+90,64,u,2.4,.4)
  })}};

/* ---------- FRY ---------- */
const ONEBIG=new Set(['egg','meat','friedfish','pancakes','chicken','pizza','bread']);
const fryN=st=>{const p=arr(st.p);return p.length===1?(ONEBIG.has(p[0])?1:5):p.length===2?4:p.length===3?5:6};
const fryIn=st=>Array.from({length:fryN(st)},(_,j)=>+(.22+j*.13).toFixed(2));
const FLIP=[1.78,2.26];
const canFlip=st=>arr(st.p)[0]!=='egg';
ops.fry={dur:3.4,cues:st=>{const r=fryIn(st).map((t,j)=>[t,'sizzle_burst',j?.6:1]);r.push([.35,'sizzle',.9],[1.95,'sizzle',.9]);if(canFlip(st))r.push([FLIP[0],'whoosh',.8],[FLIP[1],'sizzle_burst',1.2]);else r.push([FLIP[0],'sizzle_burst',.7]);return r},
 draw(st,u,d,ep){const ps=arr(st.p),n=fryN(st),ti=fryIn(st),fl=canFlip(st),b=back(ep),toss=fl?bump(u,FLIP[0]-.16,FLIP[0]+.06)*-34+bump(u,FLIP[0],FLIP[0]+.3)*60+18*hit(u,FLIP[1],24,9):10*hit(u,FLIP[0],30,9);
  const sh=shk(u,[{t:ti[0],a:.7},{t:FLIP[1],a:fl?1.3:0}],12);
  cam(push(u,d,1.02,1.14),540,712,()=>{const X=540,Y=715+toss,R=575;rays(X,Y,18,-u*.05,b[1],1500);
   G(()=>{ctx.translate(X+30,Y+46);fill(circ(0,0,R+6),alpha(C.ink,.28))});
   at(X,Y,()=>{const h=O([[-62,0],[62,0],[78,900],[-78,900]],821);S(h,C.wood,11);hi([[-30,640],[-34,800]],16,'#C9772F')},-.62);
   at(X,Y,()=>{const t=O([[-96,480],[96,480],[70,640],[-70,640]],822);S(t,'#3A4258',11)},-.62);
   S(E(X,Y,R,R,823,1.6),'#3A4258',11);fill(circ(X,Y,R*.935),'#59637E');S(circ(X,Y,R*.895),'#2B3350',8,3,-2);
   const O1=B(radial(16,R*.865,0,(x,y,a,i)=>[X+x*(1+.02*sin(u*3+i*2)),Y+y*(1+.02*cos(u*2.6+i))]),824,2);fill(O1,LQ.oil.d);G(()=>{ctx.translate(0,-9);fill(O1,LQ.oil.c)});
   const arcs=[];for(let j=0;j<5;j++){const a0=j*1.26+u*.35,r=R*(.5+.075*j);arcs.push([0,1,2,3].map(k=>[X+cos(a0+k*.16)*r,Y+sin(a0+k*.16)*r]))}ink(many(arcs,825,1.5),15,LQ.oil.h);
   // free little bubbles
   const fz=[];for(let j=0;j<34;j++){const a=j*2.4,r=R*.82*sqrt(hash(j,2)),q=(u*(1.6+hash(j,3))+hash(j,4))%1;fz.push([X+cos(a)*r,Y+sin(a)*r,4+13*q])}ink(dots(fz),5,LQ.oil.h);
   const pos=n===1?[[0,0]]:n<=4?[[-215,-200],[215,-180],[-205,215],[220,225]]:[[-225,-215],[215,-235],[0,10],[-230,230],[225,220],[10,-330]],rr=n===1?(ps[0]==='friedfish'||ps[0]==='chicken'?290:330):n<=4?206:168;
   const draws=[];for(let j=0;j<n;j++){const p=ps[j%ps.length],t0=ti[j],q=u-t0;if(q<-.24)continue;const[ox,oy]=pos[j];let x=X+ox,y=Y+oy,s=1,ro=hash(j,9)*(n===1?.3:1.6)-.5,sy=1,br,lift=0;
    if(q<0){const e=-q/.24;lift=e;s=1+e*1.1;y-=e*420}
    const f0=FLIP[0]+j*.02,f1=FLIP[1]+j*.02;br=.34*es(u,t0+.2,f0);if(!fl)br=es(u,t0+.3,2.6);
    if(fl&&u>f0&&u<f1){const e=(u-f0)/(f1-f0);lift=sin(e*PI);s=1+.62*lift;sy=cos(e*PI*(j%2?3:1));if(e>.5)br=.95;ro+=e*.9;y-=lift*130;if(abs(sy)<.07)sy=.07;sy=abs(sy)}
    else if(fl&&u>=f1){br=.9+.1*es(u,f1,3.2);ro+=.9;const H=hit(u,f1,20,6);s=1+.1*H}
    if(lift<=0)s*=1+.012*sin(u*26+j*2);x+=lift<=0?sin(u*31+j)*2.5:0;draws.push([lift,j,p,x,y,s,ro,sy,br])}
   draws.sort((a,c)=>a[0]-c[0]);
   for(const[lift,j,p,x,y,s,ro,sy,br]of draws){if(lift>0)shadow(x+lift*80,y+lift*170,rr*.9,rr*.8,.22*(1-lift*.5));else{const z=[],g=[];for(let k=0;k<22;k++){const a=k/22*TAU+j,q=((u*(2.6+hash(k,j))+hash(k,j+5))%1),ex=p==='friedfish'?1.25:1,ey=p==='friedfish'?.5:p==='sausage'?.42:p==='potato'?.62:.98,c=cos(ro),s1=sin(ro),px=cos(a)*rr*ex*(1.0+q*.1),py=sin(a)*rr*ey*(1.0+q*.14);(k%2?z:g).push([x+px*c-py*s1,y+px*s1+py*c,(8+20*hash(k,3))*q+3])}const A=dots(z),Bz=dots(g);fill(A,LQ.oil.h);ink(A,5,'#D99A1E');fill(Bz,'#FFF8D8');ink(Bz,5,'#D99A1E')}
    at(x,y,()=>piece(p,rr,j*5+2,br),ro,s,s*sy)}
   // spitting oil
   for(let j=0;j<9;j++){const t0=ti[0]+j*.33;burst(u,t0,X+(hash(j,3)-.5)*620,Y+(hash(j,4)-.5)*620,{n:4,v:900,as:6.2,c:[LQ.oil.c,LQ.oil.h],r:15,id:j*11,life:.7,g:2200})}
   ti.forEach((t,j)=>{burst(u,t,X+pos[j][0],Y+pos[j][1],{n:n===1?20:8,v:1250,as:6.2,c:[LQ.oil.c,LQ.oil.h],r:19,id:j*17+60,life:.8,g:2400,w:rr});whack(X+pos[j][0],Y+pos[j][1],u,t,rr*1.1,rr*1.7,12,LQ.oil.h,10,.2)});
   if(fl)burst(u,FLIP[1],X,Y,{n:30,v:1500,as:6.2,c:[LQ.oil.c,LQ.oil.h],r:20,id:160,life:1,g:2300,w:R});
   steam(X,Y-40,u,u>.4?5:0,{h:640,dx:200,a:.46*cl((u-.4)*2),l:300,w:64});
   glint(X-150,Y-200,120,u,2.75,.5)
  },0,sh)}};

/* ---------- BOIL ---------- */
const POPS=[.98,1.36,1.7,2.04,2.4,2.74];
ops.boil={dur:3.1,cues:st=>{const n=cl(arr(st.p).length*2,3,6),r=[[.1,'boil',1]];if(arr(st.p).length&&!['soup','borscht'].includes(arr(st.p)[0]))for(let j=0;j<n;j++)r.push([+(.3+j*.14).toFixed(2),'splash',j?.35:.6]);POPS.forEach((t,k)=>r.push([t,'bubble',.5+.1*(k%2)]));r.push([1.6,'boil',.9]);return r},
 draw(st,u,d,ep){const ps=arr(st.p),sp=ps[0]==='soup'||ps[0]==='borscht',L=ps.includes('borscht')?LQ.borscht:ps.includes('soup')?LQ.soup:ps[0]==='tea'?LQ.tea:LQ.water,b=back(ep),v=VS.pot;
  const items=sp?(ps[0]==='borscht'?['cabbage','potato','carrot','potato','cabbage']:['carrot','potato','onion','carrot','potato']):Array.from({length:cl(ps.length*2,3,6)},(_,j)=>ps[j%ps.length]);
  cam(lerp(1.0,1.34,es(u,.2,1.5))+.1*seg(u,1.5,d),540,lerp(860,720,es(u,.1,1.5)),()=>{rays(540,640,14,u*.05,b[1]);fill(O([[-300,1080],[1400,1080],[1400,2100],[-300,2100]],830),b[2]);ink(K([[-300,1080],[1400,1080]],831),8);
   G(()=>{ctx.translate(540,1230);for(let j=0;j<9;j++){const x=-400+j*100,h=70+26*sin(u*17+j*2.1);S(B([[x-36,30],[x-30,-h*.3],[x+10*sin(u*13+j),-h],[x+32,-h*.3],[x+36,30]],832+j,2),j%2?'#8FD4F0':'#5FA8D8',0)}});
   G(()=>{ctx.translate(0,sin(u*31)*2.5);vessel('pot');
    const[cx,cy,rx,ry]=surface('pot',L,.97,u,(rx,ry)=>{
     // rolling currents
     const cu=[];for(let j=0;j<4;j++){const q=((u*.8+j/4)%1);cu.push([q*.9+.06,1-q])}for(const[r,a]of cu)G(()=>{ctx.globalAlpha=a*.9;ink(E(0,0,rx*r,ry*r,833,3),9,L.h)});
     const all=[];items.forEach((p,j)=>{const t0=sp?-9:.3+j*.14,q=u-t0,a=j/items.length*TAU+.5,R0=items.length===1?0:.5,x=cos(a+u*.14)*rx*R0,y=sin(a+u*.14)*ry*(R0+.02)+8;all.push([y,()=>{if(q<0)return;const bb=sin(u*5.2+j*1.9)*13+26*hit(u,t0,9,2.4);const r=p==='pasta'?150:126;at(x,y+bb-14,()=>{piece(p,r,j*4+1,0);},sin(u*3+j)*.22+j*.4,1,.8);G(()=>{ctx.globalAlpha=.72;fill(B([[x-r*1.3,y+46],[x-r*.5,y+58+5*sin(u*9+j)],[x+r*.5,y+53-5*sin(u*9+j)],[x+r*1.3,y+46],[x+r*1.1,y+r*1.1],[x-r*1.1,y+r*1.1]],834+j),L.c)});ink(K([[x-r*1.1,y+47],[x-r*.4,y+62+5*sin(u*9+j)],[x+r*.4,y+57-5*sin(u*9+j)],[x+r*1.1,y+47]],844+j),8,L.h)}])});
     // bubbles: many small, a few huge
     for(let j=0;j<20;j++){const per=.55+.5*hash(j,2),q=((u/per+hash(j,3))%1),kk=floor(u/per+hash(j,3)),a=hash(j+kk*3,4)*TAU,r=sqrt(hash(j+kk*3,5))*.86,x=cos(a)*rx*r,y=sin(a)*ry*r,R=(20+34*hash(j,6))*sqrt(q);all.push([y,()=>{if(q<.88)at(x,y,()=>{const P=oval(0,-R*.36,R,R*.86);fill(P,mixc(L.c,L.h,.55));ink(P,6,mixc(L.d,C.ink,.3));ink(K([[-R*.5,-R*.5],[-R*.2,-R*.84]],0,.2),6,'#FFFFFF')});else ring3(x,y,R*1.5,.36,L.h,6)}])}
     POPS.forEach((t,k)=>{const q=seg(u,t-.5,t),x=(hash(k,11)-.5)*rx*1.1,y=(hash(k,12)-.3)*ry*.9;if(q>0&&q<1){const R=122*sqrt(q)*(1+.04*sin(u*40));all.push([y+20,()=>{const P=oval(x,y-R*.4,R,R*.88);fill(P,mixc(L.c,L.h,.5));ink(P,9,mixc(L.d,C.ink,.45));ink(K([[x-R*.62,y-R*.42],[x-R*.44,y-R*.82],[x-R*.12,y-R*1.02]],0,.4),13,'#FFFFFF');fill(oval(x+R*.5,y-R*.1,R*.12,R*.08),'#FFFFFF')}])}else{const z=seg(u,t,t+.3);if(z>0&&z<1)all.push([y,()=>G(()=>{ctx.globalAlpha=1-z;ring3(x,y,120+z*90,.36,L.h,10)})])}});
     all.sort((p,q)=>p[0]-q[0]).forEach(q=>q[1]())});
    POPS.forEach((t,k)=>burst(u,t,cx+(hash(k,11)-.5)*rx*1.1,cy+(hash(k,12)-.3)*ry*.9-60,{n:9,v:900,as:2.2,c:[L.c,L.h],r:16,w:120,id:k*23+3,life:.8}));
    if(!sp)items.forEach((p,j)=>{const t0=.3+j*.14,q=seg(u,t0-.3,t0),a=j/items.length*TAU+.5,x=cx+cos(a)*rx*.5,y=cy+sin(a)*ry*.5;if(q>0&&q<1)at(x,lerp(-300,y,q*q),()=>piece(p,126,j*4+1,0),q*3+j);burst(u,t0,x,y,{n:9,v:980,as:1.7,c:[L.c,L.h],r:17,id:j*19+7,life:.8,w:120})});
    vesselRim('pot')});
   steam(540,560,u+3,5,{h:620,dx:210,a:.5,l:290,w:70});
  },0,[sin(u*47)*1.6,0])}};
/* ---------- BAKE ---------- */
ops.bake={dur:3.2,cues:()=>[[.12,'sizzle',.35],[.7,'bubble',.45],[1.2,'bubble',.45],[1.7,'bubble',.45],[2.15,'bubble',.4],[2.5,'oven_ding',1.15],[2.6,'sizzle_burst',.45]],
 draw(st,u,d,ep){const n=arr(st.p)[0]||'pie',q=es(u,.2,2.4,'s'),dg=2.5,done=u>=dg,b=back(ep);
  const rise=lerp(.5,1.0,es(u,.35,2.2,'s')),pulse2=.5+.5*sin(u*9);
  cam(lerp(1.0,1.1,es(u,0,2.3))+.14*es(u,dg,dg+.35,'b'),540,lerp(700,750,es(u,.5,dg)),()=>{
   ctx.fillStyle='#EFE3C6';ctx.fillRect(-300,-300,1700,2200);fill(O([[-300,-300],[1400,-300],[1400,196],[-300,196]],850),C.tealL);ink(K([[-300,196],[1400,196]],851),10);
   // dials: a clock whose hand races, two knobs
   at(540,64,()=>{S(E(0,0,96,96,852),C.cream,10);ink(many(radial(12,1,0,(x,y)=>[[x*76,y*76],[x*86,y*86]]),853,.2),6);const a=min(u,dg)/dg*TAU*3-PI/2;ink(K([[0,0],[cos(a)*70,sin(a)*70]],854,.2),11,C.tom);const h=min(u,dg)/dg*TAU*.25-PI/2;ink(K([[0,0],[cos(h)*44,sin(h)*44]],855,.2),12);fill(circ(0,0,12),C.ink)},done&&u<dg+.5?sin(u*70)*.08:0);
   for(const s of[-1,1])at(540+s*300,70,()=>{S(E(0,0,62,62,856),C.yel,10);S(rr(-13,-58,26,78,12),C.tom,8)},s*.5+u*.0);
   const w=[60,262,960,900];S(rr(w[0]-46,w[1]-46,w[2]+92,w[3]+92,70),C.tom,11);const W=rr(w[0],w[1],w[2],w[3],46);fill(W,'#4A1812');
   G(()=>{ctx.clip(W);fill(rr(w[0]+50,w[1]+40,w[2]-100,w[3]-120,30),'#6E2413');
    // glow
    fill(E(540,1150,620,300+26*pulse2,857,4),'#B5401A');fill(E(540,1170,500,210+22*pulse2,858,4),'#E8702A');fill(E(540,1185,380,120+16*pulse2,859,4),'#FFB23E');
    ink(K(Array.from({length:17},(_,i)=>[70+i*59,1110+(i%2?34:-34)]),860,1.4),34,C.ink);ink(K(Array.from({length:17},(_,i)=>[70+i*59,1110+(i%2?34:-34)]),860,1.4),20,pulse2>.4?'#FFD257':'#FFB23E');
    ink(many([0,1,2,3].map(i=>[[60,330+i*70],[1020,330+i*70]]),861,.8),6,'#3A120E');
    // tray
    S(rr(130,958,820,44,18),'#59637E',9);ink(many([[[0,1010],[1080,1010]]],862),12,'#3A4258');
    // the food: pale and flat -> tall and golden
    const sz=propSize(n,720,560),breathe=1+.018*sin(u*11)*(u<dg),jump=done?hit(u,dg+.06,20,6):0;
    const c=scratch(0,()=>{G(()=>{prop(n,720,560)});const raw=1-es(u,.5,2.3,'s');if(raw>.01)tintOver('#FFF3D6',raw*.72);else if(u<dg)tintOver('#FFF3D6',.01);ctx.globalCompositeOperation='source-atop';ctx.fillStyle=alpha('#FF8A2A',.16+.1*pulse2);ctx.fillRect(-540,-170,1080,260);ctx.globalCompositeOperation='source-over'});
    at(540,962,()=>stamp(c),0,(1.1-.1*rise)*(2-breathe)*(1+.12*jump),rise*breathe*(1-.14*jump));
    // rising heat
    for(let j=0;j<6;j++){const z=((u*.9+j/6)%1);G(()=>{ctx.globalAlpha=.3*sin(z*PI);const x=160+j*152;ink(K([[x,920-z*520],[x+22*sin(u*4+j),860-z*520],[x-22*sin(u*4+j),800-z*520],[x,740-z*520]],863+j),20,'#FFB23E')})}
    if(done){const z=es(u,dg,dg+.5);G(()=>{ctx.globalAlpha=.5*(1-z)+.12;fill(W,'#FFF1B8')})}
    G(()=>{ctx.globalAlpha=.13;fill(O([[140,250],[330,250],[60,820],[-60,760]],864),'#FFFFFF');fill(O([[390,250],[440,250],[60,1100],[10,1100]],865),'#FFFFFF')})});
   G(()=>{ctx.translate(5,-4);ink(W,11)});
   const H=K([[170,1256],[910,1256]],866);ink(H,66);ink(H,46,STM);hi([[190,1246],[700,1246]],12,'#FFFFFF');
   if(done){whack(540,700,u,dg,480,720,16,WH,18,.3);whack(540,64,u,dg,110,190,12,C.yel,12,.3);glint(540-sz0(n)*.3,620,130,u,dg+.1,.5);glint(540+sz0(n)*.32,760,90,u,dg+.28,.4);steam(540,700,u,4,{h:500,dx:210,a:.55*cl((u-dg)*4),l:280,w:70})}
  },0,shk(u,[{t:dg,a:1.1}],12))}};
const sz0=n=>propSize(n,720,560)[0];

/* ---------- MIX ---------- */
ops.mix={dur:3.0,cues:st=>{const p=arr(st.p).length;return p?[[.15,'thud_soft',.5],[.45,'rustle',.8],[.95,'crunch',.3],[1.3,'rustle',.8],[1.9,'crunch',.3],[2.15,'rustle',.7],[2.75,'clink',.5]]:[[.25,'whisk',1],[1.1,'whisk',1],[1.95,'whisk',.9],[2.8,'clink',.7]]},
 draw(st,u,d,ep){const ps=arr(st.p),L=ps.length?LQ.sourcream:lq(st.what||'batter'),b=back(ep),X=540,Y=715,R=530;
  // angle of the whisk: starts slowly, whirls, then taps the rim
  const spd=t=>7.6*(t+Math.exp(-3*t)/3-1/3),end=2.62,uu=min(u,end),a=spd(uu)+.4,lift=es(u,end,end+.18),r0=R*.47+18*sin(u*3);
  const wx=X+cos(a)*r0*(1-lift)+lift*330,wy=Y+sin(a)*r0*(1-lift)-lift*330-bump(u,end+.02,end+.18)*60;
  cam(push(u,d,1.04,1.16),540,712,()=>{rays(X,Y,18,u*.05,b[1],1500);fill(circ(X+26,Y+44,R+6),alpha(C.ink,.26));
   S(E(X,Y,R,R,870,1.4),C.cream,11);const t=[];for(let i=0;i<24;i++){const q=i/24*TAU;t.push([X+cos(q)*R*.935,Y+sin(q)*R*.935,i%2?15:9])}fill(dots(t),C.tom);ink(circ(X,Y,R*.985),5,C.tealL);S(circ(X,Y,R*.875),mixc(L.d,C.ink,.12),9,3,-2);
   const I=B(radial(18,R*.86,0,(x,y,q,i)=>[X+x*(1+.015*sin(u*8+i*1.7)),Y+y*(1+.015*cos(u*7+i))]),871,2);fill(I,L.c);
   G(()=>{ctx.clip(I);
    if(!ps.length){const k=1-es(u,.6,2.4,'s'),arm=(n0,ph,w,c,tw)=>{const p=new Path2D();for(let j=0;j<n0;j++){const l=[],r=[];for(let i=0;i<=11;i++){const q=i/11,rr=R*(.06+.84*q),ang=ph+j/n0*TAU+a*.62-q*(2.2+tw),ww=w*rr/R*(1.2-q*.5);l.push([X+cos(ang)*rr-sin(ang)*ww,Y+sin(ang)*rr+cos(ang)*ww]);r.unshift([X+cos(ang)*rr+sin(ang)*ww,Y+sin(ang)*rr-cos(ang)*ww])}p.addPath(B([...l,...r],872+j,1.2))}fill(p,c)};
      const odd=st.what==='milk'||st.what==='batter'||st.what==='sourcream'||st.what==='kefir'?C.yel:st.what==='chocolate'?WH:WH;
      arm(3,0,120,mixc(L.c,L.d,.55),1.2);arm(3,1.0,96*(.35+.65*k),mixc(L.c,odd,k*.95),1.2);arm(3,1.9,44,L.h,1.2);
      for(let j=0;j<5;j++){const rr=R*(.2+.13*j),s=a*.9-j*.8;ink(K([0,1,2,3,4].map(i=>[X+cos(s-i*.22)*rr,Y+sin(s-i*.22)*rr]),880+j),11-j,j%2?L.d:L.h)}}
    else{fill(circ(X,Y,R*.86),mixc('#EAF3C2',C.cream,.4));const N=26,D=[];for(let j=0;j<N;j++){const rr=R*(.14+.62*sqrt(hash(j,2))),near=sin(a*1.0+j),ang=hash(j,3)*TAU+a*(.28+.2*hash(j,4))+.1*near,p=ps[j%ps.length],dx=X+cos(ang)*rr-wx,dy=Y+sin(ang)*rr-wy,dst=Math.hypot(dx,dy),pu=max(0,1-dst/230)*(1-lift);D.push([hash(j,5)+pu,p,X+cos(ang)*rr+dx/(dst+1)*pu*90,Y+sin(ang)*rr+dy/(dst+1)*pu*90-pu*50,ang*2+u*2*pu,1+.3*pu,j])}D.sort((p,q)=>p[0]-q[0]);for(const[,p,x,y,r,s,j]of D)at(x,y,()=>piece(p,94,j+3,0),r,s,s*(.9-.25*hash(j,6)));
      if(u>.5)for(let j=0;j<7;j++){const q=j/7*TAU+a*.3,rr=R*(.25+.4*hash(j,8));S(E(X+cos(q)*rr,Y+sin(q)*rr,26+20*hash(j,9),20+14*hash(j,9),890+j),WH,6,2,-2)}}});
   ink(I,7,mixc(L.d,C.ink,.5));hi([[X-R*.66,Y-R*.46],[X-R*.44,Y-R*.67]],18,'#FFFFFF');
   // wake and splashes
   if(u<end&&!ps.length){ink(K([0,1,2,3,4,5].map(i=>[X+cos(a-.28-i*.13)*(r0+i*9),Y+sin(a-.28-i*.13)*(r0+i*9)]),900),16,L.h);ink(K([0,1,2,3,4].map(i=>[X+cos(a-.3-i*.13)*(r0-70-i*5),Y+sin(a-.3-i*.13)*(r0-70-i*5)]),901),11,L.d);
    for(let j=0;j<9;j++){const t0=.5+j*.24,q=spd(t0)+.4;burst(u,t0,X+cos(q)*r0,Y+sin(q)*r0,{n:4,v:820,as:6.2,c:[L.c,L.h],r:15,id:j*7+2,life:.6,g:1900})}}
   // whisk or spoon, handle towards the upper right
   at(wx,wy,()=>{const z=-.62+.16*cos(a);ctx.rotate(z+PI/2);shadow(30,40,90,70,.2);
     if(ps.length){S(E(0,0,86,112,902),C.crust,10);fill(E(4,8,60,82,903),C.wood);const h=K([[0,-104],[6,-420],[16,-900]],904);ink(h,58);ink(h,40,C.crust);limb(ep.star||'boris',40,-1250,12,-640,140,{plain:1})}
     else{const loops=[112,74,30].map(w=>[[0,-250],[-w,-120],[-w*.86,20],[0,86],[w*.86,20],[w,-120],[0,-250]]);const p=many(loops,905,1);ink(p,20);ink(p,10,ST);S(rr(-34,-330,68,96,20),STD,9);const h=K([[0,-320],[4,-560],[10,-900]],906);ink(h,78);ink(h,58,C.tom);hi([[-12,-360],[-8,-520]],10,'#FF9A86');limb(ep.star||'boris',40,-1250,8,-640,140,{plain:1})}});
   if(lift>=1)glint(X-120,Y-160,130,u,2.78,.5)
  },0,shk(u,[{t:end+.18,a:.8}],10))}};

/* ---------- SPREAD ---------- */
const polyAt=(P,q)=>{const f=cl(q)*(P.length-1),i=min(P.length-2,floor(f)),k=f-i;return[lerp(P[i][0],P[i+1][0],k),lerp(P[i][1],P[i+1][1],k)]};
const smooth=(pts,m=12)=>{const r=[],n=pts.length;for(let i=0;i<n-1;i++){const a=pts[max(0,i-1)],b=pts[i],c=pts[i+1],e=pts[min(n-1,i+2)];for(let j=0;j<m;j++){const t=j/m,t2=t*t,t3=t2*t;r.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-e[k])*t2+(3*b[k]-a[k]-3*c[k]+e[k])*t3)))}}r.push(pts[n-1]);return r};
const trim=(P,q)=>{const f=cl(q)*(P.length-1),i=floor(f),r=P.slice(0,i+1);r.push(polyAt(P,q));return r};
const offs=(P,o,wob=0)=>P.map((p,i)=>{const a=P[max(0,i-1)],b=P[min(P.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,w=o+wob*sin(i*1.1);return[p[0]-dy/l*w,p[1]+dx/l*w]});
const line=P=>{const p=new Path2D();P.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));return p};
const SPT=[[.42,.95],[1.08,1.6],[1.73,2.25]];
ops.spread={dur:3.0,cues:()=>[[.16,'squish',.8],[.44,'spread',1],[1.1,'spread',1],[1.75,'spread',1.1],[2.62,'sparkle',.4]],
 draw(st,u,d,ep){const n=st.on||'bread',L=lq(st.with||st.what||'butter'),b=back(ep,bgOf(ep)),R=500,Z=smooth([[-292,-262],[-60,-322],[250,-262],[300,-140],[0,-118],[-286,-60],[-296,66],[0,52],[290,92],[300,222],[20,212],[-262,262],[-230,352],[60,338],[270,330]],7);
  const pr=SPT.reduce((a,[p,q],i)=>a+es(u,p,q,'s')*[.33,.36,.31][i],0),hd=polyAt(Z,pr),nx=polyAt(Z,min(1,pr+.02)),pv=polyAt(Z,max(0,pr-.02)),dir=Math.atan2(nx[1]-pv[1],nx[0]-pv[0]),mv=SPT.some(([p,q])=>u>p&&u<q);
  cam(lerp(1.24,1.06,es(u,.2,1.0))+.1*es(u,2.2,d),lerp(400,540,es(u,.3,1.2)),lerp(560,720,es(u,.3,1.5)),()=>{board(n,-400,1500);
   at(540,730,()=>{shadow(30,50,R*1.02,R*.96,.25);
    const topF=()=>n==='bread'?face('bread',R,7):PIECE[n]?piece(n,R*.94,7,.85):n==='cake'?(S(E(0,0,R*.96,R*.94,911),WH,11),ink(circ(0,0,R*.82),9,'#E9DCBF')):face(n,R*.94,7);
    G(()=>{ctx.translate(0,34);if(n==='bread')S(B([[-.8,.86],[-.83,-.1],[-1,-.42],[-.78,-.84],[-.34,-.96],[.3,-.96],[.78,-.84],[1,-.42],[.83,-.1],[.8,.86],[0,.9]].map(v=>[v[0]*R,v[1]*R]),7,1),C.wood,10);else S(E(0,0,R*.95,R*.94,912),fd(n).d,10)});topF();
    const drp=u>=.16,H=hit(u,.16,20,6);
    if(drp){ctx.lineCap=ctx.lineJoin='round';const Q=trim(Z,pr),w=196;
     if(pr>0){const p=line(Q);G(()=>{ctx.translate(5,-4);ink(p,w+20)});ink(p,w,L.c);ink(line(offs(Q,66,7)),34,L.d);ink(line(offs(Q,22,6)),12,L.d);ink(line(offs(Q,-22,7)),13,mixc(L.c,L.h,.6));ink(line(offs(Q,-62,6)),22,L.h)}
     // the rolling wave in front of the blade, shrinking as it is used up
     const k=lerp(1.25,.62,pr)*(u<.42?EZ.b(seg(u,.1,.3)):1),sq=mv?1.14:1;at(hd[0],hd[1],()=>{S(B([[-60,-112],[34,-118],[92,-60],[104,10],[78,84],[10,120],[-62,108],[-40,0]],913,2.4),L.c,10);fill(B([[20,84],[74,50],[92,0],[70,84],[10,116]],914),L.d);hi([[6,-84],[54,-54],[66,-8]],20,L.h);ink(K([[-20,-64],[16,-20],[8,44]],915),9,L.d)},pr>0?dir:-.3,k*(1+.2*H),k*sq*(1-.26*H))}
    // knife blade lies across the stroke
    const inn=es(u,.2,.42),out=es(u,2.3,2.7,'i');at(hd[0]-cos(dir)*26+(1-inn)*700+out*700,hd[1]-sin(dir)*26-(1-inn)*500-out*700,()=>{const bl=B([[-116,20],[-104,-26],[0,-40],[300,-34],[420,-24],[420,24],[300,36],[0,42]],916);G(()=>{ctx.translate(14,26);fill(bl,alpha(C.ink,.2))});cut(bl,ST,()=>{fill(O([[-120,10],[430,4],[430,50],[-120,50]],917),STM);hi([[-60,-20],[200,-18]],12,'#FFFFFF');if(drp&&pr>0)fill(B([[-130,10],[-60,-8],[40,10],[120,2],[170,24],[120,60],[-130,60]],918,2),L.c)},10);S(B([[410,-34],[560,-48],[800,-44],[800,44],[560,46],[410,34]],919),C.tomD,10);fill(dots([[500,0,11],[700,0,11]]),C.yel);limb(ep.star||'boris',1200,60,690,0,128,{plain:1})},-.5+.1*sin(dir));
    if(u>2.3){glint(-190,-200,150,u,2.5,.5);glint(210,130,100,u,2.66,.4)}
   });
   burst(u,.16,300,470,{n:9,v:700,as:3,c:[L.c,L.h],r:17,id:5,life:1.2})
  },0,shk(u,[{t:.16,a:.6}],10))}};

/* ---------- STACK ---------- */
const stN=st=>arr(st.p).length,stGap=st=>stN(st)>6?.34:.42,stT=(st,k)=>+(.34+k*stGap(st)).toFixed(3),stEnd=st=>stT(st,stN(st)-1);
ops.stack={dur:st=>+(stEnd(st)+1.75).toFixed(2),cues:st=>{const r=[];arr(st.p).forEach((n,k)=>{const[s,g]=landSnd(n);r.push([stT(st,k),s,g]);if(k&&s!=='thud_soft')r.push([stT(st,k),'thud_soft',.4])});const e=stEnd(st);r.push([+(e+.42).toFixed(2),'crunch',.4],[+(e+.6).toFixed(2),'stretch',.35],[+(e+.95).toFixed(2),'sparkle',.6]);return r},
 draw(st,u,d,ep){const p=arr(st.p),n=p.length,b=back(ep),yb=1170,hs=p.map((x,i)=>i===n-1&&i>0&&x==='bread'?150:layH(x)),ts=p.map((_,k)=>stT(st,k)),e=ts[n-1],W=1.22;
  let acc=0;const base=hs.map(h=>{const a=acc;acc+=h;return a}),H=acc*W;
  let hNow=0;hs.forEach((h,k)=>{hNow+=h*W*es(u,ts[k]-.1,ts[k]+.3)});
  const out=es(u,e+.15,e+.85,'s'),zOut=min(1.08,1150/(H+260)),zIn=1.16,fyIn=min(800,yb-hNow+330),fyOut=yb+40-(H+120)/2+10;
  const z=lerp(zIn,zOut,out)+.05*es(u,e+.9,d),fy=lerp(fyIn,fyOut,out);
  const wob=sin((u-e)*4.6)*.05*(u>e?Math.exp(-(u-e)*.7):0)*min(1.6,n/5)+.012*sin(u*3)+ts.reduce((a,t,k)=>a+(u>t?.018*(k%2?1:-1)*hit(u,t,11,5):0),0);
  cam(z,540,fy,()=>{rays(540,yb-H*.55,16,u*.07,b[1],2600);fill(O([[-700,1040],[1800,1040],[1800,2300],[-700,2300]],920),b[2]);ink(K([[-700,1040],[1800,1040]],921),9);
   at(540,yb+34,()=>plate3(1060,{rot:u*.1}));
   at(540,yb-8,()=>{ctx.scale(W,W);
    const lst=p.map((_,k)=>k).filter(k=>u>=ts[k]-.3);
    for(const k of lst){const t=ts[k],q=base[k]/max(1,acc);let y=-base[k],sx=1,sy=1,r=0,x=0;
     if(u<t){const v=(u-t+.3)/.3;y-=980*(1-v*v);sy=1.22;sx=.9;r=(k%2?1:-1)*.16*(1-v);x=(k%2?1:-1)*40*(1-v)}
     else{let s=.34*hit(u,t,20,7);for(let j=k+1;j<n;j++)if(u>=ts[j])s+=.16*hit(u,ts[j],20,7)*Math.exp(-(j-k-1)*.45);sy=1-s;sx=1+s*.34;
      // what is above sinks with the squash below
      for(let j=0;j<k;j++){let s2=0;for(let m=max(j+1,k);m<n;m++)if(u>=ts[m])s2+=.16*hit(u,ts[m],20,7)*Math.exp(-(m-j-1)*.45);y+=hs[j]*s2}}
     G(()=>{ctx.translate(x+(u>=t?wob*pow(q,1.3)*640*.9:0),y);ctx.rotate(r+(u>=t?wob*q*.5:0));ctx.scale(sx,sy);layer(p[k],640*(1+.03*sin(k*2.1)),k*1.3+.3+u*.05,200+k*17,{top:k===n-1&&k>0})});
     if(u>=t)G(()=>{const f=fd(p[k]),c=f.dry?[f.f,f.s]:[f.j,f.s];for(const s of[-1,1])burst(u,t,s*320,-base[k]-6,{n:6,v:640,a0:s>0?-.7:-2.44,as:1.5,c,r:12,kind:f.dry?'crumb':'drop',id:k*20+s*3+6,life:1.1,floor:20,fs:50})})}
    // a skewer with an olive to finish
    if(u>e+.2&&n>2){const t=e+.42,v=seg(u,t-.22,t),y=-acc-70+(1-v*v)*-900+30*hit(u,t,24,8);G(()=>{ctx.translate(wob*640,0);ctx.rotate(wob*.5);ctx.translate(0,y);ink(K([[0,-120],[0,u<t?110:72]],923),13);ink(K([[0,-120],[0,u<t?110:72]],923),5,C.crust);S(E(0,-64,42,46,924),LG,8);fill(circ(0,-46,12),C.tom);S(E(0,-134,34,34,925),C.tom,8);hi([[-18,-76],[-10,-92]],7);hi([[-16,-144],[-6,-154]],6)})}});
   if(u>e+.5){glint(540+300,yb-H*.8,130,u,e+.95,.5);glint(540-330,yb-H*.45,100,u,e+1.15,.5);glint(540+280,yb-H*.2,80,u,e+1.3,.4)}
  },0,shk(u,ts.map((t,k)=>({t,a:.7+.08*k})),11))}};
const api={ops,debug:{FACE,PIECE,LAY,layer,tower}};
api.dur=(st,ep)=>{const o=ops[st.op]||ops.reveal;return typeof o.dur==='function'?o.dur(st,ep||{steps:[st]}):o.dur};
api.cues=(st,ep)=>{const o=ops[st.op]||ops.reveal;return(typeof o.cues==='function'?o.cues(st,ep||{steps:[st]}):o.cues)||[]};
api.draw=(ep,i,u,d)=>{const st=ep.steps[i];if(!st)return;const o=ops[st.op]||ops.reveal,n=api.dur(st,ep);ctx.save();try{if(d&&d<n)u=u*n/d;o.draw(st,max(0,u),max(d||n,n),ep,i)}finally{ctx.restore()}};
return api})();
