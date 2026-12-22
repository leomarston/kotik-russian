/* Places every language can use: no words, only pictograms and numbers. Wall y<1040, floor y 1040..1500, feet at `floor`.
   Extra fields the player may use: `front(o)` = drawn over the people (dashboard of the car), `out:true` = daylight place, tint it like the street,
   `lit:true` = never add the night tint, `lamp` = start of the night light cone. `live` runs under the people as everywhere. */
(()=>{
const X0=-460,X1=1540,Y0=-300,Y1=1500,XW=X1-X0,FL=1040,TAU=6.2832,LEAF='#2F8F62',LEAFD='#1F6B4F',GLOW='#FFD977',SNOW='#FBFDFD';
// ---------- small tools
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),st=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mix=(a,b,k)=>{const p=hx(a),q=hx(b);return st(p.map((v,i)=>v+(q[i]-v)*k))};
const R=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
const ln=(x0,y0,x1,y1,w=5,c=C.ink,id=x0+y0)=>ink(curve([[x0,y0],[(x0+x1)/2,(y0+y1)/2],[x1,y1]],id,.6),w,c);
const cv=(p,w=5,c=C.ink,id=3,a=.5)=>ink(curve(p,id,a),w,c);
const box=(x,y,w,h,c,k=6,id=x+y)=>shape(poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],id,.7),c,k);
const quad=(p,c,k=6,id=p[0][0]+p[0][1])=>shape(poly(p,id,.6),c,k);
const dot=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()};
const at=(x,y,f,s=1,r=0)=>G(()=>{ctx.translate(x,y);if(r)ctx.rotate(r);if(s!==1)ctx.scale(s,s);f()});
const flip=f=>G(()=>{ctx.scale(-1,1);f()});
const dia=(x,y,a,b,c,id=x*3+y)=>fill(poly([[x,y-b],[x+a,y],[x,y+b],[x-a,y]],id,.6),c);
const txt=(s,x,y,px,c=C.ink,f='700 {}px Ru',al='center')=>{ctx.font=f.replace('{}',px);ctx.fillStyle=c;ctx.textAlign=al;ctx.textBaseline='alphabetic';ctx.fillText(s,x,y)};
const DELA='400 {}px Dela';
const grain=(x,y,w,h,a)=>{if(!SPK)return;G(()=>{ctx.globalAlpha=a;ctx.fillStyle=SPK;ctx.fillRect(x,y,w,h)})};
const N=o=>o.time==='night',E=o=>o.time==='evening',M=o=>o.time==='morning',S=o=>o.weather==='snow',W=o=>o.weather==='rain',D=o=>!N(o)&&!E(o)&&!M(o);
// ---------- floors in gentle perspective
const fx=(u,y)=>540+u*(1+(y-FL)*.0012);
const ROW=[0,1,2,3,4,5,6,7].map(n=>FL+(1/(1-n*.06)-1)/.0012);
function boards(c,line,w=140){R(X0,FL,XW,Y1-FL,c);for(let i=-10;i<=10;i++){const u=i*w+w/2;ln(fx(u,FL),FL,fx(u,Y1),Y1,5,line,i+50);for(let k=0;k<2;k++){const y=FL+40+k*210+hash(i,k+3)*150;ln(fx(u,y),y,fx(u+w,y),y,4,line,i*3+k)}}grain(X0,FL,XW,Y1-FL,.07);ln(X0,FL,X1,FL,7)}
function tiles(c1,c2,w=150,line){R(X0,FL,XW,Y1-FL,c1);for(let r=0;r<7;r++)for(let q=-9;q<9;q++)if((r+q)&1){const a=ROW[r],b=ROW[r+1];fill(poly([[fx(q*w,a),a],[fx(q*w+w,a),a],[fx(q*w+w,b),b],[fx(q*w,b),b]],r*20+q,.8),c2)}
 if(line){for(let r=1;r<7;r++)ln(X0,ROW[r],X1,ROW[r],4,line,r);for(let q=-9;q<=9;q++)ln(fx(q*w,FL),FL,fx(q*w,Y1),Y1,4,line,q+70)}grain(X0,FL,XW,Y1-FL,.06);ln(X0,FL,X1,FL,7)}
const skirt=(c,h=36)=>{R(X0,FL-h,XW,h,c);ln(X0,FL-h,X1,FL-h,6,C.ink,91)};
// window light lying on wall and floor
function glow(x,y,w,h,o){if(N(o)||W(o)||S(o))return;G(()=>{ctx.globalAlpha=D(o)?.2:.26;const c=E(o)?'#FFB27A':M(o)?'#FFE29A':'#FFF3B8',k=E(o)?.3:-.3,a=(w-16)/2,b=(h-16)/2,q=(u,v)=>[x+u+v*k,y+v];for(const i of[0,a+16])for(const j of[0,b+16])fill(poly([q(i,j),q(i+a,j),q(i+a,j+b),q(i,j+b)],1,0),c)})}
// ---------- what is outside a window
function pal(o){const n=N(o),e=E(o),m=M(o),r=W(o),s=S(o),k=(a,b,c,d)=>n?a:e?b:m?c:d;
 return{n,e,m,r,s,sky:n?'#2A3C74':r?(e?'#C7A09C':'#A9BDC9'):s&&!e&&!m?'#C9E2E8':k(0,'#F6B08E','#FBD3BE','#BFE0E6'),low:n?'#3A4F8E':r?'#BCCBD2':k(0,'#FBD09C','#FFEBC0','#DDF0E8'),
  a:k('#18234C','#C9828A','#C3AEC4',r?'#86A2B2':'#8FB7C6'),b:k('#101938','#9C5F74','#9E8DAE',r?'#68879A':'#6C98AD'),d:k('#22305E','#E3A08F','#E2BFC0','#B9D3D6'),
  roof:k('#2B2C4A','#B5563F','#D47A5F','#D0694A'),roof2:k('#22264A','#8E4654','#A8697A','#9C5B63'),wall:k('#26305C','#E9A88A','#F3D6BC','#F0E0C2'),
  gr:s?k('#93A5D2','#FCE6DC','#FFF3EC','#FFFFFF'):k('#1D4A4C','#A99A5E','#B4C78E','#8CBF8F'),tree:k('#173F45','#7F7A4E','#8FA673','#5FA27C'),sea:k('#1D4468','#C97F78','#8FC3BE','#5DB5B0'),cap:n?'#B9C6E8':'#FFFFFF',iron:n?'#0C1430':C.ink,
  w:(i,j)=>n?(hash(i,j)>.45?C.yel:'#2B3A6B'):e?(hash(i,j)>.6?'#FFE08A':'#E9B7AC'):m?(hash(i,j)>.85?'#FFE08A':'#EFE3EA'):'#E6F3F2'}}
const cloud=(x,y,s,c)=>at(x,y,()=>fill(blob([[-80,0],[-50,-24],[-14,-40],[26,-30],[66,-20],[90,0],[0,7]],2,.6),c),s);
const aerial=(x,y,c,s=1)=>at(x,y,()=>{const P=new Path2D();P.moveTo(0,0);P.lineTo(0,-84);for(const k of[36,54,72]){P.moveTo(-26+k*.16,-k-8);P.lineTo(26-k*.16,-k-8)}ink(P,4,c)},s);
const VIEW={
 roofs(p){for(let i=0;i<9;i++){const x=-560+i*132,h=170+hash(i,3)*90;R(x,-h,120,h,p.d);for(let j=0;j<4;j++)for(let q=0;q<3;q++)R(x+14+q*36,-h+20+j*40,18,22,p.w(i*3+q,j+5))}
  [[-430,120,190,0],[-190,170,170,1],[70,110,210,0],[330,150,180,1]].forEach(([x,h,w,k],i)=>{R(x-w/2,-h,w,h+30,k?p.wall:p.a);fill(poly([[x-w/2-16,-h],[x-w*.3,-h-56],[x+w*.3,-h-56],[x+w/2+16,-h]],i,.6),k?p.roof:p.roof2);for(let q=0;q<4;q++)R(x-w/2+18+q*(w-24)/4,-h+24,22,30,p.w(i*5+q,3));R(x+w*.12,-h-86,26,40,p.roof2);R(x+w*.12-5,-h-90,36,8,p.s?p.cap:p.b);if(p.s)fill(poly([[x-w/2-16,-h+3],[x-w*.3,-h-64],[x+w*.3,-h-64],[x+w/2+16,-h+3],[x+w*.3,-h-46],[x-w*.3,-h-46]],i,1),p.cap);aerial(x-w*.2,-h-54,p.iron,.8)})},
 street(p){const k=p.n?['#2B3A6B','#223061','#2F3F72']:p.e?['#E39A86','#D4837C','#E8AE8A']:p.m?['#F6D3B0','#EDBFB4','#DCD8C4']:['#F0C08A','#E9A88F','#CFE0C0'];[[-520,300,250,0],[-270,350,230,1],[-40,310,250,2],[210,360,250,1],[460,300,200,0]].forEach(([x,h,w,c],i)=>{R(x,-h,w,h,k[c]);R(x-6,-h-10,w+12,14,p.s?p.cap:p.n?'#18234C':'#FBF0D9');for(let q=0;q<3;q++)for(let j=0;j<3;j++){const X=x+26+q*(w-30)/3,Y=-h+36+j*88;R(X,Y,36,52,p.w(i*3+q,j));R(X-5,Y+52,46,6,p.n?'#18234C':'#FBF0D9')}});
  R(-700,-44,1400,60,p.s?p.gr:p.n?'#1B2548':'#A9B4BE');at(70,-40,()=>{ln(0,40,0,-210,9,p.iron);ln(-22,-206,22,-206,7,p.iron);fill(poly([[-22,-210],[-12,-262],[12,-262],[22,-210]],3,.3),p.n||p.e?'#FFE79A':'#FBF0D9');ink(poly([[-22,-210],[-12,-262],[12,-262],[22,-210]],3,.3),4)})},
 bay(p){R(-700,-190,1400,200,p.sea);for(let i=0;i<16;i++){const y=-176+hash(i,3)*120,x=-330+hash(i,4)*660;ln(x-18,y,x+18,y,4,mix(p.sea,'#FFFFFF',p.n?.2:.4),i)}
  fill(blob([[120,-186],[190,-232],[280,-256],[400,-240],[520,-186]],2,.5),p.a);at(-30,-178,()=>{fill(poly([[4,-8],[4,-96],[52,-8]],1,0),p.n?'#8E9CC4':'#FFFFFF');fill(poly([[-3,-8],[-3,-78],[-34,-8]],1,0),p.n?'#8A3A4C':C.tom);fill(poly([[-44,-4],[56,-4],[38,14],[-30,14]],1,0),p.roof2)});
  R(-700,-62,1400,80,p.s?p.gr:p.n?'#3A4468':p.e?'#E9B07E':'#F6E0B0');for(let x=-600;x<600;x+=40)R(x,-86,8,34,p.cap);R(-600,-92,1200,9,p.cap)}};
function outside(P,x,y,w,h,o,kind,H=460){const p=pal(o);G(()=>{ctx.clip(P);R(x-4,y-4,w+8,h+8,p.sky);const s=h/H;if(!p.r)fill(blob([[x-40,y+h*.55],[x+w*.3,y+h*.47],[x+w*.7,y+h*.56],[x+w+40,y+h*.48],[x+w+40,y+h+40],[x-40,y+h+40]],5,.4),p.low);
 if(p.n&&!p.r){fill(ell(x+w*.24,y+h*.19,30*s,30*s,200,.4),C.yel);dot(x+w*.24+13*s,y+h*.19-8*s,25*s,p.sky);for(let i=0;i<16;i++)dot(x+hash(i,81)*w,y+hash(i,82)*h*.5,1.6+hash(i,3)*1.6,'#E8E4C8')}
 else if(!p.r&&!p.s)fill(ell(x+w*(p.m?.74:.23),y+h*(p.e?.36:p.m?.42:.2),30*s,30*s,200,.4),p.m?C.yel:C.tom);
 if(!p.n)for(const[a,b]of[[.72,.13],[.4,.07]])cloud(x+w*a,y+h*b+20*s,s*.7,p.e?'#FBD3BC':p.r?'#8FA5B4':p.m?'#FFF1E2':'#EAF5F4');
 ctx.translate(x+w/2,y+h);ctx.scale(s,s);VIEW[kind](p)})}
function win(x,y,w,h,o,k={}){const P=rr(x,y,w,h,6),c=k.frame||C.cream;outside(P,x,y,w,h,o,k.view,k.H);
 G(()=>{ctx.strokeStyle=c;ctx.lineWidth=26;ctx.stroke(P);ctx.lineWidth=14;ctx.save();ctx.clip(P);ctx.beginPath();for(const b of k.v||[.5]){ctx.moveTo(x+w*b,y);ctx.lineTo(x+w*b,y+h)}for(const b of k.h||[.33]){ctx.moveTo(x,y+h*b);ctx.lineTo(x+w,y+h*b)}ctx.stroke();ctx.restore();ctx.strokeStyle=C.ink;ctx.lineWidth=5;ctx.stroke(rr(x-12,y-15,w+26,h+26,6))});
 if(k.sill!==0){quad([[x-30,y+h+12],[x+w+30,y+h+12],[x+w+22,y+h+38],[x-22,y+h+38]],c,6,203)}}
function drapes(x,y,w,len,c,cd,wd=96,rod=C.wood,tie){for(const s of[0,1])G(()=>{ctx.translate(s?x+w+26:x-26,y-34);if(s)ctx.scale(-1,1);shape(blob([[-14,0],[wd,0],[wd*.875,len*.33],[wd*.42,len*.62],[wd*.1,len],[-24,len+8],[-20,len*.5]],204+s,.8),c,6);for(const k of[0,1,2])cv([[8+k*wd*.27,16],[4+k*wd*.21,len*.33],[k*wd*.09,len*.62]],5,cd,206+k);if(tie){cv([[-22,len*.6],[wd*.2,len*.66],[wd*.44,len*.61]],10,tie,3);dot(wd*.44,len*.64,8,tie)}});
 cv([[x-70,y-36],[x+w+70,y-36]],12,rod,208);for(const q of[x-74,x+w+74])shape(ell(q,y-36,11,11,q,.3),rod,4)}
// glass between the bars, minus the drapes: clip for live rain and snow
function panes(x,y,w,h,v=[.5],u=[.33],inset=0){const P=new Path2D(),a=[0,...v,1],b=[0,...u,1];for(let i=0;i<a.length-1;i++)for(let j=0;j<b.length-1;j++){const l=Math.max(x+a[i]*w+(i?8:14),x+inset),r=Math.min(x+a[i+1]*w-(i===a.length-2?14:8),x+w-inset),t=y+b[j]*h+(j?8:14),q=y+b[j+1]*h-(j===b.length-2?14:8);if(r>l&&q>t)P.rect(l,t,r-l,q-t)}return P}
function fall(o,P,x,y,w,h,n=26){if(!S(o)&&!W(o))return;G(()=>{ctx.clip(P);const A=new Path2D();if(S(o)){for(let i=0;i<n;i++){const u=(T*(.07+hash(i,1)*.07)+hash(i,2))%1,r=2.5+hash(i,4)*3.5,X=x+hash(i,3)*w+Math.sin(T+i)*12,Y=y+u*(h+20)-10;A.moveTo(X+r,Y);A.arc(X,Y,r,0,TAU)}fill(A,'#FFFFFF')}
 else{for(let i=0;i<n;i++){const u=(T*(.9+hash(i,1)*.5)+hash(i,2))%1,X=x+hash(i,3)*(w+60)-u*30,Y=y+u*(h+60)-50;A.moveTo(X,Y);A.lineTo(X-8,Y+34)}ink(A,3.5,'#EAF5F4')}})}
// ---------- hanging lamps, swing from y=-260
function pendant(x,o,k,c,len=236){const hot=N(o)||E(o)?'#FFF3B8':C.cream;G(()=>{ctx.translate(x,-260);ctx.rotate(Math.sin(T*1.1+x)*.018);ln(0,-70,0,len,6);ctx.translate(0,len+4);
 if(k==='cone'){shape(blob([[-20,0],[-70,46],[-112,96],[0,110],[112,96],[70,46],[20,0]],213,.6),c,6);fill(ell(0,104,36,14,214,.4),hot)}
 else if(k==='globe'){shape(ell(0,52,56,54,213,.6),hot,6);quad([[-22,-8],[22,-8],[28,10],[-28,10]],C.crust,5,4);cv([[-30,34],[-34,52],[-26,72]],6,'#FFFFFF')}
 else{shape(blob([[-26,0],[-84,34],[-96,74],[0,84],[96,74],[84,34],[26,0]],213,.6),c,6);shape(blob([[-34,80],[-26,104],[0,114],[26,104],[34,80],[0,86]],215,.4),hot,5)}})}
const flame=(x,y,s,id)=>{const f=Math.sin(T*9+id)*.08+Math.sin(T*13.7+id*2)*.06;G(()=>{ctx.globalAlpha=.15+f*.3;dot(x,y-16*s,58*s,GLOW);ctx.globalAlpha=1;ctx.translate(x,y);ctx.rotate(f*1.4);ctx.scale(s,s*(1+f));shape(blob([[0,0],[-10,-12],[-6,-28],[0,-46],[7,-26],[10,-12]],id,.5),'#FFB03C',4,1,-1);fill(blob([[0,-3],[-5,-11],[0,-25],[5,-11]],id,.3),'#FFF3B8')})};
// ---------- furniture that several places share
function books(x,y,w,h,id=1){const c=[C.tom,C.cream,C.blueD,C.yel,C.maroon,C.tealL,C.pink,C.crust];let a=x,i=0;while(a<x+w-18){const b=18+hash(i,id)*20,t=h*(.72+hash(i,id+4)*.28);box(a,y-t,b,t,c[Math.floor(hash(i,id+9)*8)],4,a+id);if(hash(i,id+2)>.5)R(a+5,y-t+14,b-8,6,C.ink);a+=b+1;i++}}
const suitcase=(x,y,w,h,c,k=C.yel)=>{box(x+w/2-24,y-h-18,48,20,C.wood,5);box(x,y-h,w,h,c,6);for(const q of[.2,.72])R(x+w*q,y-h+3,w*.08,h-7,k)};
const paw=(x,y,s,c)=>at(x,y,()=>{fill(blob([[-15,8],[-9,-6],[0,-10],[9,-6],[15,8],[0,13]],1,0),c);for(const[a,b]of[[-17,-11],[-6,-21],[6,-21],[17,-11]])fill(ell(a,b,5,7,1,0),c)},s);
const fishbone=(x,y,s,c)=>at(x,y,()=>{const P=new Path2D();P.moveTo(-26,0);P.lineTo(30,0);for(const a of[-12,0,12]){P.moveTo(a-5,-11);P.lineTo(a,0);P.lineTo(a-5,11)}ink(P,5,c);fill(poly([[28,0],[42,-13],[42,13]],1,0),c);fill(poly([[-26,-12],[-48,0],[-26,12]],1,0),c)},s);
function palm(x,y,s,pot=C.crust){at(x,y,()=>{const t=curve([[0,-90],[8,-240],[-6,-400]],2,.6);ink(t,34);ink(t,22,C.crust);for(let i=0;i<7;i++)cv([[-8,-124-i*40],[2,-116-i*40],[14,-126-i*40]],4,C.wood,i);
 [[-1.75,230],[-1.2,250],[-.62,230],[-.1,200],[.45,226],[1,250],[1.6,236]].forEach(([r,l],i)=>at(-6,-400,()=>{const P=new Path2D();P.moveTo(0,0);P.quadraticCurveTo(-34,-l*.55,22,-l);for(let k=0;k<6;k++){const u=1-k/6;P.lineTo(16+30*Math.sin(u*3),-l*u+4);P.lineTo(8+4*u,-l*u+22)}P.closePath();shape(P,i%2?LEAF:'#46A070',5);cv([[0,-10],[-8,-l*.5],[18,-l*.94]],4,LEAFD,i)},1,r));
 quad([[-70,-104],[70,-104],[52,0],[-52,0]],pot,6,5);box(-80,-122,160,28,pot,6,9)},s)}

