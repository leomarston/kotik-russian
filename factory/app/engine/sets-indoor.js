/* Indoor places. Wall y<1040, floor y 1040..1500, feet at y 1180.
   `lamp` = start of the player's night light cone, ~250 above the shade bottom, so that faces at x 160..960 are lit.
   metro and train_inside have `lit:true` (electric light at any hour, no night tint needed) and no `lamp`. */
(()=>{
const X0=-460,X1=1540,Y0=-300,Y1=1500,XW=X1-X0,FL=1040,TAU=6.2832;
// ---------- small tools
const R=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
const ln=(x0,y0,x1,y1,w=5,c=C.ink,id=x0+y0)=>ink(curve([[x0,y0],[(x0+x1)/2,(y0+y1)/2],[x1,y1]],id,.6),w,c);
const box=(x,y,w,h,c,k=6,id=x+y)=>shape(poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],id,.7),c,k);
const quad=(p,c,k=6,id=p[0][0]+p[0][1])=>shape(poly(p,id,.6),c,k);
const dot=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()};
const at=(x,y,f,s=1,r=0)=>G(()=>{ctx.translate(x,y);if(r)ctx.rotate(r);if(s!==1)ctx.scale(s,s);f()});
const dia=(x,y,a,b,c,id=x*3+y)=>fill(poly([[x,y-b],[x+a,y],[x,y+b],[x-a,y]],id,.6),c);
const txt=(s,x,y,px,c=C.ink,f='400 {}px Dela',al='center')=>{ctx.font=f.replace('{}',px);ctx.fillStyle=c;ctx.textAlign=al;ctx.textBaseline='alphabetic';ctx.fillText(s,x,y)};
const HAND='700 {}px Sh';
const grain=(x,y,w,h,a)=>{if(!SPK)return;G(()=>{ctx.globalAlpha=a;ctx.fillStyle=SPK;ctx.fillRect(x,y,w,h)})};
const N=o=>o.time==='night',E=o=>o.time==='evening',S=o=>o.weather==='snow';
// ---------- floor in gentle perspective
const fx=(u,y)=>540+u*(1+(y-FL)*.0012);
const ROW=[0,1,2,3,4,5,6,7].map(n=>FL+(1/(1-n*.06)-1)/.0012);
function boards(c,line,w=140){R(X0,FL,XW,Y1-FL,c);
 for(let i=-10;i<=10;i++){const u=i*w+w/2;ln(fx(u,FL),FL,fx(u,Y1),Y1,5,line,i+50);
  for(let k=0;k<2;k++){const y=FL+40+k*210+hash(i,k+3)*150;ln(fx(u,y),y,fx(u+w,y),y,4,line,i*3+k)}}grain(X0,FL,XW,Y1-FL,.07);ln(X0,FL,X1,FL,7)}
function tiles(c1,c2,w=150,line){R(X0,FL,XW,Y1-FL,c1);
 for(let r=0;r<7;r++)for(let q=-9;q<9;q++)if((r+q)&1){const a=ROW[r],b=ROW[r+1];fill(poly([[fx(q*w,a),a],[fx(q*w+w,a),a],[fx(q*w+w,b),b],[fx(q*w,b),b]],r*20+q,.8),c2)}
 if(line){for(let r=1;r<7;r++)ln(X0,ROW[r],X1,ROW[r],4,line,r);for(let q=-9;q<=9;q++)ln(fx(q*w,FL),FL,fx(q*w,Y1),Y1,4,line,q+70)}
 grain(X0,FL,XW,Y1-FL,.06);ln(X0,FL,X1,FL,7)}
const skirt=(c,h=36)=>{R(X0,FL-h,XW,h,c);ln(X0,FL-h,X1,FL-h,6,C.ink,91)};
// sunlight lying on wall and floor when the weather is sunny, or a low evening glow
function glow(x,y,w,h,o){if(N(o)||(o.weather!=='sun'&&!E(o)))return;G(()=>{ctx.globalAlpha=E(o)?.2:.24;const c=E(o)?'#FFB27A':'#FFF3B8',k=.3,a=(w-16)/2,b=(h-16)/2,q=(u,v)=>[x+u+v*k,y+v];for(const i of[0,a+16])for(const j of[0,b+16])fill(poly([q(i,j),q(i+a,j),q(i+a,j+b),q(i,j+b)],1,0),c)})}
// ---------- what is outside the window
function pal(o){const n=N(o),e=E(o),r=o.weather==='rain',s=S(o);
 return{n,e,s,sky:n?'#2A3C74':e?'#F6B08E':r?'#A9BDC9':s?'#C9E2E8':'#BFE0E6',a:n?'#18234C':e?'#C9828A':r?'#86A2B2':'#8FB7C6',b:n?'#101938':e?'#9C5F74':r?'#68879A':'#6C98AD',
  gr:s?(n?'#93A5D2':e?'#FCE6DC':'#FFFFFF'):n?'#1D4A4C':e?'#A99A5E':'#8CBF8F',tree:n?'#173F45':e?'#7F7A4E':'#5FA27C',cap:n?'#B9C6E8':'#FFFFFF',dome:n?'#2A6C70':C.tealL,
  w:(i,j)=>n?(hash(i,j)>.45?C.yel:'#2B3A6B'):e?(hash(i,j)>.6?'#FFE08A':'#E9B7AC'):'#E6F3F2'}}
function block(p,x,h,w,c,id){R(x,-h,w,h,c);const nx=Math.floor((w-12)/27);for(let i=0;i<nx;i++)for(let j=0;j*35<h-60;j++)R(x+12+i*27,-h+18+j*35,16,19,p.w(i+id*3,j+id));if(p.s)fill(poly([[x-4,-h+3],[x-2,-h-9],[x+w+3,-h-8],[x+w+4,-h+3]],id,1),p.cap)}
const VIEW={
 city(p){block(p,-330,300,104,p.a,1);block(p,-155,230,92,p.a,2);block(p,67,270,112,p.a,3);block(p,222,200,130,p.b,4);block(p,372,290,110,p.a,5);block(p,-480,210,120,p.b,6);
  at(3,-160,()=>{R(-34,-20,68,180,p.b);R(-56,30,112,140,p.b);fill(blob([[-26,-20],[-40,-56],[-16,-88],[0,-122],[16,-88],[40,-56],[26,-20]],201,.3),p.dome);ink(curve([[0,-120],[0,-150]],0,0),4,p.b);ink(curve([[-9,-140],[9,-140]],0,0),4,p.b);if(p.s)fill(blob([[-30,-74],[-16,-88],[0,-122],[14,-92],[4,-84]],9,.3),p.cap)});R(-600,-46,1200,60,p.gr)},
 yard(p){const c=p.n?'#1B2852':p.e?'#D49A8A':'#DCD3B8',d=p.n?'#141D3C':p.e?'#B97B76':'#BDB79F';R(-300,-352,600,352,c);for(let j=0;j<5;j++){R(-300,-352+j*70,600,5,d);for(let i=0;i<9;i++){const x=-286+i*66,y=-334+j*70;R(x,y,34,36,p.w(i,j+3));if(i%3===1){R(x-8,y+28,50,22,[C.tom,C.yel,C.tealL][(i+j)%3]);R(x-8,y+28,50,5,d)}}}
  if(p.s)R(-304,-364,608,14,p.cap);R(-600,-40,1200,60,p.gr);
  ink(curve([[-62,0],[-58,-90],[-66,-190],[-56,-270]],4,.5),13,p.n?'#8E9CC4':'#FFFFFF');for(const k of[40,84,130,176,220])ink(curve([[-66,-k],[-58,-k-2]],k,.4),4,C.ink);
  if(p.s)for(const[a,b]of[[-120,-250],[-10,-262],[-104,-320],[-30,-330]])ink(curve([[-60,-190],[a*.6-24,(b-190)/2],[a,b]],a,.5),5,p.n?'#8E9CC4':'#fff');else{const t=p.n?'#2A6C5A':p.e?'#D9A441':'#7DBE7A';for(const[a,b,q]of[[-100,-250,44],[-24,-262,46],[-62,-312,50]])fill(ell(a,b,q,q*.82,a,1),t)}},
 towers(p){const c=p.n?['#22305E','#18234C','#1D2A56']:p.e?['#C9828A','#9C5F74','#B5717E']:['#8FB7C6','#6C98AD','#A5C6D0'];
  [[-470,230,120,0],[-330,330,86,1],[-232,190,120,2],[-96,390,74,1],[-10,270,96,0],[104,345,82,2],[196,210,110,1],[316,370,80,0],[408,250,110,2]].forEach(([x,h,w,k],i)=>{
   fill(poly(i%3===1?[[x,0],[x+6,-h+30],[x+w-6,-h],[x+w,0]]:i%3===2?[[x,0],[x,-h],[x+w,-h+40],[x+w,0]]:[[x,0],[x,-h],[x+w/2,-h-30],[x+w,-h],[x+w,0]],i,.5),c[k]);
   for(let j=1;j*30<h-30;j++)for(let q=0;q<3;q++)if(p.n||p.e?hash(i*3+q,j)>.4:1)R(x+10+q*(w-20)/3,-h+30+j*30,(w-20)/3-6,12,p.n?(hash(q+i,j)>.4?C.yel:'#4A5F9C'):p.e?'#F3C3A6':'#D6E8EA')});
  if(!p.n)for(const[x,y]of[[-250,-120],[150,-90]])fill(blob([[x-80,y],[x-50,y-26],[x-14,y-40],[x+26,y-30],[x+70,y-18],[x+92,y],[x,y+8]],x,1),p.e?'#FBD3BC':'#F2F8F6')},
 park(p){R(-600,-120,1200,120,p.gr);for(let i=0;i<9;i++){const x=-440+i*104+hash(i,2)*40,h=170+hash(i,5)*130;ink(curve([[x,-70],[x,-h]],i,.5),11,p.n?'#10203A':'#8A6A50');
   if(i%2){for(let k=0;k<3;k++){fill(poly([[x-56+k*12,-96-k*h*.24],[x,-h*.62-k*h*.24],[x+56-k*12,-96-k*h*.24]],i+k,1),k&1?p.tree:(p.n?'#1B4A4C':p.e?'#6F6C48':'#4C9070'));if(p.s)fill(poly([[x-16,-h*.5-k*h*.24],[x,-h*.62-k*h*.24],[x+18,-h*.5-k*h*.24]],i,1),p.cap)}}
   else{fill(ell(x,-h,60,56,i,1.5),p.s?(p.n?'#7E90C0':'#E9F3F3'):p.e?'#D9A441':p.n?'#1F5350':'#7DBE7A')}}
  for(let x=-600;x<600;x+=34)R(x,-92,10,62,p.n?'#4A5F9C':p.e?'#FBE0C8':'#FBF0D9');R(-600,-76,1200,9,p.n?'#4A5F9C':p.e?'#FBE0C8':'#FBF0D9')},
 street(p){const k=p.n?['#2B3A6B','#223061','#2F3F72']:p.e?['#E39A86','#D4837C','#E8AE8A']:['#F0C08A','#E9A88F','#CFE0C0'];[[-520,300,250,0],[-270,350,230,1],[-40,310,250,2],[210,360,250,1],[460,300,200,0]].forEach(([x,h,w,c],i)=>{R(x,-h,w,h,k[c]);R(x-6,-h-10,w+12,14,p.s?p.cap:p.n?'#18234C':'#FBF0D9');
   for(let q=0;q<3;q++)for(let j=0;j<3;j++){const X=x+26+q*(w-30)/3,Y=-h+36+j*88;const A=new Path2D();A.moveTo(X,Y+52);A.lineTo(X,Y+16);A.quadraticCurveTo(X+18,Y-14,X+36,Y+16);A.lineTo(X+36,Y+52);A.closePath();fill(A,p.w(i*3+q,j));R(X-5,Y+52,46,6,p.n?'#18234C':'#FBF0D9')}});
  R(-700,-44,1400,60,p.s?p.gr:p.n?'#1B2548':'#A9B4BE');
  ctx.translate(72,-64);ink(curve([[-70,60],[-70,-210]],3,.4),9,p.n?'#0C1430':C.ink);ink(curve([[-92,-206],[-48,-206]],3,.2),7,p.n?'#0C1430':C.ink);fill(poly([[-92,-210],[-82,-262],[-58,-262],[-48,-210]],3,.3),p.n||p.e?'#FFE79A':'#FBF0D9');ink(poly([[-92,-210],[-82,-262],[-58,-262],[-48,-210]],3,.3),4)}};