// ==================================================================== STAIRWELL
{const g=[410,104,260,150],gl=panes(...g,[.5],[]);
const door=(x,w,top,c,cd,no)=>{box(x-24,top-26,w+48,FL-top+26,C.cream,6,x);box(x,top,w,FL-top,c,6);for(const[a,b,h]of[[0,360,150],[0,540,280]])for(const s of[0,1])ink(rr(x+22+s*(w/2-10),top+b-(a||0),w/2-34,h,6),5,cd);
 at(x+w/2,top+56,()=>{shape(ell(0,0,38,28,x,.4),C.yel,5);txt(no,0,14,38,C.ink,DELA)})};
const ride=()=>{const a=T*.26,f=5-4*Math.cos(a);return{f,up:Math.sin(a)>=0,k:Math.floor(a/Math.PI)}};
SETS.stairwell={floor:1180,lamp:[540,-200],
bg(o){R(X0,Y0,XW,1400,'#F3DBB9');for(let i=0;i<70;i++){const x=X0+hash(i,1)*XW,y=Y0+hash(i,2)*900;ln(x,y,x+22,y+5,5,'#EBCDA2',i)}
 R(X0,622,XW,420,'#83B29B');for(let i=0;i<34;i++){const x=X0+hash(i,5)*XW,y=650+hash(i,6)*340;ln(x,y,x+30,y+3,5,'#76A48E',i)}R(X0,610,XW,14,C.tom);skirt('#5E8F7B',34);glow(420,640,190,220,o);
 // cracked plaster
 cv([[350,150],[362,176],[352,196],[368,226]],4,'#C9A878');cv([[362,176],[378,184]],4,'#C9A878');
 // stairs going up on the left, with a handrail
 for(let i=7;i>=0;i--){box(-150-i*56,FL-60*(i+1),58,60*(i+1),i%2?'#DCC7A2':'#E6D3B0',5,i);R(-150-i*56,FL-60*(i+1),58,10,'#B79C72')}for(let i=0;i<7;i++)ln(-122-i*56,FL-60*(i+1),-122-i*56,FL-60*(i+1)-150,6,C.tealD,i);cv([[-96,FL-196],[-460,FL-586]],16,C.ink,4,.3);cv([[-96,FL-196],[-460,FL-586]],9,C.tom,4,.3);shape(ell(-92,FL-192,14,14,2,.4),C.yel,5);ln(-92,FL-180,-92,FL,9,C.tealD);
 win(...g,o,{view:'roofs',v:[.5],h:[],H:330});
 // 7: relaxed, a cat flap and somebody still asleep
 const DN=window.PACK&&PACK.doors||['7','8'],cx=window.PACK&&PACK.catdoor?676:0;door(84,236,190,'#B5622F','#8A4523',DN[0]);fill(ell(202,338,13,13,1,.3),C.ink);fill(ell(202,338,8,8,1,.3),C.yel);shape(ell(292,640,13,13,3,.3),C.yel,5);ln(292,640,264,644,9);
 at(292,646,()=>{shape(poly([[-20,6],[20,6],[24,104],[-24,104]],4,.6),C.cream,4,2,-2);fill(ell(0,20,9,9,1,0),'#B5622F');for(const[a,b,k]of[[-10,92,9],[0,74,12],[10,52,15]]){const P=new Path2D();P.moveTo(a-k*.5,b-k);P.lineTo(a+k*.5,b-k);P.lineTo(a-k*.5,b);P.lineTo(a+k*.5,b);ink(P,4,C.blueD)}});
 const flap=x=>G(()=>{ctx.translate(x,0);const P=new Path2D();P.moveTo(106,1030);P.lineTo(106,966);P.quadraticCurveTo(138,926,170,966);P.lineTo(170,1030);P.closePath();shape(P,x?'#466390':'#8A4523',5,2,-2);paw(138,1000,1,C.yel)});if(!cx)flap(0);
 // 8: five locks, a chain and a peephole that is never alone
 door(760,236,190,'#5C7CA6','#466390',DN[1]);if(cx)flap(cx);shape(ell(878,338,24,24,1,.4),C.yel,5);dot(878,338,15,C.ink);[[430,C.yel],[500,C.cream],[570,C.yel],[640,C.crust],[716,C.cream]].forEach(([y,c],i)=>{shape(rr(776,y,34,44,i%2?17:5),c,4,2,-2);fill(rr(790,y+14,6,17,3),C.ink)});for(let i=0;i<5;i++)ink(ell(818+i*13,598+Math.sin(i/4*3.14)*16,8,5,i,.2),4,'#E9EEF2');
 // bells with loose wires
 for(const[x,k]of[[354,1],[724,-1]]){cv([[x,560],[x+4,440],[x-6*k,300],[x+2,40],[x,-300]],4,'#8A6B4A',x);shape(rr(x-17,556,34,50,8),C.cream,5);dot(x,581,8,C.tom)}
 // no football here, and a good reason why
 at(712,444,()=>{shape(ell(0,0,37,37,2,.4),'#FFFFFF',5);shape(ell(0,0,20,20,3,.3),C.cream,4,1,-1);fill(poly([[0,-9],[8,-3],[5,7],[-5,7],[-8,-3]],1,0),C.ink);ink(ell(0,0,31,31,4,.3),7,C.tom);ln(-21,21,21,-21,7,C.tom)},.86);
 // the lift
 box(418,356,244,684,'#6F7F97',7);box(436,374,104,666,'#B4C0CE',5);box(540,374,104,666,'#B4C0CE',5,9);for(const x of[452,560]){shape(rr(x,440,68,240,10),'#26304F',5,2,-2)}for(const x of[452,560])for(let k=0;k<3;k++)ln(x+4,760+k*70,x+64,760+k*70,4,'#94A3B6',k);R(418,1030,244,12,C.yel);for(let x=422;x<660;x+=26)fill(poly([[x,1042],[x+13,1042],[x+24,1030],[x+11,1030]],1,0),C.ink);
 // small hearts scratched in the paint
 at(590,870,()=>{cv([[0,16],[-18,-4],[-9,-16],[0,-4],[9,-16],[18,-4],[0,16]],4,'#7F8EA3')});cv([[470,900],[482,884],[494,902],[508,884]],4,'#7F8EA3');
 box(454,284,172,62,C.ink,6);shape(rr(672,640,34,78,8),'#B4C0CE',4,2,-2);
 // letterboxes: one is full, one is a home
 at(1070,430,()=>{box(-12,-14,380,300,'#5E7C74',6);for(let r=0;r<3;r++)for(let q=0;q<4;q++){const x=q*90,y=r*92,k=r*4+q;box(x,y,82,82,['#8FB3A6','#7FA598'][(r+q)%2],4,k);R(x+14,y+14,54,9,C.ink);txt(String(k+1),x+(k===8?60:41),y+66,30,C.ink);}
  for(const[a,r]of[[24,-.2],[40,.05],[56,.25]])at(90+a,18,()=>box(-12,-44,24,56,a===40?C.pink:'#FFFFFF',4,a),1,r);fill(ell(20,248,14,14,1,.3),C.ink)});
 // fuse box
 at(1150,150,()=>{box(0,0,150,180,'#B9C3B4',6);ln(12,30,12,150,4);fill(poly([[84,34],[50,96],[74,96],[60,146],[106,78],[80,78],[98,34]],1,.3),C.yel);ink(poly([[84,34],[50,96],[74,96],[60,146],[106,78],[80,78],[98,34]],1,.3),4)});cv([[1225,330],[1228,380],[1222,416]],7,'#8A6B4A');
 tiles('#E4D2AE','#CDB68E',120);
 // doormats
 quad([[70,1064],[336,1064],[330,1116],[44,1116]],C.crust,6);for(let i=0;i<14;i++){ln(50+i*21,1118,48+i*21,1128,4,C.crust,i)}at(196,1092,()=>{ctx.scale(1.25,.72);paw(0,4,1.2,C.wood)});
 quad([[744,1064],[1010,1064],[1036,1116],[750,1116]],C.tealL,6);for(let i=0;i<14;i++)ln(756+i*21,1118,758+i*21,1128,4,C.tealL,i);at(890,1091,()=>{ctx.scale(1.4,.8);fishbone(0,0,1,C.cream)});
 // the plant nobody waters
 at(652,1070,()=>{const s='#8C8A4A';cv([[0,-88],[-10,-170],[-2,-250],[-34,-300]],9,C.ink,1);cv([[0,-88],[-10,-170],[-2,-250],[-34,-300]],5,s,1);ln(12,-90,16,-230,6,C.wood);cv([[-8,-196],[6,-190],[18,-198]],4,C.cream);
  for(const[x,y,a,b,c]of[[-34,-300,-64,-214,'#B98F3F'],[-6,-250,34,-168,'#A8923F'],[-8,-200,-56,-120,'#C9A24A']]){cv([[x,y],[(x+a)/2+(a<x?-14:14),y+4],[a,y+34]],5,s,a);shape(blob([[a,y+28],[a-17,y+56],[a-9,b-6],[a+2,b+4],[a+12,b-10],[a+16,y+54]],a,.8),c,4,2,-2);ln(a,y+42,a,b-14,3,C.wood)}
  at(-4,-262,()=>{shape(blob([[0,4],[18,-10],[40,-34],[34,-52],[8,-40]],5,.5),'#5FAE63',4,2,-2);at(20,-26,()=>{fill(rr(-14,-5,28,10,4),'#F0C48A');R(-4,-3,8,6,'#FFFFFF')},1,-.7)});
  quad([[-46,-84],[46,-84],[34,0],[-34,0]],C.tom,6,5);box(-52,-98,104,22,C.tom,6,9);cv([[8,-66],[2,-46],[12,-30],[6,-14]],4,C.maroon);for(const[x,y,r]of[[-76,6,.5],[62,14,-.6]])at(x,y,()=>shape(blob([[-20,0],[0,-8],[20,0],[0,7]],x,.5),'#B98F3F',4,2,-2),1,r)});
 // a bicycle on a very serious chain
 at(-150,1096,()=>{const wh=x=>{ink(ell(x,-108,104,104,x+200,.8),14);ink(ell(x,-108,92,92,x+200,.8),4,'#B4C0CE');const P=new Path2D();for(let i=0;i<8;i++){const a=i/8*TAU;P.moveTo(x,-108);P.lineTo(x+Math.cos(a)*90,-108+Math.sin(a)*90)}ink(P,2.5,'#8A94A6');dot(x,-108,10,C.ink)};wh(-140);wh(140);
  const f=new Path2D();f.moveTo(-140,-108);f.lineTo(-76,-240);f.lineTo(86,-250);f.lineTo(-20,-104);f.lineTo(-140,-108);f.moveTo(-20,-104);f.lineTo(-88,-268);f.moveTo(140,-108);f.lineTo(84,-292);ink(f,18);ink(f,10,C.tom);shape(blob([[-136,-280],[-60,-284],[-48,-270],[-92,-258],[-132,-262]],1,.5),C.wood,5);cv([[84,-292],[88,-318],[50,-332]],9,C.ink);shape(ell(-20,-104,20,20,2,.3),C.yel,5);ln(-20,-104,-2,-74,7);ln(-14,-72,14,-74,9);
  quad([[96,-290],[184,-290],[172,-226],[108,-226]],C.crust,5,3);for(const k of[-258,-242])ln(104,k,178,k,3,C.wood);for(const[a,b,c]of[[116,-316,C.pink],[142,-326,C.yel],[166,-314,C.tom]])shape(ell(a,b,17,15,a,.5),c,4,2,-2);
  for(let i=0;i<8;i++)ink(ell(-206+i*17,-54-Math.sin(i/7*3.14)*-22,12,8,i,.3),5,i%2?C.blueD:'#8A94A6');shape(rr(-88,-52,34,32,6),C.yel,5);dot(-71,-34,4,C.ink)})},
live(o){fall(o,gl,...g,16);pendant(540,o,'globe',C.cream,186);const{f,up,k}=ride(),d=(f-3)*-620;
 // the cabin passes this floor with very ordinary passengers
 if(Math.abs(d)<560)G(()=>{const P=new Path2D();P.roundRect(456,443,61,234,8);P.roundRect(564,443,61,234,8);ctx.clip(P);ctx.translate(0,d);R(440,392,204,340,'#FFE79A');R(440,700,204,40,C.wood);if(k%3===0){fill(blob([[482,712],[478,560],[470,500],[492,522],[588,522],[610,500],[602,560],[598,712]],1,0),C.ink);for(const x of[500,580]){fill(ell(x,560,13,15,1,0),C.green);dot(x,560,5,C.ink)}}
   else if(k%3===1){fill(blob([[470,730],[476,600],[540,570],[606,600],[612,730]],1,0),C.cream);fill(blob([[500,650],[490,600],[520,590],[534,630]],1,0),C.ink);for(const k of[-1,1]){fill(blob([[540+k*40,478],[540+k*88,462],[540+k*92,486],[540+k*48,506]],1,0),C.ink);cv([[540+k*32,462],[540+k*50,440],[540+k*46,424]],10,C.crust)}fill(blob([[496,470],[540,452],[584,470],[582,530],[570,600],[510,600],[498,530]],1,0),C.cream);fill(blob([[552,460],[590,470],[588,530],[560,520]],1,0),C.ink);fill(ell(540,582,42,30,1,0),C.pink);for(const k of[-16,16])dot(540+k,580,5,C.ink);dot(514,518,8,C.ink);dot(568,518,8,'#FFFFFF');dot(568,518,4,C.ink)}
   else{fill(blob([[486,730],[484,560],[540,540],[600,560],[602,730]],1,0),C.tealD);fill(ell(496,500,26,28,1,0),'#E9B58E');fill(ell(590,510,26,28,1,0),'#E9B58E');fill(blob([[466,490],[496,452],[528,490]],1,0),C.tom);R(566,470,50,18,C.ink);R(574,440,34,34,C.ink);dot(502,504,4,C.ink);dot(584,514,4,C.ink)}
   ctx.globalAlpha=.5;R(440,392,204,14,'#FFFFFF')});
 txt(String(Math.round(f)),574,335,52,'#FF8A5C');const b=.35+.65*(Math.sin(T*7)>-.2?1:0);for(const s of[-1,1]){ctx.globalAlpha=(s<0)===up?b:.22;fill(poly(s<0?[[486,308],[504,288],[522,308]]:[[486,322],[504,342],[522,322]],1,0),C.yel)}ctx.globalAlpha=1;
 dot(689,662,9,up?'#FF8A5C':'#7A879A');dot(689,696,9,up?'#7A879A':'#FF8A5C');
 // the neighbour checks who is there
 {const u=(T*.13+.3)%1,k=u<.45?cl(Math.min(u/.03,(.45-u)/.03)):0;if(k>0)G(()=>{const P=new Path2D();P.arc(878,338,15,0,TAU);ctx.clip(P);fill(ell(878,338,15,15*k,1,0),'#FFFFFF');const l=Math.sin(T*1.7)*6;dot(878+l,338,7*k,C.tealL);dot(878+l,338,3.5*k,C.ink)});else dot(873,333,4,'#5C6A8A')}
 // a tenant in letterbox 9
 {const u=(T*.11)%1,y=u<.5?cl(Math.min(u/.05,(.5-u)/.05)):0;G(()=>{const P=new Path2D();P.arc(1090,678,14,0,TAU);ctx.clip(P);ctx.translate(1090,696-y*16);dot(0,0,13,C.yel);dot(-4,-3,2.5,C.ink);dot(5,-3,2.5,C.ink);fill(poly([[-3,1],[4,1],[0,7]],1,0),C.tom)})}}}}

// ==================================================================== HOTEL
{const g=[752,112,208,250],gl=panes(...g,[.5],[.36],34);
const KR=[404,232];
SETS.hotel={floor:1180,lamp:[540,-190],
bg(o){const w='#EFA898',w2='#F5B9A8';R(X0,Y0,XW,1400,w);
 for(let r=0;r<10;r++)for(let q=0;q<18;q++)at(X0+q*120+(r%2)*60,Y0+20+r*116,()=>{for(const s of[-1,1])fill(blob([[0,26],[s*20,6],[s*24,-18],[s*8,-6],[0,-34],[0,0]],q*r+3,.6),w2);dot(0,38,5,w2)});
 R(X0,720,XW,320,'#8E3B46');box(X0-10,704,XW+20,22,C.yel,5,5);for(let x=X0+30;x<X1;x+=190)ink(rr(x,756,150,214,6),5,'#742C39');skirt('#5A1D2A',36);glow(420,560,200,240,o);
 win(...g,o,{view:'bay',v:[.5],h:[.36]});drapes(752,112,208,300,C.tealL,C.tealD,74,C.yel,C.yel);
 // the painting that knows too much. Its eyes are drawn in live
 at(212,246,()=>{ln(0,-300,-70,-150,4,C.wood);ln(0,-300,70,-150,4,C.wood);box(-116,-146,232,280,C.yel,7,2);box(-102,-132,204,252,C.crust,4,3);for(const[a,b]of[[-108,-138],[108,-138],[-108,126],[108,126]])shape(ell(a,b,15,15,a+b,.6),C.yel,5);box(-86,-116,172,220,'#28524E',5,4);
  G(()=>{const P=new Path2D();P.rect(-84,-115,170,217);ctx.clip(P);cv([[-80,-40],[-30,-90],[60,-100]],16,'#33625C',3);
   shape(blob([[-84,110],[-70,56],[-30,38],[30,38],[72,58],[86,110]],1,.6),C.maroon,5);fill(poly([[-10,60],[10,60],[14,110],[-14,110]],1,.3),C.cream);dot(0,76,4,C.ink);dot(0,94,4,C.ink);
   {const P=[];for(let i=0;i<18;i++){const a=i/18*TAU,r=i%2?1:.82;P.push([Math.cos(a)*62*r,40+Math.sin(a)*22*r])}shape(blob(P,4,.4),'#FFFFFF',4)}
   for(const s of[-1,1])shape(blob([[s*30,-62],[s*58,-52],[s*64,-14],[s*50,10],[s*36,-16]],s+5,.5),'#5A3A32',5);shape(blob([[-44,-44],[-24,-72],[24,-72],[44,-44],[46,0],[26,34],[-26,34],[-46,0]],6,.6),'#D9A878',5);fill(blob([[-30,2],[-14,-8],[14,-8],[30,2],[24,30],[-24,30]],7,.4),'#5A3A32');for(const s of[-1,1])fill(ell(s*20,-24,17,18,s,.2),'#5A3A32');shape(blob([[-10,-8],[10,-8],[0,4]],1,.2),C.ink,0);cv([[-18,18],[-8,12],[0,16],[8,12],[18,18]],4,C.ink);cv([[-22,-52],[-12,-58]],4,C.wood);cv([[12,-58],[22,-52]],4,C.wood);
   fill(rr(-34,-112,68,40,3),C.ink);R(-50,-78,100,9,C.ink);R(-34,-88,68,7,C.tom)});box(-34,142,68,24,C.yel,4,6);for(const k of[-16,0,16])dia(k,154,5,6,C.ink)},1,-.035);
 // three clocks, three opinions
 for(const x of[438,540,642]){shape(ell(x,150,44,44,x,.6),C.cream,6);for(let k=0;k<12;k++){const a=k/12*TAU;ln(x+Math.cos(a)*32,150+Math.sin(a)*32,x+Math.cos(a)*36,150+Math.sin(a)*36,k%3?2.5:5)}}
 // key rack
 at(...KR,()=>{box(-16,-16,304,268,C.wood,7,3);for(let r=0;r<3;r++)for(let q=0;q<4;q++){const x=q*69,y=r*81,k=r*4+q;box(x,y,62,74,'#6E3520',4,k+9);shape(rr(x+13,y-7,36,21,5),C.yel,3,2,-1);txt(String((3-r)*10+q+1),x+31,y+9,17);dot(x+31,y+26,4,C.crust);
   if([1,3,6,8,11].includes(k)){ink(ell(x+31,y+34,7,8,k,.3),4,'#FFE08A');ln(x+31,y+42,x+31,y+64,4.5,'#FFE08A');ln(x+31,y+62,x+39,y+62,4.5,'#FFE08A');ln(x+31,y+54,x+37,y+54,4,'#FFE08A')}
   else if(k===4||k===10){box(x+10,y+34,44,30,'#FFFFFF',4,k);cv([[x+12,y+36],[x+32,y+50],[x+52,y+36]],3,C.ink,1,.2);if(k===10)dot(x+32,y+50,5,C.tom)}
   else if(k===0){const P=new Path2D();for(const[a,b]of[[60,20],[50,48],[24,70]]){P.moveTo(x+2,y+2);P.lineTo(x+a,y+b)}for(const s of[.4,.75]){P.moveTo(x+60*s,y+20*s);P.quadraticCurveTo(x+46*s,y+30*s,x+50*s,y+48*s);P.quadraticCurveTo(x+34*s,y+50*s,x+24*s,y+70*s)}ink(P,2,'#F2D9D0')}
   else if(k===5){fill(blob([[x+8,y+66],[x+10,y+54],[x+30,y+46],[x+50,y+52],[x+54,y+66]],4,.4),C.blueL);dot(x+18,y+51,4,'#9AA3B5');fill(ell(x+20,y+56,9,7,2,.2),'#9AA3B5');cv([[x+52,y+62],[x+60,y+58],[x+58,y+50]],3,'#9AA3B5')}
   else if(k===7){for(const[a,c]of[[14,C.tom],[24,C.tealL],[34,C.cream]])box(x+a,y+30,11,34,c,3,a)}}});
 // the desk
 {const X=96,w=888;R(X+12,740,w-24,300,'#B5622F');box(X+12,740,w-24,300,'#B5622F',7,3);for(let i=0;i<6;i++){ink(rr(X+34+i*141,772,116,232,6),5,'#8A4523')}box(X-10,706,w+20,34,C.wood,7,4);R(X-4,712,w+8,7,'#C9772F');box(X+4,1006,w-8,34,'#7A3A1E',6,8);
  // emblem: a good bed, five very optimistic stars
  shape(ell(540,888,98,76,4,.8),C.yel,6);fill(ell(540,888,84,62,5,.6),C.maroon);at(540,900,()=>{ln(-52,-26,-52,24,8,C.cream);ln(-52,8,52,8,9,C.cream);ln(52,0,52,24,8,C.cream);fill(rr(-44,-14,28,14,5),C.cream);fill(blob([[-12,2],[-8,-12],[20,-16],[50,-6],[52,4]],1,0),C.tom)});for(let i=0;i<5;i++)at(540+(i-2)*27,846+Math.abs(i-2)**2*3,()=>fill(poly([...Array(10)].map((_,k)=>{const a=k/10*TAU-TAU/4,m=k%2?4.5:11;return[Math.cos(a)*m,Math.sin(a)*m]}),i,.2),i===4?'#742C39':C.yel));}
 // on the desk: guest book, lamp, a feather
 at(650,706,()=>{box(-30,-12,60,12,C.crust,5);ln(0,-12,0,-84,8);ln(0,-20,0,-80,3,C.yel);shape(blob([[-24,-96],[-54,-60],[54,-60],[24,-96],[0,-102]],1,.5),LEAF,5);ln(22,-60,22,-40,3,C.yel);dot(22,-37,4,C.yel)});
 at(156,706,()=>{quad([[-46,-4],[-40,-22],[0,-16],[0,0]],'#FFFFFF',4,2);quad([[46,-4],[40,-22],[0,-16],[0,0]],C.cream,4,3);for(const k of[0,1]){ln(-34,-15+k*6,-8,-11+k*6,2.5,C.blueD);ln(10,-11+k*6,34,-15+k*6,2.5,C.blueD)}at(26,-14,()=>{shape(blob([[0,0],[4,-34],[22,-66],[24,-36],[10,-6]],2,.4),C.tealL,4,2,-2);ln(0,2,18,-52,3)})});
 // marble and the runner
 tiles('#F6E6CE','#E9C9B4',150);{const q=(a,b)=>[[540-a-34,FL+4],[540+a+34,FL+4],[540+b,1500],[540-b,1500]];quad(q(150,330),C.tomD,6,3);const L=(k,w,c)=>{for(const s of[-1,1])ln(540+s*184*k,FL+4,540+s*330*k,1500,w,c,k*9+s)};L(.9,8,C.yel);L(.8,4,C.yel);for(let i=0;i<6;i++){const y=FL+34+i*62+i*i*7,k=(y-FL)/460;dia(540,y,34+k*40,15+k*17,C.yel,i);dia(540,y,22+k*28,9+k*11,C.tomD,i+9);dia(540,y,9+k*12,4+k*5,C.cream,i+20)}grain(X0,FL,XW,460,.05)}
 // golden luggage cart
 at(-230,1096,()=>{for(const x of[-140,140])ln(x,-30,x,-420,15);for(const x of[-140,140])ln(x,-30,x,-420,8,C.yel);const A=curve([[-140,-416],[-96,-520],[0,-548],[96,-520],[140,-416]],3,.4);ink(A,15);ink(A,8,C.yel);suitcase(-116,-38,230,130,C.tealL);suitcase(-86,-190,180,96,C.tom);suitcase(-44,-306,110,70,C.pink,C.maroon);shape(ell(84,-330,40,20,2,.5),C.crust,5);shape(blob([[56,-334],[62,-368],[106,-368],[112,-334]],3,.5),C.crust,5);R(60,-346,50,8,C.tom);box(-164,-42,328,24,C.tomD,6,3);for(const x of[-120,120]){shape(ell(x,-4,22,22,x,.4),C.ink,0);dot(x,-4,8,C.yel)}
  shape(poly([[-196,-250],[-150,-250],[-146,-190],[-200,-190]],1,.4),C.cream,4,2,-2);dia(-173,-220,11,14,C.tom)});
 // armchair, an ashtray for the nervous, the palm that has seen everyone
 at(1390,1080,()=>{for(const s of[-1,1])ln(s*96,-20,s*104,12,11);shape(blob([[-120,-40],[-128,-270],[-90,-340],[0,-360],[90,-340],[128,-270],[120,-40]],2,.8),C.tealL,7);for(const[a,b]of[[-50,-280],[50,-280],[0,-240],[-50,-200],[50,-200]])dot(a,b,6,C.tealD);shape(rr(-112,-150,224,70,26),'#43A097',6);for(const s of[-1,1])shape(blob([[s*92,-20],[s*88,-160],[s*112,-196],[s*150,-186],[s*156,-150],[s*148,-20]],s+4,.7),C.tealL,6);box(-100,-84,200,62,C.tealL,6);at(10,-156,()=>{quad([[-46,-4],[0,-66],[54,-10],[4,6]],'#FFFFFF',4);ln(-20,-14,16,-40,3,C.blueD);ln(-8,-6,28,-32,3,C.blueD)})});
 palm(1108,1066,1.02)},
live(o){fall(o,gl,...g,18);pendant(540,o,'tulip',C.cream,170);
 // eyes behind the canvas
 at(212,246,()=>{const u=(T*.17)%1,lx=u<.4?-6:u<.55?0:u<.9?6:0,b=1-blinkAt(T,17);for(const s of[-1,1]){fill(ell(s*20,-24,12,13*Math.max(.1,b),1,0),'#FFFFFF');if(b>.4)dot(s*20+lx,-22,5.5,C.ink)}},1,-.035);
 // here, home, and nobody knows
 [[438,1,95],[540,-7,310],[642,1,505]].forEach(([x,v,m0])=>{const m=m0+T*v/6,h=(q,l,w,c)=>{ctx.beginPath();ctx.moveTo(x,150);ctx.lineTo(x+Math.cos(q)*l,150+Math.sin(q)*l);ctx.lineWidth=w;ctx.strokeStyle=c;ctx.lineCap='round';ctx.stroke()};h(m/720*TAU-TAU/4,18,6,C.ink);h(m/60*TAU-TAU/4,28,4,C.ink);dot(x,150,4,C.tom)});
 // the night porter rings for himself
 const u=T%7,up=u<2.6?EZ.s(cl(u/.5))*EZ.s(cl((2.6-u)/.4)):0,tap=u>.9&&u<2?Math.max(0,Math.sin((u-.9)*11.4)):0;
 const bell=()=>{at(438,706,()=>{box(-38,-10,76,10,C.wood,5);shape(blob([[-34,-10],[-30,-34],[0,-48],[30,-34],[34,-10]],2,.4),C.yel,5);ln(0,-48+tap*4,0,-56+tap*5,8);cv([[-20,-24],[-10,-36]],4,'#FFFFFF')})};
 if(up>0){G(()=>{const P=new Path2D();P.rect(380,540,240,164);ctx.clip(P);ctx.translate(548,720+(1-up)*110);const f=C.crust;shape(blob([[-44,0],[-48,-50],[-46,-104],[-22,-80],[22,-80],[46,-104],[48,-50],[44,0]],3,.8),f,6);const b=1-blinkAt(T,5);for(const s of[-1,1]){fill(ell(s*20,-50,12,14*Math.max(.12,b),1,0),C.green);if(b>.4)dot(s*20-4,-50,5,C.ink)}fill(poly([[-6,-32],[6,-32],[0,-25]],1,0),C.pink);for(const k of[-8,8])ln(k,-80,k*.7,-68,5,C.wood)});
  bell();G(()=>{const P=new Path2D();P.rect(380,560,240,145);ctx.clip(P);const y=640+tap*13,a=curve([[486,730],[484,672],[466,y+4],[446,y+6]],2,.5);ink(a,38);ink(a,27,C.crust);for(const k of[0,1])ln(434+k*9,y+7,434+k*9,y+17,3,C.ink);ln(474,662,490,656,5,C.wood)});if(tap>.6)for(const[x,y,p,q]of[[402,634,386,622],[408,612,396,594]])ln(x,y,p,q,5,C.yel)}else bell()}}}