function outside(P,x,y,w,h,o,kind){const p=pal(o);G(()=>{ctx.clip(P);R(x-4,y-4,w+8,h+8,p.sky);const s=h/460;
 if(p.n){fill(ell(x+w*.24,y+h*.19,30*s,30*s,200,.4),C.yel);dot(x+w*.24+13*s,y+h*.19-8*s,25*s,p.sky);for(let i=0;i<14;i++)dot(x+hash(i,81)*w,y+hash(i,82)*h*.5,1.6+hash(i,3)*1.6,'#E8E4C8')}
 else if(o.weather!=='rain')fill(ell(x+w*.23,y+h*(p.e?.34:.2),30*s,30*s,200,.4),o.weather==='sun'?C.yel:C.tom);
 if(!p.n&&o.weather!=='sun'){const c=p.e?'#FBD3BC':o.weather==='rain'?'#8FA5B4':'#EAF5F4';for(const[a,b]of[[.72,.13],[.4,.07]])fill(blob([[-60,0],[-34,-20],[-4,-28],[30,-20],[62,0],[0,6]].map(q=>[x+w*a+q[0]*s,y+h*b+q[1]*s+20*s]),a*9,.8),c)}
 ctx.translate(x+w/2,y+h);ctx.scale(s,s);VIEW[kind](p)})}
// ---------- window: frame, sill, bars; returns nothing, `glass()` gives the cached clip for live weather
const archP=(x,y,w,h,k)=>{const P=new Path2D();P.moveTo(x,y+h);P.lineTo(x,y+k);P.quadraticCurveTo(x,y,x+w/2,y);P.quadraticCurveTo(x+w,y,x+w,y+k);P.lineTo(x+w,y+h);P.closePath();return P};
function win(x,y,w,h,o,k){const P=k.arch?archP(x,y,w,h,k.arch):rr(x,y,w,h,6),c=k.frame||C.cream;outside(P,x,y,w,h,o,k.view);
 G(()=>{ctx.strokeStyle=c;ctx.lineWidth=26;ctx.stroke(P);ctx.lineWidth=14;ctx.save();ctx.clip(P);ctx.beginPath();for(const b of k.v||[.5]){ctx.moveTo(x+w*b,y);ctx.lineTo(x+w*b,y+h)}for(const b of k.h||[.33]){ctx.moveTo(x,y+h*b);ctx.lineTo(x+w,y+h*b)}ctx.stroke();ctx.restore();
  ctx.strokeStyle=C.ink;ctx.lineWidth=5;ctx.stroke(k.arch?archP(x-12,y-15,w+26,h+26,k.arch):rr(x-12,y-15,w+26,h+26,6))});
 if(k.sill!==0)quad([[x-30,y+h+12],[x+w+30,y+h+12],[x+w+22,y+h+38],[x-22,y+h+38]],c,6,203)}
function drapes(x,y,w,len,c,cd,wd=96,rod=C.wood){for(const s of[0,1])G(()=>{ctx.translate(s?x+w+26:x-26,y-34);if(s)ctx.scale(-1,1);shape(blob([[-14,0],[wd,0],[wd*.875,len*.33],[wd*.42,len*.62],[wd*.1,len],[-24,len+8],[-20,len*.5]],204+s,.8),c,6);for(const k of[0,1,2])ink(curve([[8+k*wd*.27,16],[4+k*wd*.21,len*.33],[k*wd*.09,len*.62]],206+k,.6),5,cd)});
 ink(curve([[x-70,y-36],[x+w+70,y-36]],208,.5),12,rod);for(const q of[x-74,x+w+74])shape(ell(q,y-36,11,11,q,.3),rod,4)}
// clip = panes between the bars and inside the drapes
function glass(x,y,w,h,k,wd=0,len=0){let P,Q,U;const cut=k.cut;return o=>{if(!S(o)&&o.weather!=='rain')return;if(!P){P=new Path2D();const v=[0,...(k.v||[.5]),1],u=[0,...(k.h||[.33]),1];for(let i=0;i<v.length-1;i++)for(let j=0;j<u.length-1;j++)P.rect(x+v[i]*w+(i?8:14),y+u[j]*h+(j?8:14),(v[i+1]-v[i])*w-(i?16:22)-(i===v.length-2?6:0),(u[j+1]-u[j])*h-(j?16:22)-(j===u.length-2?6:0));
   if(cut)Q=rr(x,y,w,cut-y,0);else if(k.top)Q=rr(x,k.top,w,y+h-k.top,0);else if(k.arch)Q=archP(x+13,y+13,w-26,h-20,k.arch);else if(wd){const a=v=>[[0,1],[.33,.875],[.62,.42],[1,.1]].reduce((r,q,i,A)=>i&&v<=q[0]&&v>A[i-1][0]?lerp(A[i-1][1],q[1],(v-A[i-1][0])/(q[0]-A[i-1][0])):r,v>=1?0:1)*wd-18;const L=[],M=[];for(let i=0;i<=8;i++){const Y=y+h*i/8,e=Math.max(0,a((Y-y+34)/len));L.push([x+e,Y]);M.unshift([x+w-e-4,Y])}Q=poly([...L,...M],1,0)}if(k.no){U=new Path2D();U.rect(x-50,y-50,w+100,h+100);U.rect(...k.no)}}
  G(()=>{ctx.clip(P);if(Q)ctx.clip(Q);if(U)ctx.clip(U,'evenodd');const A=new Path2D();if(S(o)){for(let i=0;i<30;i++){const u=(T*(.07+hash(i,1)*.07)+hash(i,2))%1,r=2.5+hash(i,4)*3.5,X=x+hash(i,3)*w+Math.sin(T+i)*12,Y=y+u*(h+20)-10;A.moveTo(X+r,Y);A.arc(X,Y,r,0,TAU)}fill(A,'#FFFFFF')}
   else{for(let i=0;i<22;i++){const u=(T*(.9+hash(i,1)*.5)+hash(i,2))%1,X=x+hash(i,3)*(w+60)-u*30,Y=y+u*(h+60)-50;A.moveTo(X,Y);A.lineTo(X-8,Y+34)}ink(A,3.5,'#EAF5F4')}})}}
// ---------- furniture of the walls
function dial(x,y,r,c=C.cream){shape(ell(x,y,r,r,30),c,7);for(let k=0;k<12;k++){const a=k/12*TAU;ln(x+Math.cos(a)*r*.72,y+Math.sin(a)*r*.72,x+Math.cos(a)*r*.82,y+Math.sin(a)*r*.82,k%3?3:6)}}
function clockHands(x,y,r,o){const m=(N(o)?23*60+41:E(o)?18*60+52:10*60+9)+T/10,a=m/720*TAU-TAU/4,b=m/60*TAU-TAU/4,s=Math.floor(T)/60*TAU;const h=(q,l,w,c)=>{ctx.beginPath();ctx.moveTo(x-Math.cos(q)*l*.14,y-Math.sin(q)*l*.14);ctx.lineTo(x+Math.cos(q)*l,y+Math.sin(q)*l);ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()};ctx.save();ctx.lineCap='round';h(a,r*.42,r*.12,C.ink);h(b,r*.64,r*.085,C.ink);h(s,r*.66,3,C.tom);ctx.restore();dot(x,y,r*.08,C.ink)}
// hanging lamp, swings from y=-260; k: cone | globe | tulip | school
function pendant(x,o,k,c,len=236){const n=N(o),hot=n?'#FFF3B8':C.cream;G(()=>{ctx.translate(x,-260);ctx.rotate(Math.sin(T*1.1+x)*.018);ln(0,-70,0,len,6);ctx.translate(0,len+4);
 if(k==='cone'){shape(blob([[-20,0],[-70,46],[-112,96],[0,110],[112,96],[70,46],[20,0]],213,.6),c,6);fill(ell(0,104,36,14,214,.4),hot)}
 else if(k==='globe'){shape(ell(0,52,56,54,213,.6),n?'#FFF3B8':c,6);quad([[-22,-8],[22,-8],[28,10],[-28,10]],C.crust,5,4);ink(curve([[-30,34],[-34,52],[-26,72]],3,.4),6,'#FFFFFF')}
 else{shape(blob([[-26,0],[-84,34],[-96,74],[0,84],[96,74],[84,34],[26,0]],213,.6),c,6);shape(blob([[-34,80],[-26,104],[0,114],[26,104],[34,80],[0,86]],215,.4),hot,5)}})}
function frame(x,y,w,h,f,c,draw){box(x-16,y-16,w+32,h+32,f,6);box(x,y,w,h,c,4,x+3);G(()=>{ctx.beginPath();ctx.rect(x+2,y+2,w-2,h-4);ctx.clip();ctx.translate(x+w/2,y+h);draw(w,h)})}
function books(x,y,w,h,id=1){const c=[C.tom,C.cream,C.blueD,C.yel,C.maroon,C.tealL,C.pink,C.crust];let a=x,i=0;while(a<x+w-18){const b=18+hash(i,id)*20,t=h*(.72+hash(i,id+4)*.28);box(a,y-t,b,t,c[Math.floor(hash(i,id+9)*8)],4,a+id);if(hash(i,id+2)>.5)R(a+5,y-t+14,b-8,6,C.ink);a+=b+1;i++}}
const shelf=(x,y,w,c=C.wood)=>{for(const q of[x+44,x+w-64])quad([[q,y+26],[q+20,y+26],[q+4,y+64]],c,5);box(x,y,w,26,c,6)};
const doll=(x,y,s,c)=>at(x,y,()=>{shape(blob([[-36,0],[-46,-44],[-32,-84],[-34,-112],[0,-140],[34,-112],[32,-84],[46,-44],[36,0]],20),c,6);fill(ell(0,-106,22,21,21,.4),C.cream);for(const k of[-8,8])fill(ell(k,-106,3,4,0,0),C.ink);ink(curve([[-5,-96],[0,-93],[5,-96]],0,0),3,C.tom);fill(ell(0,-46,24,26,22),C.cream);for(let k=0;k<5;k++){const a=k/5*TAU;fill(ell(Math.cos(a)*11,-46+Math.sin(a)*11,7,7,23+k,.2),C.tom)}fill(ell(0,-46,5,5,0,0),C.yel)},s);
function plant(x,y,s,c,dark,pot=C.tom){at(x,y,()=>{for(const[a,b,r]of[[-96,-250,-.9],[96,-280,.9],[-70,-380,-.5],[74,-410,.5],[0,-470,0],[-110,-150,-1.2],[112,-170,1.2]]){ink(curve([[0,-90],[a*.3,(b-90)/2],[a*.8,b*.92]],a,.5),6,dark);at(a,b,()=>{shape(blob([[0,64],[-40,20],[-32,-40],[0,-78],[32,-40],[40,20]],a+b,.8),b%20?c:dark,5);ink(curve([[0,50],[0,-50]],3,.4),4,C.ink)},1,r)}
 quad([[-62,-110],[62,-110],[46,0],[-46,0]],pot,6,5);box(-70,-126,140,26,pot,6,9)},s)}
const radiator=(x,y,w,h,c,d)=>{ln(x-34,y+26,x+w+30,y+26,11,d);ln(x-34,y+h-26,x+w+30,y+h-26,11,d);for(let a=0;a<w-10;a+=38)shape(rr(x+a,y,32,h,14),c,5)};

// ==================================================================== КУХНЯ
{const g=[668,130,330,460],gl=glass(...g,{},96,390);
SETS.kitchen={floor:1180,lamp:[560,-160],
bg(o){R(X0,Y0,XW,1400,C.wall);
 for(let r=0;r<12;r++)for(let q=0;q<22;q++){const x=X0+q*96+(r%2)*48,y=Y0+r*92+20;G(()=>{ctx.translate(x+hash(q,r)*4,y+hash(r,q)*4);ctx.globalAlpha=.55+hash(q,r+9)*.35;if((r+q)%3){fill(poly([[0,-17],[13,0],[0,17],[-13,0]],q*r,.8),C.wall2);fill(poly([[0,-6],[5,0],[0,6],[-5,0]],1,0),C.wall)}else for(let k=0;k<4;k++){ctx.rotate(Math.PI/2);fill(ell(0,-14,5.5,10,k,.3),C.wall2)}})}
 R(X0,800,XW,240,'#D9822B');ln(X0,800,X1,802,7);for(let x=X0+20;x<X1;x+=112)ln(x,816,x+2,1004,5,'#B9651C');skirt('#B9651C',34);
 glow(396,520,200,250,o);
 // samovar, matryoshkas
 shelf(52,300,420);at(146,300,()=>{
  quad([[-46,0],[-40,-12],[40,-12],[46,0]],C.crust,5,11);quad([[-18,-12],[-14,-30],[14,-30],[18,-12]],C.yel,5,10);
  shape(blob([[-20,-28],[-44,-52],[-58,-96],[-56,-124],[0,-130],[56,-124],[58,-96],[44,-52],[20,-28],[0,-25]],12,.8),C.yel,6);
  ink(curve([[-57,-106],[0,-100],[57,-106]],0,0),6,C.crust);ink(curve([[-47,-58],[0,-50],[47,-58]],0,0),6,C.crust);
  for(const s of[-1,1])ink(curve([[s*57,-112],[s*80,-114],[s*80,-84],[s*58,-82]],13+s,.6),9);
  quad([[-34,-128],[-26,-144],[26,-144],[34,-128]],C.crust,5,14);ln(0,-74,0,-58,12);ln(-15,-78,15,-78,8);ln(0,-60,0,-42,9,C.crust);ln(-40,-112,-42,-92,7,C.cream);
  shape(blob([[-24,-144],[-34,-164],[-20,-184],[20,-184],[34,-164],[24,-144]],18,.5),C.cream,5);ink(curve([[33,-168],[48,-178],[50,-186]],0,0),7);fill(ell(-2,-164,9,8,0,0),C.tom);shape(ell(0,-190,7,6,0,0),C.tom,4)});
 doll(256,300,1,C.tom);doll(330,300,.74,C.tealL);doll(388,300,.52,C.blueD);
 dial(545,196,60);win(...g,o,{view:'city'});drapes(668,130,330,390,C.tom,C.tomD);
 // the mouse lives here: a tiny door in the skirting board
 {const D=new Path2D();D.moveTo(560,1040);D.lineTo(560,996);D.quadraticCurveTo(586,958,612,996);D.lineTo(612,1040);D.closePath();shape(D,C.tealL,5,2,-2);dot(603,1012,4,C.yel);fill(ell(586,996,9,8,3,.2),'#FFE79A');ink(ell(586,996,9,8,3,.2),3)}
 // off to the sides: pans, garlic, a cupboard
 ln(-420,150,-40,150,10,C.wood);[[-370,C.tom,50],[-250,C.tealL,42],[-140,C.blueD,34]].forEach(([x,c,r])=>{ln(x,152,x,236,9);shape(ell(x,236+r,r,r,x,.6),c,6);ink(ell(x,236+r,r*.62,r*.62,x,.4),4,C.ink)});
 for(let k=0;k<5;k++)shape(ell(1080+(k%2)*22+10,180+k*38,24,21,k,.8),k%2?C.cream:'#F0D3A4',5);ln(1094,120,1094,168,7,C.wood);
 box(1180,90,320,380,C.cream,6);ln(1340,96,1340,464,5);dot(1318,290,9,C.tom);dot(1364,290,9,C.tom);
 tiles(C.teal,'#1F7F7A',150);for(let r=1;r<7;r++)for(let q=-9;q<=9;q++){const y=ROW[r];at(fx(q*150,y),y,()=>dia(0,0,13,7,C.tealL,q+r))}},
live(o){clockHands(545,196,60,o);gl(o);pendant(560,o,'cone',C.tealL)}}}