// ==================================================================== POLICE
{const g=[752,112,216,240],gl=panes(...g,[.5],[.4]);
// the suspect, from the front and from the side
const suspect=(x,y,s,side)=>at(x,y,()=>{const f=C.blue;if(side){fill(blob([[-30,40],[-34,6],[-22,-22],[-14,-44],[2,-24],[24,-10],[34,2],[22,16],[26,40]],2,.4),f);ink(blob([[-30,40],[-34,6],[-22,-22],[-14,-44],[2,-24],[24,-10],[34,2],[22,16],[26,40]],2,.4),4);dot(12,-4,4,C.ink);ln(26,10,44,6,2.5);ln(26,12,44,16,2.5)}
 else{fill(blob([[-32,40],[-36,2],[-36,-42],[-16,-24],[16,-24],[36,-42],[36,2],[32,40]],1,.4),f);ink(blob([[-32,40],[-36,2],[-36,-42],[-16,-24],[16,-24],[36,-42],[36,2],[32,40]],1,.4),4);R(-34,-14,68,16,C.ink);for(const k of[-14,14]){fill(ell(k,-6,8,6,1,0),C.green);dot(k,-6,3,C.ink)}fill(poly([[-5,8],[5,8],[0,14]],1,0),C.tom);cv([[-9,24],[0,19],[9,24]],3);for(const k of[-1,1])ln(k*12,14,k*32,10,2.5)}},s);
SETS.police={floor:1180,lamp:[540,-160],
bg(o){R(X0,Y0,XW,1400,'#E6D9B4');for(let i=0;i<60;i++){const x=X0+hash(i,1)*XW,y=Y0+hash(i,2)*880;ln(x,y,x+20,y+3,5,'#DBCB9F',i)}
 R(X0,640,XW,400,'#6C87A3');R(X0,626,XW,16,C.ink);R(X0,630,XW,8,C.yel);for(let x=X0+40;x<X1;x+=230)ln(x,660,x,1000,4,'#5F7798');skirt('#4B617E',36);glow(430,660,190,230,o);
 // height chart: 4 px = 1 cm at the wall
 box(84,96,300,944,'#FBF3DF',6,3);for(let k=2;k<=23;k++){const y=FL-k*40,b=k%2===0;R(88,y,b?292:46,b?4:3,b?'#8299B8':'#B7C2D0');if(!b)R(334,y,46,3,'#B7C2D0');if(b){txt(String(k*10),126,y-7,30,C.ink);txt(String(k*10),346,y-7,30,C.ink)}}
 at(334,FL-52,()=>{ln(-22,-6,30,-6,4,C.tom);shape(blob([[-26,50],[-18,30],[0,16],[20,18],[28,36],[26,50]],1,.3),'#9AA3B5',4,2,-1);shape(ell(-8,18,8,8,1,0),'#9AA3B5',4,2,-1);dot(-16,34,3,C.ink);cv([[28,46],[42,44],[46,28]],4,C.ink)});
 // evidence board
 at(412,112,()=>{box(-8,-8,282,356,C.wood,7,2);R(6,6,254,328,'#D9A25F');for(let i=0;i<50;i++)dot(12+hash(i,3)*242,12+hash(i,4)*314,2.4,'#BF8844');
  box(64,16,134,176,'#FFF6DC',5,4);R(76,28,110,18,C.tom);for(let i=0;i<7;i++)R(82+i*15,33,8,8,'#FFF6DC');suspect(131,96,1.02);R(76,152,110,4,C.ink);fishbone(100,173,.42,C.ink);txt('×',131,181,22);txt('3',157,182,26,C.tom,DELA);
  box(12,204,72,80,'#FFFFFF',4,5);R(18,210,60,54,C.blueL);suspect(46,242,.56,1);box(100,218,64,52,'#FFFFFF',4,6);paw(132,246,.9,C.ink);box(186,208,64,76,'#FFFFFF',4,7);R(192,214,52,48,C.pink);at(218,252,()=>{fill(poly([[-14,8],[-14,-14],[14,-14],[14,8]],1,0),'#FFFFFF');ink(poly([[-14,8],[-14,-14],[14,-14],[14,8]],1,0),3);cv([[-10,-24],[-6,-18],[2,-24],[8,-19]],3,'#FFFFFF')});
  box(20,28,34,44,C.yel,3,8);txt('?',37,60,30,C.tomD,DELA);box(210,60,36,44,'#FFFFFF',3,9);fishbone(228,82,.34,C.tom);box(94,286,76,40,C.aqua,3,10);cv([[98,316],[118,300],[140,310],[164,292]],3,C.blueD);txt('×',146,318,22,C.tom,DELA);
  const s=new Path2D();for(const[a,b]of[[[131,24],[48,210]],[[48,210],[132,222]],[[132,222],[218,214]],[[218,214],[228,66]],[[132,222],[132,290]],[[131,24],[37,34]]]){s.moveTo(...a);s.lineTo(...b)}ink(s,3.5,C.tom);for(const[a,b]of[[131,24],[48,210],[132,222],[218,214],[228,66],[132,290],[37,34]]){dot(a,b,6,C.ink);dot(a-1,b-1,4,C.tom)}});
 // barred window
 win(...g,o,{view:'roofs',v:[.5],h:[.4],frame:'#D5DEE6',H:400});for(let i=1;i<6;i++)if(i!==3)ln(752+i*36,102,752+i*36,356,9,C.ink,i);
 // desk with paperwork that has been waiting for a while
 {const y=800;box(420,y+26,534,214,'#A8592F',7);box(440,y+54,150,150,'#B5622F',5);ln(486,y+90,544,y+90,8);box(620,y+54,314,150,'#97502A',5);box(404,y,566,28,C.wood,7);
  let q=0;for(let i=0;i<9;i++){const w=78+hash(i,2)*14;box(600+hash(i,3)*12-w/2,y-12-q,w,11,['#FFFFFF',C.cream,C.yel,'#FFFFFF',C.pink][i%5],3,i);q+=11}at(600,y-q,()=>{shape(ell(0,-15,30,15,1,.4),C.crust,5);shape(ell(0,-20,30,14,2,.4),C.pink,5);fill(ell(0,-21,9,4,1,0),C.wood);for(const[a,b,c]of[[-18,-22,C.yel],[14,-28,'#FFFFFF'],[20,-18,C.tealL],[-8,-30,C.tealL]])ln(a,b,a+4,b+3,3,c)});
  shape(rr(664,y-46,42,46,6),C.cream,5);cv([[706,y-38],[724,y-32],[720,y-14],[705,y-12]],6);dia(685,y-23,8,10,C.tom);
  // desk lamp, aimed at whoever sits there
  at(468,y,()=>{box(-36,-14,72,14,C.ink,0);cv([[0,-12],[-26,-70],[10,-126]],13);cv([[0,-12],[-26,-70],[10,-126]],6,C.yel);shape(poly([[-4,-140],[24,-118],[66,-92],[40,-164],[14,-164]],1,.5),C.tealL,6);fill(poly([[34,-112],[64,-92],[50,-132]],1,.3),GLOW)})}
 G(()=>{ctx.globalAlpha=.2;fill(poly([[518,704],[532,672],[700,800],[540,800]],1,0),GLOW)});
 // filing cabinet; the top drawer never closes. Now we know why
 at(972,540,()=>{box(0,0,190,500,'#8FA59A',7);for(let i=0;i<4;i++){box(14,18+i*120,162,104,i?'#A3B8AC':'#26304F',5,i);if(i){box(62,44+i*120,66,24,C.cream,4,i+9);txt(String(i*7),95,64+i*120,20);ln(72,92+i*120,118,92+i*120,8)}}box(-8,76,206,62,'#A3B8AC',6,20);box(62,86,66,22,C.cream,4,21);txt('0',95,104,20);for(const[a,h,c]of[[86,26,C.yel],[112,34,'#FFFFFF'],[138,24,C.pink]])box(a,76-h,20,h,c,4,a);
  shape(rr(20,-52,70,52,8),C.tom,5);shape(ell(55,-26,17,17,1,.3),C.cream,4);const P=new Path2D();for(let i=0;i<6;i++){P.moveTo(112+i*11,0);P.lineTo(108+i*11,-46-hash(i,4)*26)}ink(P,5,LEAF);quad([[104,-34],[180,-34],[172,0],[112,0]],C.crust,5)});
 // the cell, with its only inmate
 at(-440,150,()=>{box(-20,0,470,890,'#46597A',7);R(0,20,430,870,'#2E3C5E');G(()=>{const P=new Path2D();P.rect(0,20,430,870);ctx.clip(P);for(let r=0;r<13;r++)for(let q=0;q<6;q++)ink(rr(6+q*92-(r%2)*40,30+r*66,84,58,4),4,'#3A4A70')});
  G(()=>{const P=rr(150,90,130,90,4);fill(P,pal(o).sky);ink(P,6);for(const k of[43,87])ln(150+k,90,150+k,180,8)});box(40,640,350,30,C.wood,6);for(const x of[70,340])box(x,670,22,214,C.wood,5);for(const[k,x]of[[0,60],[1,72],[2,84],[3,96]])ln(x,250,x,290,5,C.cream,k);ln(54,284,104,256,5,C.cream);for(const x of[126,138])ln(x,250,x,290,5,C.cream,x)});
 tiles('#C9C3B0','#B2AE9E',150,'#A09C8C');
 // coat stand: the coat of the day shift, the cap of the night shift
 at(1350,1096,()=>{for(const x of[-66,0,66])cv([[0,-34],[x*.6,-20],[x,0]],15,C.ink,x);for(const x of[-66,0,66])cv([[0,-34],[x*.6,-20],[x,0]],7,C.wood,x);ln(0,-20,0,-590,17);ln(0,-20,0,-588,9,C.wood);
  shape(blob([[-34,-470],[-86,-440],[-112,-300],[-116,-210],[-78,-206],[-62,-300],[-60,-372]],1,.6),'#B98F55',6);shape(blob([[34,-470],[86,-440],[112,-300],[116,-210],[78,-206],[62,-300],[60,-372]],2,.6),'#B98F55',6);
  shape(poly([[-40,-478],[40,-478],[72,-440],[64,-330],[84,-130],[-84,-130],[-64,-330],[-72,-440]],3,1),'#C9A266',6);ln(0,-440,4,-134,5,C.wood);box(-68,-332,136,24,C.wood,5);shape(rr(-14,-336,28,32,4),C.yel,4);for(const y of[-400,-270,-210])for(const x of[-22,26])dot(x,y,6,C.wood);
  shape(poly([[-6,-430],[-50,-474],[-30,-500],[0,-486]],4,.6),'#DDBB82',5);shape(poly([[6,-430],[50,-474],[30,-500],[0,-486]],5,.6),'#DDBB82',5);
  shape(blob([[-70,-586],[-64,-640],[0,-662],[64,-640],[70,-586],[0,-572]],4,.8),C.blueD,6);shape(blob([[-54,-586],[0,-572],[54,-586],[62,-562],[0,-546],[-62,-562]],5,.6),C.ink,0);at(0,-616,()=>shape(poly([...Array(10)].map((_,k)=>{const a=k/10*TAU-TAU/4,m=k%2?8:18;return[Math.cos(a)*m,Math.sin(a)*m]}),1,.3),C.yel,4,2,-2))})},
live(o){fall(o,gl,...g,18);pendant(540,o,'cone',C.tom,150);
 // goldfish behind bars
 at(-226,790,()=>{shape(ell(0,-62,72,66,4,.6),'#8CC7D0',6);fill(ell(0,-104,46,13,2,.2),'#B9E3E4');ink(ell(0,-118,50,12,2,.3),5);const a=Math.sin(T*.8)*26,d=Math.cos(T*.8)<0?-1:1;at(a,-52+Math.sin(T*1.7)*5,()=>{ctx.scale(d,1);const w=Math.sin(T*9)*4;shape(poly([[-14,0],[-38,-14+w],[-32,0],[-38,14+w]],1,.3),C.tom,4,2,-2);shape(blob([[-20,0],[0,-16],[24,-6],[26,4],[0,15]],2,.4),C.tom,4,2,-2);fill(ell(14,-4,6,7,1,0),'#FFFFFF');dot(16,-4,3,C.ink);cv([[18,8],[24,6]],3)});for(let i=0;i<3;i++){const u=(T*.4+i/3)%1;ink(ell(20+Math.sin(u*9+i)*5,-30-u*66,4+i,4+i,1,0),2.5,'#E9F6F6')}});
 {const P=new Path2D();for(let i=0;i<8;i++){P.moveTo(-424+i*58,170);P.lineTo(-424+i*58,1040)}ink(P,18);ink(P,9,'#8FA0B8');for(const y of[300,700]){box(-440,y,430,18,'#8FA0B8',5,y)}box(-60,560,58,96,'#8FA0B8',6);dot(-31,596,8,C.ink);R(-35,598,8,24,C.ink)}
 // whoever lives in drawer 0
 {const u=(T*.12+.2)%1,k=u<.6?cl(Math.min(u/.04,(.6-u)/.04)):0,b=Math.max(.12,1-blinkAt(T,31));if(k>.05)for(const x of[1002,1034]){fill(ell(x,590+(1-k)*20,11,12*b*k,1,0),C.green);if(b>.4)dot(x+Math.sin(T*.9)*5,591+(1-k)*20,4.5,C.ink)}
  const w=Math.sin(T*2.2)*12,tl=curve([[1146,604],[1176,606],[1192,574],[1182+w,540]],2,.4);ink(tl,20);ink(tl,11,C.blue)}}}}

// ==================================================================== BALCONY
/* everything outside is seen in the light of the hour: c(hex, how far) */
const SKY={day:['#9FD8DF','#E2F3E2'],morning:['#F4BFB6','#FFEBC4'],evening:['#DE7F7C','#FBCB92'],night:['#1B2858','#3C5090']},memo={};
function light(o){const t=SKY[o.time]?o.time:'day',w=o.weather||'none',key=t+w;if(memo[key])return memo[key];const cc={};let s=SKY[t];if(w==='rain')s=s.map((h,i)=>mix(h,t==='night'?'#28344F':t==='evening'?'#A08A9A':['#93A6B2','#B6C4C9'][i],t==='night'?.6:.72));if(w==='snow'&&t==='day')s=s.map(h=>mix(h,'#E3EDF1',.45));
 const mul={morning:[.99,.93,.88,8,4,8],evening:[.97,.8,.74,8,6,26],night:[.36,.42,.54,16,24,54]}[t];const tone=h=>{if(h===SNOW&&t==='night')return'#A3B4DE';let a=hx(h);if(w==='rain')a=a.map((v,i)=>v*.76+[126,142,154][i]*.2);if(mul)a=a.map((v,i)=>v*mul[i]+mul[i+3]);return st(a)};
 const c=(h,far=0)=>cc[h+far]||(cc[h+far]=far?mix(tone(h),s[1],far):tone(h));c.s=s;c.night=t==='night';c.eve=t==='evening';c.morn=t==='morning';c.day=t==='day';c.lit=c.night||c.eve;c.rain=w==='rain';c.snow=w==='snow';return memo[key]=c}
/* snow lying on an edge */
const cap=(c,x0,x1,y,h,id=1,k=5)=>{if(!c.snow)return;const n=Math.max(2,Math.round((x1-x0)/34)),a=[];for(let i=0;i<=n;i++)a.push([lerp(x0,x1,i/n),y-h*(i&&i<n?.8+hash(id,i)*.4:.2)]);for(let i=n;i>=0;i--)a.push([lerp(x0,x1,i/n),y+h*(.1+hash(id,i+30)*.5)]);const P=blob(a,id,0);k?shape(P,c(SNOW),k,2,-2):fill(P,c(SNOW))};
{const geranium=(c,x,y,n,id)=>{for(let i=0;i<n;i++){const a=x+i*34,h=26+hash(i,id)*34;cv([[a,y],[a+4,y-h]],5,c(LEAFD),i);fill(ell(a-10,y-10-hash(i,id+1)*12,16,12,i,.4),c(LEAF));fill(ell(a+12,y-14-hash(i,id+2)*10,15,11,i+3,.4),c('#46A070'));const P=ell(a+4,y-h-6,17,15,i+6,.8);shape(P,c([C.tom,C.pink,C.tom,'#FFFFFF'][(i+id)%4]),4,2,-2)}};
const pot=(c,x,y,w,h,col)=>{quad([[x-w/2,y-h],[x+w/2,y-h],[x+w*.38,y],[x-w*.38,y]],c(col),6);box(x-w/2-7,y-h-20,w+14,24,c(col),6)};
const line=x=>{const u=(x-30)/1020;return 118+Math.sin(u*Math.PI)*34};
const WASH=[[92,'shirt'],[232,'sock'],[286,'sock'],[372,'dog'],[706,'pants'],[842,'tiny'],[944,'towel']];
SETS.balcony={floor:1180,out:true,lit:true,
bg(o){const c=light(o);R(X0,Y0,XW,1800,c.s[0]);fill(blob([[-560,430],[-200,400],[160,440],[520,392],[900,430],[1300,396],[1640,430],[1640,1500],[-560,1500]],2,0),c.s[1]);
 if(c.night&&!c.rain){for(let i=0;i<54;i++){const x=X0+hash(i,81)*XW,y=-290+hash(i,82)*680,r=2+hash(i,83)*5;ctx.fillStyle=hash(i,84)>.3?mix(GLOW,c.s[0],.2+hash(i,85)*.4):'#C6D2F2';ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r*.6,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r*.6,y);ctx.fill()}
  fill(ell(560,300,62,62,71,.6),C.yel);fill(ell(542,286,12,10,72,.3),C.cheese);fill(ell(582,318,16,14,73,.3),C.cheese);fill(ell(576,272,7,6,74,.2),C.cheese)}
 if(c.eve&&!c.rain){fill(ell(556,500,112,112,75,1),mix(C.tom,c.s[1],.6));fill(ell(556,500,78,78,76,1),'#F0603C')}
 if(c.morn&&!c.rain){fill(ell(556,470,104,104,75,1),mix(C.yel,c.s[1],.5));fill(ell(556,470,70,70,76,1),C.yel)}
 const cl=c.night?mix(c.s[0],'#7F95CC',.24):c.rain?mix(c.s[0],'#55677A',.3):mix('#FFFFFF',c.s[0],c.eve||c.morn?.35:.1);for(const[x,y,s]of[[420,250,1],[690,372,1.1],[170,300,1.2],[960,250,1.2],[1300,150,1.5],[-260,180,1.4]])cloud(x,y,s*1.1,cl);
 if(c.rain)for(let i=0;i<9;i++)fill(ell(X0+i*250,40+hash(i,2)*40,210,90,i,0),cl);
 const lamp=(i,j,far)=>c.lit&&hash(i,j)>(c.night?.5:.68)?mix(GLOW,c.s[1],far*.6):c('#86B3C6',far);
 // three rows of town
 for(let i=0;i<17;i++){const x=X0+i*122,h=70+hash(i,3)*130;R(x,690-h,112,h+400,c('#B5C6D6',.5));for(let r=0;r<4;r++)for(let q=0;q<3;q++)R(x+14+q*32,706-h+r*38,16,20,lamp(i*3+q,r+8,.5));if(i%3===1){R(x+30,672-h,40,20,c('#B5C6D6',.5));ln(x+50,672-h,x+50,632-h,4,c('#8FA0B8',.4),i)}}
 const house=(x,y,w,rh,wall,roof,far,id)=>{const d=.18*w;R(x,y,w,700,c(wall,far));fill(poly([[x-16,y+4],[x+d,y-rh],[x+w-d,y-rh],[x+w+16,y+4]],id,.8),c(roof,far));for(let r=1;r<4;r++)ln(x+d*(1-r/4)-10,y-rh+rh*r/4,x+w-d*(1-r/4)+10,y-rh+rh*r/4,4,c(mix(roof,C.ink,.18),far),id+r);
  const ch=x+w*(.62+hash(id,2)*.16);R(ch,y-rh-34,34,60,c(mix(roof,C.ink,.25),far));R(ch-5,y-rh-40,44,11,c(C.cream,far));if(c.snow){fill(poly([[x-16,y+2],[x+d,y-rh-9],[x+w-d,y-rh-9],[x+w+16,y+2],[x+w-d-12,y-rh*.55],[x+w*.5,y-rh*.4],[x+d+12,y-rh*.6]],id,1),c(SNOW,far));R(ch-6,y-rh-50,46,12,c(SNOW,far))}
  for(let q=0;q*58<w-50;q++)for(let r=0;r<4;r++){R(x+20+q*58,y+30+r*82,32,44,c(C.cream,far));R(x+25+q*58,y+35+r*82,22,34,lamp(id*5+q,r,far))}};
 for(const[x,y,w,rh,a,b,id]of[[-440,640,260,70,'#F0D3A4','#C9694A',1],[-120,604,220,80,'#E9BFA4','#A8554A',2],[150,650,230,64,'#DCE3CF','#C9694A',3],[420,628,200,76,'#F0D3A4','#A8554A',4],[668,652,250,66,'#E9BFA4','#C9694A',5],[960,610,220,84,'#DCE3CF','#A8554A',6],[1230,650,280,70,'#F0D3A4','#C9694A',7]])house(x,y,w,rh,a,b,.3,id);
 for(const[x,y,s]of[[-300,566,1],[40,520,1.1],[270,582,.9],[486,548,1.15],[1090,524,1.1],[1330,576,1]])aerial(x,y,c('#46597A',.15),s);
 for(const[x,y,w,rh,a,b,id]of[[-470,800,330,96,'#E3A08F','#8E4654',11],[-60,840,300,84,'#F3D9A6','#B5563F',12],[330,816,380,100,'#CFE0D4','#9C4F4A',13],[800,846,320,84,'#F0B99A','#B5563F',14],[1210,810,330,96,'#F3D9A6','#8E4654',15]])house(x,y,w,rh,a,b,.1,id);
 // the open door of our flat
 R(X0,Y0,470,1340,c('#F6D79E'));for(let i=0;i<16;i++)ln(X0+hash(i,4)*420,Y0+hash(i,5)*1200,X0+hash(i,4)*420+24,Y0+hash(i,5)*1200+4,5,c('#E9C486'),i);ln(10,Y0,10,FL,7);box(-370,150,270,890,c(C.cream),7);R(-346,174,222,866,c.lit?'#F6C65B':c('#7B94A6'));if(c.lit){R(-346,600,222,440,'#E0A24A');box(-300,700,110,18,C.wood,4);ln(-246,718,-246,1000,9,C.wood);shape(ell(-246,660,30,34,1,.5),C.tom,5)}else{R(-346,640,222,400,c('#64798C'));box(-300,700,110,18,c(C.wood),4);ln(-246,718,-246,1000,9,c(C.wood));shape(ell(-246,660,30,34,1,.5),c(C.tom),5)}
 for(const[x,k]of[[-448,0],[-92,1]]){box(x,150,78,890,c(C.tealL),6,x);for(let y=180;y<1010;y+=32)ln(x+12,y,x+66,y,5,c(C.teal),y)}R(-380,1026,290,16,c('#C9B79A'));
 // the wall between us and the neighbour
 box(1072,360,500,680,c('#E9A88F'),7);R(1060,346,500,24,c(C.cream));ln(1060,346,1540,346,6);ln(1060,370,1540,370,6);for(let i=0;i<20;i++){const x=1090+hash(i,7)*400,y=400+hash(i,8)*560;box(x,y,54,20,c('#D98F78'),0,i)}cap(c,1060,1540,348,20,7);
 // railing with flower boxes
 const ir=c(C.tealD),P=new Path2D();for(let x=34;x<1070;x+=43){P.moveTo(x,712);P.lineTo(x,1010)}ink(P,9,ir);const Q=new Path2D();for(let x=55.5;x<1050;x+=43){Q.moveTo(x+13,760);Q.arc(x,760,13,0,TAU)}ink(Q,5,ir);box(6,694,1066,24,c(C.teal),6,4);box(6,1000,1066,16,c(C.teal),5,5);cap(c,10,1070,696,18,9);
 if(!c.snow){geranium(c,398,734,3,2);geranium(c,614,734,3,4)}else for(let i=0;i<7;i++)ln(410+i*38,734,414+i*38,704-hash(i,4)*20,4,c('#8A7A5A'),i);box(384,730,306,62,c(C.crust),6);box(376,722,322,18,c(C.wood),5);for(const x of[430,644])cv([[x,730],[x-3,700],[x+3,692]],6);if(!c.snow)for(const[a,b]of[[402,58],[470,40],[590,66],[662,44]]){cv([[a,736],[a-6,736+b*.6],[a+2,736+b]],4,c(LEAFD),a);for(const k of[.45,.75,1])fill(ell(a-2+(k===.75?8:-8),736+b*k,8,6,a,.3),c(LEAF))}cap(c,378,696,722,16,3);
 // floor tiles, a paddling pool for sparrows when it rains
 const f1=c('#D98C62'),f2=c('#C97750');tiles(f1,f2,130,c('#B5653F'));if(c.snow){for(const[x,y,w]of[[30,1070,190],[980,1080,160],[540,1056,140]])fill(ell(x,y,w,20,x,1),c(SNOW))}if(c.rain)for(const[x,y,w]of[[300,1290,150],[800,1330,190]]){fill(ell(x,y,w,20,x,1),mix(f1,c.s[1],.45));ln(x-w*.5,y-3,x-w*.1,y-6,4,mix(f1,c.s[1],.8),x)}
 // pots
 at(60,1096,()=>{ln(-22,-80,-14,-330,6,c(C.wood));cv([[0,-80],[-10,-200],[6,-330]],8,c(LEAFD));for(const[a,b,r]of[[-44,-150,-.9],[44,-190,.9],[-48,-250,-.7],[42,-290,.7],[2,-352,0]])at(a,b,()=>{shape(blob([[0,30],[-26,12],[-20,-20],[0,-40],[20,-20],[26,12]],a,.6),c(c.snow?'#8AA88F':LEAF),5)},1,r);for(const[a,b]of[[-30,-196],[26,-240],[36,-138]])shape(ell(a,b,18,17,a,.4),c(C.tom),4,2,-2);pot(c,0,0,120,84,C.crust)});
 at(1010,1090,()=>{shape(blob([[-30,-70],[-36,-180],[0,-226],[36,-180],[30,-70]],2,.8),c('#3C9A6A'),6);shape(blob([[30,-120],[62,-124],[66,-176],[84,-172],[80,-100],[32,-92]],3,.6),c('#3C9A6A'),5);const S=new Path2D();for(let i=0;i<12;i++){const x=-22+hash(i,3)*44,y=-194+hash(i,4)*110;S.moveTo(x,y);S.lineTo(x+5,y-7)}ink(S,3,c(C.cream));shape(ell(0,-226,15,12,1,.5),c(C.pink),4,2,-2);pot(c,0,0,96,66,C.tealL)});
 at(1200,1110,()=>{ln(60,-70,136,-116,12);ln(60,-70,134,-114,5,c(C.yel));shape(blob([[122,-128],[150,-140],[156,-110],[134,-98]],1,.4),c(C.yel),5);cv([[-54,-100],[-96,-86],[-94,-30],[-56,-20]],12);cv([[-54,-100],[-96,-86],[-94,-30],[-56,-20]],5,c(C.yel));shape(poly([[-58,-120],[58,-120],[66,0],[-66,0]],1,.6),c(C.yel),6);at(0,-58,()=>{fill(blob([[0,-26],[-20,8],[0,24],[20,8]],1,.3),c(C.blueD))})});
 // washing line on its hooks
 ln(8,118,40,118,9);dot(38,118,7,c(C.yel));ln(1040,118,1090,118,9);dot(1042,118,7,c(C.yel))},
live(o){const c=light(o);
 if(!c.rain&&!c.snow&&c.day)at(560,300,()=>{G(()=>{ctx.rotate(T*.1);const P=new Path2D();for(let i=0;i<12;i++){const a=i/12*TAU,q=i%2?88:102;P.moveTo(Math.cos(a-.12)*72,Math.sin(a-.12)*72);P.lineTo(Math.cos(a)*q,Math.sin(a)*q);P.lineTo(Math.cos(a+.12)*72,Math.sin(a+.12)*72);P.closePath()}fill(P,C.yel);ink(P,4)});const Q=new Path2D();Q.arc(0,0,58,0,7);shape(Q,C.yel,6);cv([[-34,-12],[-20,-32],[0,-40]],6,C.cream)});
 // smoke of somebody's lunch
 if(!c.rain)for(let i=0;i<3;i++){const u=(T*.1+i/3)%1;ctx.globalAlpha=.7*Math.min(1,u*8)*(1-u);fill(ell(612+Math.sin(u*5+i)*12+u*36,672-u*150,11+u*20,9+u*15,1,0),c.night?'#8E9CCB':'#FFFFFF')}ctx.globalAlpha=1;
 // fairy lights under the rail
 if(c.lit){const h=x=>806+Math.abs(Math.sin((x-34)/129*Math.PI))*26,L=[];for(let i=0;i<=48;i++)L.push([34+i*21.5,h(34+i*21.5)]);ink(curve(L,5,0),3.5,c(C.ink));for(let k=0;k<2;k++){const P=new Path2D();for(let i=k;i<24;i+=2){const x=55+i*43,y=h(x)+9;P.moveTo(x+9,y);P.arc(x,y,9,0,TAU)}ctx.globalAlpha=.8+.2*Math.sin(T*1.7+k*3);fill(P,k?'#FFB3A0':'#FFE79A')}ctx.globalAlpha=1}
 // the geraniums had a good year until he found the box
 at(540,726,()=>{const f=c('#5C6A8A'),d=c(C.blueD),b=Math.sin(T*1.5)*2,w=Math.sin(T*1.1)*9,tl=curve([[52,-8],[74,10],[70+w*.4,44],[82+w,72]],2,.3);ink(tl,20);ink(tl,11,f);shape(blob([[-56,2],[-58,-26],[-20,-44-b],[26,-42-b],[62,-20],[62,2]],2,.6),f,5);for(const k of[-8,10,28])ln(k,-40-b,k+4,-26-b,5,d,k+40);shape(blob([[-84,-2],[-90,-28],[-86,-58],[-70,-44],[-48,-44],[-32,-58],[-28,-28],[-36,0],[-60,6]],3,.6),f,5);const o1=blinkAt(T*.7,8)>.2;for(const x of[-72,-46])if(o1){dot(x,-24,6,C.green);dot(x,-24,2.8,C.ink)}else cv([[x-7,-24],[x,-20],[x+7,-24]],3.5,C.ink,x);fill(poly([[-63,-15],[-55,-15],[-59,-10]],1,0),c(C.pink));if(!c.snow)for(const[x,y]of[[-92,2],[-6,4],[34,6]]){fill(ell(x,y,15,10,x,.3),c(LEAF))}shape(ell(18,-50-b,11,9,4,.4),c(C.tom),4,2,-2)});
 // the washing
 const wd=c.rain?1.7:1,L=[];for(let i=0;i<=10;i++)L.push([38+i*100.4,line(38+i*100.4)]);cv(L,4,C.ink,2,.2);
 WASH.forEach(([x,k],i)=>{const y=line(x),a=(Math.sin(T*1.5+i*.9)*.05+Math.sin(T*2.7+i)*.02)*wd,pg=(q)=>{for(const u of q){R(u-4,-9,8,20,c(C.yel))}};at(x,y,()=>{
  if(k==='shirt'){shape(blob([[-58,2],[58,2],[90,54],[62,72],[52,58],[54,158],[-54,158],[-52,58],[-62,72],[-90,54]],i,.8),c(C.tealL),5);for(let q=0;q<3;q++)R(-50,72+q*28,100,11,c(C.cream));pg([-50,50])}
  else if(k==='sock'){const f=c(i===1?C.tom:C.yel);shape(blob([[-13,2],[13,2],[14,64],[36,84],[28,100],[-6,94],[-14,66]],i,.6),f,5);R(-11,14,23,8,c(C.cream));pg([0])}
  else if(k==='dog'){/* a pullover for a long dog */shape(blob([[-44,2],[106,2],[108,60],[96,66],[96,108],[72,108],[70,68],[2,68],[0,108],[-24,108],[-26,66],[-44,60],[-62,40],[-64,12]],i,.8),c(C.tom),5);cv([[-40,24],[-20,40],[0,24],[20,40],[40,24],[60,40],[80,24],[100,40]],6,c(C.cream),3);pg([-34,30,96])}
  else if(k==='pants'){shape(blob([[-56,2],[56,2],[64,92],[14,96],[0,58],[-14,96],[-64,92]],i,.8),c('#FFFFFF'),5);for(const[a,b]of[[-36,26],[0,30],[36,24],[-42,66],[42,64],[-16,56],[18,54]])heart(a,b,c(C.tom));pg([-46,46])}
  else if(k==='tiny'){shape(blob([[-24,2],[24,2],[38,24],[26,32],[22,26],[22,62],[-22,62],[-22,26],[-26,32],[-38,24]],i,.6),c(C.pink),5);paw(0,40,.6,c(C.maroon));pg([-16,16])}
  else{shape(poly([[-46,0],[0,4],[46,0],[50,96],[47,188],[0,193],[-47,190],[-50,96]],i,.8),c(C.blueL),5);for(let q=0;q<6;q++)ln(-40+q*16,192,-41+q*16,202,4,c(C.blueL),q);for(const b of[118,136,154])R(-42,b,86,8,c(C.blueD));pg([-38,38])}},1,a)});
 // curtain blowing out of the door
 {const a=Math.sin(T*1.2)*16,b=Math.sin(T*1.2-.9)*26;const P=new Path2D();P.moveTo(-352,172);P.lineTo(-226,172);P.bezierCurveTo(-232+a*.4,420,-214+a,640,-150+b,952);for(let i=0;i<4;i++)P.quadraticCurveTo(-170+b-i*44,978-i*2,-194+b*(1-i*.2)-i*42,946+i*3);P.bezierCurveTo(-344+a*.4,700,-346,420,-352,172);P.closePath();shape(P,c.lit?'#FFE9B8':c('#FFFFFF'),6);for(const k of[0,1,2]){const Q=new Path2D();Q.moveTo(-326+k*34,186);Q.quadraticCurveTo(-320+k*36+a*.4,560,-300+k*44+b*.8,926);ink(Q,4,c('#D9CDB4'))}ln(-364,170,-108,170,10,c(C.wood))}
 // the neighbour is not listening, not at all
 {const u=(T*.09+.35)%1,k=u<.5?EZ.s(cl(Math.min(u/.06,(.5-u)/.06))):0;if(k>0)G(()=>{const P=new Path2D();P.rect(1064,100,300,243);ctx.clip(P);ctx.translate(1196,350+(1-k)*130);const s=c('#E9B58E');shape(blob([[-56,20],[-60,-30],[-44,-70],[44,-70],[60,-30],[56,20]],1,.6),s,6);const l=Math.sin(T*.8)>.3?6:-9,b=1-blinkAt(T,77);for(const q of[-1,1]){shape(ell(q*24,-24,18,20*Math.max(.12,b),q+2,.3),'#FFFFFF',4,2,-2);if(b>.4)dot(q*24+l,-22,7,C.ink)}
  shape(blob([[-104,-62],[-60,-78],[60,-78],[104,-62],[60,-50],[-60,-50]],3,.6),c(C.yel),5);shape(blob([[-54,-74],[-46,-120],[0,-132],[46,-120],[54,-74]],4,.6),c(C.yel),5);R(-50,-88,102,12,c(C.tom));for(const q of[-1,1])for(let i=0;i<3;i++)shape(ell(q*(44+i*13),6,8,16,i,.2),s,4,2,-2)})}}};
function heart(x,y,c){const P=new Path2D();P.moveTo(x,y+8);P.quadraticCurveTo(x-14,y-3,x-6,y-8);P.quadraticCurveTo(x-1,y-10,x,y-4);P.quadraticCurveTo(x+1,y-10,x+6,y-8);P.quadraticCurveTo(x+14,y-3,x,y+8);fill(P,c)}}

// ==================================================================== RESTAURANT
{const g=[424,104,232,300],gl=panes(...g,[.5],[.3],30);
const lobster=(x,y,s,red)=>at(x,y,()=>{const f=red;for(const k of[-1,1])for(let i=0;i<3;i++)cv([[k*14,6+i*14],[k*34,10+i*16],[k*40,24+i*16]],4,C.ink,i);for(const k of[-1,1]){cv([[k*16,-4],[k*50,-8],[k*58,-34]],11);cv([[k*16,-4],[k*50,-8],[k*58,-34]],5,f);shape(blob([[k*48,-34],[k*42,-64],[k*58,-80],[k*60,-58],[k*70,-78],[k*80,-56],[k*68,-32]],k+3,.5),f,4,2,-2);box(k*60-13,-46,26,9,C.yel,3)}
 for(let i=2;i>=0;i--)shape(blob([[-20+i*3,22+i*15],[20-i*3,22+i*15],[17-i*3,42+i*15],[-17+i*3,42+i*15]],i,.3),f,4,2,-2);shape(blob([[0,72],[-24,96],[0,90],[24,96]],5,.4),f,4,2,-2);shape(blob([[-24,28],[-26,-8],[-12,-32],[12,-32],[26,-8],[24,28],[0,36]],6,.4),f,5)},s);
SETS.restaurant={floor:1180,lamp:[540,-210],
bg(o){const w='#6A4268',w2='#784E76';R(X0,Y0,XW,1400,w);for(let r=0;r<11;r++)for(let q=0;q<17;q++)at(X0+q*124+(r%2)*62,Y0+r*110,()=>{const P=new Path2D();for(let i=-2;i<=2;i++){P.moveTo(0,40);P.quadraticCurveTo(i*8,0,i*24,-26+Math.abs(i)*9)}P.moveTo(-54,40);P.quadraticCurveTo(0,58,54,40);ink(P,5,w2)});
 R(X0,740,XW,300,'#4A2B4C');box(X0-10,722,XW+20,22,C.crust,6,5);for(let x=X0+50;x<X1;x+=200){ink(rr(x,776,160,190,6),5,'#3A203E');dia(x+80,870,24,34,'#58365A',x)}skirt('#3A203E',36);
 // wine rack: most bottles stay, two went out this evening
 at(86,104,()=>{box(-10,-10,270,270,C.wood,7,2);R(4,4,242,242,'#4E2418');const n=4,s=60;for(let r=0;r<4;r++)for(let q=0;q<4;q++){const x=34+q*s,y=34+r*s,k=r*4+q;if(k===6||k===13){if(k===13){dot(x-6,y+2,4,C.yel);dot(x+7,y+2,4,C.yel)}continue}shape(ell(x,y,20,20,k,.4),['#2F6B52','#7A2436','#2F6B52','#28524E','#8A6A2C'][k%5],4,2,-2);dot(x,y,9,[C.tom,C.yel,C.cream,C.maroon][(k*3)%4]);cv([[x-13,y-6],[x-8,y-13]],3,'#D8E6D2')}
  const P=new Path2D();for(let i=0;i<=4;i++){P.moveTo(4+i*s,4);P.lineTo(4+i*s,246);P.moveTo(4,4+i*s);P.lineTo(246,4+i*s)}ink(P,8,C.crust)});
 // window and the big curtain
 win(...g,o,{view:'street',v:[.5],h:[.3],frame:'#F3DBB9'});drapes(424,104,232,480,C.tom,C.tomD,92,C.yel,C.yel);
 // the aquarium with the special of the day
 at(724,132,()=>{box(-14,216,300,24,C.wood,6);for(const x of[20,236])quad([[x,240],[x+20,240],[x+4,276]],C.wood,5);shape(rr(0,0,196,214,10),'#5FAFB3',6);R(6,14,186,10,'#A8DAD8');G(()=>{ctx.clip(rr(3,3,190,208,8));fill(blob([[-20,240],[-14,186],[50,176],[100,188],[150,176],[210,186],[214,240]],2,.5),'#EBCB8A')});for(let i=0;i<14;i++)dot(12+hash(i,3)*172,192+hash(i,4)*16,3,i%2?C.crust:'#FFF3D2');cv([[24,184],[14,150],[30,120],[18,88]],9,'#2F8F62');cv([[40,186],[48,160],[38,136]],8,'#3FA070');at(166,180,()=>{shape(poly([[-20,0],[-20,-30],[-12,-30],[-12,-22],[-4,-22],[-4,-30],[4,-30],[4,-22],[12,-22],[12,-30],[20,-30],[20,0]],1,.3),C.cream,4,2,-2);fill(rr(-6,-14,12,14,6),C.ink)});
  // what he has been looking at all evening
  box(204,72,78,144,C.cream,5,8);R(212,80,62,34,C.tom);txt('24',243,107,30,C.cream);shape(ell(243,168,33,17,1,.3),'#FFFFFF',4,1,-1);fill(ell(243,166,18,8,1,.2),C.tom);for(const k of[-1,1])cv([[243+k*12,160],[243+k*24,150],[243+k*18,142]],5,C.tom);const S=new Path2D();for(const k of[-12,0,12]){S.moveTo(243+k,140);S.quadraticCurveTo(248+k,132,243+k,124)}ink(S,3,C.blueD);ln(222,200,264,200,4,C.blueL)});
 // sideboard with candles and a dish that must not be opened
 at(1110,1040,()=>{box(0,-270,420,270,'#8A4523',7);box(-14,-292,448,28,C.wood,6);for(const x of[24,220]){box(x,-240,176,190,'#A8592F',5);dot(x+(x>100?24:152),-146,8,C.yel)}ln(110,-298,110,-432,11);ln(110,-298,110,-432,5,C.yel);cv([[44,-430],[56,-376],[110,-366],[164,-376],[176,-430]],11);cv([[44,-430],[56,-376],[110,-366],[164,-376],[176,-430]],5,C.yel);box(78,-306,64,14,C.yel,4);for(const x of[44,110,176])box(x-9,-478+(x===110?-6:0),18,54,C.cream,4,x);
  shape(ell(310,-300,96,12,1,.4),'#D5DEE6',5);shape(blob([[230,-304],[236,-362],[310,-404],[384,-362],[390,-304]],2,.6),'#C3CFDC',6);shape(ell(310,-410,10,10,1,.3),C.yel,4);cv([[256,-326],[264,-358],[286,-376]],6,'#FFFFFF')});
 boards('#9A5330','#783C20',150);fill(ell(540,1156,470,76,40,1.5),'#7A2B3C');ink(ell(543,1153,470,76,40,1.5),6);ink(ell(540,1156,424,60,41,1.5),6,C.yel);
 // swing door to the kitchen
 at(-300,1040,()=>{box(-150,-860,300,860,C.cream,7);box(-126,-836,252,836,C.tealL,6);shape(ell(0,-600,74,74,2,.6),C.yel,6);fill(ell(0,-600,58,58,3,.5),'#FFE79A');ink(ell(0,-600,58,58,3,.5),4);box(-126,-190,252,120,'#B8C6CE',5);box(80,-440,26,120,'#B8C6CE',5)});
 // table for two, far back
 at(540,1086,()=>{for(const s of[-1,1])at(s*148,-6,()=>{ctx.scale(s,1);ln(44,-150,48,0,13);ln(-20,-130,-24,-2,11);shape(blob([[34,-140],[42,-300],[62,-330],[84,-300],[74,-140]],s+4,.6),C.wood,6);shape(blob([[46,-170],[50,-286],[62,-304],[74,-286],[66,-170]],s+6,.4),C.tom,4);shape(rr(-34,-158,112,26,10),C.tom,6)});
  shape(blob([[-150,-214],[150,-214],[168,-60],[142,-28],[110,-44],[74,-18],[36,-42],[0,-16],[-36,-42],[-74,-18],[-110,-44],[-142,-28],[-168,-60]],2,.8),C.cream,6);for(const[a,b]of[[-104,-128],[-40,-120],[36,-126],[102,-124]])cv([[a,-180],[a+(a<0?-6:6),b],[a+(a<0?-10:10),-54]],4,'#E2CDA4',a);shape(ell(0,-214,152,26,3,.8),'#FFFFFF',6);
  for(const s of[-1,1]){fill(ell(s*84,-212,38,9,1,.2),'#E9EEF2');ink(ell(s*84,-212,38,9,1,.2),3.5);at(s*36,-214,()=>{ln(0,0,0,-28,3.5);ln(-11,1,11,1,4);shape(blob([[-15,-68],[15,-68],[13,-38],[0,-28],[-13,-38]],1,.3),'#E6EEF0',4,1,-1);fill(blob([[-13,-52],[13,-52],[11,-38],[0,-30],[-11,-38]],1,.2),C.tomD)})}
  box(-9,-276,18,60,C.cream,4);shape(ell(0,-216,24,7,1,.2),C.yel,4)})},
live(o){fall(o,gl,...g,18);
 // chandelier
 G(()=>{ctx.translate(540,-260);ctx.rotate(Math.sin(T*.9)*.012);ln(0,-70,0,196,6);ctx.translate(0,200);cv([[-128,6],[-84,52],[0,30],[84,52],[128,6]],9,C.crust);ln(0,0,0,62,9,C.crust);shape(ell(0,66,12,12,2,.3),C.yel,4);for(const x of[-128,-64,64,128]){const y=Math.abs(x)>100?4:36;box(x-8,y-36,16,34,C.cream,4,x)}});for(const x of[-128,-64,64,128])flame(540+x,-60+(Math.abs(x)>100?-30:2)-4,.62,x);
 for(const[x,y,s]of[[1154,560,.72],[1220,554,.72],[1286,560,.72]])flame(x,y,s,x);flame(540,812,.86,4);
 // he has seen the menu
 {const q=Math.sin(T*23)*1.1,y=236+Math.sin(T*1.1)*3;for(let i=0;i<4;i++){const u=(T*.33+i/4)%1;ink(ell(906-i%2*12+Math.sin(u*9+i)*5,316-u*150,3+i%3*2,3+i%3*2,1,0),2.5,'#DDF3F1')}
  const a=Math.sin(T*3)*6;cv([[800+q,y-20],[776+a,y-56],[748+a*1.6,y-50]],4,C.ink);cv([[816+q,y-20],[846+a,y-60],[872+a*1.6,y-50]],4,C.ink);lobster(810+q,y+14,.82,C.tom);at(810+q,y+10,()=>{const b=1-blinkAt(T,91);for(const k of[-1,1]){ln(k*9,-28,k*13,-38,5);shape(ell(k*15,-48,14,15*Math.max(.12,b),k+2,.2),'#FFFFFF',4,1,-1);if(b>.4)dot(k*15+6,-46,5,C.ink)}cv([[-28,-70],[-14,-76]],4.5);cv([[14,-76],[28,-70]],4.5);cv([[-9,-6],[-4,-11],[0,-7],[5,-11],[10,-6]],3.5);const u=(T*.7)%1;ctx.globalAlpha=1-u;fill(blob([[-30,-58+u*22],[-35,-48+u*22],[-30,-43+u*22],[-25,-48+u*22]],1,0),'#DDF3F1');ctx.globalAlpha=1})}
 // cooks behind the porthole
 {const u=(T*.16)%1,x=lerp(-130,130,(u*1.6)%1),h=u<.625;G(()=>{const P=new Path2D();P.arc(-300,440,56,0,TAU);ctx.clip(P);ctx.translate(-300+(u<.3125?x:h?-x:400),452+Math.abs(Math.sin(T*8))*-5);fill(ell(0,26,28,34,1,0),C.ink);fill(blob([[-30,-2],[-44,-34],[-20,-54],[0,-46],[20,-54],[44,-34],[30,-2]],1,0),C.ink);if(u>.3125)fill(ell(-48,6,40,7,1,0),C.ink)})}}}}