// ==================================================================== ГОСТИНАЯ: ковёр на стене
{const g=[46,96,262,380],gl=glass(...g,{h:[.3],no:[96,392,50,120]},70,330);
SETS.livingroom={floor:1180,lamp:[560,-180],
bg(o){const w='#37918A',w2='#43A097';R(X0,Y0,XW,1400,w);for(let x=X0;x<X1;x+=120){R(x,Y0,44,1340,w2);for(let r=0;r<12;r++){const y=Y0+30+r*112+(((x-X0)/120)%2)*56;fill(poly([[x+82,y-13],[x+90,y],[x+82,y+13],[x+74,y]],x+r,.5),'#2B7F79')}}
 skirt(C.cream,38);glow(396,560,200,250,o);
 win(...g,o,{view:'yard',h:[.3]});drapes(46,96,262,330,C.yel,C.wall2,70);
 // cactus and a jar with a spring onion on the sill
 quad([[96,466],[146,466],[140,492],[102,492]],C.tom,5);shape(blob([[106,466],[100,420],[121,396],[142,420],[136,466]],6,.6),'#2F8F62',5);for(const[a,b]of[[112,430],[128,424],[120,448]])ln(a,b,a+3,b-5,3,C.cream);
 radiator(66,660,228,270,'#4DA59C','#2B7F79');
 // sock drying on the radiator
 shape(blob([[196,650],[238,650],[240,722],[262,738],[256,760],[210,758],[196,728]],8,.7),C.tom,5);R(200,662,36,9,C.cream);R(200,682,36,9,C.cream);
 // the carpet on the wall
 {const x=404,y=104,W2=600,H2=346;for(let a=x+8;a<x+W2;a+=17)ln(a,y+H2,a+(hash(a,1)-.5)*8,y+H2+26,5,C.cream,a);box(x,y,W2,H2,C.maroon,7);R(x+20,y+20,W2-40,H2-40,C.yel);R(x+30,y+30,W2-60,H2-60,C.maroon);
  for(let a=0;a<15;a++)for(const b of[y+49,y+H2-49])dia(x+60+a*34.3,b,11,10,a%2?C.cream:C.tom);for(let a=1;a<7;a++)for(const b of[x+49,x+W2-49])dia(b,y+49+a*35.4,10,11,a%2?C.tom:C.cream);
  R(x+68,y+68,W2-136,H2-136,C.tomD);
  const cx=x+W2/2,cy=y+H2/2;dia(cx,cy,150,96,C.maroon,1);dia(cx,cy,128,80,C.yel,2);dia(cx,cy,112,69,C.teal,3);dia(cx,cy,62,38,C.cream,4);dia(cx,cy,34,20,C.tom,5);
  // two woven cats, of course
  for(const s of[-1,1])G(()=>{ctx.translate(cx+s*182,cy+44);ctx.scale(s,1);fill(poly([[-30,0],[-30,-50],[-40,-62],[-40,-96],[-28,-84],[-14,-84],[-2,-96],[-2,-62],[10,-50],[10,-20],[26,-20],[26,-70],[38,-70],[38,0]],7,.4),C.cream);R(-31,-72,6,7,C.maroon);R(-16,-72,6,7,C.maroon);dia(-8,-24,9,12,C.tom,9)});
  for(const[a,b]of[[96,96],[W2-96,96],[96,H2-96],[W2-96,H2-96]])dia(x+a,y+b,16,15,C.yel,a+b);dot(x+16,y+12,6,C.ink);dot(x+W2-14,y+12,6,C.ink);dot(cx,y+11,6,C.ink)}
 // wall unit on the left, ficus and standing lamp on the right
 box(-450,120,420,920,C.wood,7);for(const y of[330,540]){books(-430,y,y>400?210:380,150,y);box(-444,y,408,16,'#7E3D20',5)}doll(-140,540,.9,C.yel);box(-430,590,186,420,'#B5622F',5);box(-236,590,186,420,'#B5622F',5);dot(-262,800,9,C.yel);dot(-218,800,9,C.yel);
 plant(1118,1060,1.12,'#2F8F62','#1F6B4F');
 // herringbone parquet
 R(X0,FL,XW,460,'#C9772F');for(let r=0;r<7;r++)for(let q=-14;q<14;q++){const a=ROW[r],b=ROW[r+1],u=q*96,m=(q&1)?0:1;fill(poly([[fx(u,a),a+(m?0:(b-a)*.5)],[fx(u+96,a),a+(m?(b-a)*.5:0)],[fx(u+96,b),b+(m?(b-a)*.5:0)-(b-a)*.5],[fx(u,b),b-(m?(b-a)*.5:0)]],r*30+q,.4),hash(r,q)>.5?'#D18640':'#BF6C29')}
 for(let q=-14;q<14;q++)ln(fx(q*96,FL),FL,fx(q*96,Y1),Y1,3,'#9C4F2A',q);grain(X0,FL,XW,460,.07);ln(X0,FL,X1,FL,7)},
live(o){gl(o);const n=N(o);// small chandelier
 G(()=>{ctx.translate(560,-260);ctx.rotate(Math.sin(T*.9)*.012);ln(0,-70,0,262,6);ctx.translate(0,266);ink(curve([[-92,8],[-60,34],[0,20],[60,34],[92,8]],3,.4),8,C.crust);for(const x of[-92,0,92])shape(blob([[x-14,10],[x-34,44],[x-30,62],[x,68],[x+30,62],[x+34,44],[x+14,10]],x+200,.4),n?'#FFF3B8':C.cream,5)})}}}

// ==================================================================== СПАЛЬНЯ
{const g=[110,92,300,360],gl=glass(...g,{},84,340);
SETS.bedroom={floor:1180,lamp:[560,-180],
bg(o){const n=N(o),w=n?'#5C66B4':'#4C6795',w2=n?'#707ACB':'#5C78A6';/* bluer at night: the warm lamp light greys it */R(X0,Y0,XW,1400,w);
 for(let r=0;r<13;r++)for(let q=0;q<19;q++){const x=X0+q*112+(r%2)*56,y=Y0+r*104+10,k=(q+r*2)%3;at(x,y,()=>{if(k===0)fill(poly([...Array(10)].map((_,i)=>{const a=i/10*TAU-TAU/4,m=i%2?7:17;return[Math.cos(a)*m,Math.sin(a)*m]}),q+r,.4),w2);else if(k===1){const P=new Path2D();P.arc(0,0,15,.6,5.2);P.quadraticCurveTo(-8,-2,Math.cos(.6)*15,Math.sin(.6)*15);fill(P,w2)}else dot(0,0,4.5,w2)})}
 R(X0,900,XW,140,n?'#4A53A2':'#3C5482');ln(X0,900,X1,900,6);for(let x=X0;x<X1;x+=170)ink(rr(x+18,922,134,66,8),4,n?'#39428A':'#2F4470');skirt(C.cream,34);
 glow(396,560,200,250,o);win(...g,o,{view:'city',arch:120});drapes(110,92,300,340,C.pink,'#D97F6E',84);
 // three sheep to count: the third one has had enough
 [[590,0],[738,1],[886,2]].forEach(([x,k])=>frame(x,156,108,130,C.wood,['#BFE0E6','#FFE39A','#2A3C74'][k],()=>{R(-60,-34,120,40,k===2?'#1F5350':'#8CBF8F');
  if(k<2){ln(-50,-24,50,-24,5,C.wood);for(const a of[-34,0,34])ln(a,-40,a,-8,6,C.wood)}
  at(k===1?4:0,[-52,-84,-30][k],()=>{if(k<2)for(const a of[-18,-8,10,20])ln(a,10,a+(k?(a<0?-9:9):0),32,6);fill(blob([[-32,4],[-28,-16],[-10,-24],[12,-23],[28,-12],[30,6],[14,18],[-14,18]],k+3,1),'#FFFFFF');ink(blob([[-32,4],[-28,-16],[-10,-24],[12,-23],[28,-12],[30,6],[14,18],[-14,18]],k+3,1),4);shape(ell(27,k===2?6:-12,13,11,k,.4),C.ink,0);if(k<2)dot(30,-15,3,'#fff');else{ink(curve([[22,5],[27,8],[32,5]],1,0),3,'#fff')}},1,k===1?-.2:0);if(k===2){txt('z',18,-66,26,C.cream,HAND);txt('z',34,-88,34,C.cream,HAND)}}));
 // side: shelf of books, wardrobe
 box(1130,60,360,980,'#B5622F',7);ln(1310,70,1310,1030,5);dot(1290,560,10,C.yel);dot(1330,560,10,C.yel);for(const x of[1152,1332])ink(rr(x,100,136,390,8),5,'#8A4523');
 shelf(-400,330,330);books(-380,330,150,120,3);at(-150,330,()=>{shape(ell(0,-44,46,46,3),C.tom,6);fill(ell(0,-44,32,32,4),C.cream);ln(0,-44,0,-64,5);ln(0,-44,14,-38,5);for(const s of[-1,1])shape(ell(s*30,-92,16,13,s,.3),C.yel,5)});
 boards('#A8592F','#84401F',150);
 // round rug
 fill(ell(540,1262,560,132,40,2),'#E98F7C');ink(ell(544,1259,560,132,40,2),6);ink(ell(540,1262,492,108,41,2),9,C.cream);ink(ell(540,1262,440,92,42,2),5,C.tomD)},
live(o){gl(o);const n=N(o);// paper moon lamp
 G(()=>{ctx.translate(572,-260);ctx.rotate(Math.sin(T*.8)*.02);ln(0,-70,0,220,5);ctx.translate(0,278);shape(ell(0,0,74,72,5,.6),n?'#FFF3B8':C.cream,6);const c=n?'#F3D98A':'#EBD9B4';for(const[x,y,r]of[[-26,-20,14],[24,12,18],[-12,34,9],[30,-34,8]])fill(ell(x,y,r,r*.9,x+40,.3),c)})}}}

// ==================================================================== ВАННАЯ
{const g=[660,86,190,190],gl=glass(...g,{v:[.5],h:[.5]});
SETS.bathroom={floor:1180,lamp:[540,-190],
bg(o){const w='#B5DDD6',g1='#E4F4EE',lo='#6DB7B0',g2='#8ECBC4';R(X0,Y0,XW,1400,w);R(X0,800,XW,240,lo);
 for(let y=-300;y<780;y+=96)R(X0,y,XW,5,g1);for(let y=-300,r=0;y<780;y+=96,r++)for(let x=X0;x<X1;x+=96)R(x,y,5,96,g1);
 for(const y of[900,996])R(X0,y,XW,5,g2);for(let x=X0;x<X1;x+=96)R(x,800,5,240,g2);
 for(let i=0;i<20;i++){const x=X0+96*Math.floor(hash(i,4)*20),y=-300+96*Math.floor(hash(i,5)*10.9);R(x+5,y+5,91,91,i%2?'#A3D3CC':'#C6E7E0')}
 // border of swimming fishes
 R(X0,752,XW,56,C.cream);ln(X0,752,X1,752,5);ln(X0,808,X1,808,5);for(let x=X0+30,i=0;x<X1;x+=96,i++)at(x,781,()=>{const c=i%4===2?C.tom:C.blueD;fill(blob([[-24,0],[-8,-12],[12,-9],[22,0],[12,9],[-8,12]],i,.6),c);fill(poly([[16,0],[34,-12],[34,12]],i,.5),c);dot(-13,-3,2.6,C.cream)});
 glow(400,430,200,250,o);
 win(...g,o,{view:'park',v:[.5],h:[.5]});
 // mirror cabinet with a shelf
 {const M=archP(112,76,220,270,110);shape(M,C.yel,7);const m=archP(134,100,176,226,88);fill(m,'#DDF1F2');ink(m,5);G(()=>{ctx.clip(m);for(const k of[0,44])ink(curve([[150+k,260],[230+k,120]],k,0),k?10:20,'#FFFFFF')})}
 shelf(84,366,280,C.cream);at(150,366,()=>{quad([[-24,-50],[24,-50],[19,0],[-19,0]],C.tealL,5,7);for(const[a,c]of[[-15,C.tom],[16,C.blueD]])at(a*.4,-46,()=>{box(-6,-72,12,72,c,4);box(-13,-84,20,26,C.cream,4)},1,a*.012)});
 // rubber duck
 at(272,366,()=>{shape(blob([[-40,-4],[-46,-34],[-20,-36],[6,-34],[34,-48],[44,-24],[26,0],[-10,2]],5,.6),C.yel,5);shape(ell(-22,-54,24,22,6,.5),C.yel,5);shape(poly([[-44,-56],[-62,-48],[-42,-42]],7,.4),C.tom,4);dot(-28,-60,3.6,C.ink)});
 // sign: no singing
 at(508,232,()=>{box(-74,-74,148,170,C.cream,6);ink(curve([[-16,24],[-16,-34],[28,-44],[28,12]],1,.3),8);fill(ell(-26,24,14,11,2,.2),C.ink);fill(ell(18,12,14,11,3,.2),C.ink);ink(ell(2,-8,50,50,4,.4),8,C.tom);ln(-34,28,36,-44,8,C.tom);txt('НЕ ПЕТЬ!',0,80,25,C.ink,'700 {}px Ru')},1,-.04);
 // snake towel rail
 {const s=new Path2D();s.moveTo(1140,330);s.lineTo(950,330);s.quadraticCurveTo(905,330,905,375);s.quadraticCurveTo(905,420,950,420);s.lineTo(1060,420);s.quadraticCurveTo(1105,420,1105,465);s.quadraticCurveTo(1105,510,1060,510);s.lineTo(900,510);ink(s,27);ink(s,16,'#E9EEF2');for(const[x,y]of[[1000,330],[1000,510]])shape(rr(x-9,y-16,18,32,6),C.blueL,4,2,-2)}
 // laundry line outside the calm zone
 ink(curve([[-460,40],[-240,84],[-14,40]],2,.4),4);[[-400,C.tom],[-300,C.yel],[-190,C.cream],[-90,C.blueD]].forEach(([x,c],i)=>{const y=62+i*5;shape(blob([[x,y],[x+46,y],[x+46,y+86],[x+76,y+104],[x+70,y+128],[x+16,y+126],[x,y+92]],i+3,.6),c,5);R(x+4,y+14,38,9,C.ink)});
 box(1180,620,300,420,C.cream,7);shape(ell(1330,850,100,100,4),'#BFE0E6',7);ink(ell(1330,850,74,74,5),5);dot(1230,670,12,C.tom);box(1330,650,120,34,C.ink,0);
 tiles('#F4EBD6','#5F86A0',150)},
live(o){gl(o);pendant(540,o,'globe',C.cream,224);// one drop from the rail
 const u=(T*.5)%1;if(u<.5){const y=526+u*u*4*480;fill(blob([[900,y-12],[907,y+2],[900,y+10],[893,y+2]],3,0),'#EAF7F6')}}}}

// ==================================================================== КАФЕ
{const g=[92,90,350,370],gl=glass(...g,{v:[.333,.666],h:[.3],cut:324});
SETS.cafe={floor:1180,lamp:[540,-170],
bg(o){const w='#7F2E3B',w2='#8E3B46';R(X0,Y0,XW,1400,w);
 for(let r=0;r<11;r++)for(let q=0;q<15;q++)at(X0+q*140+(r%2)*70,Y0+r*104,()=>{const P=new Path2D();P.arc(0,0,66,0,Math.PI);P.moveTo(44,0);P.arc(0,0,44,0,Math.PI);P.moveTo(22,0);P.arc(0,0,22,0,Math.PI);ink(P,7,w2)});
 R(X0,760,XW,280,'#5A1D2A');box(X0-10,742,XW+20,24,C.wood,6,5);for(let x=X0+30;x<X1;x+=190)ink(rr(x,796,150,176,8),5,'#43121E');skirt('#43121E',34);
 glow(396,470,200,250,o);win(...g,o,{view:'street',v:[.333,.666],h:[.3],frame:C.cream});
 // café half-curtain
 ln(80,330,458,330,8,C.yel);{const p=[[92,334]];for(let i=0;i<=8;i++)p.push([92+i*43.75,334]);const b=[];for(let i=8;i>=0;i--){b.push([92+i*43.75,452]);if(i)b.push([92+i*43.75-22,466])}shape(poly([...p,...b],4,.5),C.cream,5);for(let i=1;i<8;i++)ln(92+i*43.75,346,92+i*43.75,440,4,'#E2CDA4');R(96,424,344,10,C.tom)}
 // menu board
 at(806,222,()=>{box(-196,-170,392,332,C.wood,7,3);box(-174,-148,348,288,'#1E2B3A',5,4);txt('МЕНЮ',0,-94,48,C.yel);[['чай','90 '],['кофе','150 '],['блины','200 '],['борщ','250 ']].forEach(([a,b],i)=>{const y=-48+i*42;txt(a,-146,y,38,C.cream,HAND,'left');txt(b,146,y,38,C.pink,HAND,'right');for(let x=ctx.measureText(a).width-130+20;x<60;x+=16)dot(x,y-6,2,'#8299A8')});
  txt('Кота не кормить!',0,124,29,C.yel,HAND)},1,.012);
 // the bar on the right, piano on the left
 box(1090,470,460,570,C.wood,7);box(1070,446,480,32,'#B5622F',6);shelf(1120,230,360);for(let i=0;i<4;i++)at(1170+i*84,230,()=>{quad([[-28,-44],[28,-44],[18,0],[-18,0]],[C.tom,C.yel,C.tealL,C.cream][i],5,i);ink(curve([[28,-38],[46,-32],[40,-14],[22,-12]],i,.3),6)});
 at(1250,446,()=>{box(-110,-150,220,150,C.tealL,6,2);box(-84,-70,168,60,C.ink,0,3);box(-92,-170,184,22,C.cream,5);dot(-60,-112,13,C.yel);dot(-20,-112,13,C.tom);quad([[-24,-40],[24,-40],[18,-8],[-18,-8]],C.cream,4,8)});
 box(-440,520,360,520,C.ink,0);box(-440,720,390,50,C.cream,5);for(let x=-430;x<-60;x+=26)ln(x,724,x,764,4);for(let x=-420;x<-70;x+=52)R(x,724,16,26,C.ink);
 tiles('#EFCFA4','#E0A777',150)},
live(o){gl(o);for(const x of[540])pendant(x,o,'school',C.tom,226);pendant(20,o,'school',C.yel,170);pendant(1060,o,'school',C.yel,170);
 // steam of the coffee machine
 const P=new Path2D();for(const k of[0,1]){const x=1210+k*34;P.moveTo(x,270);P.quadraticCurveTo(x+Math.sin(T*2+k)*16,246,x+Math.sin(T*1.6+k)*8,222)}ink(P,5,'#F2D9D0')}}}

// ==================================================================== МАГАЗИН
{const jar=(x,y,h,c)=>{shape(rr(x-24,y-h,48,h,10),'#DDEFE6',5,3,-2);fill(rr(x-18,y-h+20,36,h-25,7),c);box(x-22,y-h-12,44,15,C.tom,4)};
const pack=(x,y,w,h,c,s,k=C.cream)=>{box(x-w/2,y-h,w,h,c,5);box(x-w/2+6,y-h*.66,w-12,h*.36,k,0,3);if(s)txt(s,x,y-h*.4,Math.min(20,w/s.length*1.22),C.ink,'700 {}px Ru')};
const milk=(x,y)=>{quad([[x-30,y],[x-30,y-76],[x-16,y-100],[x+16,y-100],[x+30,y-76],[x+30,y]],C.cream,5);box(x-18,y-114,36,15,C.blueD,4);R(x-27,y-56,56,34,C.blueD);txt('МОЛОКО',x+1,y-34,13,C.cream,'700 {}px Ru')};
const tin=(x,y,c)=>{box(x-27,y-58,54,58,c,5);R(x-24,y-42,50,22,C.cream);fill(blob([[x-14,y-31],[x-2,y-37],[x+8,y-31],[x-2,y-25]],2,0),C.blueD);fill(poly([[x+6,y-31],[x+15,y-37],[x+15,y-25]],1,0),C.blueD)};
const loaf=(x,y)=>{shape(blob([[x-48,y],[x-52,y-30],[x-30,y-52],[x+30,y-52],[x+52,y-30],[x+48,y]],x,.6),C.crust,5);for(const k of[-22,0,22])ln(x+k-6,y-44,x+k+6,y-28,5,'#F0C48A')};
const wheel=(x,y,f=1)=>at(x,y,()=>{G(()=>{ctx.scale(f,1);quad([[-54,0],[-54,-46],[48,-46],[48,0]],C.cheese,5,x);quad([[-54,-46],[14,-84],[48,-46]],'#FFE08A',5,x+1);for(const[a,b,r]of[[-32,-26,9],[4,-14,7],[26,-32,6],[-8,-34,5]])fill(ell(a,b,r,r,1,.2),C.wall2)})});
const tag=(x,y,s)=>{box(x-24,y+2,48,21,C.yel,3);txt(s,x,y+18,15,C.ink,'700 {}px Ru')};
SETS.shop={floor:1180,lamp:[540,-170],
bg(o){const w='#A8CC7C',w2='#B5D68B';R(X0,Y0,XW,1400,w);for(let x=X0,i=0;x<X1;x+=80,i++)if(i%2)R(x,Y0,80,1340,w2);
 // shelves with goods
 box(40,60,1000,342,'#5E8F56',7);for(const y of[206,344]){R(48,y+2,990,18,'#3F6E42')}
 const y1=196,y2=336;[[90,()=>jar(96,y1,84,'#7FB35A')],[0,()=>jar(156,y1,84,C.tom)],[0,()=>jar(216,y1,70,C.wall)],[0,()=>pack(300,y1,78,104,C.tom,'ЧАЙ')],[0,()=>pack(384,y1,74,90,C.tealL,'КОФЕ')],[0,()=>milk(660+34,y1+0)],[0,()=>milk(764,y1)],[0,()=>milk(834,y1)],[0,()=>pack(926,y1,88,108,C.yel,'САХАР')]].forEach(q=>q[1]());
 tin(90,y2,C.tom);tin(150,y2,C.blueD);tin(120,y2-60,C.yel);tin(212,y2,C.tom);pack(300,y2,80,106,C.crust,'ГРЕЧКА');pack(388,y2,80,106,C.blueL,'РИС');loaf(500,y2);loaf(612,y2);loaf(556,y2-52);wheel(722,y2);wheel(838,y2,-1);pack(950,y2,86,90,C.pink,'СОЛЬ');
 box(30,196,1020,22,C.wood,6);box(30,336,1020,22,C.wood,6);[[156,60],[300,95],[384,180],[764,85],[926,70]].forEach(([x,s])=>tag(x,198,s));[[150,99],[300,65],[388,80],[556,45],[790,320],[950,20]].forEach(([x,s])=>tag(x,338,s));
 // handwritten: no fish
 at(536,152,()=>{box(-74,-40,148,76,C.cream,5,2);txt('Рыбы',0,-8,30,C.tomD,HAND);txt('нет!',0,22,30,C.tomD,HAND)},1,-.05);
 for(let i=0;i<9;i++){const u=i/8*2-1;const b=ell(560+u*104,424-u*u*52,12,12,i,.4);ink(b,19);ink(b,10,'#E2A24E')}
 // awning with the sign
 for(let x=X0,i=0;x<X1;x+=72,i++){const P=new Path2D();P.moveTo(x,-120);P.lineTo(x+72,-120);P.lineTo(x+72,36);P.arc(x+36,36,36,0,Math.PI);P.closePath();shape(P,i%2?C.cream:C.tom,5)}
 box(X0,-300,XW,190,C.teal,6);
 // the counter
 box(X0-10,700,XW+20,34,C.cream,6,4);R(X0,734,XW,306,'#C98445');for(let x=X0;x<X1;x+=64)ln(x,744,x,1004,4,'#B36F35');skirt('#8A4523',34);ln(X0,734,X1,734,6);
 // scales, till (at the sides)
 at(-120,700,()=>{box(-90,-70,180,70,C.tealL,6,2);shape(ell(0,-36,28,26,1),C.cream,5);ln(0,-36,12,-52,4,C.tom);ln(0,-70,0,-96,9);quad([[-100,-112],[100,-112],[76,-92],[-76,-92]],C.blueL,5,3);shape(ell(-30,-134,28,24,2),C.tom,5);shape(ell(26,-134,28,24,3),C.tom,5)});
 at(1190,700,()=>{quad([[-100,0],[-90,-90],[90,-90],[100,0]],C.tom,6,2);box(-66,-170,132,66,C.ink,0,3);txt('0,00',0,-124,40,C.green,'700 {}px Ru');for(let i=0;i<8;i++)dot(-54+(i%4)*36,-62+Math.floor(i/4)*30,10,C.cream)});
 tiles('#F2E3C2','#DCC79B',150,'#C9B183')},
live(o){pendant(540,o,'cone',C.yel,168)}}}