// ==================================================================== IN THE CAR
/* Seen through the windscreen: rear window, two front seats, the back seat with a passenger that buckled up. The driver sits at x 830.
   Without `front` people still look seated (cushion behind the hips, feet on the mats); with it the dashboard hides everything below the chest. */
{const VX=540,VY=452,K=330,wrap=new Map();
const rear=()=>{const P=new Path2D();P.moveTo(190,216);P.quadraticCurveTo(540,192,890,216);P.quadraticCurveTo(930,220,944,262);P.lineTo(1004,636);P.quadraticCurveTo(1008,684,960,688);P.lineTo(120,688);P.quadraticCurveTo(72,684,76,636);P.lineTo(136,262);P.quadraticCurveTo(150,220,190,216);P.closePath();return P};
const side=k=>{const X=x=>k?1080-x:x,P=new Path2D();P.moveTo(X(-560),226);P.lineTo(X(-30),226);P.quadraticCurveTo(X(8),228,X(6),268);P.lineTo(X(-34),650);P.quadraticCurveTo(X(-40),690,X(-80),692);P.lineTo(X(-560),706);P.closePath();return P};
let WN;const wins=()=>WN||(WN=[rear(),side(0),side(1)]);const all=()=>{const P=new Path2D();for(const q of wins())P.addPath(q);return P};
const inner=o=>{const f=N(o)?h=>mix(h,'#1B2350',.42):E(o)?h=>mix(h,'#E97E5C',.14):M(o)?h=>mix(h,'#FFD79A',.12):W(o)?h=>mix(h,'#7F93A3',.14):h=>h;return h=>{const k=h+o.time+(W(o)?1:0);if(!wrap.has(k))wrap.set(k,f(h));return wrap.get(k)}};
// a thing at the roadside: distance z, side s; everything runs away from us towards the vanishing point
const thing=(c,z,s,id)=>{const q=1/z,x=VX+s*(470+hash(id,s+5)*260)*q,y=VY+K*q,f=Math.round(cl(z/15)*6)/10,k=hash(id,s+2),n=c.snow;ctx.save();ctx.translate(x,y);ctx.scale(q,q);
 if(k<.5){R(-16,-190,32,196,c('#8A5A44',f));const P=new Path2D();P.arc(-62,-250,92,0,7);P.moveTo(70,-240);P.arc(66,-250,88,0,7);P.moveTo(20,-350);P.arc(4,-346,96,0,7);fill(P,n?c('#E6F0F5',f):c(['#5FAE77',LEAF,'#7DBE7A'][id&1?0:s>0?1:2],f))}
 else if(k<.8){R(-13,-90,26,96,c('#7A5140',f));const P=new Path2D();for(let i=0;i<3;i++){const b=-60-i*110;P.moveTo(-118+i*26,b);P.lineTo(0,b-190);P.lineTo(118-i*26,b);P.closePath()}fill(P,n?c('#E6F0F5',f):c('#2C7D5E',f))}
 else if(k<.92){R(-6,-420,12,420,c(C.ink,f));R(s>0?-90:0,-424,90,10,c(C.ink,f));dot(s*-88,-412,16,c.lit?GLOW:c(C.cream,f))}
 else{R(-6,-200,12,200,c('#8FA0B8',f));fill(poly([[0,-330],[74,-200],[-74,-200]],1,0),c(C.tom,f));fill(poly([[0,-300],[50,-214],[-50,-214]],1,0),c('#FFFFFF',f));fill(blob([[-22,-222],[-24,-244],[10,-250],[24,-264],[30,-250],[18,-240],[20,-222]],1,0),c(C.ink,f))}ctx.restore()};
// goose on a scooter, late again
const goose=(c,z,x,lit)=>{const q=1/z;G(()=>{ctx.translate(VX+x*q,VY+K*q-Math.abs(Math.sin(T*9))*3*q);ctx.scale(q*1.25,q*1.25);ctx.rotate(Math.sin(T*1.6)*.06);if(lit){ctx.globalAlpha=.3;fill(ell(0,-104,64,64,1,0),GLOW);ctx.globalAlpha=1}
 fill(ell(0,2,58,10,1,0),c('#6E7486'));shape(rr(-11,-52,22,54,10),C.ink,0);for(const s of[-1,1])shape(blob([[s*30,-160],[s*72,-150],[s*(80+Math.sin(T*8)*8),-116],[s*40,-104]],s+3,.6),'#FFFFFF',5);shape(blob([[-46,-96],[-50,-150],[-30,-186],[30,-186],[50,-150],[46,-96]],1,.6),c('#FFFFFF'),6);shape(rr(-17,-268,34,96,16),c('#FFFFFF'),6);fill(rr(-14,-200,28,30,4),c('#FFFFFF'));shape(ell(0,-268,30,27,2,.4),c('#FFFFFF'),6);for(const s of[-1,1])dot(s*12,-272,5,C.ink);shape(blob([[-18,-258],[0,-268],[18,-258],[0,-242]],3,.4),c('#F08A3C'),4);shape(blob([[-34,-276],[-26,-308],[0,-318],[26,-308],[34,-276],[0,-286]],4,.5),c(C.tom),5);R(-4,-314,8,28,c(C.cream));
 ln(-64,-132,64,-132,11);shape(blob([[-34,-130],[34,-130],[38,-60],[22,-34],[-22,-34],[-38,-60]],5,.5),c(C.tealL),6);shape(ell(0,-104,17,17,6,.3),lit?'#FFF3B8':c(C.yel),5)})};
const HR=(x,k=1)=>[[-128,88],[-146,-2],[-124,-78],[0,-96],[124,-78],[146,-2],[128,88],[0,100]].map(q=>[x+q[0]*k,652+q[1]*k]);
/* the moving world shows only through the glass, never over a frame or a head rest */
let LC;const liveClip=()=>{if(!LC){const bf=BF;BF=0;const a=new Path2D(),w=wins(),f=(P,cx,cy,sx,sy)=>a.addPath(P,new DOMMatrix([sx,0,0,sy,cx*(1-sx),cy*(1-sy)]));f(w[0],540,445,.974,.95);f(w[1],-560,460,.98,.95);f(w[2],1640,460,.98,.95);const b=new Path2D();b.rect(-900,-400,2900,2200);for(const x of[250,830])b.addPath(blob(HR(x,1.012),x,0));LC=[a,b];BF=bf}return LC};
const seat=(x,i)=>{for(const s of[-1,1])ln(x+s*62,730,x+s*62,790,13);shape(blob(HR(x),x,0),i('#9A3F48'),7);cv([[x-116,722],[x-128,650],[x-108,592],[x,578],[x+108,592],[x+128,650],[x+116,722]],5,i('#F0C9A0'),x+1);
 shape(blob([[x-196,1180],[x-204,900],[x-180,800],[x-110,768],[x+110,768],[x+180,800],[x+204,900],[x+196,1180]],x+2,.9),i('#9A3F48'),7);for(const s of[-1,1])cv([[x+s*176,1170],[x+s*182,900],[x+s*158,822],[x+s*96,794]],5,i('#F0C9A0'),x+s+4);for(const y of[850,930,1010,1090])ln(x-116,y,x+116,y,6,i('#82313C'),y);
 shape(rr(x-214,1132,428,118,46),i('#B24C50'),7);cv([[x-186,1164],[x,1158],[x+186,1164]],5,i('#F0C9A0'),x+9);box(x-170,1246,340,40,i('#33405E'),6)};
SETS.carinside={floor:1330,lit:true,
bg(o){const c=light(o),i=inner(o),lin=i('#EBD6AE'),lin2=i('#D9BF92');R(X0,Y0,XW,1800,lin);for(let x=X0+20;x<X1;x+=56)for(let y=-280;y<200;y+=40)R(x+(y/40%2)*28,y,5,5,lin2);cv([[-460,40],[540,10],[1540,40]],5,lin2,3);
 // the world we have already passed
 G(()=>{ctx.clip(all());R(X0,150,XW,600,c.s[0]);fill(blob([[-600,400],[-100,350],[540,390],[1200,350],[1700,400],[1700,800],[-600,800]],2,0),c.s[1]);
  if(c.night&&!c.rain){for(let k=0;k<44;k++)dot(X0+hash(k,81)*XW,215+hash(k,82)*200,1.5+hash(k,83)*2,'#DDE3F4');fill(ell(712,276,30,30,1,.4),C.yel);dot(700,268,25,c.s[0])}else if(c.eve&&!c.rain){fill(ell(470,424,66,66,1,.6),mix(C.tom,c.s[1],.6));fill(ell(470,424,46,46,2,.6),'#F0603C')}else if(c.morn&&!c.rain){fill(ell(610,404,64,64,1,.6),mix(C.yel,c.s[1],.5));fill(ell(610,404,44,44,2,.6),C.yel)}else if(!c.rain&&!c.snow)fill(ell(660,286,34,34,1,.5),C.yel);
  const cl=c.night?mix(c.s[0],'#7F95CC',.24):c.rain?mix(c.s[0],'#55677A',.3):mix('#FFFFFF',c.s[0],.12);for(const[x,y,s]of[[430,280,.7],[600,350,.5],[-200,300,1],[1220,320,1]])cloud(x,y,s,cl);
  fill(blob([[-600,470],[-300,400],[0,440],[260,392],[480,448],[700,400],[960,444],[1240,396],[1700,470],[1700,800],[-600,800]],4,0),c.snow?c(SNOW,.4):c('#7FBF95',.4));R(X0,VY+8,XW,400,c.snow?c(SNOW,.1):c('#A5CF86'));fill(poly([[VX-3,VY],[VX+3,VY],[VX+1000,VY+660],[VX-1000,VY+660]],1,0),c.snow?c('#C9D0DE'):c('#8B8FA3'));for(const s of[-1,1])fill(poly([[VX+s*2,VY],[VX+s*3,VY],[VX+s*890,VY+660],[VX+s*840,VY+660]],1,0),c('#F2EDE0'))});
 // roof light, visors, handles
 shape(rr(478,24,124,50,16),N(o)?'#FFF0B0':i(C.cream),6);for(const s of[0,1])G(()=>{if(s){ctx.translate(1080,0);ctx.scale(-1,1)}shape(rr(84,92,330,74,24),lin2,6);ink(rr(100,106,298,46,14),4,i('#C2A472'));cv([[-250,130],[-240,168],[-120,168],[-110,130]],20,C.ink,4);cv([[-250,130],[-240,168],[-120,168],[-110,130]],10,lin2,4)});at(150,150,()=>{box(-34,-24,60,72,'#FFFFFF',4,3);dot(-4,8,13,C.tom);dot(-4,8,6,'#FFFFFF');R(-24,34,40,5,C.blueD)},1,.05);
 // shelf under the rear window, back seat
 quad([[70,690],[1010,690],[1044,736],[36,736]],i('#7A5140'),6);R(-20,1000,1120,300,i('#2B3450'));shape(rr(-20,724,1120,470,50),i('#7C2F3D'),7);for(const x of[180,360,720,900])ln(x,770,x+(x<540?-6:6),1120,5,i('#652633'),x);
 // doors: crank, arm rest, pocket full of maps
 for(const s of[0,1])G(()=>{if(s){ctx.translate(1080,0);ctx.scale(-1,1)}shape(poly([[-520,716],[-60,700],[-6,706],[20,900],[24,1330],[-520,1330]],3,.8),i('#C9694A'),7);R(-520,770,520,12,i('#F0C9A0'));shape(rr(-420,850,330,52,22),i('#7A3A34'),6);at(-300,980,()=>{shape(ell(0,0,26,26,1,.4),i('#D5DEE6'),5);cv([[0,0],[34,40],[70,52]],15,C.ink,2);cv([[0,0],[34,40],[70,52]],7,i('#D5DEE6'),2);dot(72,52,13,C.ink)});ink(rr(-440,1090,360,130,18),6,i('#7A3A34'));for(const[a,k]of[[-400,C.yel],[-340,'#FFFFFF'],[-280,C.tealL]])box(a,1060,46,40,i(k),4,a);shape(ell(-190,810,30,14,2,.3),i('#D5DEE6'),5)});
 // floor and mats
 R(X0,1284,XW,320,i('#4A5670'));grain(X0,1284,XW,320,.1);ln(X0,1284,X1,1284,7);for(const x of[250,830]){quad([[x-150,1300],[x+150,1300],[x+176,1390],[x-176,1390]],i('#33405E'),5,x);for(let k=0;k<6;k++)ln(x-130+k*52,1314,x-150+k*60,1378,4,i('#46536F'),k)}
 for(const P of wins()){ink(P,24);ink(P,12,i('#59627A'))}
 // the passenger in the back put the belt on without being asked
 at(540,960,()=>{shape(ell(0,0,104,98,3,.9),i('#3F9A5C'),7);for(const k of[-62,-24,24,62])cv([[k*.35,-86],[k*1.1,0],[k*.35,86]],12,i('#1F6B4A'),k+70);const a=curve([[-84,-230],[-20,-40],[92,62]],2,.3);ink(a,34);ink(a,22,i('#59627A'));box(52,20,44,34,i(C.tom),5,3);cv([[-6,-98],[2,-116],[18,-122]],8,i(C.wood))});
 seat(250,i);seat(830,i);
 // between the seats: the gears
 shape(rr(474,1112,132,230,24),i('#33405E'),7);ln(510,1120,500,1040,13);shape(ell(499,1030,19,19,1,.4),i(C.yel),5);},
live(o){const c=light(o),i=inner(o),v=T*2.2,[glass,free]=liveClip();
 G(()=>{ctx.clip(free,'evenodd');ctx.clip(glass);const D=new Path2D(),sp=1.3,fr=(v/sp)%1,b0=Math.floor(v/sp);for(let k=11;k>=0;k--){const a=1/(.5+(k+fr)*sp),b=1/(.5+(k+fr+.45)*sp);D.moveTo(VX-9*a,VY+K*a);D.lineTo(VX+9*a,VY+K*a);D.lineTo(VX+9*b,VY+K*b);D.lineTo(VX-9*b,VY+K*b);D.closePath()}fill(D,c('#F2EDE0'));
  const zg=2.05+Math.sin(T*.37)*.45;let gd=false;for(let k=8;k>=0;k--){const z=.42+(k+fr)*sp;if(!gd&&z<zg){goose(c,zg,110+Math.sin(T*.6)*70,c.lit||c.rain);gd=true}ctx.globalAlpha=k===8?1-fr:1;for(const s of[-1,1])thing(c,z,s,k-b0+4000)}ctx.globalAlpha=1;
  if(c.rain||c.snow){const A=new Path2D();for(let k=0;k<44;k++){const u=(T*(c.snow?.25:1.1)+hash(k,2))%1,x=X0+hash(k,3)*XW,y=200+u*520;if(c.snow){const r=3+hash(k,4)*4;A.moveTo(x+r,y);A.arc(x,y,r,0,7)}else{A.moveTo(x,y);A.lineTo(x-8,y+34)}}c.snow?fill(A,'#FFFFFF'):ink(A,3.5,'#EAF5F4')}
  const Q=new Path2D();for(const y of[300,390,480,570]){Q.moveTo(100,y+4);Q.quadraticCurveTo(540,y-12,980,y+4)}ink(Q,2.5,c.night?'#6E7FB2':'#D88C74')});
 // he agrees with everything
 G(()=>{ctx.clip(free,'evenodd');ctx.translate(436,692);const n=Math.sin(T*5.2)*.11+Math.sin(T*2.1)*.05;shape(blob([[-40,0],[-44,-34],[-20,-56],[20,-56],[44,-34],[42,0]],1,.6),i(C.crust),6);for(const k of[-22,22])shape(ell(k,-6,16,11,k,.4),i('#E2A24E'),5);at(0,-50,()=>{for(const k of[-1,1])shape(blob([[k*26,-64],[k*50,-54],[k*52,-18],[k*38,-10]],k+3,.5),i(C.wood),5);shape(blob([[-34,-16],[-36,-58],[0,-78],[36,-58],[34,-16],[0,0]],2,.6),i(C.crust),6);shape(ell(0,-18,22,16,3,.4),i('#EBCB98'),4);fill(ell(0,-28,9,6,1,0),C.ink);cv([[-8,-12],[0,-8],[8,-12]],3.5);for(const k of[-15,15]){dot(k,-46,8,'#FFFFFF');dot(k,-45,4.5,C.ink)}},1,n);R(-20,-52,40,10,i(C.tom))});
 // a coffee that will not survive the next bend
 at(566,1120,()=>{ctx.rotate(Math.sin(T*6)*.03);quad([[-22,-52],[22,-52],[16,6],[-16,6]],i(C.cream),5);R(-20,-34,38,18,i(C.tealL));box(-26,-62,52,12,C.ink,0)});
 // mirror and the little tree that has given all its scent
 ln(540,70,540,130,13);const vb=Math.sin(T*24)*.8;shape(rr(424,116+vb,232,62,26),i('#33405E'),7);const s=Math.sin(T*2.3)*.13+Math.sin(T*3.9)*.05;G(()=>{ctx.translate(540,180+vb);ctx.rotate(s);ln(0,0,0,58,4,C.ink);shape(poly([[0,50],[34,92],[18,90],[44,128],[22,126],[52,168],[10,164],[10,184],[-10,184],[-10,164],[-52,168],[-22,126],[-44,128],[-18,90],[-34,92]],5,.7),i('#46A070'),6);fill(ell(0,130,20,19,2,.3),i(C.cream));cv([[-11,124],[-6,128],[-11,132]],3);cv([[11,124],[6,128],[11,132]],3);cv([[-7,140],[0,135],[7,140]],3.5)})},
front(o){const i=inner(o),r=Math.sin(T*1.1)*.07+Math.sin(T*2.7)*.02;
 // steering wheel in front of the driver
 G(()=>{ctx.translate(830,1088);ctx.rotate(r);const P=ell(0,0,166,152,5,.8);ink(P,40);ink(P,27,i('#7A3A34'));for(const[a,b]of[[-150,-10],[150,-10],[0,140]]){ln(0,8,a,b,32,C.ink,a+3);ln(0,8,a,b,19,i('#59627A'),a+3)}shape(ell(0,12,48,42,6,.6),i('#33405E'),7);dia(0,12,15,18,i(C.yel))});
 // dashboard from behind the glass, wipers, bonnet
 const D=new Path2D();D.moveTo(-520,1240);D.quadraticCurveTo(-100,1136,120,1136);D.lineTo(392,1136);D.quadraticCurveTo(436,1138,456,1186);D.lineTo(620,1186);D.quadraticCurveTo(636,1112,716,1104);D.lineTo(944,1104);D.quadraticCurveTo(1014,1108,1034,1150);D.quadraticCurveTo(1300,1154,1600,1240);D.lineTo(1600,1600);D.lineTo(-520,1600);D.closePath();shape(D,i(C.tealD),7);
 cv([[70,1152],[250,1150],[388,1154]],5,i(C.teal),2);cv([[700,1122],[830,1118],[956,1122]],5,i(C.teal),4);for(const[x,y,q]of[[210,1176,200],[750,1146,160]]){shape(rr(x-q/2+40,y,q,26,10),i('#0A3638'),4);for(let k=1;k<6;k++)ln(x-q/2+40+k*q/6,y+3,x-q/2+40+k*q/6,y+22,3.5,i(C.teal),k)}
 at(540,1186,()=>{const n=Math.sin(T*3.1)*.08;shape(rr(-30,-10,60,14,6),i(C.crust),4);at(0,-8,()=>{shape(blob([[-24,0],[-28,-22],[-10,-30],[20,-30],[30,-14],[26,0]],1,.4),i(C.yel),5);shape(ell(-10,-42,18,16,2,.4),i(C.yel),5);shape(poly([[-24,-44],[-42,-38],[-24,-32]],1,.3),i('#F08A3C'),4);dot(-14,-46,3.5,C.ink)},1,n)});
 const B=new Path2D();B.moveTo(-560,1390);B.quadraticCurveTo(-60,1258,540,1250);B.quadraticCurveTo(1140,1258,1640,1390);B.lineTo(1640,1620);B.lineTo(-560,1620);B.closePath();
 const wp=(x,a)=>G(()=>{ctx.translate(x,1276);ctx.rotate(a);ln(0,0,250,0,15);ln(0,0,250,0,5,i('#59627A'));ln(60,-14,330,-14,9)});const a=W(o)||S(o)?-.95*(.5-.5*Math.cos(T*4.2)):0;wp(170,-.05+a);wp(610,-.05+a);
 shape(B,i('#F4B93F'),8);cv([[-460,1450],[60,1330],[540,1316],[1020,1330],[1540,1450]],6,i('#D9962A'),3);for(const s of[-1,1])cv([[540+s*150,1258],[540+s*190,1380],[540+s*250,1520]],6,i('#D9962A'),s+4);cv([[250,1290],[420,1276],[540,1273]],9,i('#FFE08A'),6)}}}