// ==================================================================== КЛАСС
{const g=[802,116,226,350],gl=glass(...g,{h:[.3],no:[816,366,112,120]});
SETS.classroom={floor:1180,lamp:[540,-210],
bg(o){const up='#FBE9BF',lo='#7FB5A8';R(X0,Y0,XW,1400,up);for(let i=0;i<60;i++){const x=X0+hash(i,1)*XW,y=Y0+hash(i,2)*860;ln(x,y,x+26,y+4,5,'#F5DDA6',i)}
 R(X0,600,XW,440,lo);R(X0,590,XW,14,'#4E8F83');ln(X0,588,X1,588,5);skirt('#8A4523',38);glow(400,640,200,250,o);
 // blackboard
 G(()=>{ctx.translate(-34,0);box(84,92,680,350,C.wood,7);box(106,114,636,306,'#1F6B52',5);G(()=>{ctx.globalAlpha=.12;for(const[a,b,c]of[[150,360,200],[420,180,260],[560,390,160]])ink(curve([[a,b],[a+c/2,b-18],[a+c,b-6]],a,1),30,'#fff')});
 const ch='#F3F0E0';txt('А Б В Г Д',270,186,50,ch,HAND);
 at(230,400,()=>{ink(blob([[-60,0],[-66,-54],[-74,-118],[-44,-92],[-8,-92],[20,-118],[14,-54],[10,0]],3,.8),5,ch);ink(curve([[10,-6],[60,-8],[66,-60],[84,-72]],3,.6),5,ch);for(const x of[-46,-12])dot(x,-62,5,ch);ink(curve([[-40,-44],[-29,-36],[-18,-44]],2,0),4,ch);ink(curve([[-58,-50],[-92,-54]],2,0),3,ch);ink(curve([[4,-50],[36,-56]],2,0),3,ch)},.92);txt('кот',366,330,46,C.yel,HAND);
 at(560,300,()=>{ink(blob([[-56,0],[-26,-28],[20,-24],[46,0],[20,24],[-26,28]],4,.8),5,ch);ink(poly([[46,0],[80,-26],[80,26]],4,.6),5,ch);dot(-32,-6,5,ch);ink(curve([[-6,-12],[4,0],[-6,12]],1,0),4,ch)},.92);txt('рыба',560,386,46,C.yel,HAND);
 txt('2 + 2 = 5',590,186,44,ch,HAND);ink(curve([[648,206],[676,214],[704,204]],1,.5),6,C.pink);txt('?',722,188,44,C.pink,HAND);
 box(84,438,680,20,'#B5622F',5);box(300,424,66,17,C.tom,4);R(400,432,30,9,C.cream);R(444,432,22,9,C.yel)});
 win(...g,o,{view:'park',h:[.3]});
 // geranium on the sill
 at(872,478,()=>{for(const[a,b]of[[-26,-58],[22,-66],[0,-92],[-34,-90],[34,-96]])shape(ell(a,b,21,18,a,.6),a%4?'#2F8F62':C.tom,5);quad([[-34,-42],[34,-42],[26,0],[-26,0]],C.crust,5,3)});
 // left side: bookcase, globe. right: map
 box(-420,330,400,710,'#C98445',7);for(const y of[560,770,990]){books(-400,y,350,150,y);box(-414,y,388,16,C.wood,5)}at(-230,330,()=>{ln(0,-10,0,-40,10);box(-50,-14,100,14,C.wood,5);shape(ell(0,-110,72,72,5),'#8FC3D6',6);fill(blob([[-50,-130],[-20,-160],[6,-140],[-8,-112],[-34,-96]],6,1),'#7FB35A');fill(blob([[10,-110],[44,-124],[52,-96],[26,-64],[8,-84]],7,1),'#7FB35A')});
 box(1250,90,280,360,'#BFE0E6',6);fill(blob([[1270,200],[1330,130],[1440,150],[1510,200],[1480,290],[1390,300],[1320,360],[1280,290]],8,2),'#F0C48A');
 boards('#C67B3E','#A35D28',130)},
live(o){gl(o);pendant(540,o,'globe',C.cream,214)}}}

// ==================================================================== ОФИС
{const g=[84,92,560,330],gl=glass(...g,{v:[.333,.666],h:[],no:[112,300,76,140],top:194});
SETS.office={floor:1180,lamp:[540,-190],
bg(o){R(X0,Y0,XW,1400,'#D5DEE6');for(let x=X0+60;x<X1;x+=240)ln(x,Y0,x,700,4,'#BCC9D5');
 // low partition in warm yellow felt
 R(X0,700,XW,340,'#F0C560');for(let x=X0,i=0;x<X1;x+=240,i++){for(let k=0;k<26;k++)dot(x+20+hash(k,i)*200,730+hash(k,i+40)*260,3,'#E2B04A');ln(x+60,712,x+60,1004,5,'#C9962F')}box(X0-10,684,XW+20,24,C.blueL,6,5);skirt(C.blueD,34);
 glow(400,730,200,250,o);win(...g,o,{view:'towers',v:[.333,.666],h:[],frame:'#F4F1E6'});
 // blinds, one slat hangs
 for(let i=0;i<5;i++)box(80,84+i*17,568,11,C.cream,3,i);quad([[80,168],[648,186],[648,197],[80,179]],C.cream,3,8);ln(620,190,620,320,4);dot(620,326,8,C.tom);
 // cactus with a tie
 at(150,430,()=>{shape(blob([[-28,-36],[-32,-92],[0,-124],[32,-92],[28,-36]],3,.8),'#2F8F62',5);for(const[a,b]of[[-14,-90],[10,-98],[16,-70],[-18,-62]])ln(a,b,a+4,b-7,3,C.cream);fill(poly([[-6,-62],[8,-62],[12,-40],[2,-30],[-8,-40]],2,.3),C.tom);quad([[-36,-40],[36,-40],[27,0],[-27,0]],C.tom,5,4)});
 // chart going the wrong way + calendar
 at(796,206,()=>{box(-96,-106,192,212,C.cream,6,2);ln(-72,-80,-72,74,5);ln(-72,74,76,74,5);ink(curve([[-66,-62],[-34,-30],[-14,-44],[18,16],[38,4],[66,58]],3,.4),8,C.tom);fill(poly([[76,70],[48,62],[70,40]],3,.2),C.tom);dot(40,-60,18,C.yel);for(const s of[-7,7])dot(40+s,-64,2.6,C.ink);ink(curve([[32,-50],[40,-55],[48,-50]],1,0),3)},1,-.02);
 at(978,330,()=>{box(-66,-66,132,140,C.cream,6,2);box(-66,-66,132,38,C.tom,6,3);txt('ПН',0,-38,26,C.cream);txt('13',0,44,62,C.ink)},1,.03);
 dial(978,170,58);
 // water cooler and ficus (tired) on the right, printer on the left
 at(1096,1040,()=>{box(-62,-420,124,420,C.cream,7,2);shape(rr(-54,-620,108,190,26),'#A9D6E6',6);ink(curve([[-52,-560],[0,-552],[54,-560]],2,0),4,'#FFFFFF');box(-30,-370,60,46,C.blueL,5);dot(-14,-384,8,C.tom);dot(14,-384,8,C.blueD)});plant(1380,1050,1,'#8CA35A','#6B7F45',C.cream);
 box(-430,690,380,350,C.blueL,7);for(const y of[800,910])ln(-420,y,-60,y,5);for(const y of[750,855,970])box(-270,y,60,14,C.ink,0);at(-240,690,()=>{box(-130,-110,260,110,C.cream,6,2);box(-90,-170,180,62,'#FFFFFF',5);box(-100,-60,200,16,C.ink,0);dot(96,-88,8,C.tom)});
 tiles('#6F88A8','#7B94B2',180);},
live(o){gl(o);clockHands(978,170,58,o);const n=N(o);// tube lamp
 G(()=>{ctx.translate(540,-260);ctx.rotate(Math.sin(T*.7)*.006);ln(-110,-70,-110,270,4);ln(110,-70,110,270,4);box(-190,270,380,34,C.tealL,6,4);R(-178,302,362,16,n?'#FFF3B8':'#FFFFFF');ink(rr(-176,300,362,18,6),4)})}}}