// ==================================================================== AIRPORT
{const PX=[-440,-110,220,550,880,1210],PW=306,PY=96,PH=660;
const pic={plane:(c)=>{fill(poly([[-30,4],[-30,-4],[-8,-6],[6,-28],[14,-28],[8,-6],[22,-5],[29,-15],[35,-15],[31,0],[35,15],[29,15],[22,5],[8,6],[14,28],[6,28],[-8,6]],1,0),c)},
 palm:(c)=>{cv([[2,18],[4,2],[-2,-8]],5,c,1,0);for(const[a,b]of[[-18,-8],[-13,-19],[6,-21],[17,-9]])cv([[-2,-8],[a*.5,b*.9-3],[a,b+4]],5,c,1,0)},
 snow:(c)=>{const P=new Path2D();for(let i=0;i<3;i++){const a=i*Math.PI/3;P.moveTo(Math.cos(a)*-18,Math.sin(a)*-18);P.lineTo(Math.cos(a)*18,Math.sin(a)*18)}ink(P,5,c)},
 hill:(c)=>{fill(poly([[-22,16],[-6,-14],[4,2],[10,-6],[24,16]],1,0),c)},
 fish:(c)=>{fill(blob([[-20,0],[-4,-11],[12,-2],[12,2],[-4,11]],1,0),c);fill(poly([[8,0],[22,-11],[22,11]],1,0),c)},
 bag:(c)=>{fill(rr(-20,-10,40,28,4),c);ink(rr(-8,-19,16,10,3),4,c)},cup:(c)=>{fill(rr(-16,-10,26,26,5),c);cv([[10,-4],[20,-2],[18,8],[9,8]],4,c,1,0);cv([[-10,-22],[-6,-17],[-10,-14]],3,c,1,0);cv([[0,-22],[4,-17],[0,-14]],3,c,1,0)},
 arrow:(c)=>{fill(poly([[-22,-5],[4,-5],[4,-17],[24,0],[4,17],[4,5],[-22,5]],1,0),c)}};
const glassP=()=>{const P=new Path2D();for(const x of PX){P.rect(x,PY,PW,186);P.rect(x,PY+200,PW,PH-200)}return P};let GP;
const board=[388,112,304,206];
SETS.airport={floor:1180,lit:true,
bg(o){const c=light(o);R(X0,Y0,XW,1400,'#EFE9DA');R(X0,Y0,XW,330,'#DCE3E4');for(let x=X0+40;x<X1;x+=166){R(x,Y0,8,322,'#C6D0D3')}for(const x of[-220,220,860,1300]){box(x-90,-60,180,20,N(o)||E(o)?'#FFF6D2':'#FFFFFF',5,x)}
 // glass wall with the airfield
 G(()=>{ctx.clip(rr(X0-20,PY-6,XW+40,PH+12,0));R(X0,PY,XW,PH,c.s[0]);fill(blob([[-600,420],[-100,380],[500,420],[1100,376],[1700,420],[1700,900],[-600,900]],2,0),c.s[1]);
  if(c.night&&!c.rain){for(let i=0;i<50;i++)dot(X0+hash(i,81)*XW,100+hash(i,82)*330,1.6+hash(i,83)*2.2,'#DDE3F4');fill(ell(620,384,40,40,1,.5),C.yel);dot(605,375,34,c.s[0])}else if(c.eve&&!c.rain){fill(ell(706,470,104,104,1,.6),mix(C.tom,c.s[1],.6));fill(ell(706,470,74,74,2,.6),'#F0603C')}else if(c.morn&&!c.rain){fill(ell(620,430,96,96,1,.6),mix(C.yel,c.s[1],.5));fill(ell(620,430,66,66,2,.6),C.yel)}else if(!c.rain&&!c.snow)fill(ell(620,388,42,42,1,.5),C.yel);
  const cl=c.night?mix(c.s[0],'#7F95CC',.24):c.rain?mix(c.s[0],'#55677A',.3):mix('#FFFFFF',c.s[0],.1);for(const[x,y,s]of[[90,200,1.1],[800,180,1],[-280,300,1.5],[1290,250,1.4],[470,380,.8]])cloud(x,y,s,cl);
  R(X0,560,XW,300,c.snow?c(SNOW,.2):c('#A5CF86',.2));for(let i=0;i<14;i++){const x=X0+i*150;R(x,520-hash(i,3)*30,130,70,c('#7FA6A0',.45))}R(X0,600,XW,260,c.snow?c('#D9DFEA'):c('#B9BFC9'));fill(poly([[-460,690],[1540,650],[1540,662],[-460,704]],1,0),c(C.yel));for(let i=0;i<16;i++){dot(X0+i*130,612,c.lit?6:4,c.lit?(i%2?'#9FD0FF':GLOW):c(C.cream))}
  // control tower
  at(150,634,()=>{fill(poly([[-26,10],[-17,-250],[17,-250],[26,10]],1,0),c('#F0E4CC',.1));ink(poly([[-26,10],[-17,-250],[17,-250],[26,10]],1,0),5);for(let k=0;k<4;k++)R(-7,-210+k*48,14,22,c.lit?GLOW:c('#86B3C6'));shape(poly([[-50,-296],[50,-296],[38,-248],[-38,-248]],2,.5),c.lit?'#FFE79A':c(C.aqua),5);for(const k of[-17,17])ln(k*1.2,-294,k,-250,4);shape(rr(-58,-316,116,20,5),c(C.tom),5);ln(0,-316,0,-352,5)});
  // our plane, looking a little nervous
  at(880,640,()=>{const w=c('#FFF8E8');for(const x of[-330,60])for(const k of[0,34]){ln(x+k*.4,-70,x+k*.6,-24,9);dot(x+k,-14,17,C.ink);dot(x+k,-14,6,c(C.blueL))}
   shape(poly([[330,-190],[420,-370],[500,-370],[470,-180]],1,.6),c(C.tom),6);dia(430,-290,20,24,c(C.yel));shape(blob([[-498,-122],[-470,-166],[-400,-206],[-280,-218],[300,-214],[520,-190],[540,-172],[420,-120],[260,-78],[-380,-72],[-470,-88]],2,.8),w,7);
   G(()=>{const P=new Path2D();P.rect(-520,-140,1100,24);ctx.clip(P);fill(blob([[-498,-122],[-470,-166],[-400,-206],[-280,-218],[300,-214],[520,-190],[540,-172],[420,-120],[260,-78],[-380,-72],[-470,-88]],2,0),c(C.tom))});
   shape(blob([[-448,-172],[-404,-196],[-376,-196],[-376,-168],[-440,-158]],3,.4),c.lit?'#FFE79A':c('#86B3C6'),5);ln(-412,-192,-410,-164,4);cv([[-484,-102],[-466,-94],[-444,-96]],5);box(-338,-196,44,104,w,5,3);for(let k=0;k<15;k++){const x=-268+k*40;shape(rr(x,-184,20,28,9),c.lit&&hash(k,4)>.3?GLOW:c('#86B3C6'),3.5,1,-1)}
   shape(poly([[-90,-112],[70,-112],[230,-20],[170,-14]],4,.6),c('#D5DEE6'),6);shape(rr(-70,-76,110,46,20),c(C.blueD),6);shape(ell(-68,-53,14,23,5,.4),c(C.ink),0);shape(poly([[400,-176],[500,-176],[560,-146],[470,-146]],5,.5),c('#D5DEE6'),5)});
 });
 // frames
 R(X0,PY-20,XW,24,'#F7F3E6');for(const x of PX)R(x-24,PY-20,24,PH+30,'#F7F3E6');R(X0,PY+186,XW,14,'#F7F3E6');for(const x of PX){ink(rr(x,PY,PW,186,4),5);ink(rr(x,PY+200,PW,PH-200,4),5)}R(X0,PY+PH,XW,FL-PY-PH,'#C9D3D8');box(X0-10,PY+PH,XW+20,20,'#F7F3E6',6,3);for(let x=X0+20;x<X1;x+=26)ln(x,796,x,1000,4,'#B7C3CA',x);skirt('#8299A8',36);
 // hanging signs
 const sg=(x,w,a)=>{for(const q of[x+24,x+w-24])ln(q,-300,q,110,6);box(x,108,w,76,C.yel,6,x);a.forEach((f,i)=>at(x+44+i*(w-88)/(a.length-1),147,()=>f(C.ink),1.15))};
 sg(80,250,[c=>flip(()=>pic.arrow(c)),pic.bag,pic.cup]);sg(752,250,[pic.plane,c=>{txt('7',0,20,54,c,DELA)},pic.arrow]);
 // departures
 for(const q of[430,650])ln(q,-300,q,100,8);box(board[0]-16,board[1]-14,board[2]+32,board[3]+28,'#59627A',7,2);box(...board,C.ink,5,4);
 // floor so polished that the lamps lie on it
 tiles('#DDE1DF','#CDD4D6',170);G(()=>{ctx.globalAlpha=.4;for(const x of[-220,220,860,1300])fill(ell(x+(x-540)*.2,1330,110,16,x,1),'#FFFFFF')});R(X0,1084,XW,16,C.yel);for(let x=X0;x<X1;x+=30)dot(x+10,1092,4,C.wall2);
 // seats; seat 3 is taken
 at(0,1070,()=>{ln(40,-110,1040,-110,17);ln(40,-110,1040,-110,9,'#B7C3CA');for(const x of[120,540,960]){ln(x,-106,x,-6,15);ln(x-54,-2,x+54,-2,13)}for(let k=0;k<6;k++){const x=120+k*168,f=k===2||k===3?C.tealL:C.blueD,x0=x-6;shape(blob([[x0-66,-136],[x0-72,-276],[x0-50,-300],[x0+50,-300],[x0+72,-276],[x0+66,-136]],k,.7),f,6);ink(rr(x0-42,-274,84,96,14),4,k===2||k===3?C.teal:'#4B617E');shape(rr(x0-76,-142,152,34,14),f,6);if(k)for(const y of[-196])box(x0-92,y,16,64,C.ink,0,k)}
  at(450,-142,()=>{shape(blob([[-34,0],[-40,-110],[0,-160],[40,-110],[34,0]],2,.7),'#3C9A6A',6);const P=new Path2D();for(let i=0;i<11;i++){const x=-24+hash(i,3)*48,y=-136+hash(i,4)*60;P.moveTo(x,y);P.lineTo(x+5,y-8)}ink(P,3.5,C.cream);shape(blob([[-58,-56],[-46,-84],[0,-74],[46,-84],[58,-56],[36,-34],[-36,-34]],4,.5),C.tom,6);cv([[-15,-100],[-9,-96],[-3,-100]],4);cv([[5,-100],[11,-96],[17,-100]],4);cv([[-2,-88],[2,-86],[6,-88]],3);quad([[-44,-30],[44,-30],[34,14],[-34,14]],C.crust,6,3);shape(ell(2,-160,13,10,5,.4),C.pink,4,2,-2);box(20,-28,40,26,'#FFFFFF',3,6);R(26,-22,20,4,C.blueD);R(26,-14,28,4,C.blueD)});
  suitcase(578,-142,96,84,C.yel,C.crust)});
 // the trolley with one wheel that wants to go left
 at(1200,1110,()=>{cv([[-150,-340],[-128,-60],[-120,-34]],16);cv([[-150,-340],[-128,-60],[-120,-34]],8,'#B7C3CA');ln(-190,-344,-136,-340,16);ln(-188,-344,-138,-340,7,C.tom);ln(-128,-40,150,-40,17);ln(-128,-40,150,-40,9,'#B7C3CA');for(const x of[-96,120]){dot(x,-10,18,C.ink);dot(x,-10,7,'#B7C3CA')}suitcase(-106,-50,240,124,C.tealL);suitcase(-78,-194,190,92,C.pink,C.maroon);suitcase(-40,-304,120,66,C.tom);shape(rr(84,-250,34,42,5),C.cream,4,2,-2);fishbone(101,-228,.3,C.ink)});
 // gate desk and the ribbon that nobody respects
 at(-250,1070,()=>{box(-130,-300,260,300,'#F7F3E6',7);box(-150,-326,300,30,C.tealL,6);box(-96,-240,192,170,C.tealD,5);txt('7',0,-108,130,C.yel,DELA);box(-70,-430,130,88,C.ink,0);R(-60,-420,110,68,'#2E6E8E');at(-5,-386,()=>pic.plane(C.cream));ln(-5,-342,-5,-326,14)});for(const x of[-60,40])if(x<0){ln(x,1080,x,860,13);ln(x,1080,x,860,5,C.yel);shape(ell(x,1084,34,10,x,.4),C.ink,0);dot(x,852,12,C.yel);dot(x,852,6,C.tom)}cv([[-60,884],[-92,930],[-124,900]],14);cv([[-60,884],[-92,930],[-124,900]],8,C.tom)},
live(o){const c=light(o);GP=GP||glassP();
 G(()=>{ctx.clip(GP);{const P=new Path2D();P.rect(board[0]-20,board[1]-18,board[2]+40,board[3]+36);P.rect(-500,-300,2200,1400);ctx.clip(P,'evenodd');const Q=new Path2D();Q.rect(76,104,260,86);Q.rect(748,104,260,86);Q.rect(-500,-300,2200,1400);ctx.clip(Q,'evenodd')}
  // one leaves
  {const u=(T*.055+.55)%1,x=lerp(1000,-700,u),y=372-u*250;if(u<.97)at(x,y,()=>{const k=c('#FFFFFF');fill(blob([[-60,0],[-44,-12],[44,-12],[62,-2],[40,10],[-44,10]],1,0),k);fill(poly([[34,-10],[54,-40],[68,-40],[58,-6]],1,0),c(C.tom));fill(poly([[-10,2],[16,2],[44,30],[28,32]],1,0),c('#B9C7D4'));if(c.lit&&Math.sin(T*8)>0)dot(48,30,6,C.tom)},.9,.22+u*.1)}
  // tower light
  if(c.lit){ctx.globalAlpha=.2;const a=T*1.1;fill(poly([[150,280],[150+Math.cos(a)*900,280+Math.sin(a)*60-60],[150+Math.cos(a)*900,280+Math.sin(a)*60+60]],1,0),GLOW);ctx.globalAlpha=1}dot(150,280,8,Math.sin(T*4)>0?C.tom:C.yel);
  // luggage train; the last trunk has opinions
  {const x=1700-((T*95)%2600);at(x,740,()=>{const tw=(a,l)=>{for(const k of[12,l-12]){dot(a+k,-2,13,C.ink);dot(a+k,-2,5,c(C.blueL))}};shape(poly([[0,-12],[4,-46],[40,-50],[50,-84],[100,-84],[104,-12]],1,.4),c(C.yel),5);R(58,-76,34,24,c('#86B3C6'));tw(6,94);for(let i=0;i<3;i++){const a=124+i*150;ln(a-22,-14,a,-14,6);box(a,-20,128,10,c('#8299A8'),4,i);tw(a+8,112);box(a+6,-62,54,42,c([C.tom,C.tealL,C.pink][i]),4,i);box(a+66,-52,52,32,c([C.blueD,C.crust,C.tealD][i]),4,i+3);if(i===2){const w=Math.sin(T*5)*8,t=curve([[a+58,-56],[a+74,-76],[a+70+w,-98]],1,.3);ink(t,12);ink(t,6,c(C.crust))}else box(a+20,-88,50,26,c([C.yel,C.tom][i]),4,i+6)}})}
  if(c.rain||c.snow){const A=new Path2D();for(let k=0;k<50;k++){const u=(T*(c.snow?.12:1)+hash(k,2))%1,x=X0+hash(k,3)*XW,y=80+u*700;if(c.snow){const r=3+hash(k,4)*4;A.moveTo(x+r,y);A.arc(x,y,r,0,7)}else{A.moveTo(x,y);A.lineTo(x-8,y+34)}}c.snow?fill(A,'#FFFFFF'):ink(A,3.5,'#EAF5F4')}});
 // the board: rows shuffle in turn, and the flight to the palms is always five minutes later
 [['snow',615,'2',0],['palm',645+Math.floor(T/6)*5,'7',1],['hill',700,'4',2],['fish',735,'9',0]].forEach(([p,m,g,st],r)=>{const y=board[1]+30+r*49,q=(T+r*1.3)%6,ro=q<.75,f=k=>ro&&q*8<k+3?Math.floor(hash(BF+k*7,r)*[3,4,6,10,10,10][k]):null,hh=String(Math.floor(m/60)%24).padStart(2,'0'),mm=String(m%60).padStart(2,'0'),d=[...hh,...mm];if(r)R(board[0]+8,y-25,board[2]-16,3,'#33405E');const col=r===1?'#FF8A5C':C.yel;at(board[0]+34,y,()=>ro&&q<.3?fill(rr(-16,-14,32,28,3),'#33405E'):pic[p](C.cream),.86);
  d.forEach((s,k)=>{const v=f(k);txt(v==null?s:String(v),board[0]+88+k*28+(k>1?12:0),y+13,36,col)});if(Math.sin(T*6)>-.6)txt(':',board[0]+88+50,y+11,34,col);const v=f(5);txt(v==null?g:String(v),board[0]+226,y+13,36,C.cream);const bl=st===1?Math.sin(T*7)>0:true;dot(board[0]+274,y,11,bl?[ '#7BD88F',C.tom,C.yel][st]:'#33405E')})}}}

// ==================================================================== CINEMA
{const d=(h,k=.42)=>mix(h,'#17143A',k),RW=[[452,.46],[520,.56],[606,.69],[712,.84],[838,1]],SW=172;
const sx=(r,q)=>540+(q+(r%2?.5:0))*SW*RW[r][1];
const seat=(x,y,s,k)=>at(x,y,()=>{shape(blob([[-74,250],[-78,40],[-66,8],[-34,-6],[34,-6],[66,8],[78,40],[74,250]],k,.7),d('#C23A34',.36),6/s**.5);cv([[-52,200],[-56,50],[-42,24],[42,24],[56,50],[52,200]],4,d('#8E2A30',.3),k+1);for(const a of[-22,22])ln(a,44,a,150,4,d('#8E2A30',.3),k+a)},s);
const cush=(x,y,s,k)=>at(x,y,()=>{shape(rr(-70,150,140,56,20),d('#DA4A3C',.36),6);for(const a of[-86,86])shape(rr(a-13,112,26,100,10),d(C.wood,.4),5)},s);
// the audience: [row, seat, who]
const AUD=[[0,-4,'plain'],[0,-1,'peek'],[0,3,'phone'],[1,-2,'glasses'],[1,3,'plain2'],[2,0,'giraffe'],[2,-3,'sleep'],[2,2,'cat'],[3,-1,'bucket'],[3,3,'plain'],[3,-4,'glasses'],[1,-5,'plain2'],[0,5,'plain'],[2,3,'hat']];
const who={plain(){body('#8299B8');face('#E9B58E');fill(blob([[-34,-54],[-26,-86],[26,-86],[34,-54],[0,-70]],1,0),d(C.wood))},plain2(){body(C.tealL);shape(blob([[-44,0],[-48,-50],[0,-98],[48,-50],[44,0]],1,.5),d(C.tom),6);face('#F0C4A0')},peek(){body(C.yel);face('#E9B58E');fill(rr(-34,-92,68,24,8),d(C.blueD))},phone(){body(C.pink);face('#E9B58E');fill(blob([[-36,-50],[-34,-88],[34,-88],[36,-50],[0,-66]],1,0),C.ink)},
 glasses(){body(C.crust);face('#E9B58E');fill(blob([[-34,-54],[-30,-88],[0,-96],[30,-88],[34,-54],[0,-72]],1,0),d(C.crust));fill(rr(-30,-54,27,20,4),C.tom);fill(rr(3,-54,27,20,4),'#4FB0D8');ink(rr(-32,-56,64,24,4),4)},
 giraffe(){body('#E2A24E');shape(blob([[-26,10],[-22,-170],[22,-170],[26,10]],1,.6),d('#F0B95A',.3),6);for(const[a,b]of[[-8,-20],[10,-52],[-10,-86],[8,-120],[-6,-150]])fill(ell(a,b,9,11,a,.3),d(C.wood,.2));for(const k of[-1,1]){ln(k*14,-226,k*18,-256,7);dot(k*18,-260,8,d(C.wood,.2));shape(blob([[k*26,-214],[k*60,-226],[k*58,-204],[k*30,-196]],k+3,.4),d('#F0B95A',.3),5)}shape(blob([[-34,-216],[0,-236],[34,-216],[32,-176],[24,-140],[-24,-140],[-32,-176]],2,.6),d('#F0B95A',.24),6);fill(ell(0,-154,26,18,1,.3),d(C.cream,.2));for(const k of[-8,8])dot(k,-158,3.5,C.ink);cv([[-10,-147],[0,-144],[10,-147]],3)},
 sleep(){body(C.blueD);at(6,-2,()=>{face('#E9B58E');fill(blob([[-34,-54],[-30,-84],[30,-84],[34,-54],[0,-62]],1,0),d('#C3CFDC',.3));for(const k of[-13,13])cv([[k-7,-40],[k,-36],[k+7,-40]],4);shape(ell(2,-18,7,8,1,.2),C.ink,0)},1,.3)},
 cat(){body(C.ink);shape(blob([[-38,0],[-42,-44],[-40,-88],[-18,-68],[18,-68],[40,-88],[42,-44],[38,0]],1,.5),d(C.blue,.25),6);fill(rr(-31,-54,28,21,4),C.tom);fill(rr(3,-54,28,21,4),'#4FB0D8');ink(rr(-33,-56,66,25,4),4);fill(poly([[-6,-24],[6,-24],[0,-17]],1,0),C.pink)},
 bucket(){body(C.tom);face('#E9B58E');fill(blob([[-36,-46],[-38,-84],[0,-100],[38,-84],[36,-46],[0,-70]],1,0),d(C.yel,.2));at(8,86,()=>{for(const[a,b]of[[-22,-62],[-4,-70],[14,-64],[26,-58],[-12,-54],[6,-54]])shape(ell(a,b,12,11,a,.4),'#F6E7B8',3,1,-1);quad([[-32,-54],[32,-54],[24,10],[-24,10]],d(C.cream,.12),5);for(const k of[-20,4])fill(poly([[k,-52],[k+13,-52],[k+11,8],[k+2,8]],1,0),d(C.tom,.12))})},
 hat(){body(C.maroon);face('#E9B58E');fill(rr(-30,-150,60,84,4),C.ink);fill(rr(-52,-76,104,14,6),C.ink);R(-30,-92,60,10,d(C.tom))}};
const body=c=>shape(blob([[-62,150],[-60,34],[-30,8],[30,8],[60,34],[62,150]],1,.5),d(c),6),face=c=>shape(blob([[-34,-44],[-26,-82],[26,-82],[34,-44],[24,-6],[0,6],[-24,-6]],2,.5),d(c,.2),5);
SETS.cinema={floor:1180,lit:true,
bg(o){R(X0,Y0,XW,1400,'#2B2350');for(let x=X0,i=0;x<X1;x+=92,i++)if(i%2)R(x,Y0,46,1340,'#312959');for(const x of[336,744]){fill(poly([[x-34,196],[x+34,196],[x+84,-60],[x-84,-60]],1,0),'#43366E');shape(blob([[x-34,196],[x+34,196],[x+20,226],[x-20,226]],x,.4),d(C.crust,.25),5)}
 // back wall: booth, way out, no phones please
 box(420,120,240,112,'#1B1838',6);box(436,134,84,72,'#5A4A7E',5,3);fill(blob([[450,204],[452,172],[462,150],[474,164],[486,164],[498,150],[506,172],[506,204]],2,.4),C.ink);box(536,134,108,72,'#5A4A7E',5,5);shape(rr(566,148,60,52,6),C.ink,0);
 box(96,232,136,230,'#1B1838',6);box(110,246,108,216,'#3A3066',5);ln(196,350,196,380,8,C.yel);box(88,150,152,66,'#2FA56A',6);at(166,184,()=>{const g='#EFFFF2';dot(4,-20,7,g);cv([[2,-10],[-4,4],[8,12],[4,24]],7,g,1,0);cv([[-4,4],[-14,12],[-24,10]],7,g,1,0);cv([[2,-8],[16,-2],[24,-10]],6,g,1,0);cv([[0,-8],[-14,-8],[-20,2]],6,g,1,0);R(40,-24,6,48,g);cv([[-44,0],[-60,0]],7,g,1,0);cv([[-54,-9],[-64,0],[-54,9]],6,g,1,0)});
 at(912,186,()=>{shape(ell(0,0,50,50,2,.5),'#E9E4F2',6);box(-13,-28,26,56,C.ink,0);R(-9,-20,18,34,'#7F95CC');ink(ell(0,0,43,43,3,.4),9,C.tom);ln(-30,-30,30,30,9,C.tom)});
 // rows, far to near
 for(let r=0;r<5;r++){const[y,s]=RW[r],n=Math.ceil(1100/(SW*s));R(X0,y+206*s,XW,600,d('#4A3A6E',.3+.06*(4-r)));ln(X0,y+206*s,X1,y+206*s,5);for(let q=-n;q<=n;q++)seat(sx(r,q),y,s,q+r*30+60);for(const a of AUD)if(a[0]===r)at(sx(r,a[1]),y+4*s,()=>who[a[2]](),s);for(let q=-n;q<=n;q++)if(!AUD.some(a=>a[0]===r&&a[1]===q))cush(sx(r,q),y,s,q)}
 // carpet with little stars, step lights, everything people drop
 R(X0,FL,XW,460,'#4B2F5E');for(let r=0;r<8;r++)for(let q=-12;q<13;q++){const y=FL+30+r*46+r*r*3,x=fx(q*104+(r%2)*52,y),k=1+r*.1;if((q+r)%2)dia(x,y,13*k,7*k,'#6A4478');else{dia(x,y,7*k,4*k,'#8A5A7E')}}grain(X0,FL,XW,460,.1);ln(X0,FL,X1,FL,7);for(let x=X0+60;x<X1;x+=190)shape(rr(x,FL-20,44,11,4),GLOW,3,1,-1);
 const P=new Path2D(),Q=new Path2D();for(let i=0;i<62;i++){const a=hash(i,3),x=i<36?660-a*a*330+hash(i,5)*50:X0+hash(i,4)*XW,y=i<36?1112+hash(i,6)*60+a*30:1070+hash(i,7)*380,r=6+hash(i,8)*4;for(const[u,v]of[[-.6,0],[.6,-.1],[0,-.7]]){P.moveTo(x+u*r+r*.8,y+v*r);P.arc(x+u*r,y+v*r,r*.8,0,TAU)}Q.moveTo(x+2,y);Q.arc(x,y,2,0,TAU)}ink(P,6);fill(P,'#FFF3D0');fill(Q,C.wall2);
 at(690,1112,()=>{quad([[-20,-40],[50,-28],[50,28],[-20,40]],C.cream,6);for(const k of[-26,-6,14])fill(poly([[-19,k-3],[49,k*.7-2],[49,k*.7+8],[-19,k+9]],1,0),C.tom);ink(poly([[-20,-40],[50,-28],[50,28],[-20,40]],1,.5),6);shape(ell(-20,0,11,40,2,.5),'#E9D9A8',6);for(const[a,b]of[[-24,-14],[-30,6],[-22,20]])shape(ell(a,b,11,10,a,.4),'#FFF3D0',4,1,-1)},1,-.08);
 at(130,1126,()=>{fill(rr(-32,-13,28,22,4),C.tom);fill(rr(4,-13,28,22,4),'#4FB0D8');ink(rr(-36,-17,72,30,5),5,'#F4EEDD');ln(-34,-10,-56,-24,5,'#F4EEDD')},1,.12);
 // curtains at the sides
 for(const s of[0,1])G(()=>{if(s){ctx.translate(1080,0);ctx.scale(-1,1)}const f=d(C.tomD,.3);shape(blob([[-520,-340],[10,-340],[-16,0],[-40,420],[-60,800],[-40,1090],[-120,1070],[-200,1092],[-290,1070],[-380,1092],[-520,1080]],7,1),f,7);for(let k=0;k<5;k++)cv([[-60-k*84,-300],[-84-k*78,300],[-110-k*76,1040]],7,d('#7E1F26',.34),k);cv([[-420,640],[-240,690],[-60,630]],18,C.ink,3);cv([[-420,640],[-240,690],[-60,630]],10,C.yel,3)})},
live(o){const f=.75+.25*hash(BF,3)+.12*Math.sin(T*2.3);
 // eyes and small dramas
 const ey=(r,q,y,w,c)=>{const[Y,s]=RW[r],b=1-blinkAt(T,r*7+q+20);at(sx(r,q),Y+4*s,()=>{for(const k of[-1,1]){fill(ell(k*w,y,8,10*Math.max(.12,b),1,0),'#FFFFFF');if(b>.4)dot(k*w+(c||0),y+1,4,C.ink)}},s)};
 for(const[r,q,n]of AUD)if(n==='plain'||n==='plain2'||n==='bucket'||n==='hat')ey(r,q,-42,13);ey(2,0,-196,17);
 {const l=Math.sin(T*.9)>0?1:-1,[Y,s]=RW[0];ey(0,-1,-42,13,l*4);at(sx(0,-1),Y+4*s,()=>{cv([[-9,-16],[0,-20],[9,-16]],4);cv([[-24,-60],[-8,-56]],4);cv([[8,-56],[24,-60]],4)},s)}
 {const u=(T*.13)%1,on=u<.6,[Y,s]=RW[0];ey(0,3,-42,13,0);if(on)at(sx(0,3),Y,()=>{ctx.globalAlpha=.3;dot(0,20,84,'#BFE4FF');ctx.globalAlpha=1;shape(rr(-18,14,36,54,6),'#DDF2FF',5)},s)}
 {const[Y,s]=RW[2];at(sx(2,-3),Y,()=>{for(let i=0;i<2;i++){const v=(T*.4+i/2)%1;ctx.globalAlpha=Math.sin(v*3.14);const a=40+v*50,b=-60-v*90,k=14+v*14,P=new Path2D();P.moveTo(a-k*.5,b-k);P.lineTo(a+k*.5,b-k);P.lineTo(a-k*.5,b);P.lineTo(a+k*.5,b);ink(P,6,'#DDE3F4')}ctx.globalAlpha=1},s)}
 // the beam
 const lx=596,ly=174;ctx.globalAlpha=.1*f;fill(poly([[lx,ly],[-160,1470],[1240,1470]],1,0),'#CFE2FF');ctx.globalAlpha=.09*f;const g=Math.sin(T*.7)*40;fill(poly([[lx,ly],[120+g,1470],[520+g,1470]],1,0),'#CFE2FF');fill(poly([[lx,ly],[660-g,1470],[960-g*.6,1470]],1,0),'#FFF3D0');ctx.globalAlpha=1;
 const M2=new Path2D();for(let i=0;i<26;i++){const u=(hash(i,2)+T*.02*(1+hash(i,3)))%1,x=lerp(lx,-60+hash(i,4)*1200,u)+Math.sin(T*.7+i)*8,y=lerp(ly,1420,u)+Math.cos(T*.5+i*2)*8,r=1.5+u*3;M2.moveTo(x+r,y);M2.arc(x,y,r,0,TAU)}ctx.globalAlpha=.5;fill(M2,'#EAF2FF');ctx.globalAlpha=.3*f;dot(lx,ly,44,'#FFF6D8');ctx.globalAlpha=1;dot(lx,ly,17,'#FFFDF2')}}}
})();