// ==================================================================== ВРАЧ
{const g=[452,100,220,300],gl=glass(...g,{v:[.5],h:[.33]});
SETS.doctor={floor:1180,lamp:[560,-190],
bg(o){const up='#FBF6EA',lo='#F3B5A2';R(X0,Y0,XW,1400,up);for(let x=X0;x<X1;x+=110)for(let y=-280+((x-X0)/110%2)*55;y<600;y+=110){R(x-9,y-3,18,6,'#EFE4CF');R(x-3,y-9,6,18,'#EFE4CF')}
 R(X0,620,XW,420,lo);R(X0,608,XW,14,C.tom);for(let x=X0+40;x<X1;x+=200)ln(x,640,x,1000,4,'#E9A28D');skirt(C.cream,36);glow(400,660,200,250,o);
 // eye chart
 at(236,236,()=>{box(-118,-170,224,352,'#FFFFFF',6,2);txt('Ш Б',-4,-88,74,C.ink,'700 {}px Ru');txt('М Н К',-4,-22,50,C.ink,'700 {}px Ru');txt('Ы М Б Ш',-4,28,36,C.ink,'700 {}px Ru');txt('Б Ы Н К М',-4,68,27,C.ink,'700 {}px Ru');txt('к о т и к',-4,102,20,C.ink,'700 {}px Ru');R(-90,122,168,6,C.tom);txt('р ы б а',-4,150,13,C.ink,'700 {}px Ru')});
 win(...g,o,{view:'city',v:[.5],h:[.33]});
 G(()=>{ctx.globalAlpha=.78;R(465,290,86,98,'#F3F8F4');R(573,290,86,98,'#F3F8F4')});
 // glass cabinet
 box(760,74,260,360,C.cream,7);box(780,98,220,310,'#CDE6E4',5);for(const y of[196,296])box(780,y,220,10,C.blueD,3);ln(890,100,890,406,6);
 const bt=(x,y,w,h,c)=>{box(x-w/2,y-h,w,h,c,4);box(x-w/4,y-h-14,w/2,14,C.ink,0);R(x-w/2+4,y-h*.6,w-6,h*.3,C.cream)};bt(812,194,30,54,C.crust);bt(850,194,28,40,C.tom);bt(926,194,34,58,C.tealL);bt(970,194,30,42,C.yel);bt(816,294,36,44,C.pink);bt(858,294,26,60,C.blueD);bt(924,294,28,50,C.yel);bt(966,294,40,60,C.crust);box(800,356,70,48,C.cream,4);R(829,362,12,36,C.tom);R(817,374,36,12,C.tom);shape(ell(946,384,28,18,3,.4),C.tealL,4);
 // skeleton in a fur hat (he is always cold here)
 at(52,1040,()=>{const b='#FFFDF3';ln(0,0,0,-560,9,C.blueD);ln(-50,-2,50,-2,12,C.blueD);const bone=(p,w,id)=>{ink(curve(p,id,.3),w+7);ink(curve(p,id,.3),w,b)};
  bone([[-20,-268],[-28,-150],[-24,-34]],11,1);bone([[20,-268],[28,-150],[26,-34]],11,2);bone([[-58,-446],[-78,-360],[-64,-262]],10,3);bone([[58,-446],[78,-360],[66,-262]],10,4);bone([[0,-470],[0,-290]],12,5);bone([[-58,-450],[0,-462],[58,-450]],11,6);for(let i=0;i<4;i++)bone([[-44+i*4,-424+i*30],[0,-434+i*30],[44-i*4,-424+i*30]],9,7+i);
  shape(blob([[-42,-296],[-16,-276],[16,-276],[42,-296],[30,-256],[0,-246],[-30,-256]],9,.5),b,5);shape(blob([[-44,-560],[-30,-598],[30,-598],[44,-560],[34,-524],[20,-492],[-20,-492],[-34,-524]],11,.6),b,6);for(const s of[-1,1])fill(ell(s*17,-546,12,14,s+3,.3),C.ink);fill(poly([[0,-530],[-6,-518],[6,-518]],2,0),C.ink);ln(-16,-506,16,-506,4);for(const x of[-8,0,8])ln(x,-512,x,-500,3);
  shape(blob([[-52,-572],[-58,-612],[-30,-640],[30,-640],[58,-612],[52,-572],[0,-582]],13,1),C.wood,6);shape(blob([[-54,-584],[-40,-604],[40,-604],[54,-584],[40,-568],[-40,-568]],14,1),'#B5622F',5);shape(blob([[-62,-590],[-46,-584],[-44,-530],[-60,-520],[-68,-550]],15,.8),'#B5622F',5);shape(blob([[62,-590],[46,-584],[44,-530],[60,-520],[68,-550]],16,.8),'#B5622F',5)});
 // sides: screen, couch, height scale
 box(1130,360,400,600,C.aqua,7);ln(1262,364,1262,956,5);ln(1396,364,1396,956,5);for(const x of[1136,1520])ln(x,956,x,1040,9);
 box(-420,770,300,60,C.tealL,6);for(const x of[-400,-140])ln(x,830,x,1040,10);box(-410,735,90,36,C.cream,5);
 tiles('#EDEFE2','#C4DDD3',150)},
live(o){gl(o);pendant(560,o,'globe',C.cream,196)}}}

// ==================================================================== МЕТРО
{const BAY=[-540,-180,180,540,900,1260,1620];
SETS.metro={floor:1180,lit:true,
bg(o){const m='#F3E3C3',m2='#E6D0A6',d='#1D5A62',wine='#8C2F39';
 R(X0,Y0,XW,1400,m);
 // vault with coffers and lamps
 R(X0,Y0,XW,320,'#EFB95A');for(let x=X0+20;x<X1;x+=120)for(const y of[-294,-192,-90]){box(x+14,y,92,74,'#F6CB78',0,x+y);dia(x+60,y+37,20,20,'#E09A28')}
 box(X0-10,10,XW+20,38,m,6,3);R(X0,48,XW,8,wine);for(let x=X0+20;x<X1;x+=60)dia(x+30,29,11,8,wine);
 // arches to the platforms
 for(let i=0;i<6;i++){const x=BAY[i]+62,w=236,y=234;const P=archP(x,y,w,FL-y,130),Q=archP(x-26,y-30,w+52,FL-y+30,150);fill(Q,wine);ink(Q,6);G(()=>{ctx.clip(P);R(x,y,w,FL,d);
   for(let a=x+59;a<x+w;a+=59)R(a,300,4,740,'#19525B');for(let b=456;b<900;b+=74)R(x,b,w,4,'#19525B');
   R(x,316,w,92,'#2E8088');R(x,312,w,5,C.yel);R(x,406,w,5,C.yel);
   R(x,908,w,132,'#0F3540');R(x,896,w,12,C.yel);R(x,960,w,6,'#4F6E78');
   if(i!==3)txt('РЫБНАЯ',x+w/2,376,37,C.cream)});ink(P,6);
  const k=new Path2D();k.moveTo(x+w/2-24,y-36);k.lineTo(x+w/2+24,y-36);k.lineTo(x+w/2+15,y+16);k.lineTo(x+w/2-15,y+16);k.closePath();shape(k,C.yel,5)}
 // the way out
 at(720,352,()=>{ln(-70,-64,-70,-32,6);ln(70,-64,70,-32,6);box(-104,-34,208,68,C.cream,6,2);txt('ВЫХОД',-24,11,29,C.ink);ink(curve([[54,0],[84,0]],1,0),8,C.tom);ink(curve([[70,-14],[86,0],[70,14]],1,0),8,C.tom)});
 // marble pillars
 for(const c of BAY){box(c-36,262,72,780,m,0,c);ln(c-34,274,c-34,1010,4,m2);ln(c+36,274,c+36,1010,4,m2);for(const[a,b]of[[-14,420],[8,640],[-6,860]])ink(curve([[c+a,b],[c+a+18,b+34],[c+a+6,b+78],[c+a+22,b+110]],b+c,1),3,m2);box(c-44,996,88,44,wine,6,c);}
 // mosaic medallions above the pillars
 [[180,1],[900,0],[-180,2],[1260,2]].forEach(([x,k])=>at(x,158,()=>{shape(ell(0,0,80,80,k+3,.8),C.yel,6);fill(ell(0,0,66,66,k+5,.6),k===1?wine:'#1D6A72');ink(ell(0,0,66,66,k+5,.6),4);
  if(k===0){fill(blob([[-44,2],[-18,-22],[18,-15],[32,0],[18,17],[-18,24]],4,.5),C.tom);fill(poly([[26,0],[52,-22],[52,24]],4,.5),C.tom);dot(-22,-4,6,C.cream);dot(-22,-4,2.5,C.ink);for(const a of[-6,8])ink(curve([[a,-12],[a+8,0],[a,12]],1,0),4,C.yel);ink(curve([[-40,38],[-20,32],[0,40],[20,32],[40,38]],1,0),5,C.aqua)}
  else if(k===1){fill(blob([[-34,10],[-37,-40],[-17,-24],[17,-24],[37,-40],[34,10],[18,34],[-18,34]],5,.5),C.blueL);for(const s of[-1,1]){fill(ell(s*15,-2,9,11,1,0),C.green);dot(s*15,0,4.5,C.ink)}fill(poly([[-6,12],[6,12],[0,19]],1,0),C.tom);for(const s of[-1,1])ln(s*14,18,s*36,14,3)}
  else{dot(0,0,20,C.yel);for(let a=0;a<10;a++)at(0,0,()=>fill(poly([[-6,-28],[6,-28],[0,-48]],a,.3),a%2?C.tom:C.yel),1,a/10*TAU)}}));
 // the clock that counts seconds since the last train
 ln(470,52,470,100,7);ln(610,52,610,100,7);box(434,96,212,88,C.ink,0,4);box(444,106,192,68,'#2A3048',0,5);
 // polished floor
 R(X0,FL,XW,460,'#DCC3A6');for(let r=0;r<7;r++)for(let q=-9;q<9;q++){const a=ROW[r],b=ROW[r+1],w=180;if((r+q)&1)fill(poly([[fx(q*w,a),a],[fx(q*w+w,a),a],[fx(q*w+w,b),b],[fx(q*w,b),b]],r*20+q,.8),'#E9D5B9')}
 for(const[a,b]of[[ROW[1],ROW[1]+9],[ROW[4],ROW[4]+17]])R(X0,a,XW,b-a,wine);grain(X0,FL,XW,460,.06);ln(X0,FL,X1,FL,7)},
live(o){const s=Math.floor(T+37)%240;txt(Math.floor(s/60)+':'+String(s%60).padStart(2,'0'),540,160,56,'#FF8A5C','700 {}px Ru')}}}

// ==================================================================== ВАГОН
{const g=[150,70,780,400],[wx,wy,ww,wh]=g,PW=1600;let L;
function build(){const bf=BF;BF=0;const hills=(b,a,f,id)=>{const P=new Path2D();P.moveTo(0,10);for(let x=0;x<=PW;x+=40)P.lineTo(x,-b-Math.sin(x/PW*TAU*f+id)*a-Math.sin(x/PW*TAU*(f+2)+id*2)*a*.4);P.lineTo(PW,10);P.closePath();return P};
 const fir=new Path2D(),cap=new Path2D(),tr=new Path2D(),cr=new Path2D(),hs=new Path2D(),rf=new Path2D(),wi=new Path2D(),po=new Path2D();
 for(let i=0;i<16;i++){const x=i*100+hash(i,1)*60,h=90+hash(i,2)*70;if(i%4===3)continue;for(let k=0;k<3;k++){fir.moveTo(x-34+k*7,-h*.28*k-14);fir.lineTo(x,-h*.28*k-h*.45);fir.lineTo(x+34-k*7,-h*.28*k-14)}cap.moveTo(x-12,-h*.8);cap.lineTo(x,-h*1.01);cap.lineTo(x+13,-h*.8)}
 for(const x of[340,900,1340]){hs.rect(x,-74,96,74);rf.moveTo(x-12,-72);rf.lineTo(x+48,-126);rf.lineTo(x+108,-72);rf.closePath();wi.rect(x+16,-52,22,26);wi.rect(x+56,-52,22,26)}
 for(let i=0;i<5;i++){const x=i*320+80+hash(i,7)*120;tr.rect(x-6,-430,12,460);cr.rect(x-6,-345,9,7);cr.rect(x-6,-250+i*9,9,7);cr.rect(x-2,-170,8,7);cr.rect(x-6,-100-i*8,9,7);cr.rect(x-2,-40,8,7)}
 for(const x of[0,800]){po.rect(x-7,-390,14,420);po.rect(x-44,-350,88,10)}
 BF=bf;return{h1:hills(130,34,2,1),h2:hills(84,18,3,2),gr:hills(40,6,4,3),fir,cap,tr,cr,hs,rf,wi,po}}
const scroll=(v,f)=>{const a=-((T*v)%PW);for(const k of[0,1]){const x=a+k*PW;if(x>ww||x+PW<0)continue;G(()=>{ctx.translate(x,0);f()})}};
const tea=()=>{// tea glass in its metal holder, trembling
 const j=Math.sin(T*31)*1.2*(Math.sin(T*1.3)>.1?1:.2);G(()=>{ctx.translate(560+j,470);fill(poly([[-30,-104],[30,-104],[26,-6],[-26,-6]],1,0),'#F2E9D4');fill(poly([[-28,-78],[28,-78],[26,-6],[-26,-6]],2,0),'#C9602A');ink(poly([[-30,-104],[30,-104],[26,-6],[-26,-6]],1,.3),4);ln(8,-100,22,-134,6,C.blueD);shape(poly([[-33,-56],[33,-56],[29,0],[-29,0]],3,.4),C.blueL,5);ink(curve([[33,-50],[58,-44],[54,-16],[31,-12]],4,.3),8);dia(0,-28,12,15,C.yel,5)})};
SETS.train_inside={floor:1180,lit:true,
bg(o){const w='#DE9A55',w2='#CE8540';R(X0,Y0,XW,1400,w);
 // plywood panels with veins
 for(let x=X0,i=0;x<X1;x+=250,i++){for(let k=0;k<5;k++){const y=540+k*88+hash(i,k)*30;ink(curve([[x+24,y],[x+90,y+12*(hash(k,i)-.5)],[x+160,y+18*(hash(i,k+7)-.5)],[x+226,y+4]],i*7+k,1),4,w2)}ln(x,500,x,1006,5,'#B36A2E')}
 R(X0,Y0,XW,330,C.cream);ln(X0,30,X1,30,6);
 skirt(C.blueD,44);
 // window with soft corners
 {const A=rr(wx-30,wy-30,ww+60,wh+60,60);shape(A,C.cream,7);fill(rr(wx,wy,ww,wh,40),pal(o).sky);ink(rr(wx,wy,ww,wh,40),6)}
 box(wx-52,wy+wh+24,ww+104,30,C.cream,6);
 // luggage rack strip above, seat numbers
 box(X0-10,-60,XW+20,26,C.blueD,6,4);at(220,-60,()=>{box(-90,-130,180,130,C.tealL,6,2);box(-30,-150,60,24,C.wood,5)});at(760,-60,()=>{box(-110,-110,220,110,C.tom,6,3);R(-106,-70,214,14,C.yel);box(-30,-132,60,24,C.wood,5)});
 // seats peeking in from both sides
 for(const s of[0,1])G(()=>{ctx.translate(s?1080:0,0);if(s)ctx.scale(-1,1);shape(rr(-470,560,492,490,44),C.teal,7);ink(curve([[-420,610],[-60,606],[-26,640],[-22,850]],3,.5),5,C.tealD);ln(38,960,38,1040,12,C.ink);shape(rr(-470,862,540,104,34),C.tealL,7);ink(curve([[-440,890],[20,888]],3,.5),5,'#4DA59C');
  box(-230,552,190,74,C.cream,5);for(let k=0;k<4;k++)dia(-202+k*44,590,10,13,C.tom,k)});
 at(44,250,()=>{box(-34,-44,72,88,C.blueD,5,2);txt('7',1,24,56,C.cream)});at(1036,250,()=>{box(-34,-44,72,88,C.blueD,5,2);txt('8',1,24,56,C.cream)});
 // ribbed floor
 R(X0,FL,XW,460,'#5A6E8C');for(let i=-30;i<=30;i++)ln(fx(i*46,FL),FL,fx(i*46,Y1),Y1,4,'#4A5C78',i+90);grain(X0,FL,XW,460,.08);ln(X0,FL,X1,FL,7)},
live(o){L=L||build();const p=pal(o),n=p.n,e=p.e,s=p.s,c=(a,b,d,f)=>s?(n?f:e?'#FBE3D9':d):n?b:e?'#C9A062':a;
 G(()=>{const P=rr(wx+4,wy+3,ww-6,wh-6,38);ctx.clip(P);R(wx,wy,ww,wh,p.sky);if(o.weather!=='rain')fill(ell(wx+ww*.74,wy+(e?150:84),34,34,1,.4),n?'#FFE79A':e||o.weather!=='sun'?C.tom:C.yel);if(n)for(let i=0;i<16;i++)dot(wx+hash(i,81)*ww,wy+hash(i,82)*wh*.45,2+hash(i,3)*1.5,'#E8E4C8');
  ctx.translate(wx,wy+wh);
  scroll(26,()=>fill(L.h1,n?'#22315F':e?'#D98F86':s?'#B9D5DE':'#A5CDBD'));
  scroll(70,()=>fill(L.h2,c('#8CBF8F','#1D4450','#E4F0F2','#5E72AC')));
  scroll(120,()=>{ctx.translate(0,-64);fill(L.fir,n?'#13303F':e?'#6F6C48':'#3F8A66');if(s)fill(L.cap,p.cap);fill(L.hs,n?'#2B2C4A':'#B5622F');fill(L.rf,s?p.cap:n?'#3B1A2C':C.tom);fill(L.wi,n||e?C.yel:C.cream)});
  scroll(170,()=>fill(L.gr,c('#A9CF86','#1B3A40','#FFFFFF','#8496C8')));
  scroll(520,()=>{fill(L.tr,n?'#7F8DB8':'#FDF8EA');fill(L.cr,C.ink);fill(L.po,n?'#0F1834':'#6B4A3A')});
  if(s||o.weather==='rain'){const A=new Path2D();for(let i=0;i<26;i++){const u=(T*(s?.5:1.1)+hash(i,2))%1,X=ww*(1.1-((hash(i,3)+T*(s?.35:.5))%1)*1.2),Y=-wh+u*wh;if(s){const r=3+hash(i,4)*4;A.moveTo(X+r,Y);A.arc(X,Y,r,0,TAU)}else{A.moveTo(X,Y);A.lineTo(X-30,Y+20)}}s?fill(A,'#FFFFFF'):ink(A,3.5,'#EAF5F4')}});
 // short curtains sway
 for(const k of[0,1])G(()=>{ctx.translate(k?wx+ww+10:wx-10,wy-8);if(k)ctx.scale(-1,1);const a=Math.sin(T*2.1+k)*5;shape(blob([[-12,0],[118,0],[112+a,120],[70+a,230],[96+a,300],[-14+a*.5,304],[-18,150]],k+20,.5),C.cream,6);ink(curve([[34,20],[30,110],[36+a,220]],3,.5),4,'#E2CDA4');ink(curve([[74,20],[70,110],[54+a,220]],4,.5),4,'#E2CDA4');ink(curve([[-12,238],[30+a,226],[70+a,230]],5,.4),11,C.tom)});
 ln(wx-60,wy-12,wx+ww+60,wy-12,9,C.crust);tea()}}}

// ==================================================================== БУМАГА
{const K={red:['#E9654C','#D85339'],blue:['#A4C2D8','#92B2CB'],green:['#A9CDB4','#98BFA4'],yellow:['#F6C65B','#EDBA4C'],pink:['#F4AE9C','#E99C88']};
SETS.paper={floor:1180,bg(o){const[a,b]=K[o.color]||K.yellow;R(X0,Y0,XW,1800,a);for(let r=0;r<17;r++)for(let q=0;q<20;q++)dia(X0+q*110+(r%2)*55,Y0+r*112+20,16,20,b,r*q);grain(X0,Y0,XW,1800,.02)},live(){}}}
})();
