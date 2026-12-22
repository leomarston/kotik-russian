/* Places in a Spanish town. Outdoor: plaza, patio, street_es (`out:true`: the player adds weather and the blue night light).
   Indoor: bartapas, market_es, livingroom_es, kitchen_es (wall y<1040, floor 1040..1500; `lamp` = start of the night light cone).
   Every place knows morning, day, evening and night; dry weather in Spain means sun. */
(()=>{
const X0=-480,X1=1560,Y0=-320,Y1=1520,XW=X1-X0,FL=1040,TAU=6.2832,LEAF='#2F8F62',SNOW='#FBFDFD',GLOW='#FFD977',COB='#3E6DAE',COBD='#2C4F86',HAND='700 {}px Sh';
// ---------- small tools
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),st=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mix=(a,b,k)=>{const p=hx(a),q=hx(b);return st(p.map((v,i)=>v+(q[i]-v)*k))};
const R=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
const line=(a,w=5,c=C.ink)=>ink(curve(a,0,0),w,c);
const ln=(x0,y0,x1,y1,w=5,c=C.ink,id=x0+y0)=>ink(curve([[x0,y0],[(x0+x1)/2,(y0+y1)/2],[x1,y1]],id,.6),w,c);
const box=(x,y,w,h,c,k=6,id=x+y)=>shape(poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],id,.7),c,k);
const quad=(p,c,k=6,id=p[0][0]+p[0][1])=>shape(poly(p,id,.6),c,k);
const dot=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()};
const at=(x,y,f,s=1,r=0)=>G(()=>{ctx.translate(x,y);if(r)ctx.rotate(r);if(s!==1)ctx.scale(s,s);f()});
const dia=(x,y,r,c,k=1)=>{ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r*k,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r*k,y);ctx.fill()};
const txt=(s,x,y,px,c=C.ink,f='400 {}px Dela',al='center')=>{ctx.font=f.replace('{}',px);ctx.fillStyle=c;ctx.textAlign=al;ctx.textBaseline='alphabetic';ctx.fillText(s,x,y)};
const grain=(x,y,w,h,a)=>{if(!SPK)return;G(()=>{ctx.globalAlpha=a;ctx.fillStyle=SPK;ctx.fillRect(x,y,w,h)})};
// arch shape: round top, straight sides
const archP=(x,y,w,h)=>{const P=new Path2D();P.moveTo(x-w/2,y+h);P.lineTo(x-w/2,y+w/2);P.arc(x,y+w/2,w/2,Math.PI,0);P.lineTo(x+w/2,y+h);P.closePath();return P};
const ripplesOf=(l,col)=>{ctx.lineWidth=3.5;ctx.strokeStyle=col;l.forEach((p,i)=>{const u=(T*.9+i*.37)%1;ctx.globalAlpha=1-u;ctx.beginPath();ctx.ellipse(p[0]+(hash(i,Math.floor(T*.9+i*.37))-.5)*p[2],p[1],8+u*34,2.5+u*9,0,0,7);ctx.stroke()});ctx.globalAlpha=1};

// ==================================================================== light of the hour, for the places under the sky
const memo={},NO={'#FFD257':'#B2965F','#F9C440':'#957C55','#C9772F':'#7A5560','#F08A3C':'#A5645A','#F2A08C':'#94708F','#E8492F':'#8A3A4C'};
/* c(hex, far) = colour in this light; M: sky[time]=[top,low], nt/et/mt = night, evening, morning tint [mul,add] */
function light(o,id,M){const t=o.time||'day',w=o.weather||'none',key=id+t+w;if(memo[key])return memo[key];
 const cc={},nt=M.nt||[[.28,.35,.46],[14,24,56]],et=M.et||[[.98,.79,.74],[6,8,32]],mt=M.mt||[[1,.94,.88],[2,6,16]],ov={...(t==='night'?NO:{}),...(M.ov&&M.ov[t]||{})};
 const tone=h=>{if(ov[h])return ov[h];if(t==='night'&&h===SNOW)return'#93A7D8';let a=hx(h);if(w==='rain')a=a.map((v,i)=>v*.74+[126,142,154][i]*.2);const k=t==='evening'?et:t==='night'?nt:t==='morning'?mt:0;if(k)a=a.map((v,i)=>v*k[0][i]+k[1][i]);return st(a)};
 let s=M.sky[t]||M.sky.day;if(w==='rain')s=s.map((h,i)=>mix(h,t==='night'?'#28344F':t==='evening'?'#A08A9A':['#93A6B2','#AFBEC5'][i],t==='night'?.6:.72));if(w==='snow'&&t!=='night')s=s.map(h=>mix(h,'#E3EDF1',.45));
 const c=(h,far=0)=>cc[h+far]||(cc[h+far]=far?mix(tone(h),s[1],far):tone(h));
 c.s=s;c.day=t==='day';c.mor=t==='morning';c.eve=t==='evening';c.night=t==='night';c.snow=w==='snow';c.rain=w==='rain';c.dry=!c.rain&&!c.snow;c.lit=c.eve||c.night;return memo[key]=c}
/* things standing in lamp light after dark keep more of their own colour */
const warm=(c,h,k=.3,far=0)=>c.night?mix(h,'#3F2E5A',k):c(h,far);
const plate=(c,d=C.cream)=>c.lit?'#FFEDB8':c(d);
function wave(y,amp,id,yb=1540,step=150){const a=[];for(let x=X0,i=0;x<=X1+step;x+=step,i++)a.push([x,y+(hash(id,i)-.5)*2*amp]);const P=curve(a,id,0);P.lineTo(X1+step,yb);P.lineTo(X0,yb);P.closePath();return P}
function cloud(x,y,s,col){const P=new Path2D();P.moveTo(x-95*s,y);P.arc(x-70*s,y-26*s,28*s,Math.PI*.75,Math.PI*1.6);P.arc(x-22*s,y-52*s,44*s,Math.PI*1.05,Math.PI*1.85);P.arc(x+44*s,y-38*s,34*s,Math.PI*1.25,Math.PI*.1);P.arc(x+84*s,y-16*s,18*s,Math.PI*1.4,Math.PI*.5);P.closePath();fill(P,col)}
function sky(c,k){R(X0,Y0,XW,1840,c.s[0]);fill(wave(k.hor||330,36,k.id||3,1540,220),c.s[1]);
 if(c.night&&!c.rain){for(let i=0;i<46;i++){const x=X0+hash(i,81)*XW,y=-290+hash(i,82)*(k.stars||620);dia(x,y,3+hash(i,83)*6,hash(i,84)>.3?mix(GLOW,c.s[0],.15+hash(i,85)*.5):mix('#DDE6FF',c.s[0],.3),.55)}
  const[x,y]=k.moon;fill(ell(x,y,58,58,71,.6),C.yel);fill(ell(x-18,y-14,12,10,72,.3),C.cheese);fill(ell(x+20,y+16,16,14,73,.3),C.cheese);fill(ell(x+16,y-28,7,6,74,.2),C.cheese)}
 if((c.eve||c.mor)&&c.dry){const[x,y]=c.eve?k.low:k.rise||k.low;fill(ell(x,y,104,104,75,1),mix(c.eve?C.tom:C.yel,c.s[1],c.eve?.62:.6));fill(ell(x,y,74,74,76,1),c.eve?'#F0603C':'#FFC75A')}
 const cl=c.rain?mix(c.s[0],'#55677A',c.night?.18:.34):c.night?mix(c.s[0],'#7F95CC',.22):c.eve?mix('#FFE3C4',c.s[1],.35):c.mor?mix('#FFFFFF',c.s[0],.25):mix('#FFFFFF',c.s[0],.12);
 (k.clouds||[]).forEach(q=>cloud(q[0],q[1],q[2],cl));
 if(c.rain)for(const[y,sh,col,sp]of[[96,0,mix(cl,c.s[0],.5),150],[34,70,cl,170]]){const P=new Path2D();P.moveTo(X0,-340);for(let x=X0+sh-120,i=0;x<X1+200;x+=sp*(.8+hash(i,y)*.5),i++){const r=sp*(.52+hash(i,y+1)*.14);P.moveTo(x+r,y-r*.5);P.ellipse(x,y-r*.5,r,r*(.62+hash(i,y+2)*.22),0,0,TAU)}P.rect(X0,-340,XW,340+y-60);fill(P,col)}}
function sunLive(c,x,y,r=62){if(!c.dry||!c.day)return;G(()=>{ctx.translate(x,y);G(()=>{ctx.rotate(T*.12);const P=new Path2D();for(let i=0;i<12;i++){const a=i/12*TAU,b=.12,q=i%2?r*1.5:r*1.75;P.moveTo(Math.cos(a-b)*r*1.22,Math.sin(a-b)*r*1.22);P.lineTo(Math.cos(a)*q,Math.sin(a)*q);P.lineTo(Math.cos(a+b)*r*1.22,Math.sin(a+b)*r*1.22);P.closePath()}fill(P,C.yel);ink(P,4)});const D=new Path2D();D.arc(0,0,r,0,7);shape(D,C.yel,6);line([[-r*.6,-r*.2],[-r*.36,-r*.56],[0,-r*.7]],6,C.cream)})}
/* lumpy snow on a top edge (it snows once in ten years and everybody goes out to look) */
function cap(c,x0,x1,y,h,id){if(!c.snow)return;const n=Math.max(2,Math.round((x1-x0)/46)),a=[[x0-4,y]];for(let i=0;i<=n;i++)a.push([lerp(x0,x1,i/n),y-h*(.8+hash(id,i)*.3)*(i%n?1:.5)]);a.push([x1+4,y]);for(let i=n-1;i>0;i--)a.push([lerp(x0,x1,i/n),y+h*(.1+hash(id,i+40)*.5)]);shape(blob(a,id,0),c(SNOW),5,2,-2)}
function snowGround(c,y,id){if(!c.snow)return;fill(wave(y,10,id),c(SNOW));for(let i=0;i<9;i++)fill(ell(X0+60+i*230+hash(i,id)*120,y+50+hash(i,id+2)*340,70+hash(i,id+3)*80,7+hash(i,id+5)*6,id+i,0),mix(c(SNOW),c.s[0],.2))}
function puddle(c,x,y,rx,id){if(!c.rain)return;const P=blob([[x-rx,y],[x-rx*.5,y-rx*.13],[x+rx*.1,y-rx*.1],[x+rx*.75,y-rx*.15],[x+rx,y+rx*.02],[x+rx*.4,y+rx*.14],[x-rx*.3,y+rx*.11]],id,1);fill(P,c.night?mix(c.s[1],'#A9BDE6',.42):mix(c.s[1],c('#DCEBEE'),.4));line([[x-rx*.6,y-rx*.02],[x-rx*.2,y-rx*.05]],4,mix(c.s[1],'#FFFFFF',c.night?.3:.75));line([[x+rx*.1,y+rx*.05],[x+rx*.6,y+rx*.02]],4,mix(c.s[1],'#FFFFFF',c.night?.2:.55))}
const ripples=(c,l)=>{if(c.rain)ripplesOf(l,mix(c.s[1],'#FFFFFF',c.night?.4:.85))};
function pigeon(c,x,y,s,f,u,col='#8FA0B8'){G(()=>{ctx.translate(x,y);ctx.scale(s*f,s);line([[-4,0],[-4,-16]],4,c(C.tom));line([[8,0],[8,-16]],4,c(C.tom));shape(blob([[-58,-22],[-30,-44],[6,-54],[30,-40],[26,-18],[0,-8],[-28,-12]],1,0),c(col),4,2,-2);line([[-34,-30],[-10,-22],[10,-30]],4,c(C.blueD));ctx.translate(20,-40);ctx.rotate(u*1.5);fill(poly([[14,-32],[32,-26],[14,-20]],1,0),c(C.yel));shape(ell(6,-26,14,14,1,0),c(C.tealL),4,2,-2);fill(ell(10,-29,3.4,3.4,1,0),C.ink);fill(ell(10.5,-29.5,1.2,1.2,1,0),'#fff')})}
const peck=(i,sp=1)=>{const u=(T*.45*sp+hash(i,5))%1;return u<.4?Math.abs(Math.sin(u/.4*Math.PI*3)):0};
function lampPost(c,x,y,h){const i=c(C.tealD);shape(poly([[x-6,y],[x-5,y-h],[x+5,y-h],[x+6,y]],1,0),i,4);R(x-15,y-26,30,26,i);R(x-11,y-h+6,22,10,i);const P=blob([[x-18,y-h],[x-30,y-h-34],[x-18,y-h-66],[x+18,y-h-66],[x+30,y-h-34],[x+18,y-h]],1,0);halo(c,x,y-h-34,118);shape(P,c.lit?GLOW:c(C.cream),5);fill(poly([[x-24,y-h-64],[x+24,y-h-64],[x+8,y-h-82],[x-8,y-h-82]],1,0),i)}
const halo=(c,x,y,r)=>{if(!c.lit)return;ctx.globalAlpha=.16;fill(ell(x,y,r,r,1,0),GLOW);fill(ell(x,y,r*.62,r*.62,1,0),GLOW);ctx.globalAlpha=1};
/* small iron wall lantern hanging from an arm; k = -1 | 1 side */
function lantern(c,x,y,k,s=1){at(x,y,()=>{ctx.scale(k,1);line([[0,-10],[20,-30],[40,-22]],5);halo(c,40,18,64);shape(poly([[26,-6],[54,-6],[48,34],[32,34]],1,0),c.lit?GLOW:c(C.cream),4,2,-2);fill(poly([[20,-6],[60,-6],[46,-22],[34,-22]],1,0),C.ink)},s)}
/* string of warm bulbs, every third one breathing */
function garland(c,pts,n){const P=curve(pts,0,0);ink(P,4,c.night?'#0E1733':C.ink);const m=pts.length-1;for(let k=0;k<3;k++){const B=new Path2D();for(let i=k;i<n;i+=3){const u=(i+.5)/n*m,q=Math.min(m-1,Math.floor(u)),f=u-q,a=pts[Math.max(0,q-1)],b=pts[q],d=pts[q+1],e=pts[Math.min(m,q+2)],h=j=>.5*(2*b[j]+(d[j]-a[j])*f+(2*a[j]-5*b[j]+4*d[j]-e[j])*f*f+(3*b[j]-a[j]-3*d[j]+e[j])*f*f*f);const x=h(0),y=h(1)+13;B.moveTo(x+10,y);B.arc(x,y,10,0,7)}ctx.globalAlpha=.8+.2*Math.sin(T*1.6+k*2);fill(B,[GLOW,C.pink,'#9FE0D2'][k])}ctx.globalAlpha=1}
/* roof edge of round clay tiles from a to b, y = top, h = height */
function clay(c,a,b,y,h,far=0,w=5,col='#C8613E',st0=26){const n=Math.round((b-a)/st0),s=(b-a)/n,P=new Path2D();P.moveTo(a,y);P.lineTo(b,y);P.lineTo(b,y+h);for(let i=n-1;i>=0;i--)P.arc(a+s*(i+.5),y+h,s/2,0,Math.PI);P.closePath();fill(P,c(col,far));const L=new Path2D();for(let i=1;i<n;i++){L.moveTo(a+s*i,y+4);L.lineTo(a+s*i,y+h)}ink(L,4,c(mix(col,C.ink,.28),far));if(w)G(()=>{ctx.translate(3,-3);ink(P,w)})}
/* a geranium: leaves and flower balls growing up from (0,0) */
function geranio(c,x,y,s,col,id){at(x,y,()=>{const a=new Path2D();for(const q of[[-26,-14,18],[24,-16,18],[0,-26,22],[-14,-38,14],[16,-40,14]]){a.moveTo(q[0]+q[2],q[1]);a.arc(q[0],q[1],q[2],0,7)}shape(a,c(LEAF),4,2,-2);const f=new Path2D(),e=c(col);for(const q of[[-28,-38],[4,-62],[30,-46],[-8,-32],[20,-24]]){const X=q[0]+(hash(id,q[0]+30)-.5)*12,Y=q[1]+(hash(id,q[1]+90)-.5)*12;f.moveTo(X+12,Y);f.arc(X,Y,12,0,7)}ink(f,8);fill(f,e)},s)}
/* serrano ham hanging from its hoof at (0,0) */
function ham(x,y,s,f=c=>c,w=5){at(x,y,()=>{line([[0,-26],[0,4]],4);shape(blob([[-10,14],[8,14],[13,52],[40,88],[50,134],[32,172],[-2,184],[-34,166],[-44,122],[-28,78],[-13,50]],3,.6),f('#A8482F'),w,2,-2);fill(blob([[4,58],[28,92],[38,132],[26,160],[16,140],[14,100]],1,.3),f('#EDB878'));shape(poly([[-10,16],[-12,2],[-5,-6],[7,-6],[12,2],[9,16]],1,.4),C.ink,0);R(-13,34,28,9,f(C.cream));line([[-30,120],[-24,100]],4,f('#D77A58'))},s)}
/* glazed wall tiles from (x,y): flower in the middle of every tile, diamond on every corner. k = {s:size, bg, a:petals, b:diamonds, g:joints} */
function azulejo(x,y,w,h,k){const s=k.s||64;R(x,y,w,h,k.bg);G(()=>{ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();const A=new Path2D(),B=new Path2D(),L=new Path2D(),D=(P,X,Y,r,q=1)=>{P.moveTo(X,Y-r);P.lineTo(X+r*q,Y);P.lineTo(X,Y+r);P.lineTo(X-r*q,Y);P.closePath()};
 for(let j=0;j*s<=h;j++){L.moveTo(x,y+j*s);L.lineTo(x+w,y+j*s);for(let i=0;i*s<=w;i++){const X=x+i*s,Y=y+j*s,m=X+s/2,n=Y+s/2;D(B,X,Y,s*.17);for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]]){const u=s*.33;A.moveTo(m,n);A.quadraticCurveTo(m+a*u,n+b*u*.1,m+a*u,n+b*u);A.quadraticCurveTo(m+a*u*.1,n+b*u,m,n)}D(B,m,n,s*.08)}}
 for(let i=0;i*s<=w;i++){L.moveTo(x+i*s,y);L.lineTo(x+i*s,y+h)}fill(A,k.a);fill(B,k.b);if(k.g)ink(L,k.gw||3,k.g)})}
/* balcony door with roller blind, iron rail, sometimes flowers. k={f:far, b:blind 0..1, bc:blind colour, on:light, fl:flower colour, w,h} */
function balcon(c,x,y,k){const f=k.f||0,w=k.w||78,h=k.h||150,cr=c('#FDF3DD',f),i=Math.min(5,5-f*8);
 R(x-w/2-12,y-14,w+24,h+14,cr);R(x-w/2-18,y-22,w+36,11,cr);R(x-w/2,y,w,h,k.on?mix(GLOW,c.s[1],f*.4):c('#6F97AE',f));if(!k.on)fill(poly([[x-w*.4,y+h],[x+w*.1,y],[x+w*.32,y],[x-w*.18,y+h]],1,0),c('#8FB4C6',f));R(x-3,y,6,h,cr);
 const bh=h*k.b;if(bh>4){R(x-w/2,y,w,bh,c(k.bc||'#4F8F72',f));const L=new Path2D();for(let q=y+9;q<y+bh;q+=10){L.moveTo(x-w/2+2,q);L.lineTo(x+w/2-2,q)}ink(L,2.5,c(mix(k.bc||'#4F8F72',C.ink,.25),f));R(x-w/2-2,y+bh-5,w+4,6,cr)}
 if(f<.12)G(()=>{ctx.translate(2,-2);ink(rr(x-w/2,y,w,h,1),4)});
 const W2=w/2+22,yb=y+h,B=new Path2D();for(let q=0;q<=10;q++){const X=x-W2+q*W2/5;B.moveTo(X,yb-56);B.lineTo(X,yb)}for(let q=0;q<5;q++){const X=x-W2+(q*2+1)*W2/5;B.moveTo(X+8,yb-28);B.arc(X,yb-28,8,0,TAU)}ink(B,Math.max(2.5,i-1.5),c(C.ink,f*1.1));line([[x-W2-2,yb-57],[x+W2+2,yb-57]],i+1,c(C.ink,f*1.1));
 if(f<.12)shape(rr(x-W2-6,yb,W2*2+12,12,3),cr,i);else R(x-W2-6,yb,W2*2+12,12,cr);cap(c,x-W2,x+W2,yb-58,8,x+y);
 if(k.fl)for(const q of[-1,1]){const X=x+q*(W2-20);fill(rr(X-13,yb-46,26,24,4),c(C.crust,f));const P=new Path2D(),F=new Path2D();for(const e of[[-11,-50],[10,-52],[0,-60]]){P.moveTo(X+e[0]+10,yb+e[1]);P.arc(X+e[0],yb+e[1],10,0,7)}for(const e of[[-14,-58],[2,-68],[13,-57],[-2,-50]]){F.moveTo(X+e[0]+7,yb+e[1]);F.arc(X+e[0],yb+e[1],7,0,7)}fill(P,c(LEAF,f));fill(F,c(k.fl,f))}}

/* ================= PLAZA: blue sky, terracotta arcades, a clock that is always at a quarter to ================= */
const PL={et:[[1,.83,.72],[4,8,28]],sky:{morning:['#A9CFDD','#FCE3C2'],day:['#7FC1E0','#CBE7EB'],evening:['#DE7F92','#FFD49A'],night:['#17275A','#2D4482']},nt:[[.30,.34,.45],[18,24,58]],ov:{night:{'#F9E7C6':'#C2A084','#F0DDB8':'#6D74A2','#DFC79A':'#565F92'}}};
function palm(c,x,y,h,far,id){line([[x,y],[x+10,y-h*.5],[x-4,y-h]],24,c('#A8714B',far));for(let i=1;i<h/26;i++)line([[x-9+i%2,y-i*26],[x+14,y-i*26-6]],3.5,c('#7E4F38',far));at(x-4,y-h,()=>{for(const[a,L,d]of[[-2.9,120,60],[-.25,126,64],[-2.45,130,20],[-.7,130,26],[-2,112,-4],[-1.15,110,-2],[-1.57,96,-10],[2.75,86,60],[.35,84,60]]){const x1=Math.cos(a)*L,y1=Math.sin(a)*L*.8+d;fill(blob([[0,0],[x1*.5,y1*.5-26],[x1,y1],[x1*.5,y1*.5-2]],id+a,0),c(d%4?'#4FA67A':'#3C8F68',far));line([[0,-2],[x1*.5,y1*.5-14],[x1*.92,y1-2]],3,c('#2F7A58',far))}for(const q of[[-12,8],[4,12],[16,6]])dot(q[0],q[1],9,c('#E09A3C',far))})}
function orangeTree(c,x,y,s,id){at(x,y,()=>{// brick ring, whitewashed trunk
 fill(ell(4,4,92,16,1,0),c('#C9A878'));shape(poly([[-11,0],[-9,-240],[11,-240],[14,0]],id,0),c(C.wood),6);fill(poly([[-11,0],[-10,-92],[12,-92],[14,0]],id,0),c('#FFFDF3'));
 const a=[];for(let i=0;i<11;i++){const u=i/11*TAU,r=1+hash(id,i)*.13;a.push([Math.cos(u)*142*r,-342+Math.sin(u)*136*r])}const K=blob(a,id,0);shape(K,c.snow?mix(c(LEAF),c(SNOW),.6):c('#3C9A62'),7);
 G(()=>{ctx.clip(K);const L=new Path2D();for(let i=0;i<20;i++){const X=-150+hash(i,id+1)*300,Y=-480+hash(i,id+2)*280;L.moveTo(X-16,Y);L.quadraticCurveTo(X,Y+20,X+16,Y)}ink(L,5,c('#24774B'))});
 for(let i=0;i<15;i++){const u=i*2.4+id+hash(i,id+5)*.5,r=Math.sqrt((i+.4)/15)*(108+hash(i,id+6)*10),X=Math.cos(u)*r,Y=-342+Math.sin(u)*r;shape(ell(X,Y,17,16,i,0),c('#F08A3C'),4,2,-2);dot(X+4,Y-12,3.5,c('#1F6B4A'))}
 for(const q of[[-70,2],[52,8]])shape(ell(q[0],q[1],16,15,1,0),c('#F08A3C'),4,2,-2)},s)}
/* pavement table; f = -1 | 1, side of the chair */
function terrace(c,x,y,f){at(x,y,()=>{ctx.scale(f,1);const al=c('#C9D4DC'),col=c(C.tealL);
 // parasol
 shape(rr(-7,-640,14,640,3),c(C.cream),5);const P=new Path2D();P.moveTo(-236,-520);P.quadraticCurveTo(-120,-640,0,-668);P.quadraticCurveTo(120,-640,236,-520);for(let i=5;i>=0;i--){const a=-236+i*78.7;P.quadraticCurveTo(a+39,-496,a,-520)}P.closePath();fill(P,c(C.cream));G(()=>{ctx.clip(P);for(let i=0;i<6;i+=2)fill(poly([[0,-680],[-236+i*78.7,-480],[-236+(i+1)*78.7,-480]],1,0),c(C.tom))});G(()=>{ctx.translate(3,-3);ink(P,7)});
 // chair
 for(const q of[[-196,-6],[-128,-4],[-206,-180]])line([[q[0],0],[q[0]+(q[1]<-9?-12:4),q[1]<-9?-250:-122]],8);shape(rr(-214,-134,98,20,6),col,5);shape(rr(-226,-262,24,120,8),col,5);for(const k of[0,1,2])line([[-222,-238+k*30],[-206,-238+k*30]],4,c(C.cream));
 // table with a small beer, olives and somebody's sunglasses
 shape(poly([[-9,-150],[9,-150],[12,-12],[-12,-12]],1,0),al,5);shape(rr(-46,-16,92,16,8),al,5);shape(ell(0,-156,112,17,1,0),al,6);
 at(-40,-160,()=>{shape(poly([[-19,-66],[19,-66],[14,0],[-14,0]],1,0),'#FFFFFF',4,2,-2);fill(poly([[-16,-50],[16,-50],[12,-4],[-12,-4]],1,0),warm(c,C.cheese,.15));fill(rr(-19,-68,38,17,7),'#FFFFFF');ink(poly([[-19,-66],[19,-66],[14,0],[-14,0]],1,0),4)});
 at(28,-158,()=>{shape(blob([[-34,-14],[34,-14],[20,2],[-20,2]],1,0),c(C.cream),4,2,-2);for(const q of[[-16,-18],[0,-24],[14,-18],[-2,-15]])shape(ell(q[0],q[1],9,8,1,0),c('#8FA83C'),3,1,-1)})})}
SETS.plaza={floor:1180,out:true,lit:true,bg(o){const c=light(o,'plaza',PL),W1='#F0A488',CR='#FBF0D9',ST='#F9E7C6',IN='#7C4452';
 sky(c,{id:3,hor:360,sun:[860,190],moon:[860,190],low:[800,372],rise:[318,360],clouds:[[330,170,.8],[720,120,.7],[1240,150,1],[-200,190,1.1]]});
 // skyline: church tower with a stork's nest, roofs, palms
 for(const q of[[-420,330,170],[-150,350,130],[760,356,120],[1180,330,190]]){R(q[0],q[1],q[2],160,c('#F4D3AE',.45));fill(poly([[q[0]-12,q[1]+4],[q[0]+q[2]*.5,q[1]-34],[q[0]+q[2]+12,q[1]+4]],1,0),c('#C8613E',.45))}
 G(()=>{const f=.24,x=212;R(x-52,250,104,220,c('#EFC795',f));R(x-60,242,120,14,c(CR,f));R(x-60,338,120,10,c(CR,f));fill(archP(x,268,46,68),c.lit?mix(GLOW,c.s[1],.4):c(IN,f));fill(blob([[x-15,322],[x-10,300],[x,290],[x+10,300],[x+15,322]],1,0),c('#B98A3C',f*.6));fill(poly([[x-62,244],[x,196],[x+62,244]],1,0),c('#C8613E',f));fill(blob([[x-50,196],[x-36,178],[x+40,178],[x+52,196],[x+30,210],[x-30,210]],1,0),c('#8A6A50',.12));for(let i=0;i<9;i++)line([[x-54+i*11,184+hash(i,2)*18],[x-28+i*11,190+hash(i,3)*14]],3,c('#5E4638',.12))});
 palm(c,968,460,206,.22,40);palm(c,1090,470,300,.12,41);palm(c,-330,470,260,.2,42);
 // wings: balconies above, arcade below
 for(const s of[[X0,396],[684,X1]]){R(s[0],440,s[1]-s[0],580,c(W1,.12));clay(c,s[0]-10,s[1]+10,410,34,.06,5);cap(c,s[0],s[1],412,24,s[0]+900)}
 const cs=[330,200,70,-60,-190,-320,-450,750,880,1010,1140,1270,1400,1530];
 cs.forEach((x,i)=>{const f=.2,on=c.lit&&hash(i,4)>.45;R(x-38,470,76,140,c(CR,f));R(x-28,480,56,130,on?mix(GLOW,c.s[1],.12):c('#7A9DB0',f));if(!on){R(x-28,480,56,24+hash(i,6)*74,c('#6FA88F',f));for(let y=488;y<490+hash(i,6)*70;y+=10)R(x-28,y,56,3,c('#4F8A72',f))}else R(x-3,480,6,130,c(CR,f));
  const B=new Path2D();for(let k=0;k<9;k++){B.moveTo(x-46+k*11.5,566);B.lineTo(x-46+k*11.5,612)}B.moveTo(x-48,566);B.lineTo(x+48,566);ink(B,3.5,c(C.ink,f*1.2));R(x-52,610,104,9,c(CR,f));if(hash(i,9)>.5)for(const q of[-26,0,24])fill(ell(x+q,562,11,9,1,0),c(C.tom,f))});
 R(X0,636,XW,22,c(CR,.08));R(X0,658,XW,362,c(ST,.08));R(X0,658,XW,5,c('#DFC79A',.05));
 cs.forEach((x,i)=>{const A=archP(x,690,102,330);fill(A,c.lit?mix('#E8A35E',c.s[1],.12):c(IN,.12));G(()=>{ctx.clip(A);const d=c.lit?'#B9653F':c('#5E3243',.1);if(i%3===0){R(x-30,800,60,220,d);R(x-3,800,6,220,c.lit?'#8A4432':c(IN,.2))}else if(i%3===1){R(x-40,810,80,110,c.lit?GLOW:c('#A9C6C4',.2));R(x-40,920,80,8,d);for(const k of[-22,2,24])fill(ell(x+k,908,9,14,1,0),d)}R(x-51,1004,102,20,c('#C9A878',.1))});
  G(()=>{ctx.translate(2,-2);ink(A,4,c(C.ink,.2))});line([[x,692],[x,742]],3,c(C.ink,.1));halo(c,x,760,54);fill(poly([[x-13,742],[x+13,742],[x+9,774],[x-9,774]],1,0),c.lit?'#FFF0C0':c(C.cream,.1));fill(poly([[x-16,743],[x,730],[x+16,743]],1,0),c(C.ink,.1))});
 for(const x of cs)for(const k of[-1,1])if(k<0||x===330||x===1530)R(x+k*65-20,722,40,12,c(CR,.05));
 // the town hall
 const H=new Path2D();H.moveTo(392,1020);H.lineTo(392,404);H.bezierCurveTo(398,360,442,372,446,300);H.bezierCurveTo(452,262,474,262,480,240);H.lineTo(480,232);H.lineTo(600,232);H.lineTo(600,240);H.bezierCurveTo(606,262,628,262,634,300);H.bezierCurveTo(638,372,682,360,688,404);H.lineTo(688,1020);H.closePath();shape(H,c(ST),6);
 for(const x of[404,662]){R(x,470,14,186,c('#F0DDB8'))}
 // bell gable
 shape(poly([[486,234],[486,140],[594,140],[594,234]],1,0),c(ST),6);{const A=archP(540,152,58,78);fill(A,c.s[0]);ink(A,5);shape(blob([[520,212],[526,186],[534,172],[546,172],[554,186],[560,212],[540,216]],1,0),c('#C8963C'),4,2,-2);dot(540,220,5,C.ink)}shape(rr(474,226,132,16,4),c(CR),5);shape(poly([[474,142],[540,104],[606,142]],1,0),c('#C8613E'),6);for(const x of[404,676])shape(ell(x,392,13,14,1,0),c(CR),4,2,-2);cap(c,474,606,136,18,6);
 // clock face
 shape(ell(540,332,70,70,165,0),c('#C8613E'),6);shape(ell(540,332,56,56,166,0),c.lit?'#FFF0C0':C.cream,5);for(let k=0;k<12;k++){const a=k/12*TAU,r=k%3?46:41;line([[540+Math.cos(a)*r,332+Math.sin(a)*r],[540+Math.cos(a)*50,332+Math.sin(a)*50]],k%3?3:5,C.ink)}
 // frieze with the name, balcony with the mayor's washing
 shape(rr(384,420,312,56,4),plate(c,CR),6);txt('AYUNTAMIENTO',540,458,26,c.lit?C.tomD:c(C.tomD));
 {const A=archP(540,506,84,132);fill(archP(540,494,108,144),c(CR));fill(A,c.lit?GLOW:c('#4F8A7A'));if(!c.lit)for(let y=524;y<620;y+=14)R(500,y,80,4,c('#3B6E60'));R(536,506,8,132,c(CR));for(const x of[446,634]){R(x-26,512,52,90,c(CR));R(x-18,520,36,82,c.lit?GLOW:c('#7A9DB0'));R(x-2,520,4,82,c(CR))}}
 {const P=new Path2D();for(let i=0;i<11;i++){P.moveTo(424+i*23.2,588);P.lineTo(424+i*23.2,640)}P.moveTo(420,588);P.lineTo(660,588);ink(P,5,c(C.ink,.05))}shape(rr(408,638,264,18,4),c(CR),5);
 // arches of the town hall
 for(const x of[446,634]){const A=archP(x,712,74,308);shape(A,c.lit?'#D98A52':c(IN,.08),5)}{const A=archP(540,690,96,330);shape(A,c('#4F8A6E',.05),6);line([[540,696],[540,1016]],5,c(C.ink,.2));for(const x of[512,568])for(const y of[770,860,950])ink(rr(x-15,y-30,30,60,4),4,c('#38705A',.05))}
 lantern(c,494,730,-1,.8);lantern(c,586,730,1,.8);
 // ground: worn slabs, orange-tree rings
 R(X0,1012,XW,520,c('#F0DDB8'));{const L=new Path2D();for(let r=0;r<7;r++){const y=1012+r*46+r*r*6;L.moveTo(X0,y);L.lineTo(X1,y);const y2=1012+(r+1)*46+(r+1)*(r+1)*6;for(let i=-11;i<12;i++){const u=i*150+(r%2)*75;L.moveTo(540+u*(1+(y-1012)*.0011),y);L.lineTo(540+u*(1+(y2-1012)*.0011),y2)}}ink(L,4,c('#DFC79A'));for(let r=1;r<7;r++)for(let i=-11;i<12;i++){const y=1012+r*46+r*r*6;dia(540+(i*150+(r%2)*75)*(1+(y-1012)*.0011),y,8+r*1.4,c('#D98F6A'),1.9)}}
 line([[X0,1013],[X1,1013]],5,c(C.ink,.25));grain(X0,1012,XW,520,.05);snowGround(c,1024,60);
 // fountain: monument to the ham
 G(()=>{ctx.translate(540,1070);ctx.scale(.92,.92);const s1='#F3E9D8',s2='#D8CBB8',f=.1;fill(ell(6,2,168,18,1,0),c('#DFC79A'));shape(rr(-150,-66,300,66,10),c(s1,f),6);for(let i=0;i<9;i++){const x=-128+i*32;R(x-13,-50,26,34,c(i%2?'#F7F2E6':COB,.16));dia(x,-33,10,c(i%2?COB:C.yel,.16),.9)}fill(ell(0,-68,142,18,1,0),c('#8CCFC8'));G(()=>{ctx.translate(3,-3);ink(ell(0,-68,150,22,1,0),6)});
  shape(poly([[-22,-66],[-14,-150],[14,-150],[22,-66]],2,0),c(s1,f),5);shape(blob([[-84,-172],[-60,-150],[0,-142],[60,-150],[84,-172],[40,-178],[-40,-178]],2,0),c(s2,f),5);fill(ell(0,-173,72,8,1,0),c('#8CCFC8'));
  at(-14,-178,()=>{shape(blob([[-34,0],[-52,-34],[-44,-78],[-16,-108],[10,-128],[30,-166],[44,-162],[36,-118],[40,-66],[34,-22],[18,2]],3,0),c(s1,f),6);fill(blob([[4,-14],[22,-40],[24,-86],[12,-66],[-4,-36]],1,0),c(s2,f));shape(poly([[28,-164],[26,-184],[36,-192],[50,-186],[46,-162]],1,0),c(s2,f*.5),5);line([[-34,-44],[-26,-70]],5,c(s2,f));line([[24,-128],[40,-122]],7,c(s2,0))});cap(c,-150,150,-66,12,61)});
 orangeTree(c,28,1086,1,70);orangeTree(c,1062,1092,.98,71);orangeTree(c,-420,1086,1.02,72);
 terrace(c,-190,1196,1);terrace(c,1330,1200,-1);
 puddle(c,330,1290,170,56);puddle(c,850,1330,190,57);puddle(c,640,1120,80,58)},
live(o){const c=light(o,'plaza',PL);sunLive(c,862,196);
 // stork: claps its beak now and then
 {const u=T%6.5,k=u<1.5?EZ.s(cl(u/.3))*EZ.s(cl((1.5-u)/.3)):0,h=c('#FFFFFF',.06),r=c(C.tom,.06);at(214,184,()=>{line([[-4,0],[-4,-24]],4,r);line([[6,0],[6,-24]],4,r);shape(blob([[-42,-30],[-14,-50],[14,-48],[20,-30],[2,-20],[-20,-22]],1,0),h,4,2,-2);fill(poly([[-46,-28],[-12,-38],[-4,-26],[-24,-20]],1,0),C.ink);ctx.translate(12,-42);ctx.rotate(-k*.9);line([[0,0],[10,-14],[6,-30]],11,C.ink);line([[0,0],[10,-14],[6,-30]],6,h);shape(ell(8,-36,9,9,1,0),h,4,1,-1);const b=k>.8?Math.abs(Math.sin(T*22))*.22:0;for(const s of[-1,1])G(()=>{ctx.translate(14,-35);ctx.rotate(s*b+.18);fill(poly([[0,-4],[36,0],[0,4]],1,0),r)});dot(10,-38,2.4,C.ink)},.92)}
 // hands: the minute hand has a tenant, so it is always a quarter to
 {const h=c.mor?8.75:c.day?1.75:c.eve?8.75:11.75,a=h/12*TAU-TAU/4;line([[540,332],[540+Math.cos(a)*27,332+Math.sin(a)*27]],8,C.ink);line([[540,332],[498,334]],6,C.ink);dot(540,332,6,C.ink);const b=Math.sin(T*.5)>.6?Math.sin(T*9)*2:0;pigeon(c,506,331+b*.3,.4,-1,c.night?.35:Math.max(0,Math.sin(T*.6)-.8)*2,'#B9A79C')}
 // washing of the mayor
 {const w=Math.sin(T*1.5)*3;line([[424,548],[440,552],[466,550]],3,C.ink);shape(poly([[430,550],[462,551],[460+w,592],[449+w*.6,592],[446+w*.4,572],[441+w*.4,592],[429+w,590]],7,0),c('#FFFFFF'),4,1,-1);const D=new Path2D();for(const q of[[437,560],[448,563],[456,574],[435,580],[455,585]]){D.moveTo(q[0]+w*.5+3.4,q[1]);D.arc(q[0]+w*.5,q[1],3.4,0,7)}fill(D,c(C.tom))}
 // water from the bowl
 if(!c.snow){const w=c.night?'#A9C4EA':c('#E3F6F4');const P=new Path2D();for(const s of[-1,1])for(const k of[0,1]){const x=540+s*(74-k*16),j=Math.sin(T*8+k*2+s)*3;P.moveTo(x,912);P.quadraticCurveTo(x+s*(22+j),930,x+s*(24+j),1004)}ink(P,6,w);for(const s of[-1,1]){const u=(T*.8+(s+1)*.25)%1;ctx.globalAlpha=1-u;ctx.lineWidth=4;ctx.strokeStyle='#FFFFFF';ctx.beginPath();ctx.ellipse(540+s*94,1007,6+u*18,2+u*3,0,0,7);ctx.stroke()}ctx.globalAlpha=1}
 if(c.lit)garland(c,[[70,560],[230,640],[394,500]],9),garland(c,[[688,500],[850,640],[1030,560]],9);
 // swifts in the evening
 if(c.eve&&c.dry)for(let i=0;i<5;i++){const a=T*(.7+i*.09)+i*1.4,x=560+Math.cos(a)*(230+i*40),y=170+Math.sin(a*1.3)*60+i*8,f=Math.sin(T*14+i)*5;line([[x-15,y-6-f],[x,y],[x+15,y-6-f]],4,C.ink)}
 if(!c.night){const u=(T*.05)%1,x=u<.5?lerp(430,600,cl(u*2.6-.15)):lerp(600,430,cl(u*2.6-1.45)),mv=(u>.06&&u<.44)||(u>.56&&u<.94);pigeon(c,x,1112,.62,u<.5?1:-1,mv?Math.abs(Math.sin(T*7))*.12:peck(1));pigeon(c,700,1100,.6,-1,peck(4,.8),'#B9A79C')}
 pigeon(c,558,733,.5,-1,c.night?.3:0);ripples(c,[[330,1290,200],[850,1330,230],[640,1120,90],[800,1332,150]])}};

/* ================= STREET_ES: Calle del Gato, ochre, cream and pink ================= */
const CG={sky:{morning:['#B9D6DE','#FBE6CB'],day:['#9AD0E6','#D9EEEA'],evening:['#C77FA6','#FBC79B'],night:['#1B2550','#324478']},et:[[.98,.80,.76],[8,8,30]],ov:{night:{'#F2BE62':'#6E6480','#FBEDCF':'#6E78A6','#F2AFA2':'#6A5A8C','#E9A79B':'#5F5184'}}};
function scooter(c,x,y,s,f){at(x,y,()=>{ctx.scale(f,1);const b=c(C.tealL),b2=c(C.teal),k=C.ink;fill(ell(0,2,150,11,1,0),c.night?'rgba(10,16,48,.35)':'rgba(27,33,56,.18)');
 for(const X of[-92,96]){shape(ell(X,-30,31,31,1,0),k,0);shape(ell(X,-30,17,17,1,0),c('#C9D4DC'),4,1,-1);dot(X,-30,5,k)}line([[24,0],[34,-30]],6);
 // leg shield, floor, tail, saddle
 shape(blob([[92,-60],[84,-128],[70,-150],[56,-138],[62,-86],[44,-50],[-14,-48],[-34,-62],[-30,-30],[40,-26],[72,-34]],1,0),b,5);shape(blob([[66,-62],[84,-74],[116,-68],[130,-46],[100,-54],[80,-44]],1,0),b2,5);
 shape(blob([[-20,-50],[-28,-92],[-60,-106],[-126,-100],[-142,-72],[-132,-48],[-104,-60],[-74,-52],[-56,-30],[-24,-30]],1,0),b,5);line([[-112,-84],[-60,-86]],5,b2);shape(rr(-148,-90,16,16,4),c(C.tom),3,1,-1);
 shape(blob([[-128,-104],[-122,-122],[-74,-126],[-30,-116],[-26,-102],[-70,-104]],1,0),c(C.wood),5);
 // top box with a sticker, handlebar, lamp, mirror
 shape(rr(-164,-172,62,54,8),c(C.crust),5);dia(-133,-145,13,c(C.yel));line([[70,-146],[60,-176],[36,-184]],8);line([[62,-176],[74,-204]],4);shape(ell(78,-210,12,9,1,0),c(C.blueL),4,1,-1);shape(ell(84,-152,14,14,1,0),c('#FFF3D2'),5,2,-2)},s)}
function container(c,x,y,s){at(x,y,()=>{const b=c('#F2B632'),d=c('#D0922A');fill(ell(0,2,104,10,1,0),c.night?'rgba(10,16,48,.35)':'rgba(27,33,56,.18)');for(const q of[-62,62])dot(q,-6,11,C.ink);shape(poly([[-80,-150],[80,-150],[68,-12],[-68,-12]],1,0),b,6);for(const q of[-42,0,42])line([[q*1.05,-136],[q*.92,-26]],5,d);
 // somebody's pizza box did not fit
 G(()=>{ctx.translate(26,-178);ctx.rotate(-.35);shape(rr(-44,-10,96,16,2),c(C.cream),4,2,-2)});shape(blob([[-92,-148],[-86,-178],[-40,-192],[40,-192],[86,-178],[92,-148]],1,0),d,6);shape(ell(-34,-170,17,8,1,0),C.ink,0);
 const A=new Path2D();for(let i=0;i<3;i++){const a=i*2.094-1.57;A.moveTo(Math.cos(a-.35)*24,-84+Math.sin(a-.35)*24);A.lineTo(Math.cos(a+1.3)*24,-84+Math.sin(a+1.3)*24)}ink(A,8,c(C.cream));for(let i=0;i<3;i++){const a=i*2.094-1.57+1.35;fill(poly([[Math.cos(a-.35)*13,-84+Math.sin(a-.35)*13],[Math.cos(a-.35)*36,-84+Math.sin(a-.35)*36],[Math.cos(a+.45)*25,-84+Math.sin(a+.45)*25]],1,0),c(C.cream))}cap(c,-86,86,-180,16,3)},s)}
const CATX=t=>{const u=(t*.035+.1)%1;return u<.4?[lerp(330,560,u/.4),1,1]:u<.5?[560,1,0]:u<.9?[lerp(560,330,(u-.5)/.4),-1,1]:[330,1,0]};
SETS.street_es={floor:1180,out:true,lit:true,bg(o){const c=light(o,'streetes',CG),A='#F2BE62',B='#FBEDCF',P1='#F2AFA2',CR='#FDF3DD';
 sky(c,{id:5,hor:300,sun:[520,160],moon:[560,170],low:[560,236],rise:[520,240],clouds:[[420,140,.7],[640,190,.6]]});
 // far roofs and a blue dome in the gap
 R(300,230,430,60,c('#E9C79A',.5));for(const q of[[300,226,62],[620,214,90]])fill(poly([[q[0]-10,q[1]+14],[q[0]+q[2]/2,q[1]-16],[q[0]+q[2]+10,q[1]+14]],1,0),c('#C8613E',.5));R(372,216,66,60,c('#F4DDB4',.4));{const D=new Path2D();D.arc(405,218,36,Math.PI,0);D.closePath();fill(D,c(COB,.45))}R(402,162,6,24,c('#F4DDB4',.3));
 // three fronts
 const front=(x0,x1,top,col,id)=>{shape(poly([[x0,top],[x1,top],[x1,1020],[x0,1020]],id,0),c(col),6);R(x0+3,top+30,x1-x0-3,12,c(CR));clay(c,x0-14,x1+14,top-24,34,0,6);cap(c,x0-10,x1+10,top-22,24,id)};
 front(292,708,286,B,12);front(X0-40,296,140,A,11);front(704,X1+40,140,P1,13);
 // stucco bands and lines between the floors
 for(const q of[[X0,296],[704,X1]])R(q[0],404,q[1]-q[0],10,c(CR,.05));for(const q of[[X0,296],[704,X1]])R(q[0],634,q[1]-q[0],14,c(CR,.05));
 for(const q of[[X0,292,'#DDA24A'],[708,X1,'#DE9488'],[300,700,'#E9D5AC']]){R(q[0],930,q[1]-q[0],90,c(q[2],.08))}
 // upper balconies, clear; first floor behind the heads, faded
 const on=(i,k=.5)=>c.lit&&hash(i,77)>k;
 [[-420,.7],[-280,.25],[-140,1],[0,.5]].forEach(([x,b],i)=>balcon(c,x,216,{b,on:on(i),fl:i%2?C.tom:0}));balcon(c,86,216,{b:.35,on:on(5),bc:'#4F8F72'});
 [[1090,.55],[1230,1],[1370,.3],[1510,.8]].forEach(([x,b],i)=>balcon(c,x,216,{b,on:on(i+9),bc:C.blueD,fl:i%2?C.yel:0}));balcon(c,810,216,{b:.3,on:on(4,.2),bc:C.blueD,fl:C.tom});balcon(c,950,216,{b:.62,on:on(3),bc:C.blueD});
 [-430,-296,-162,-28,106,232].forEach((x,i)=>balcon(c,x,458,{f:.22,b:hash(i,31),on:on(i+20),w:70}));[790,920,1050,1190,1330,1470].forEach((x,i)=>balcon(c,x,458,{f:.22,b:hash(i,35),on:on(i+30),bc:C.blueD,w:70}));
 // the gossip's window (she lives in live())
 R(180,196,84,136,c(CR));R(172,186,100,12,c(CR));R(188,208,68,120,'#33283F');shape(rr(170,330,104,12,3),c(CR),5);G(()=>{ctx.translate(2,-2);ink(rr(188,208,68,120,1),4)});
 // butane bottle on a balcony, blind thrown over a rail, air conditioner
 at(118,366,()=>{shape(blob([[-15,0],[-18,-16],[-15,-42],[-6,-50],[6,-50],[15,-42],[18,-16],[15,0]],1,0),c('#F08A3C'),4,2,-2);R(-15,-20,32,6,c(C.cream));shape(rr(-9,-60,18,11,3),c('#B9C2CC'),3,1,-1)});
 shape(poly([[906,304],[990,304],[992,392],[904,390]],1,0),c('#8FA65A'),5,2,-2);for(let i=1;i<9;i++)line([[908,304+i*10],[989,305+i*10]],2.5,c('#6B7F3F'));
 at(1020,300,()=>{shape(rr(-6,-30,62,46,5),c('#F4F1E6'),4,2,-2);ink(ell(20,-7,14,14,1,0),3,c('#9CA5B3'));line([[6,-7],[34,-7]],3,c('#9CA5B3'));line([[20,-21],[20,7]],3,c('#9CA5B3'))});
 // laundry on the ochre house, rope to the pink one with a pair of trainers
 line([[-210,380],[-60,392],[30,378]],4);for(const q of[[-190,C.tom,1],[-128,C.cream,0],[-66,C.tealL,1],[-14,C.yel,0]]){const y=386;q[2]?shape(poly([[q[0]-20,y],[q[0]-8,y],[q[0]+8,y],[q[0]+20,y],[q[0]+30,y+22],[q[0]+18,y+26],[q[0]+17,y+60],[q[0]-17,y+60],[q[0]-18,y+26],[q[0]-30,y+22]],1,0),c(q[1]),4,2,-2):shape(poly([[q[0]-18,y],[q[0]+18,y],[q[0]+17,y+48],[q[0]-17,y+48]],1,0),c(q[1]),4,2,-2)}
 
 // cream house: street name, two windows, bakery
 at(366,358,()=>{shape(rr(-56,-30,112,58,3),c('#FFFFFF'),5,2,-2);ink(rr(-50,-24,100,46,2),3,c(COB));txt('CALLE',0,-5,14,c(COB));txt('DEL GATO',0,14,14,c(COB))});
 balcon(c,520,366,{f:.04,b:.42,on:on(41,.1),fl:C.tom,w:84,h:158});balcon(c,366,424,{f:.2,b:.9,on:on(42),w:62,h:120});
 {const d=c.lit;shape(rr(396,612,292,62,5),d?'#FFEDB8':c('#8E3B2E'),6);txt('PANADERÍA',542,656,33,d?C.tomD:c(C.cream));
  shape(rr(404,690,166,214,4),c(C.wood,.05),5);R(416,702,142,190,d?GLOW:c('#CFE3E0',.05));for(const y of[766,832]){R(416,y,142,8,c(C.wood,.1))}const br=c('#D08A45',.06),bd=c('#A8622E',.06);
  for(const q of[[440,766],[474,766],[508,766],[540,766]]){fill(rr(q[0]-9,q[1]-52,17,52,8),br);line([[q[0]-5,q[1]-40],[q[0]+4,q[1]-34]],3,bd);line([[q[0]-5,q[1]-24],[q[0]+4,q[1]-18]],3,bd)}for(const q of[[446,832],[488,832],[530,832]]){fill(blob([[q[0]-21,q[1]],[q[0]-18,q[1]-22],[q[0],q[1]-32],[q[0]+18,q[1]-22],[q[0]+21,q[1]]],1,0),br);line([[q[0]-8,q[1]-22],[q[0]+6,q[1]-14]],3,bd)}for(let i=0;i<5;i++){const x=434+i*27;ink(ell(x,880,9,9,1,0),7,c(C.crust,.06))}
  shape(rr(588,690,92,330,4),c(C.wood,.05),5);R(600,704,68,190,d?GLOW:c('#CFE3E0',.05));R(600,912,68,92,c('#7E3D20',.08));dot(664,914,5,c(C.yel));at(634,776,()=>{line([[-18,-30],[0,-50],[18,-30]],3,c(C.ink,.1));fill(rr(-25,-30,50,26,3),c(C.cream));txt('SÍ',0,-10,18,c(C.tomD))});shape(rr(396,904,184,16,3),c(CR,.04),4)}
 // pharmacy
 shape(rr(726,664,312,58,5),c.lit?'#DFF6DA':c('#FFFFFF'),6);txt('FARMACIA',882,707,40,c(c.lit?'#1F7A52':'#2F8F62'));shape(rr(734,736,190,190,4),c('#F4F1E6',.06),5);R(748,750,162,162,c.lit?'#D9F0D2':c('#BFE0DC',.06));for(const q of[[772,C.tealL,60],[806,C.cream,84],[842,C.pink,50],[880,C.yel,72]])fill(rr(q[0]-13,912-q[2],26,q[2],4),c(q[1],.12));shape(rr(944,736,96,284,4),c('#F4F1E6',.06),5);R(957,752,70,180,c.lit?'#D9F0D2':c('#BFE0DC',.06));R(1062,736,200,190,c('#F4F1E6',.06));R(1076,750,172,162,c.lit?'#D9F0D2':c('#BFE0DC',.06));
 // garage door and door on the ochre house
 shape(rr(-20,700,150,320,4),c('#5B8FB0',.06),5);for(let y=724;y<1010;y+=24)line([[-16,y],[126,y]],3,c('#426F8C',.06));{const D=archP(214,716,92,304);shape(D,c('#4F7F5E',.06),5);line([[214,720],[214,1016]],4,c('#355C46',.06));dot(226,872,5,c(C.yel));}R(-260,700,190,320,c('#5B8FB0',.1));R(-440,716,110,304,c('#4F7F5E',.1));
 lantern(c,712,500,-1,1.15);
 // pavement, kerb, road
 R(X0,1016,XW,270,c('#E4D9C9'));{const L=new Path2D(),D=new Path2D();const Y=[1016,1050,1092,1144,1208,1286];for(const y of Y){L.moveTo(X0,y);L.lineTo(X1,y)}for(let i=-17;i<=17;i++){L.moveTo(540+i*66,1016);L.lineTo(540+i*88,1286)}ink(L,3.5,c('#CDBFAC'));for(let r=0;r<5;r++)for(let i=-17;i<17;i++)if((i*3+r*5)%4===0){const y=(Y[r]+Y[r+1])/2,x=540+(i+.5)*(66+(y-1016)*.082),q=(Y[r+1]-Y[r])*.24;for(const a of[[-1,-1],[1,-1],[-1,1],[1,1]]){D.moveTo(x+a[0]*q*.9+q*.8,y+a[1]*q*.55);D.ellipse(x+a[0]*q*.9,y+a[1]*q*.55,q*.8,q*.45,0,0,7)}}fill(D,c('#D3C5B2'))}
 line([[X0,1018],[X1,1018]],5,c(C.ink,.2));R(X0,1284,XW,26,c('#F6EEDF'));line([[X0,1284],[X1,1284]],5);line([[X0,1311],[X1,1311]],6);for(let x=X0+40;x<X1;x+=170)line([[x,1287],[x-4,1307]],4,c('#CDBFAC'));
 R(X0,1314,XW,220,c('#8C8D9C'));for(let i=0;i<8;i++){const u=(i-4)*92;fill(poly([[540+u,1340],[596+u,1340],[540+(u+56)*1.18,1520],[540+u*1.18,1520]],1,0),c('#F6EEDF',.06))};grain(X0,1016,XW,500,.05);snowGround(c,1030,61);
 container(c,1078,1082,1.12);scooter(c,16,1092,1.16,1);
 puddle(c,330,1250,150,56);puddle(c,800,1236,120,57);puddle(c,560,1400,210,58)},
live(o){const c=light(o,'streetes',CG);sunLive(c,504,136,46);line([[290,166],[500,192],[708,160]],4);line([[290,178],[500,206],[708,172]],3);
 // pharmacy cross: runs its little light show day and night
 {const s=Math.floor(T*2.5)%10,g=c.lit?'#7BE8A0':'#4CC27E',P=k=>{const Q=new Path2D(),a=17*k,b=50*k;Q.moveTo(-a,-b);for(const q of[[a,-b],[a,-a],[b,-a],[b,a],[a,a],[a,b],[-a,b],[-a,a],[-b,a],[-b,-a],[-a,-a]])Q.lineTo(q[0],q[1]);Q.closePath();return Q};line([[704,322],[640,322]],7);line([[704,392],[650,392]],5);at(642,356,()=>{if(c.lit){ctx.globalAlpha=.2;fill(ell(0,0,104,104,1,0),g);ctx.globalAlpha=1}shape(P(1.12),'#12392F',6);if(s<5)ink(P(.25+s*.17),6,g);else if(s<8)fill(P(.92),s%2?g:'#1E6B4C');else{fill(P(.5),g);ink(P(.92),6,g)}})}
 // trainers on the cable
 at(612,190,()=>{ctx.rotate(Math.sin(T*1.3)*.07);line([[0,-4],[-8,30]],3);line([[0,-4],[10,36]],3);for(const q of[[-10,30,C.tom],[12,38,C.tealL]])at(q[0],q[1],()=>{shape(blob([[-8,-4],[6,-4],[10,10],[26,16],[26,26],[-10,26]],1,0),c(q[2]),4,1,-1);line([[-9,25],[25,25]],4,'#FFFFFF')})});
 // the gossip lifts her blind, looks both ways and drops it
 {const u=T%9,k=u<4.2?EZ.s(cl(u/.35))*EZ.s(cl((4.2-u)/.18)):0,h=lerp(116,54,k),lk=Math.sin(T*1.7)*4;G(()=>{ctx.beginPath();ctx.rect(190,210,64,116);ctx.clip();if(k>.05){if(c.lit)R(188,208,68,120,'#C98F4E');at(222,326,()=>{fill(blob([[-34,6],[-30,-16],[0,-24],[30,-16],[34,6]],1,0),c(COB));shape(ell(0,-34,25,24,1,0),c('#D9DDE6'),4,1,-1);fill(ell(0,-29,20,20,1,0),warm(c,'#EDB994',.2));for(const s of[-1,1]){shape(ell(s*10,-32,9,9,1,0),'#FFFFFF',3,0,0);dot(s*10+lk*.7,-32,4,C.ink)}line([[-5,-17],[0,-18],[5,-17]],3,C.ink)})}
  R(188,206,68,h,c('#4F8F72'));const L=new Path2D();for(let y=214;y<206+h;y+=10){L.moveTo(190,y);L.lineTo(254,y)}ink(L,2.5,c('#3A6B58'));R(186,202+h,72,6,c('#FDF3DD'))})}
 // rooftop cat
 {const[x,f,w]=CATX(T);at(x,262,()=>{ctx.scale(f*.62,.62);const s=w?Math.sin(T*9)*7:0,t=Math.sin(T*2)*8;line([[-36,-26],[-62,-38],[-58+t,-70]],9);for(const q of[[-24,s],[-14,-s],[16,-s],[26,s]])line([[q[0],-16],[q[0]+q[1],2]],8);fill(blob([[-42,-14],[-38,-36],[0,-40],[32,-38],[36,-16],[0,-10]],1,0),C.ink);fill(blob([[22,-30],[18,-62],[28,-54],[44,-54],[54,-62],[52,-32],[36,-24]],1,0),C.ink);for(const q of[30,43])fill(ell(q,-43,4,4.5,1,0),c.night?'#FFE36A':C.yel)})}
 if(c.lit){ctx.globalAlpha=.06+.03*Math.sin(T*2);fill(ell(666,520,90,90,1,0),GLOW);ctx.globalAlpha=1}
 if(!c.night){pigeon(c,470,1068,.56,1,peck(1));pigeon(c,610,1076,.54,-1,peck(3,.7),'#B9A79C')}ripples(c,[[330,1250,180],[800,1236,140],[560,1400,300],[600,1402,200]])}};

/* ================= PATIO: whitewash, cobalt pots, geraniums, and somebody behind the big pot ================= */
const PT={sky:{morning:['#A8D3DE','#F9E8CF'],day:['#6FB8DC','#A9DAE8'],evening:['#D98A9E','#FFCB95'],night:['#16265A','#2A3F7C']},et:[[1,.84,.74],[2,6,26]],nt:[[.33,.37,.47],[18,26,60]],ov:{night:{'#FEFAF0':'#7E8BBE','#E3E9EE':'#5E6DA6','#D98A62':'#6B5A86','#CF7D56':'#62527F'}}};
/* blue pot in an iron ring on the wall, with a geranium */
function wallPot(c,x,y,s,fl,id){at(x,y,()=>{geranio(c,0,-34,1,fl,id);if(id%3===0)for(const q of[[-22,8],[20,14]]){line([[q[0]*.7,-30],[q[0],-16],[q[0]*1.1,q[1]]],4,c(LEAF));dot(q[0]*1.1,q[1]+2,7,c(fl))}shape(poly([[-24,-36],[24,-36],[17,6],[-17,6]],id,.2),c(COB),5,2,-2);R(-23,-34,46,8,c('#6E97CE'));if(id%2)for(const k of[-9,0,9])dot(k,-14,3.2,c(C.cream));line([[-26,-20],[0,-16],[26,-20]],4)},s)}
/* floor pot: w wide, h high */
function pot(c,x,y,w,h,col,d){at(x,y,()=>{fill(ell(w*.08,2,w*.62,9,1,0),c.night?'rgba(10,16,48,.3)':'rgba(27,33,56,.16)');shape(blob([[-w*.3,0],[-w*.5,-h*.45],[-w*.42,-h*.86],[w*.42,-h*.86],[w*.5,-h*.45],[w*.3,0]],1,0),c(col),6);shape(rr(-w*.5,-h,w,h*.17,6),c(mix(col,'#FFFFFF',.14)),5);if(d)d(w,h)})}
SETS.patio={floor:1180,out:true,lit:true,bg(o){const c=light(o,'patio',PT),WH='#FEFAF0',SH='#E3E9EE',ALB='#EDB445';
 sky(c,{id:7,hor:220,sun:[640,170],moon:[620,165],low:[430,250],rise:[640,250],clouds:[[450,180,.8]]});
 // neighbours' roofs and a bell wall above the back wall
 for(const q of[[330,226,90],[660,216,110]]){R(q[0],q[1],q[2],90,c('#F4DDB4',.4));fill(poly([[q[0]-10,q[1]+3],[q[0]+q[2]/2,q[1]-26],[q[0]+q[2]+10,q[1]+3]],1,0),c('#C8613E',.42))}
 // back wall with the arch
 shape(poly([[322,300],[758,300],[758,1020],[322,1020]],31,0),c(WH),0);
 // side walls: left in the shade, right in the sun, wooden gallery on top
 R(X0,Y0,336-X0,1345,c(SH));R(744,Y0,X1-744,1345,c(WH));line([[336,Y0],[336,1020]],6);line([[744,Y0],[744,1020]],6);
 {const L=new Path2D();for(let i=0;i<60;i++){const x=X0+hash(i,51)*XW,y=-280+hash(i,52)*1080;if(x>300&&x<760&&y<320)continue;L.moveTo(x,y);L.quadraticCurveTo(x+16,y+4,x+34,y+1)}ink(L,5,c.night?mix(c(SH),c(WH),.5):mix(c(WH),c(SH),.75))}
 // hard Andalusian shadow, moving with the hour
 if(c.dry&&!c.night){const s=c.eve?mix(c(WH),'#C07A92',.3):c.mor?mix(c(WH),'#A9B7C9',.35):mix(c(WH),c(COB),.13);fill(poly(c.mor?[[744,Y0],[1100,Y0],[744,640]]:c.eve?[[744,560],[1560,120],[1560,1020],[744,1020]]:[[744,Y0],[X1,Y0],[X1,-60],[744,250]],1,0),s);fill(poly(c.mor?[[336,304],[744,304],[744,620],[336,420]]:c.eve?[[336,700],[744,520],[744,1020],[336,1020]]:[[336,304],[744,304],[744,330],[336,420]],1,0),s)}
 G(()=>{ctx.beginPath();ctx.rect(338,200,405,200);ctx.clip();clay(c,300,780,266,38,0,6);cap(c,310,770,268,22,31)});
 // tiled dado, ochre band
 for(const q of[[X0,336],[336,744],[744,X1]]){const f=q[0]===336?.14:.04,W=q[1]-q[0];azulejo(q[0],846,W,164,{s:q[0]===336?51:54,bg:c('#F5F3EA',f),a:c(COB,f+.22),b:c(C.yel,f+.18),g:c('#CFD8DE',f)});R(q[0],828,W,20,c(ALB,f));R(q[0],846,W,5,c(COBD,f+.1));R(q[0],1000,W,14,c(COB,f))}
 for(const x of[336,744])line([[x,820],[x,1020]],6);
 // arch: ochre edge, passage with its own light, iron gate
 {const O=archP(540,470,232,552),A=archP(540,498,176,524);shape(O,c(ALB),6);{const L=new Path2D();for(let i=0;i<9;i++){const a=Math.PI*(1+i/8);L.moveTo(540+Math.cos(a)*92,586+Math.sin(a)*92);L.lineTo(540+Math.cos(a)*113,586+Math.sin(a)*113)}for(let y=650;y<1010;y+=62)for(const s of[-1,1]){L.moveTo(540+s*92,y);L.lineTo(540+s*113,y)}ink(L,4,c('#C98E2C'))}
  fill(A,c.lit?'#EFB368':c('#8FB0C4',.1));G(()=>{ctx.clip(A);R(452,840,176,180,c.lit?'#C97F4C':c('#7697AE',.1));const D=archP(540,620,92,402);fill(D,c.lit?'#FFE6A8':c('#FCEFCB'));fill(blob([[494,1020],[494,900],[512,872],[536,890],[560,866],[588,892],[590,1020]],1,0),c.lit?'#A98A4E':c('#7DBE8C'));R(494,960,92,60,c.lit?'#E0A15C':c('#EED9A8'));for(let k=0;k<4;k++)line([[500,650+k*4],[500,650]],1,C.ink)});
  // the gate: bars, scrolls
  const B=new Path2D();for(let i=-3;i<=3;i++){B.moveTo(540+i*25,Math.abs(i)<3?524:548);B.lineTo(540+i*25,1010)}for(const y of[640,800,1008]){B.moveTo(454,y);B.lineTo(626,y)}ink(B,4,c(C.ink,.16));const S=new Path2D();for(let i=-3;i<3;i++){const x=540+i*25+12.5;S.moveTo(x+9,720);S.arc(x,720,9,0,TAU);S.moveTo(x+8,664);S.arc(x,664,8,0,Math.PI);S.moveTo(x+8,776);S.arc(x,776,8,0,Math.PI,true)}ink(S,3.5,c(C.ink,.16));line([[540,524],[540,1010]],6,c(C.ink,.12));G(()=>{ctx.translate(3,-3);ink(A,5)})}
 // tile plaque: beware of the cat
 at(540,398,()=>{shape(rr(-138,-54,276,110,4),c('#FFFFFF'),6);for(let i=-2;i<3;i++)line([[i*46,-50],[i*46,52]],2,c('#D5DEE6'));line([[-134,1],[134,1]],2,c('#D5DEE6'));ink(rr(-127,-43,254,88,3),5,c(COB));txt('CUIDADO',0,-6,33,c.night?'#1E2F66':c(COBD));txt('CON  EL  GATO',0,29,24,c.night?'#1E2F66':c(COBD));for(const s of[-1,1])for(const e of[-1,1])dia(s*127,1+e*44,9,c(C.yel))});
 // left wall: barred window with a blue shutter, pots everywhere
 shape(rr(86,150,150,196,3),c(ALB),5);R(100,164,122,168,c.lit?GLOW:c('#6F97AE'));if(!c.lit)fill(poly([[104,332],[170,164],[200,164],[140,332]],1,0),c('#8FB4C6'));else{fill(blob([[128,332],[132,290],[160,268],[190,290],[194,332]],1,0),'#E2A85A');dot(161,262,20,'#E2A85A')}
 {const B=new Path2D();for(let i=0;i<6;i++){B.moveTo(98+i*25,152);B.lineTo(98+i*25,344)}for(const y of[196,300]){B.moveTo(88,y);B.lineTo(234,y)}for(let i=0;i<5;i++){B.moveTo(118+i*25,248);B.arc(110.5+i*25,248,8,0,TAU)}ink(B,5)}shape(rr(76,340,170,14,3),c(WH),5);
 for(const q of[[104,340,.72,C.tom,1],[162,340,.78,C.pink,2],[218,340,.72,C.tom,3],[288,196,.9,C.tom,3],[290,316,.86,C.pink,4],[46,200,.86,C.pink,5],[30,330,.9,C.tom,6],[-60,150,1,C.tom,7],[-50,290,1,C.pink,8],[-160,220,1,C.tom,9],[-150,360,.95,C.yel,10],[-270,150,1,C.pink,11],[-260,300,1,C.tom,12],[-380,230,1,C.tom,13],[-370,370,1,C.pink,14]])wallPot(c,...q);
 // right wall: pots, bird cage, bougainvillea coming over from next door
 for(const q of[[800,350,.9,C.tom,3],[806,214,.86,C.pink,6],[1000,336,.92,C.tom,9],[1120,200,1,C.tom,8],[1110,350,1,C.pink,7],[1230,280,1,C.tom,6],[1340,180,1,C.yel,5],[1350,340,1,C.tom,4],[1460,250,1,C.pink,3]])wallPot(c,...q);
 at(906,296,()=>{line([[0,-150],[0,-112]],4);shape(rr(-6,-160,12,12,3),C.ink,0);const K=new Path2D();K.moveTo(-46,0);K.lineTo(-46,-62);K.quadraticCurveTo(-46,-112,0,-112);K.quadraticCurveTo(46,-112,46,-62);K.lineTo(46,0);K.closePath();ctx.globalAlpha=.5;fill(K,c('#FFF3C8'));ctx.globalAlpha=1;ink(K,5);for(const x of[-28,-10,10,28])line([[x,-2],[x,-60],[x*.6,-104]],3);line([[-46,-60],[46,-60]],4);line([[-34,-28],[24,-28]],5,c(C.wood));shape(rr(-54,-6,108,16,4),c(C.yel),5);shape(poly([[46,-52],[78,-62],[78,-18],[46,-8]],1,0),c('#FFF3C8'),4,1,-1);line([[57,-55],[57,-12]],3);line([[68,-58],[68,-16]],3)});
 {const K=blob([[1560,-340],[700,-340],[690,-120],[700,30],[748,96],[800,70],[850,128],[930,96],[1010,150],[1080,84],[1180,120],[1290,40],[1420,90],[1560,30]],61,0);shape(K,c.snow?mix(c('#D65E8C'),c(SNOW),.6):c('#D65E8C'),7);G(()=>{ctx.clip(K);const A=new Path2D(),B=new Path2D(),D=new Path2D();for(let i=0;i<150;i++){const x=690+hash(i,61)*860,y=-330+hash(i,62)*480;if(i%4){const P=i%2?A:B;P.moveTo(x,y-14);P.lineTo(x+13,y+8);P.lineTo(x-13,y+8);P.closePath()}else{D.moveTo(x+15,y);D.ellipse(x,y,15,8,.6,0,7)}}fill(D,c('#3F9A68'));fill(A,c('#EE8DAE'));fill(B,c('#B9447A'))})}
 // floor: clay tiles with small blue inlays
 R(X0,1012,XW,520,c('#D98A62'));{const L=new Path2D(),A=new Path2D(),B=new Path2D(),Y=[1012,1052,1100,1158,1228,1312,1412,1530];for(const y of Y){L.moveTo(X0,y);L.lineTo(X1,y)}for(let i=-15;i<=15;i++){L.moveTo(540+i*74,1012);L.lineTo(540+i*74*1.56,1530)}for(let r=0;r<7;r++)for(let i=-15;i<15;i++)if((i+r)&1){const a=Y[r],b=Y[r+1],k=y=>1+(y-1012)*.00108;A.moveTo(540+i*74*k(a),a);A.lineTo(540+(i+1)*74*k(a),a);A.lineTo(540+(i+1)*74*k(b),b);A.lineTo(540+i*74*k(b),b);A.closePath()}fill(A,c('#CF7D56'));ink(L,4,c('#B9673F'));
  for(let r=1;r<7;r++)for(let i=-15;i<=15;i++){const y=Y[r],x=540+i*74*(1+(y-1012)*.00108),q=9+r*1.6;B.moveTo(x-q*1.7,y);B.lineTo(x,y-q);B.lineTo(x+q*1.7,y);B.lineTo(x,y+q);B.closePath()}fill(B,c('#F5F3EA'));for(let r=1;r<7;r++)for(let i=-15;i<=15;i++)dia(540+i*74*(1+(Y[r]-1012)*.00108),Y[r],5+r,(i+r)%2?c(COB):c(ALB),1.7)}
 line([[X0,1014],[X1,1014]],6);grain(X0,1012,XW,520,.06);snowGround(c,1028,62);
 // sunlight on the floor
 if(c.dry&&!c.night){ctx.globalAlpha=c.day?.2:.17;fill(poly(c.eve?[[-200,1060],[500,1060],[260,1530],[-480,1530]]:[[600,1060],[1300,1060],[1560,1200],[1560,1530],[900,1530]],1,0),c.eve?'#FFC08A':'#FFF3B8');ctx.globalAlpha=1}
 // the long cane with a tin for the top pots, rush chair, big jars
 line([[1008,1086],[1046,640],[1062,300]],9);line([[1008,1086],[1046,640],[1062,300]],5,c('#D9B45C'));for(const y of[470,640,800,940])line([[1022+(940-y)*.054,y],[1036+(940-y)*.054,y]],3,c('#A8803A'));at(1062,300,()=>{shape(poly([[-20,-44],[24,-40],[20,2],[-20,0]],1,0),c('#C9D4DC'),5,2,-2);R(-18,-28,38,14,c(C.tom))},1,.1);
 pot(c,-20,1090,190,210,'#C8613E',(w,h)=>{line([[-w*.44,-h*.5],[0,-h*.44],[w*.44,-h*.5]],6,c('#A84E30'));at(0,-h,()=>{for(const q of[[-86,-150,-.7],[86,-160,.7],[-50,-230,-.35],[56,-240,.35],[0,-280,0],[-110,-70,-1.1],[112,-80,1.1]]){line([[0,0],[q[0]*.4,q[1]*.5],[q[0],q[1]]],7,c('#2F7A58'));at(q[0],q[1],()=>{shape(blob([[0,54],[-34,14],[-26,-36],[0,-70],[26,-36],[34,14]],1,0),c(LEAF),5);line([[0,40],[0,-44]],4,c('#1F6B4A'))},1,q[2])}})});
 pot(c,430,1052,88,84,COB,(w,h)=>{geranio(c,0,-h+4,1.3,C.pink,21)});pot(c,102,1112,96,88,COB,(w,h)=>{for(const k of[-26,0,26])dot(k,-h*.42,6,c(C.cream));geranio(c,0,-h+4,1.5,C.tom,22)});
 pot(c,1118,1098,170,170,COB,(w,h)=>{for(let i=-2;i<3;i++)dia(i*30,-h*.46,13,c(i%2?C.yel:C.cream));geranio(c,-30,-h+4,1.8,C.tom,23);geranio(c,40,-h+6,1.6,C.pink,24)});pot(c,-200,1086,130,120,COB,(w,h)=>{geranio(c,0,-h+4,2,C.tom,25)});pot(c,1330,1090,150,140,'#C8613E',(w,h)=>{geranio(c,0,-h+4,2.2,C.pink,26)});
 at(-360,1096,()=>{for(const q of[[-64,-4],[52,-4]])line([[q[0],0],[q[0],q[1]-(q[0]<0?300:130)]],10);line([[-64,-292],[-64,-280]],14,c(COB));for(const x of[-64,-10,52])line([[x,-4],[x,-130]],8,c(COB));for(const y of[-280,-226])shape(rr(-70,y,34,16,4),c(COB),4);shape(poly([[-76,-140],[64,-140],[56,-118],[-68,-118]],1,0),c('#E3C27A'),5)});
 // big jar on the right of the arch: see who is behind
 puddle(c,330,1270,150,66);puddle(c,800,1300,170,67)},
live(o){const c=light(o,'patio',PT);sunLive(c,640,172,46);
 // canary: owns the cage from the outside
 {const h=Math.max(0,Math.sin(T*1.1))>.93?Math.abs(Math.sin(T*9))*16:0,s=Math.sin(T*.7)>0?1:-1,sg=!c.night&&T%5<1.6;at(906,180-h,()=>{ctx.scale(s,1);line([[-4,0],[-4,6]],3);line([[5,0],[5,6]],3);shape(blob([[-34,-14],[-14,-22],[2,-40],[20,-38],[26,-22],[14,-2],[-8,0]],1,0),warm(c,C.yel,.35),4,2,-2);fill(blob([[-14,-16],[4,-20],[2,-6],[-10,-6]],1,0),warm(c,C.cheese,.4));dot(14,-29,2.8,C.ink);const b=sg?Math.abs(Math.sin(T*16))*5:0;fill(poly([[24,-32-b*.4],[36,-28-b],[24,-26]],1,0),c(C.tom));if(b)fill(poly([[24,-28],[34,-24+b],[23,-23]],1,0),c(C.tom))});
  if(sg)for(let i=0;i<2;i++){const u=(T%5)/1.6-i*.35;if(u>0&&u<1){ctx.globalAlpha=1-u;at(906+s*(48+u*30+i*12),140-u*44,()=>{fill(ell(0,0,8,6,1,0),C.ink);line([[7,-1],[7,-26],[17,-20]],4)});ctx.globalAlpha=1}}}
 // the cat behind the jar: tail, and from time to time two ears and an opinion
 {const w=Math.sin(T*2.1),v=Math.sin(T*2.1-.9),f=c.night?'#1B2242':c('#343A50'),d=c('#4A5068'),tl=curve([[618,1030],[604,970],[612+w*8,910],[594+w*14,862],[618+v*24,822]],0,0);ink(tl,28,c.night?'#8E9CCB':C.ink);ink(tl,18,f);ink(curve([[594+w*14,862],[599+(w*14+v*24)/2,843],[618+v*24,822]],0,0),18,c(C.cream));
  const u=T%8,k=u<3?EZ.s(cl(u/.4))*EZ.s(cl((3-u)/.25)):0;if(k>0)at(658,952+(1-k)*62,()=>{shape(blob([[-34,20],[-36,-18],[-32,-52],[-16,-36],[16,-36],[32,-52],[36,-18],[34,20]],1,0),f,5,2,-2);for(const q of[-24,24])fill(poly([[q-6,-32],[q+(q<0?-4:4),-44],[q+6,-34]],1,0),c(C.pink));const b=blinkAt(T,31)>.4,l=T%8>1.6?-5:4;for(const s of[-1,1]){if(b)line([[s*14-6,-10],[s*14+6,-10]],4,d);else{fill(ell(s*14,-10,9.5,9.5,1,0),'#FFE36A');fill(ell(s*14+l*.7,-10,3.4,6.5,1,0),C.ink)}}});
  pot(c,644,1066,120,132,COB,(W2,h)=>{for(let i=-2;i<3;i++)dia(i*22,-h*.46,9,c(i%2?C.yel:C.cream));line([[-W2*.45,-h*.24],[0,-h*.18],[W2*.45,-h*.24]],4,c('#6E97CE'))})}
 // lantern in the arch
 {const s=Math.sin(T*1.2)*.05;G(()=>{ctx.translate(540,470);ctx.rotate(s);line([[0,30],[0,66]],4);if(c.lit){ctx.globalAlpha=.17;fill(ell(0,96,120,120,1,0),GLOW);fill(ell(0,96,72,72,1,0),GLOW);ctx.globalAlpha=1}shape(poly([[-20,76],[20,76],[14,118],[-14,118]],1,0),c.lit?'#FFF0C0':c(C.cream),4,2,-2);fill(poly([[-26,78],[26,78],[8,58],[-8,58]],1,0),C.ink)})}
 if(c.lit)garland(c,[[336,304],[440,322],[540,310],[640,322],[744,300]],11);
 // a petal falls
 if(!c.snow)for(let i=0;i<3;i++){const u=(T*.08+hash(i,41))%1,x=790+hash(i,42)*250+Math.sin(T+i*2)*36,y=110+u*1080;G(()=>{ctx.translate(x,y);ctx.rotate(Math.sin(T*1.4+i)*1.2);fill(poly([[0,-10],[9,6],[-9,6]],1,0),c('#EE8DAE'))})}
 ripples(c,[[330,1270,180],[800,1300,200],[806,1304,120]])}};

// ==================================================================== INDOORS
const N=o=>o.time==='night',E=o=>o.time==='evening',MO=o=>o.time==='morning',WET=o=>o.weather==='rain'||o.weather==='snow';
const fx=(u,y)=>540+u*(1+(y-FL)*.0012),ROW=[0,1,2,3,4,5,6,7].map(n=>FL+(1/(1-n*.06)-1)/.0012);
function tiles(c1,c2,w=150,lc){R(X0,FL,XW,Y1-FL,c1);const P=new Path2D();for(let r=0;r<7;r++)for(let q=-9;q<9;q++)if((r+q)&1){const a=ROW[r],b=ROW[r+1];P.moveTo(fx(q*w,a),a);P.lineTo(fx(q*w+w,a),a);P.lineTo(fx(q*w+w,b),b);P.lineTo(fx(q*w,b),b);P.closePath()}fill(P,c2);
 if(lc){const L=new Path2D();for(let r=1;r<8;r++){L.moveTo(X0,ROW[r]);L.lineTo(X1,ROW[r])}for(let q=-9;q<=9;q++){L.moveTo(fx(q*w,FL),FL);L.lineTo(fx(q*w,Y1),Y1)}ink(L,4,lc)}grain(X0,FL,XW,Y1-FL,.06);ln(X0,FL,X1,FL,7)}
const skirt=(c,h=36)=>{R(X0,FL-h,XW,h,c);ln(X0,FL-h,X1,FL-h,6,C.ink,91)};
/* sun lying on the wall: four panes, low and orange in the evening, long and pale in the morning */
function glow(x,y,w,h,o,k=.3){if(N(o)||WET(o))return;G(()=>{ctx.globalAlpha=E(o)?.24:MO(o)?.2:.22;const c=E(o)?'#FFB27A':MO(o)?'#FFEFD0':'#FFF3B8',a=(w-16)/2,b=(h-16)/2,q=(u,v)=>[x+u+v*k,y+v];for(const i of[0,a+16])for(const j of[0,b+16])fill(poly([q(i,j),q(i+a,j),q(i+a,j+b),q(i,j+b)],1,0),c)})}
/* the whole room takes on the colour of the hour, very lightly */
const wash=o=>{const c=E(o)?'#FF9A5C':MO(o)?'#FFE2B8':WET(o)&&!N(o)?'#7F97B4':0;if(c)G(()=>{ctx.globalAlpha=E(o)?.13:.1;R(X0,Y0,XW,1840,c)})};
/* night in a place with its own electric light: dusk outside the light cones of the lamps at xs, warm inside. Used by the `lit` places */
const lamplight=(o,xs,y,hw=80,sp=.55)=>{if(!N(o))return;const cone=x=>{const P=new Path2D();P.moveTo(x-hw,y);P.lineTo(x+hw,y);P.lineTo(x+hw+(Y1-y)*sp,Y1);P.lineTo(x-hw-(Y1-y)*sp,Y1);P.closePath();return P};
 G(()=>{ctx.globalCompositeOperation='multiply';G(()=>{for(const x of xs){const Q=new Path2D();Q.rect(X0,Y0,XW,1840);Q.addPath(cone(x));ctx.clip(Q,'evenodd')}R(X0,Y0,XW,1840,'#6674B4')});const A=new Path2D();for(const x of xs)A.addPath(cone(x));fill(A,'#F5E0B4')})};
// ---------- what is outside the window
function pal(o){const n=N(o),e=E(o),m=MO(o),r=WET(o),t=(d,m1,e1,n1)=>n?n1:e?e1:m?m1:d;return{n,e,m,r,lit:n||e,sky:r&&!n?(e?'#C79FA2':'#A9BDC9'):t('#A6D6E8','#FBDDBB','#F3A58F','#22346C'),w1:t('#FBF0D9','#FFF1DA','#FBC9AE','#4A5A96'),w2:t('#F2C878','#F6CF94','#E79A6B','#3F4C86'),w3:t('#F0AFA0','#F6BDA6','#DE8379','#46427C'),rf:t('#C8613E','#CF7350','#B0483E','#2A2A5C'),gr:t('#9CB86A','#B3BF7E','#B7924F','#1F4650'),tr:t('#5F9465','#7FA071','#7C7A4A','#17383F'),
 win:(i,j)=>n?(hash(i,j)>.45?C.yel:'#26356B'):e?(hash(i,j)>.5?'#FFE08A':'#8E6E86'):'#7FA6B8'}}
const VIEW={
 // roofs of the old town, church tower, a hill with olive trees
 pueblo(p){fill(blob([[-700,40],[-640,-150],[-380,-250],[-100,-214],[180,-268],[460,-190],[700,-120],[700,40]],1,0),p.gr);for(let i=0;i<16;i++){const x=-560+i*76+hash(i,3)*30;fill(ell(x,-176-Math.sin(i*.9)*34,17,14,i,0),p.tr)}
  R(70,-330,64,300,p.w1);fill(poly([[62,-328],[102,-384],[142,-328]],1,0),p.rf);fill(archP(102,-306,28,52),p.n?C.yel:p.w3);
  [[-420,150,150,0],[-270,196,130,1],[-140,140,150,2],[10,176,130,0],[140,130,160,1],[300,190,140,2],[440,150,170,0]].forEach(([x,h,w,k],i)=>{R(x,-h,w,h+20,[p.w1,p.w2,p.w3][k]);fill(poly([[x-8,-h+4],[x+w*.5,-h-30],[x+w+8,-h+4]],1,0),p.rf);for(const q of[.18,.58])R(x+w*q,-h+34,w*.22,38,p.win(i,q*50))})},
 // the house across the street
 front(p){for(const[x,w,c,h]of[[-420,250,p.w1,520],[-170,320,p.w2,470],[150,300,p.w3,530]]){R(x,-h,w,h+10,c);R(x-6,-h-14,w+12,18,p.rf);const n=w>300?3:2;for(let i=0;i<n;i++)for(let j=0;j<3;j++){const X=x+w*(i+.5)/n,Y=-h+44+j*160;R(X-34,Y-8,68,106,p.w1);R(X-26,Y,52,98,p.win(i+x,j));const B=new Path2D();for(let k=0;k<7;k++){B.moveTo(X-42+k*14,Y+62);B.lineTo(X-42+k*14,Y+100)}B.moveTo(X-44,Y+62);B.lineTo(X+44,Y+62);ink(B,3,p.n?'#0F1838':C.ink);if((i+j)%2)for(const q of[-26,4,28])dot(X+q,Y+60,9,p.n?'#7A3A52':C.tom)}}}};
function outside(P,x,y,w,h,o,kind){const p=pal(o);G(()=>{ctx.clip(P);R(x-4,y-4,w+8,h+8,p.sky);const s=h/460;
 if(p.n&&!p.r){fill(ell(x+w*.24,y+h*.19,30*s,30*s,200,.4),C.yel);dot(x+w*.24+13*s,y+h*.19-8*s,25*s,p.sky);for(let i=0;i<14;i++)dot(x+hash(i,81)*w,y+hash(i,82)*h*.5,1.6+hash(i,3)*1.6,'#E8E4C8')}
 else if(!p.r)fill(ell(x+w*(p.m?.74:.23),y+h*(p.e?.34:p.m?.4:.2),30*s,30*s,200,.4),p.e?C.tom:C.yel);
 if(!p.n)for(const[a,b]of[[.72,.13],[.4,.07]])fill(blob([[-60,0],[-34,-20],[-4,-28],[30,-20],[62,0],[0,6]].map(q=>[x+w*a+q[0]*s,y+h*b+q[1]*s+20*s]),a*9,.8),p.e?'#FBD3BC':p.r?'#8FA5B4':'#FDF8EE');
 ctx.translate(x+w/2,y+h);ctx.scale(s,s);VIEW[kind](p)})}
/* window: k={view,v,h (bars),frame} */
function win(x,y,w,h,o,k){const P=rr(x,y,w,h,6),c=k.frame||C.cream;outside(P,x,y,w,h,o,k.view);G(()=>{ctx.strokeStyle=c;ctx.lineWidth=26;ctx.stroke(P);ctx.lineWidth=14;ctx.save();ctx.clip(P);ctx.beginPath();for(const b of k.v||[.5]){ctx.moveTo(x+w*b,y);ctx.lineTo(x+w*b,y+h)}for(const b of k.h||[.33]){ctx.moveTo(x,y+h*b);ctx.lineTo(x+w,y+h*b)}ctx.stroke();ctx.restore();ctx.strokeStyle=C.ink;ctx.lineWidth=5;ctx.stroke(rr(x-12,y-15,w+26,h+26,6))});
 if(k.sill!==0)quad([[x-30,y+h+12],[x+w+30,y+h+12],[x+w+22,y+h+38],[x-22,y+h+38]],c,6,203)}
/* rain running down behind the glass */
function wetGlass(o,x,y,w,h){if(!WET(o))return;G(()=>{ctx.beginPath();ctx.rect(x+13,y+13,w-26,h-24);ctx.clip();const A=new Path2D();for(let i=0;i<18;i++){const u=(T*(o.weather==='snow'?.12:1)*(.8+hash(i,1)*.5)+hash(i,2))%1,X=x+hash(i,3)*(w+40)-u*20,Y=y+u*(h+60)-50;if(o.weather==='snow'){A.moveTo(X+5,Y);A.arc(X,Y,4+hash(i,4)*3,0,TAU)}else{A.moveTo(X,Y);A.lineTo(X-7,Y+32)}}o.weather==='snow'?fill(A,'#FFFFFF'):ink(A,3.5,'#EAF5F4')})}
// ---------- furniture
function pendant(x,o,k,c,len=236,s=1){const n=N(o)||E(o),hot=n?'#FFF3B8':C.cream;G(()=>{ctx.translate(x,-260);ctx.rotate(Math.sin(T*1.1+x)*.018);ln(0,-70,0,len,6);ctx.translate(0,len+4);if(s!==1)ctx.scale(s,s);if(n){ctx.globalAlpha=.13;fill(ell(0,96,150,110,1,0),GLOW);ctx.globalAlpha=1}
 if(k==='cone'){shape(blob([[-20,0],[-70,46],[-112,96],[0,110],[112,96],[70,46],[20,0]],213,.6),c,6);fill(ell(0,104,36,14,214,.4),hot)}
 else if(k==='tin'){shape(blob([[-26,0],[-84,34],[-96,74],[0,84],[96,74],[84,34],[26,0]],213,.6),c,6);shape(blob([[-34,80],[-26,104],[0,114],[26,104],[34,80],[0,86]],215,.4),hot,5)}
 else{shape(blob([[-34,0],[-72,30],[-82,86],[0,96],[82,86],[72,30],[34,0]],213,.6),c,6);const F=new Path2D();for(let i=-7;i<=7;i++){F.moveTo(i*11,i%2?92:94);F.lineTo(i*11,112)}ink(F,4,C.crust);for(const q of[-44,-15,15,44])ln(q*.55,8,q,84,4,mix(c,C.ink,.15));if(n)fill(ell(0,98,40,8,1,0),hot)}})}
const shelf=(x,y,w,c=C.wood)=>{for(const q of[x+44,x+w-64])quad([[q,y+26],[q+20,y+26],[q+4,y+64]],c,5);box(x,y,w,26,c,6)};
const garlic=(x,y,n)=>{ln(x,y-24,x,y+n*30,5,C.wood);for(let i=0;i<n;i++)shape(ell(x+(i%2?11:-11),y+8+i*30,20,18,i+x,.8),i%2?C.cream:'#F0D3A4',5)};
function dial(x,y,r,c=C.cream){shape(ell(x,y,r,r,30),c,7);for(let k=0;k<12;k++){const a=k/12*TAU;ln(x+Math.cos(a)*r*.72,y+Math.sin(a)*r*.72,x+Math.cos(a)*r*.82,y+Math.sin(a)*r*.82,k%3?3:6)}}
const mins=o=>N(o)?23*60+41:E(o)?20*60+22:MO(o)?8*60+10:14*60+5;
function clockHands(x,y,r,o){const m=mins(o)+T/10,a=m/720*TAU-TAU/4,b=m/60*TAU-TAU/4,s=Math.floor(T)/60*TAU;const h=(q,l,w,c)=>{ctx.beginPath();ctx.moveTo(x-Math.cos(q)*l*.14,y-Math.sin(q)*l*.14);ctx.lineTo(x+Math.cos(q)*l,y+Math.sin(q)*l);ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()};ctx.save();ctx.lineCap='round';h(a,r*.42,r*.12,C.ink);h(b,r*.64,r*.085,C.ink);h(s,r*.66,3,C.tom);ctx.restore();dot(x,y,r*.08,C.ink)}
const steam=(l,c='#FFFFFF',a=.7)=>{const P=new Path2D();l.forEach(([x,y,h],i)=>{P.moveTo(x,y);P.bezierCurveTo(x+Math.sin(T*2+i)*16,y-h*.3,x-Math.sin(T*1.7+i)*14,y-h*.7,x+Math.sin(T*1.4+i)*10,y-h)});ctx.globalAlpha=a;ink(P,5,c);ctx.globalAlpha=1};

// ==================================================================== BARTAPAS: hams above, napkins below
{const g=[84,134,214,290],TV=[886,112,152,106];
const bottle=(x,y,h,c,l,k=0)=>{const w=k===1?34:28;shape(blob(k===1?[[-w/2,0],[-w/2,-h*.5],[-w*.3,-h*.62],[-6,-h*.7],[-6,-h],[6,-h],[6,-h*.7],[w*.3,-h*.62],[w/2,-h*.5],[w/2,0]].map(q=>[x+q[0],y+q[1]]):[[-w/2,0],[-w/2,-h*.6],[-5,-h*.76],[-5,-h],[5,-h],[5,-h*.76],[w/2,-h*.6],[w/2,0]].map(q=>[x+q[0],y+q[1]]),x,.3),c,4,2,-2);R(x-w/2+2,y-h*.46,w-3,h*.26,l);R(x-6,y-h-4,12,9,k===2?C.yel:C.tomD)};
const stool=(x,y)=>at(x,y,()=>{fill(ell(4,2,66,9,1,0),'rgba(27,33,56,.18)');for(const q of[-1,1])ln(q*30,-292,q*52,0,11,C.wood);ln(-14,-292,-20,-12,9,'#7E3D20');ln(14,-292,20,-12,9,'#7E3D20');ln(-45,-96,45,-96,8,C.wood);ln(-39,-180,39,-180,7,C.wood);shape(rr(-62,-318,124,34,15),C.tom,6);ln(-46,-306,10,-306,4,'#F47C5E')});
SETS.bartapas={floor:1180,lit:true,
bg(o){const w='#71833F',w2='#7D8F4B';R(X0,Y0,XW,1400,w);
 for(let r=0;r<11;r++)for(let q=0;q<20;q++)at(X0+q*108+(r%2)*54,Y0+20+r*92,()=>{if((q+r)%2)for(let k=0;k<4;k++){ctx.rotate(Math.PI/2);fill(ell(0,-13,5,9,k,.3),w2)}else dia(0,0,9,w2,.8)});
 // ceiling and the beam where everything hangs
 R(X0,Y0,XW,340,'#54301F');for(let x=X0;x<X1;x+=120)ln(x,Y0,x,20,5,'#3F2216');box(X0-10,26,XW+20,62,'#7E3D20',6,5);for(let i=0;i<14;i++)ln(X0+i*150,48+hash(i,3)*20,X0+i*150+90,50+hash(i,4)*20,4,'#5E2D18');
 // tiles
 azulejo(X0,640,XW,376,{s:72,bg:'#F4EEDC',a:'#8FAACB',b:'#EBC873',g:'#DDD6C2'});R(X0,596,XW,46,COB);for(let x=X0+26,i=0;x<X1;x+=52,i++){dia(x,619,17,i%2?C.yel:C.cream);dia(x,619,8,i%2?C.tom:COBD)}ln(X0,594,X1,594,6);ln(X0,642,X1,642,5);skirt(COB,30);
 glow(380,690,210,250,o);
 win(...g,o,{view:'front',v:[.5],h:[.3],frame:'#B5622F'});
 // hams with their little drip cups, garlic, a string of peppers
 ln(300,98,790,98,8);for(const[x,s,i]of[[352,.94,0],[432,.86,1],[652,.94,2],[734,.8,3]]){ham(x,116,s);fill(poly([[x-20,116+190*s],[x+16,116+190*s],[x-2,116+190*s+24]],1,0),C.cream);ink(poly([[x-20,116+190*s],[x+16,116+190*s],[x-2,116+190*s+24]],1,0),4);ln(x-20,116+190*s,x-26,100+150*s,2.5);ln(x+16,116+190*s,x+32,100+150*s,2.5)}
 garlic(490,124,4);ln(592,92,592,212,4);for(let i=0;i<8;i++)shape(blob([[0,0],[i%2?20:-20,6],[i%2?30:-30,26],[i%2?14:-14,16]].map(q=>[592+q[0],122+i*13+q[1]]),i,.3),i%3?C.tom:C.tomD,4,1,-1);
 // blackboard
 at(540,466,()=>{ln(-60,-150,0,-196,4);ln(60,-150,0,-196,4);dot(0,-196,6,C.ink);box(-146,-150,292,272,C.wood,7,3);box(-128,-132,256,236,'#25332F',5,4);txt('TAPAS',0,-84,44,C.yel);ink(curve([[-84,-70],[0,-64],[84,-70]],1,.6),4,C.pink);[['TORTILLA','3 €'],['CROQUETAS','6 €'],['CAFÉ','1,30 €']].forEach(([a,b],i)=>{const y=-28+i*46;txt(a,-120,y,28,C.cream,HAND,'left');txt(b,120,y,30,C.pink,HAND,'right')})},1,-.012);
 // a promise in tiles, bottles, television on its bracket
 at(822,166,()=>{shape(rr(-50,-46,102,92,4),'#FFFFFF',5);ink(rr(-43,-39,88,78,2),3,COB);txt('HOY NO',1,-15,18,COBD,'800 {}px Sh');txt('SE FÍA',1,6,18,COBD,'800 {}px Sh');txt('mañana sí',1,27,14,C.tomD,HAND)});
 shelf(700,372,370);[[724,86,'#2E6B4F',C.cream,0],[760,98,'#6A2130',C.cream,0],[798,74,C.crust,C.yel,1],[834,92,'#2E6B4F',C.tom,0],[868,80,'#E9D9A8',C.tealL,1],[904,98,'#6A2130',C.yel,2],[942,76,C.tealL,C.cream,1],[978,94,'#2E6B4F',C.cream,0],[1016,84,C.yel,C.tomD,1],[1048,96,'#6A2130',C.cream,0]].forEach(q=>bottle(q[0],370,...q.slice(1)));
 ln(962,90,962,112,10);box(TV[0]-14,TV[1]-12,TV[2]+28,TV[3]+30,C.ink,0,3);R(TV[0]-10,TV[1]-9,TV[2]+20,4,'#3A4260');dot(TV[0]+TV[2],TV[1]+TV[3]+9,4,C.tom);
 // counter with a brass rail
 box(690,728,900,296,'#A8562C',7);for(let x=712;x<X1;x+=136)ink(rr(x,770,112,196,6),5,'#84401F');ln(700,990,X1,990,10,C.ink);ln(700,989,X1,989,5,C.yel);box(668,700,910,34,'#D08A4A',6);ln(690,712,X1,712,4,'#E9B06C');
 // on the counter: napkins, taps, glass case with tortilla, coffee machine
 at(716,700,()=>{box(-26,-52,54,52,C.blueL,5,2);R(-16,-40,34,28,C.tom);fill(poly([[-18,-52],[0,-70],[20,-52]],1,0),'#FFFFFF');ink(poly([[-18,-52],[0,-70],[20,-52]],1,0),4)});
 at(1012,700,()=>{shape(rr(-13,-128,26,128,8),C.yel,5);shape(rr(-44,-142,88,30,12),C.yel,5);for(const q of[-26,26]){ln(q,-142,q,-176,7);shape(rr(q-10,-206,20,36,6),q<0?C.tom:C.tealL,4);ln(q,-112,q,-96,8)}});
 at(1220,700,()=>{ctx.globalAlpha=.35;fill(rr(-140,-150,280,150,12),'#E8F6F2');ctx.globalAlpha=1;for(const y of[-74])R(-138,y,276,6,C.blueL);const plt=(x,y)=>shape(ell(x,y,50,8,1,0),C.cream,4,1,-1);plt(-74,-82);shape(blob([[-114,-86],[-112,-108],[-74,-116],[-36,-108],[-34,-86]],1,.3),C.cheese,4,1,-1);fill(poly([[-74,-86],[-40,-88],[-50,-112]],1,0),'#F9E7A8');plt(64,-82);for(let i=0;i<6;i++)shape(ell(30+i*13+(i>3?-40:0),i>3?-104:-92,11,8,i,0),C.crust,3,1,-1);plt(-70,-8);for(let i=0;i<5;i++)shape(ell(-104+i*17,-17,9,9,i,0),C.tom,3,1,-1);plt(66,-8);for(let i=0;i<5;i++)shape(ell(34+i*16,-17,10,8,1,0),'#8FA83C',3,1,-1);ink(rr(-140,-150,280,150,12),6);ln(-110,-134,-60,-134,5,'#FFFFFF')});
 at(1440,700,()=>{box(-80,-170,170,170,C.tom,6,2);box(-58,-84,126,68,C.ink,0,3);box(-66,-190,142,22,C.cream,5);for(const q of[-32,0,32])dot(q+4,-128,11,q?C.cream:C.yel);for(const q of[-30,26])quad([[q-16,-42],[q+16,-42],[q+11,-18],[q-11,-18]],C.cream,4,q+8)});
 tiles('#EFE4C6','#C9C79C',150,'#BFB88E');
 // the famous floor: napkins, toothpicks, olive stones
 {const S=new Path2D(),O=new Path2D();for(let i=0;i<14;i++){const l=i<5,x=l?-260+hash(i,6)*340:930+hash(i,6)*560,y=1062+hash(i,7)*(l?60:90);if(i%3)at(x,y,()=>{shape(blob([[-20,2],[-12,-13],[2,-8],[14,-16],[22,0],[6,7]],i,2),'#FFFFFF',3,1,-1);if(i%2)R(-4,-4,9,4,C.tom)});else{S.moveTo(x,y);S.lineTo(x+22,y-6)}O.moveTo(x+44,y+12);O.ellipse(x+40,y+12,5,3.5,0,0,7)}ink(S,3.5,'#C98B4A');fill(O,'#6E5A3A')}
 // barrel table, slot machine by the door
 stool(1024,1112);stool(1180,1118);stool(1336,1114);
 at(-6,1128,()=>{fill(ell(6,2,104,12,1,0),'rgba(27,33,56,.18)');shape(blob([[-74,0],[-96,-90],[-96,-170],[-78,-258],[78,-258],[96,-170],[96,-90],[74,0],[0,6]],7,.6),'#B5622F',7);for(const q of[-44,0,44])ink(curve([[q*.9,-252],[q*1.3,-130],[q*.85,-4]],1,0),4,'#8A4523');for(const y of[-214,-52])ink(curve([[-90,y],[0,y+9],[90,y]],1,0),15,C.ink);for(const y of[-214,-52])ink(curve([[-88,y-1],[0,y+8],[88,y-1]],1,0),8,C.blueL);shape(ell(0,-262,104,18,1,.4),'#D08A4A',6);
  at(46,-268,()=>{shape(poly([[-20,-70],[20,-70],[15,0],[-15,0]],1,0),'#FFFFFF',4,2,-2);fill(poly([[-17,-52],[17,-52],[13,-4],[-13,-4]],1,0),C.cheese);fill(rr(-20,-72,40,20,8),'#FFFFFF');ink(poly([[-20,-70],[20,-70],[15,0],[-15,0]],1,0),4)});at(-30,-266,()=>{shape(ell(0,0,50,9,1,0),C.cream,4,2,-2);for(const q of[-24,4]){shape(rr(q-6,-22,38,20,5),C.crust,4,1,-1);fill(blob([[q-8,-22],[q+4,-34],[q+26,-34],[q+34,-22]],1,0),q<0?C.tom:C.cheese);ln(q+13,-28,q+15,-58,3,'#8A4523');dot(q+15,-58,4,C.tealL)}})});
 at(-330,1080,()=>{shape(rr(-110,-560,220,560,22),C.maroon,7);shape(rr(-92,-536,184,70,14),C.yel,5);txt('PREMIO',0,-489,30,C.tomD);box(-84,-430,168,120,C.cream,5,3);box(-92,-280,184,40,C.tom,5,4);box(-60,-150,120,80,C.ink,0,5)});
 wash(o);lamplight(o,[-90,540,1180],-20)},
live(o){wetGlass(o,...g);
 pendant(540,o,'tin',C.tom,206,.86);pendant(-90,o,'tin',C.yel,210);pendant(1180,o,'tin',C.yel,210);
 // the match: somebody always almost scores
 {const[x,y,w,h]=TV,u=T%14;G(()=>{ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();R(x,y,w,h,'#4FA35F');for(let i=0;i<4;i+=2)R(x+i*w/4,y,w/4,h,'#5BB06B');if(u>11.4){R(x,y,w,h,Math.floor(T*6)%2?C.tom:C.yel);txt('¡UY!',x+w/2,y+h/2+18,48,C.cream);return}ink(ell(x+w/2,y+h*.56,22,15,1,0),3,'#EAF7E4');ln(x+w/2,y+16,x+w/2,y+h,3,'#EAF7E4');ink(rr(x+w-24,y+34,40,52,1),3,'#EAF7E4');
  const bx=x+w*(.5+.42*Math.sin(T*.9)*Math.cos(T*.23)),by=y+h*(.58+.28*Math.sin(T*1.3));for(let i=0;i<6;i++){const a=x+w*(.14+.72*hash(i,8))+(bx-x-w/2)*.35+Math.sin(T*2+i)*6,b=y+h*(.3+.58*hash(i,9))+Math.cos(T*1.7+i*2)*6;fill(ell(a,b,5,8,1,0),i%2?C.cream:C.tom);dot(a,b-9,3.6,'#8A4A2E')}dot(bx,by,3.6,'#FFFFFF');R(x,y,64,16,C.ink);txt('0 - 0',x+32,y+13,13,C.cream,'800 {}px Sh')});ink(rr(x,y,w,h,3),3)}
 // slot machine lights
 {const L=new Path2D(),M=new Path2D();for(let i=0;i<10;i++){const P=(i+Math.floor(T*4))%3?L:M,X=-420+i*20,Y=622;P.moveTo(X+6,Y);P.arc(X,Y,6,0,7)}fill(L,'#7A3B2A');fill(M,'#FFF3B8');const k=[C.tom,C.yel,C.tealL];for(let i=0;i<3;i++){const s=Math.floor(T*(T%8<3?9:0)+i*1.7+Math.floor(T/8)*2)%3;dot(-384+i*54,710,19,k[s]);ink(ell(-384+i*54,710,19,19,1,0),4)}}
 steam([[1410,506,46],[1444,506,54]],'#F2E6D0')}}}

// ==================================================================== MARKET_ES: the covered market
{const ST='#3E7478',STD='#2C585E',COL=[-650,-310,30,370,710,1050,1390,1730];
const tag=(x,y,s,r=0,w=0)=>at(x,y,()=>{ln(0,0,0,26,4);w=w||s.length*10.5+20;shape(rr(-w/2,-34,w,36,3),'#FFFFFF',4,2,-2);txt(s,0,-9,21,C.tomD,'800 {}px Sh')},1,r);
/* heap of round fruit in a tilted crate; x = middle */
const crate=(x,y,w,r,col,d,k=2)=>{const n=Math.floor(w/(r*1.72));for(let j=k;j>=0;j--){const m=n-j;for(let i=0;i<m;i++){const px=x+(i-(m-1)/2)*r*1.74,py=y-r*.5-j*r*1.15;shape(ell(px,py,r,r*.96,i+j*9,.2),col,4,1,-1);if(d)d(px,py)}}quad([[x-w/2,y-8],[x+w/2,y-8],[x+w/2-8,y+52],[x-w/2+8,y+52]],'#D08A4A',5,x);ln(x-w/2+10,y+22,x+w/2-10,y+22,4,'#9C5F30')};
const leaf=(x,y)=>{fill(poly([[x-9,y-15],[x,y-10],[x+9,y-15],[x+2,y-5],[x-2,y-5]],1,0),LEAF)},stalk=(x,y)=>line([[x,y-14],[x+4,y-22]],3);
/* fish on the ice: x = middle, looks to the left; e = live eye drawn elsewhere */
const fish=(x,y,s,c1,c2,r=0)=>at(x,y,()=>{shape(poly([[66,-4],[104,-34],[96,-2],[106,28],[66,6]],1,.4),c2,5,2,-2);shape(poly([[-6,-26],[20,-46],[42,-22]],2,.4),c2,4,2,-2);shape(blob([[-88,2],[-56,-24],[-4,-31],[44,-19],[74,-2],[44,18],[-6,26],[-56,20]],1,.6),c1,5,2,-2);ink(curve([[-46,-20],[-36,0],[-46,18]],1,0),4,c2);for(const q of[-14,8,30])ink(curve([[q,-10],[q+7,0],[q,10]],1,0),3.5,c2);ln(-86,6,-70,8,4);fill(ell(-62,-5,9.5,9.5,1,0),'#FFFFFF');ink(ell(-62,-5,9.5,9.5,1,0),3)},s,r);
const EYES=[[470,862,1,-.03],[622,846,1,.05],[548,908,.92,0]];
const stall=(x,name,c,a,b,back)=>{const L=x-160,W=320;R(L,366,W,480,back);for(let y=446;y<800;y+=96)R(L,y,W,4,mix(back,C.ink,.09));
 // striped valance under the name board
 {const n=8,w=W/n;for(let i=0;i<n;i++){const P=new Path2D();P.moveTo(L+i*w,360);P.lineTo(L+i*w+w,360);P.lineTo(L+i*w+w,394);P.arc(L+i*w+w/2,394,w/2,0,Math.PI);P.closePath();shape(P,i%2?a:b,4,2,-2)}}
 shape(rr(L-6,286,W+12,82,6),c,7);ink(rr(L+5,297,W-10,60,3),3,C.cream);txt(name,x,343,43,C.cream)};
SETS.market_es={floor:1180,lit:true,
bg(o){const wl='#F1E1C2';R(X0,Y0,XW,1400,wl);
 // big fan window under the iron roof
 for(let x=X0;x<X1;x+=68)ln(x,Y0,x+6,120,3,'#E3CFA8');
 {const W=new Path2D();W.moveTo(120,276);W.lineTo(120,150);W.bezierCurveTo(200,-120,880,-120,960,150);W.lineTo(960,276);W.closePath();fill(W,pal(o).sky);outside(W,120,24,840,322,o,'pueblo');if(N(o)&&!WET(o))for(let i=0;i<9;i++){const x=300+hash(i,71)*480;dot(x,-28+hash(i,72)*50,2,'#E8E4C8')}ink(W,20,ST);G(()=>{ctx.clip(W);const B=new Path2D();for(let i=1;i<8;i++){B.moveTo(120+i*105,-100);B.lineTo(120+i*105,280)}B.moveTo(120,160);B.lineTo(960,160);B.moveTo(120,44);B.lineTo(960,44);ink(B,9,ST)});G(()=>{ctx.translate(3,-3);ink(W,5)})}
 for(const x of[-250,1330]){const w=[x-140,40,280,210];outside(rr(...w,4),...w,o,'pueblo');ink(rr(...w,4),16,ST);G(()=>{for(const q of[1,2])ln(w[0]+q*93,44,w[0]+q*93,246,8,ST)});ink(rr(w[0]-9,31,298,228,5),5)}
 // iron girders
 {const B=new Path2D();for(let x=X0-20;x<X1;x+=80){B.moveTo(x,-240);B.lineTo(x+40,-176);B.lineTo(x+80,-240)}R(X0,-262,XW,22,ST);R(X0,-180,XW,16,ST);ink(B,9,ST);ln(X0,-264,X1,-264,5);ln(X0,-164,X1,-164,5)}
 R(X0,262,XW,30,ST);ln(X0,262,X1,262,5);
 // stalls: back walls first, then the goods
 stall(-140,'QUESO',C.crust,C.yel,C.cream,'#F3DDA0');stall(200,'FRUTA','#3F8F5B','#6DB37A',C.cream,'#D5E3A8');stall(540,'PESCADO',COB,'#7FA6D0',C.cream,'#C4E2E2');stall(880,'JAMÓN',C.tomD,C.tom,C.cream,'#F3C6AC');stall(1220,'FLORES','#B9447A','#EE8DAE',C.cream,'#E4D3E6');stall(-480,'PAN','#8A4523',C.crust,C.cream,'#F0D7B0');stall(1560,'PAN','#8A4523',C.crust,C.cream,'#F0D7B0');
 // fruit wall: bananas, crates behind the heads
 const soft=h=>mix(h,'#D5E3A8',.42);for(const y of[560,700]){R(56,y,288,12,soft('#9C5F30'));for(let i=0;i<9;i++)fill(ell(76+i*31,y-15,15,15,i,.2),soft(y<600?(i<5?'#F08A3C':C.yel):(i<4?C.tom:'#8FB84A')))}
 for(const x of[74,328])at(x,424,()=>{ln(0,-14,0,16,4);for(const k of[-2,-1,0,1,2])shape(blob([[k*6-5,12],[k*15-11,44],[k*16-4,76],[k*16+5,73],[k*15+9,42],[k*6+5,12]],k+5,.2),C.yel,4,2,-2)});
 // ham wall
 const s2=h=>mix(h,'#F3C6AC',.28);ln(724,424,1036,424,7,s2(C.ink));for(let i=0;i<5;i++)ham(752+i*62,440,.72+(i%2)*.1,s2,4);for(let i=0;i<4;i++){const x=784+i*62;ln(x,610,x,766,3,s2(C.ink));for(const y of[640,690,740])fill(ell(x+(y%4?5:-4),y,12,25,1,0),s2(i%2?C.tom:C.tomD));}
 // price list and turn counter of the fishmonger
 shape(rr(404,434,126,176,5),'#25332F',5);ink(blob([[424,470],[444,456],[470,458],[486,470],[470,482],[444,484]],1,.6),4,C.cream);ink(poly([[486,470],[506,456],[506,484]],1,.4),4,C.cream);dot(438,468,3,C.cream);[['Sardinas','5'],['Merluza','14'],['Gambas','22'],['Pulpo','18']].forEach(([a,b],i)=>{txt(a,414,516+i*26,18,C.cream,HAND,'left');txt(b,522,516+i*26,18,C.pink,HAND,'right')});
 shape(rr(552,434,126,112,6),C.ink,5);txt('SU TURNO',615,460,18,C.cream,'800 {}px Sh');R(562,470,106,64,'#3A1620');
 // columns in front
 for(const x of COL){box(x-14,250,28,780,ST,6,x);R(x-6,300,5,690,'#5C9296');shape(poly([[x-14,300],[x-46,262],[x+46,262],[x+14,300]],x,.3),ST,5);box(x-24,980,48,56,STD,6,x+1)}
 // counters
 const front=(x,c,d)=>{box(x-158,878,316,140,c,6);for(let i=1;i<6;i++)ln(x-158+i*53,890,x-158+i*53,1010,4,d)};
 front(200,'#B5622F','#8A4523');crate(112,846,132,17,'#F08A3C',leaf);crate(256,846,150,18,C.tom,leaf);crate(118,938,146,17,C.yel);crate(272,938,146,17,'#9CC24E',stalk);tag(112,806,'1,80 €',-.05);tag(262,802,'2,50 €',.05);tag(120,904,'2 €',.04);tag(286,904,'3,10 €',-.04);
 // ice with fish: tiles, lemons, parsley
 azulejo(382,934,316,84,{s:42,bg:'#F4F6F2',a:'#7FA6D0',b:COB,g:'#D5E0E6'});ink(rr(382,934,316,84,2),6);fill(blob([[378,944],[380,838],[410,806],[470,816],[520,798],[590,812],[650,800],[694,828],[702,944]],2,.4),'#E9F5F6');{const L=new Path2D();for(let i=0;i<26;i++){const x=392+hash(i,11)*290,y=822+hash(i,12)*110;L.moveTo(x-9,y+5);L.lineTo(x,y-5);L.lineTo(x+10,y+3)}ink(L,4,'#B9D7DE')}G(()=>{ctx.translate(3,-3);ink(blob([[378,944],[380,838],[410,806],[470,816],[520,798],[590,812],[650,800],[694,828],[702,944]],2,.4),6)});
 fish(...EYES[0].slice(0,3),'#F2937E','#C9563F',EYES[0][3]);fish(...EYES[1].slice(0,3),'#9FB3C9',C.blueD,EYES[1][3]);fish(...EYES[2].slice(0,3),'#C9D4DC','#7F92AC',EYES[2][3]);for(const[x,y]of[[404,914],[664,912]]){shape(ell(x,y,17,15,x,.3),C.yel,4,2,-2);fill(ell(x,y,11,9,1,0),'#FFF0A8')}for(const[x,y]of[[432,922],[640,926]]){const P=new Path2D();for(const q of[[-9,0],[0,-7],[9,0]]){P.moveTo(x+q[0]+7,y+q[1]);P.arc(x+q[0],y+q[1],7,0,7)}fill(P,LEAF)}
 tag(424,806,'8,90 €',-.06);tag(642,786,'12 €',.04);
 // ham counter with cheeses
 front(880,'#F6E3C0','#DDBE8C');box(716,850,328,32,C.maroon,6);ctx.globalAlpha=.4;fill(rr(724,752,312,98,8),'#EAF6F4');ctx.globalAlpha=1;for(const[x,c]of[[768,C.cheese],[850,'#E9A24E'],[1000,C.cheese]]){shape(poly([[x-34,848],[x-34,812],[x+34,812],[x+34,848]],x,.4),c,5);shape(ell(x,811,34,9,x,.3),'#FFE9A6',4,2,-2)}for(let i=0;i<4;i++)shape(ell(904+i*17,838,8,14,i,.2),C.tom,4,1,-1);ink(rr(724,752,312,98,8),5);tag(848,794,'9,50 €',.03,82);tag(976,792,'24 €',-.05);
 // cheese and flower stalls at the sides
 front(-140,'#E3A94F','#B9802C');for(const[x,y,c]of[[-236,874,C.cheese],[-140,874,'#F3E3B0'],[-44,874,'#E9A24E'],[-190,828,'#F3E3B0'],[-92,828,C.cheese]]){shape(rr(x-46,y-44,92,44,9),c,5);ln(x-34,y-30,x+34,y-30,4,mix(c,C.wood,.4))}tag(-190,772,'11 €',-.04);tag(-60,772,'7,20 €',.05);
 front(1220,'#7FB58E','#5E9470');[[1100,C.tom],[1172,C.yel],[1244,C.pink],[1316,'#FFFFFF']].forEach(([x,c],i)=>{for(const q of[[-24,-92],[2,-116],[26,-90],[-8,-76],[14,-72]]){ln(x,-30+878,x+q[0],878+q[1],5,LEAF);shape(ell(x+q[0],878+q[1],17,16,i,.4),c,4,2,-2);dot(x+q[0],878+q[1],5,c===C.yel?C.crust:C.yel)}quad([[x-30,-44+878],[x+30,-44+878],[x+22,890],[x-22,890]],i%2?C.blueL:C.tealL,5,x)});tag(1210,760,'5 €');
 front(-480,'#B5622F','#8A4523');for(let i=0;i<3;i++)shape(blob([[-470+i*62,874],[-474+i*62,846],[-450+i*62,826],[-420+i*62,846],[-416+i*62,874]],i,.4),C.crust,5);
 tiles('#E9E0CC','#CBD0C6',150,'#B9BEB4');
 // wet floor in front of the fish, crates, grandmother's tartan trolley
 ctx.globalAlpha=.5;for(const q of[[520,1062,120],[600,1100,70],[430,1096,44]])fill(ell(q[0],q[1],q[2],8,1,0),'#F7FBF8');ctx.globalAlpha=1;
 at(-60,1130,()=>{for(const y of[0,-78]){box(-92,y-70,184,70,'#D08A4A',6,y+9);ln(-84,y-36,84,y-36,5,'#9C5F30')}for(let i=0;i<5;i++)shape(ell(-66+i*33,-160,20,19,i,.3),i%2?'#9CC24E':C.tom,5)});
 at(1072,1128,()=>{fill(ell(0,2,84,10,1,0),'rgba(27,33,56,.18)');line([[-40,-210],[-64,-320],[-92,-322]],8);const B=poly([[-60,-226],[62,-226],[56,-22],[-50,-22]],3,.6);
  for(const q of[[14,-306,0],[32,-318,.1]])at(q[0],-216,()=>{line([[0,0],[0,-70]],13);line([[0,0],[0,-70]],8,'#F3F6E8');for(const k of[-.5,0,.5])at(0,-66,()=>shape(blob([[-6,0],[-9,-40],[0,-64],[9,-40],[6,0]],1,0),LEAF,4,1,-1),1,k)},1,q[2]);
  shape(B,C.tomD,6);G(()=>{ctx.clip(B);for(let i=0;i<4;i++){R(-52+i*32,-230,10,210,C.maroon);R(-70,-206+i*52,140,10,C.maroon);R(-36+i*32,-230,3,210,C.yel);R(-70,-186+i*52,140,3,C.yel)}});G(()=>{ctx.translate(4,-3);ink(B,6)});shape(poly([[-66,-232],[68,-232],[64,-188],[-60,-188]],4,.5),C.maroon,5);shape(rr(-10,-202,22,24,4),C.yel,4,1,-1);for(const x of[-40,44]){shape(ell(x,-14,17,17,x,0),C.ink,0);dot(x,-14,7,C.blueL)}});
 wash(o);lamplight(o,[-480,-140,200,540,880,1220,1560],100,70,.42)},
live(o){const lx=[200,540,880];for(const x of lx)pendant(x,o,'tin',C.tealL,326,.8);for(const x of[-480,-140,1220,1560])pendant(x,o,'tin',C.tealL,326,.8);
 // whose turn is it
 {const n=47+Math.floor(T/6)%50,b=T%6<.9&&Math.floor(T*6)%2;if(!b)txt(String(n),615,522,52,'#FF6A4A','700 {}px Ru')}
 // the fish keep an eye on the paw
 {const u=T%7,k=u<2.8?EZ.s(cl(u/.35))*EZ.s(cl((2.8-u)/.25)):0,w=Math.sin(T*9)*5*k,look=k>.3?[4,-1.5]:[Math.sin(T*.6)*3,0];
  EYES.forEach(([x,y,s,r],i)=>dot(x-62*s*Math.cos(r)+look[0]*(i===0?.8:1),y-5*s-62*s*Math.sin(r)+look[1],4.4*s,C.ink));
  // somebody behind the ice has a plan
  const fc='#343A50';if(k>.02){G(()=>{ctx.beginPath();ctx.rect(470,690,130,116);ctx.clip();at(510,789+(1-k)*66,()=>{shape(blob([[-34,20],[-36,-18],[-32,-52],[-16,-36],[16,-36],[32,-52],[36,-18],[34,20]],1,0),fc,5,2,-2);for(const q of[-24,24])fill(poly([[q-6,-32],[q+(q<0?-4:4),-44],[q+6,-34]],1,0),C.pink);for(const s of[-1,1]){fill(ell(s*14,-10,9.5,9.5,1,0),'#FFE36A');fill(ell(s*14+2,-7,3.4,6.5,1,0),C.ink)}})});
   G(()=>{const P=new Path2D();P.rect(530,690,140,122);P.rect(568,690,102,200);ctx.clip(P);const d=(1-k)*70,X=590+w*.6,Y=838+w+d*.4;const A=curve([[552,808+d],[557,788+d],[576,784+d],[X,Y]],1,.3);ink(A,34);ink(A,23,fc);shape(ell(X+1,Y+2,17,16,1,.3),C.cream,5,1,-1);for(const e of[-6,1,8])ln(X+e,Y+7,X+e,Y+15,3)});
   // ice in front of its chin
   for(const q of[[488,814,.2],[522,818,-.15],[553,816,.3]])at(q[0],q[1],()=>{shape(poly([[-19,-16],[17,-18],[20,14],[-16,17]],q[0],.3),'#E9F5F6',5,2,-2);line([[-9,-6],[-1,-9]],4,'#B9D7DE')},1,q[2])}}
 // a drop from the ice
 {const u=(T*.6)%1;if(u<.55)fill(ell(470,1016+u*u*110,4,7,1,0),'#EAF7F6')}}}}

// ==================================================================== LIVINGROOM_ES: grandmother's living room
{const g=[74,122,232,340],SL=.52;// SL: how far the roller blind is down
SETS.livingroom_es={floor:1180,lamp:[540,-180],
bg(o){const w='#B9A3C9',w2='#C7B4D4',w3='#A78FBB';R(X0,Y0,XW,1400,w);
 // blobby "gotelé" paint, the pride of 1978
 {const A=new Path2D(),B=new Path2D();for(let i=0;i<520;i++){const x=X0+hash(i,1)*XW,y=Y0+hash(i,2)*1330,r=2.5+hash(i,3)*4.5,P=i%3?A:B;P.moveTo(x+r,y);P.ellipse(x,y,r*(1+hash(i,4)*.8),r,hash(i,5)*3,0,7)}fill(A,w2);fill(B,w3)}
 skirt('#7E3D20',40);glow(400,640,210,260,o);
 // window with the blind half down, geranium outside, lace half curtain
 win(...g,o,{view:'front',v:[.5],h:[]});{const[x,y,ww,h]=g,b=h*SL;R(x+8,y+6,ww-16,b,N(o)?'#C9BFA0':E(o)?'#F6C58E':'#F4E3B8');const L=new Path2D(),H=new Path2D();for(let q=y+20;q<y+b;q+=15){L.moveTo(x+8,q);L.lineTo(x+ww-8,q);for(let i=0;i<9;i++){const X=x+24+i*23;H.moveTo(X,q-6);H.lineTo(X+9,q-6)}}ink(L,3,'#C9A878');ink(H,3.5,N(o)?'#22346C':E(o)?'#FFE9A6':'#FFFFFF');R(x+8,y+b,ww-16,10,'#C9A878');ln(x+8,y+b+10,x+ww-8,y+b+10,4);ln(x+ww+30,y+12,x+ww+30,y+300,5,'#C9A878');box(x+ww+20,y+300,20,34,C.cream,4);
  ink(curve([[x-60,y-42],[x+ww+62,y-42]],208,.5),12,C.wood);for(const q of[x-64,x+ww+66])shape(ell(q,y-42,11,11,q,.3),C.wood,4);
  for(const s of[0,1])at(s?x+ww+22:x-22,y-40,()=>{if(s)ctx.scale(-1,1);const P=blob([[-20,0],[52,0],[40,150],[22,250],[30,392],[-24,396],[-22,200]],300+s,.6);ctx.globalAlpha=.94;shape(P,'#FFFDF3',5);ctx.globalAlpha=1;const D=new Path2D();for(let j=0;j<7;j++)for(let i=0;i<2;i++){const X=-6+i*22-(j>3?4:0),Y=30+j*52+(i*20);D.moveTo(X+5,Y);D.arc(X,Y,5,0,7)}ink(D,3,'#D9CBB2');ink(curve([[-20,250],[4,242],[26,248]],1,0),9,C.tealL)})}
 // family on the wall: wedding, first communion, the dog, the aunt who moved to Benidorm
 const fr=(x,y,ww,h,f,bg,d)=>{box(x-13,y-13,ww+26,h+26,f,6,x);box(x,y,ww,h,bg,4,x+3);G(()=>{ctx.beginPath();ctx.rect(x+2,y+2,ww-2,h-4);ctx.clip();ctx.translate(x+ww/2,y+h);d()})};
 const face=(x,y,r,hr,sk='#EFC09A')=>{fill(ell(x,y,r,r*1.08,x+y,.2),sk);if(hr){const P=new Path2D();P.arc(x,y-r*.15,r*1.06,Math.PI,0);P.closePath();fill(P,hr)}dot(x-r*.36,y+r*.12,r*.13,C.ink);dot(x+r*.36,y+r*.12,r*.13,C.ink);ink(curve([[x-r*.3,y+r*.5],[x,y+r*.62],[x+r*.3,y+r*.5]],1,0),2.5,C.ink)};
 {const O=ell(466,214,66,84,9,.5),I=ell(466,214,48,65,10,.5);shape(O,C.yel,6);fill(I,'#E9D9B8');G(()=>{ctx.clip(I);fill(blob([[418,300],[424,244],[444,236],[462,250],[462,300]],1,0),C.ink);fill(blob([[460,300],[466,248],[488,238],[508,250],[520,300]],1,0),'#FFFFFF');face(443,214,17,C.ink);face(485,218,16,'#5A3524');ink(curve([[486,198],[508,214],[516,262]],1,0),12,'#FFFFFF');fill(poly([[436,238],[452,238],[444,246]],1,0),C.cream)});ink(I,5);for(const a of[-1.57,0,1.57,3.14])shape(ell(466+Math.cos(a)*62,214+Math.sin(a)*80,9,9,1,0),C.yel,4,1,-1)}
 fr(566,118,96,116,C.wood,'#CFE0E8',()=>{fill(blob([[-32,10],[-28,-40],[-10,-50],[10,-50],[28,-40],[32,10]],1,0),'#FFFFFF');ln(-20,-46,0,-22,5,COB);ln(20,-46,0,-22,5,COB);face(0,-68,19,'#7E3D20');R(-20,-94,40,9,'#FFFFFF');dot(0,-16,4,C.yel)});
 fr(570,270,86,78,C.tealL,'#F6D9A0',()=>{at(0,-4,()=>{fill(blob([[-26,8],[-26,-36],[-14,-50],[14,-50],[26,-36],[26,8]],2,.3),C.crust);for(const s of[-1,1])fill(blob([[s*20,-50],[s*36,-40],[s*34,-10],[s*22,-18]],1,0),C.wood);for(const s of[-1,1])dot(s*10,-32,4,C.ink);shape(ell(0,-20,8,6,1,0),C.ink,0);shape(blob([[-5,-10],[5,-10],[5,4],[-5,4]],1,0),C.tom,3,1,-1)})});
 at(466,392,()=>{box(-88,-52,178,92,C.crust,6,2);box(-74,-39,150,66,'#FFF9E8',4,3);const X=new Path2D();for(let i=0;i<13;i++)for(const y of[-30,18]){X.moveTo(-66+i*11,y-3);X.lineTo(-60+i*11,y+3);X.moveTo(-60+i*11,y-3);X.lineTo(-66+i*11,y+3)}ink(X,2.5,C.tom);txt('HOGAR DULCE',1,-9,17,COBD,'800 {}px Sh');txt('HOGAR',1,9,17,COBD,'800 {}px Sh')});
 // glass cabinet with the treasures
 box(704,96,322,944,'#8A4523',7);quad([[692,96],[720,66],[1010,66],[1038,96]],'#A8562C',6,6);R(726,122,278,470,'#6A3A2A');box(726,122,278,470,'#8FAFB4',5,4);for(const y of[256,392,524]){R(728,y,274,12,'#C98445');ln(728,y,1002,y,4);ln(728,y+12,1002,y+12,3)}
 // top shelf: flamenco doll, bull, swan
 at(772,256,()=>{shape(blob([[-34,0],[-20,-34],[-9,-52],[9,-52],[20,-34],[36,0]],1,.3),C.tom,4,2,-2);for(const y of[-10,-24])ink(curve([[-28+(-y-10)*.6,y],[0,y+5],[29-(-y-10)*.6,y]],1,0),4,C.cream);fill(blob([[-9,-50],[-7,-68],[7,-68],[9,-50]],1,0),C.tomD);line([[7,-64],[22,-82],[12,-98]],5,'#EFC09A');line([[-7,-64],[-20,-56],[-8,-48]],5,'#EFC09A');face(0,-80,11,C.ink);dot(9,-90,5,C.tom)});
 at(864,256,()=>{shape(blob([[-44,-2],[-40,-6],[-42,-44],[-20,-56],[14,-52],[30,-66],[50,-58],[54,-38],[38,-30],[30,-24],[30,0],[20,0],[16,-20],[-22,-20],[-28,0],[-40,0]],1,.3),C.ink,0);line([[28,-64],[24,-78]],5,C.cream);line([[46,-62],[58,-74]],5,C.cream);line([[-42,-40],[-56,-26],[-54,-8]],4);dot(42,-48,3,C.tom)});
 at(958,256,()=>{shape(blob([[-34,-4],[-38,-26],[-14,-22],[10,-24],[14,-52],[6,-62],[16,-74],[28,-66],[26,-36],[22,-4]],1,.3),'#FFFFFF',4,2,-2);fill(poly([[10,-64],[-4,-58],[8,-56]],1,0),C.crust);dot(17,-64,2.4,C.ink)});
 // second shelf: best cups nobody may use, shell from the seaside
 for(const x of[760,818])at(x,392,()=>{shape(ell(0,-3,27,6,1,0),C.cream,3,1,-1);shape(poly([[-19,-36],[19,-36],[13,-6],[-13,-6]],1,.3),C.cream,4,1,-1);ink(ell(24,-24,8,8,1,0),4);dot(0,-21,6,C.pink)});at(924,392,()=>{const S=new Path2D();S.moveTo(-8,-4);for(let i=0;i<=6;i++){const a=Math.PI*(1.08+i*.14);S.quadraticCurveTo(Math.cos(a-.07)*70,-6+Math.sin(a-.07)*70,Math.cos(a+.07)*62,-6+Math.sin(a+.07)*62)}S.lineTo(8,-4);S.closePath();shape(S,C.pink,4,2,-2);for(let i=1;i<6;i++){const a=Math.PI*(1.08+i*.14);line([[0,-8],[Math.cos(a)*54,-6+Math.sin(a)*54]],2.5,'#C9705F')}shape(rr(-44,-16,90,17,3),C.cream,3,1,-1);txt('BENIDORM',1,-3,12,COBD,'800 {}px Sh')});
 for(const[x,c]of[[752,C.tealL],[790,C.yel],[828,C.tom],[866,C.blueD],[904,C.crust],[942,C.maroon],[978,C.tealL]])box(x-16,524-88+hash(x,1)*18,32,88-hash(x,1)*18,c,4,x);
 G(()=>{ctx.globalAlpha=.22;fill(poly([[740,590],[850,124],[890,124],[780,590]],1,0),'#FFFFFF');fill(poly([[800,590],[910,124],[924,124],[814,590]],1,0),'#FFFFFF')});ln(865,122,865,592,7);ln(865,122,865,592,3,'#C98445');dot(853,300,6,C.yel);dot(878,300,6,C.yel);
 for(const x of[726,870]){box(x,624,136,380,'#A8562C',5);ink(rr(x+20,650,96,328,6),4,'#7E3D20')}dot(850,810,8,C.yel);dot(882,810,8,C.yel);
 // butter biscuits? never: needles and thread. On top of the cabinet
 at(840,66,()=>{shape(rr(-54,-44,108,44,5),COB,5);shape(rr(-59,-54,118,17,5),'#6E97CE',5);fill(ell(0,-18,30,13,1,0),C.cream);txt('GALLETAS',0,-13,11,COBD,'800 {}px Sh');line([[44,-48],[70,-60],[62,-34],[82,-14]],3,C.tom)});
 // floor and rug
 R(X0,FL,XW,Y1-FL,'#B9683A');{const L=new Path2D(),D=new Path2D();for(let r=0;r<7;r++)for(let q=-13;q<13;q++){const a=ROW[r],b=ROW[r+1],w0=110;if((q+r*2)%3===0){D.moveTo(fx(q*w0,a),a);D.lineTo(fx(q*w0+w0,a),a);D.lineTo(fx(q*w0+w0,b),b);D.lineTo(fx(q*w0,b),b);D.closePath()}}for(let r=1;r<8;r++){L.moveTo(X0,ROW[r]);L.lineTo(X1,ROW[r])}for(let q=-13;q<=13;q++){L.moveTo(fx(q*110,FL),FL);L.lineTo(fx(q*110,Y1),Y1)}fill(D,'#AC5C30');ink(L,3.5,'#8E4824')}grain(X0,FL,XW,Y1-FL,.07);ln(X0,FL,X1,FL,7);
 fill(poly([[176,1112],[904,1112],[1010,1330],[70,1330]],1,0),'#4E8F8B');G(()=>{ctx.translate(4,-3);ink(poly([[176,1112],[904,1112],[1010,1330],[70,1330]],1,.6),6)});ink(poly([[206,1128],[874,1128],[960,1312],[120,1312]],1,.4),7,C.cream);ink(poly([[230,1142],[850,1142],[922,1298],[158,1298]],1,.4),4,C.yel);for(let i=0;i<9;i++)dia(222+i*79.5,1220,17,i%2?C.yel:C.cream,2);for(let i=0;i<8;i++)dia(262+i*79.5,1220,9,C.tom,2);
 {const F=new Path2D();for(let i=0;i<=11;i++)for(const s of[0,1]){const u=i/11,x=s?lerp(904,1010,u):lerp(176,70,u),y=lerp(1114,1328,u);F.moveTo(x,y);F.lineTo(x+(s?18:-18),y+5)}ink(F,4,C.cream)}
 // sofa with crochet on the left, remote control still in its plastic
 at(-126,1112,()=>{const S='#D9A03C',S2='#C48A2A';fill(ell(10,0,300,14,1,0),'rgba(27,33,56,.18)');for(const q of[-236,236])ln(q,-26,q,0,16,C.wood);shape(rr(-250,-372,500,260,44),S,7);for(const q of[-84,84])ln(q,-350,q,-190,4,S2);shape(rr(-236,-190,472,104,26),S2,6);for(const q of[-78,78])ln(q,-180,q,-100,4,'#A8741E');box(-262,-96,524,70,S,6,3);for(const s of[-1,1])shape(rr(s*262-46,-262,92,240,40),S,7);
  for(const x of[-166,0,166]){const P=[[-56,-376],[56,-376],[56,-316],[0,-262],[-56,-316]].map(q=>[q[0]+x,q[1]]);shape(poly(P,x+3,.4),'#FFFDF3',5);for(const q of[[-30,-346],[0,-346],[30,-346],[-15,-318],[15,-318],[0,-292]])ink(ell(x+q[0],q[1],9,9,1,0),3.5,'#D9CBB2')}
  shape(poly([[214,-268],[312,-268],[312,-196],[262,-166],[214,-196]],5,.4),'#FFFDF3',5);for(const q of[[238,-236],[264,-236],[290,-236],[264,-208]])ink(ell(q[0],q[1],9,9,1,0),3.5,'#D9CBB2');
  at(0,-192,()=>{shape(poly([[-50,-16],[-26,-98],[54,-80],[34,4]],2,.8),C.tom,5);for(const q of[[-14,-50],[14,-62],[10,-24]])dia(q[0],q[1],13,C.yel)});at(150,-192,()=>{ctx.rotate(-.12);shape(rr(-40,-16,80,28,8),'#E4EEF2',4,2,-2);fill(rr(-30,-11,58,18,4),C.ink);for(let i=0;i<5;i++)dot(-20+i*10,-2,3,i?C.cream:C.tom)})});
 // round table with the long cloth
 at(1236,1128,()=>{fill(ell(0,4,210,16,1,0),'rgba(27,33,56,.18)');shape(blob([[-176,-262],[-196,-120],[-204,-4],[-150,6],[-100,-6],[-46,8],[10,-6],[64,8],[116,-6],[160,6],[204,-4],[196,-120],[176,-262]],3,.7),C.tealL,7);for(const q of[-120,-60,4,66,126])ink(curve([[q*.9,-230],[q*1.06,-110],[q*1.1,-16]],1,.3),5,C.teal);
  const D=[[-182,-270],[182,-270]];for(let i=9;i>=0;i--){const x=-182+i*36.4+18.2;D.push([x+18,-214],[x,-196+(i%2)*8],[x-18,-214])}shape(poly(D,4,.3),'#FFFDF3',5);for(let i=0;i<9;i++)ink(ell(-146+i*36.4,-236,10,10,1,0),3.5,'#D9CBB2');shape(ell(0,-270,184,26,1,.4),'#FFFDF3',6);
  // coffee, polvorones, a fan
  at(-96,-276,()=>{shape(ell(0,0,36,8,1,0),C.cream,4,2,-2);shape(poly([[-22,-40],[22,-40],[15,-3],[-15,-3]],1,.3),C.cream,5);ink(ell(28,-24,9,10,1,0),5);fill(ell(0,-40,18,5,1,0),'#7A4A32')});at(10,-276,()=>{shape(ell(0,0,56,10,1,0),C.blueL,4,2,-2);for(const q of[-28,0,28])shape(rr(q-15,-22,30,20,7),q?C.pink:C.yel,4,1,-1);shape(rr(-13,-42,30,20,7),C.cream,4,1,-1)});at(112,-268,()=>{const P=new Path2D();P.moveTo(0,0);P.arc(0,0,66,-2.5,-.65);P.closePath();shape(P,C.tom,5,2,-2);for(let i=1;i<6;i++){const a=-2.5+i*.31;line([[Math.cos(a)*14,Math.sin(a)*14],[Math.cos(a)*62,Math.sin(a)*62]],3,C.tomD)}const Q=new Path2D();Q.arc(0,0,26,-2.5,-.65);ink(Q,4,C.yel)})});
 plant(-420,1100);
 // wall clock with a pendulum
 box(1096,150,108,150,'#7E3D20',6);quad([[1084,150],[1150,96],[1216,150]],'#A8562C',6,7);box(1112,300,76,190,'#7E3D20',6);R(1122,310,56,168,'#4A2A22');dial(1150,226,44);wash(o)},
live(o){wetGlass(o,g[0]+34,g[1]+g[3]*SL,g[2]-68,g[3]*(1-SL));pendant(540,o,'fringe',C.yel,226,1.02);
 clockHands(1150,226,44,o);G(()=>{ctx.beginPath();ctx.rect(1122,310,56,168);ctx.clip();ctx.translate(1150,300);ctx.rotate(Math.sin(T*3.1)*.13);ln(0,0,0,134,5,C.yel);shape(ell(0,142,17,17,1,0),C.yel,4,1,-1)});
 // the dog in the photograph is not entirely a photograph
 {const u=T%6,b=blinkAt(T,52)>.4,l=u>3.4&&u<5?3:0;for(const s of[-1,1]){dot(613+s*10,312,7,'#C9772F');b?ln(613+s*10-4,312,613+s*10+4,312,3):dot(613+s*10+l,312,4,C.ink)}if(u>2.2&&u<3.2){ctx.globalAlpha=1;shape(blob([[608,334],[618,334],[620,350],[613,356],[606,350]],1,.3),C.tom,3,1,-1)}}
 }}}
/* leafy plant in a brass pot */
function plant(x,y){at(x,y,()=>{for(const[a,b,r]of[[-96,-250,-.9],[96,-280,.9],[-70,-380,-.5],[74,-410,.5],[0,-470,0],[-110,-150,-1.2],[112,-170,1.2]]){ink(curve([[0,-90],[a*.3,(b-90)/2],[a*.8,b*.92]],a,.5),6,'#1F6B4F');at(a,b,()=>{shape(blob([[0,64],[-40,20],[-32,-40],[0,-78],[32,-40],[40,20]],a+b,.8),b%20?LEAF:'#1F6B4F',5);ink(curve([[0,50],[0,-50]],3,.4),4,C.ink)},1,r)}quad([[-62,-110],[62,-110],[46,0],[-46,0]],C.yel,6,5);box(-70,-126,140,26,C.yel,6,9)})}

// ==================================================================== KITCHEN_ES: lemon tiles, a big pan, washing in the light shaft
VIEW.shaft=p=>{const w=p.n?'#2C3A6E':p.e?'#E0B7A0':p.m?'#EFE3CC':'#DCE5E2',d=p.n?'#223060':p.e?'#C99A8A':p.m?'#D9CBB4':'#BFCFCF';R(-300,-410,600,430,w);R(-300,-416,600,12,p.rf);R(-300,-410,46,430,d);R(254,-410,46,430,d);
 for(const[x,y,i]of[[-96,-372,1],[74,-372,2],[-96,-190,3],[74,-190,4]]){R(x-44,y-8,88,112,'#FBF6E8');R(x-36,y,72,96,p.n?(i%3?C.yel:'#26356B'):p.e?(i%2?'#FFE08A':'#8E6E86'):'#8FB0BE');R(x-3,y,6,96,'#FBF6E8');if(i===2)R(x-36,y,72,44,'#C8B58C')}
 if(p.lit){const q=p.n?'#C9923E':'#D9A24F';fill(blob([[52,-276],[54,-306],[66,-314],[86,-312],[96,-300],[98,-276]],1,0),q);fill(ell(75,-326,13,14,1,0),q);fill(ell(77,-342,7,6,1,0),q)}else{fill(blob([[-122,-94],[-118,-116],[-98,-124],[-78,-114],[-74,-94]],1,0),LEAF);for(const q of[[-112,-116],[-96,-128],[-82,-114]])dot(q[0],q[1],7,C.tom)}
 ink(curve([[-10,-410],[-10,20]],1,0),15,d);for(const y of[-330,-180,-40])ink(curve([[-20,y],[0,y]],1,0),6,d)};
{const g=[428,132,232,296],pan=[[442,146,96,268],[557,146,90,268]];
SETS.kitchen_es={floor:1180,lamp:[540,-180],
bg(o){const t='#FBE7A9',t2='#F6DC8E',gr='#FFF8E2',cab='#E8795B',cabD='#C95A40';R(X0,Y0,XW,400,'#8DBFA8');R(X0,60,XW,980,t);
 for(let i=0;i<44;i++)R(X0+Math.floor(hash(i,1)*32)*64,60+Math.floor(hash(i,2)*12)*64,64,64,t2);
 // every now and then a painted tile
 for(let i=0;i<15;i++){const x=X0+64*(i*2+1)+32,y=60+64*(8+(i*5)%3)+32;at(x,y,()=>{R(-32,-32,64,64,'#FFFDF3');const k=i%3;if(k===0){for(let j=0;j<4;j++){ctx.rotate(Math.PI/2);fill(blob([[0,-3],[9,-14],[0,-25],[-9,-14]],j,.2),COB)}dot(0,0,5,C.yel)}else if(k===1){shape(ell(0,2,17,13,1,.3),C.yel,3,1,-1);fill(blob([[4,-12],[16,-22],[24,-14],[12,-8]],1,.2),LEAF)}else{fill(blob([[-20,0],[-6,-10],[10,-6],[16,0],[10,6],[-6,10]],1,.2),C.tealL);fill(poly([[12,0],[24,-9],[24,9]],1,0),C.tealL);dot(-11,-2,2.4,C.cream)}for(const a of[-1,1])for(const b of[-1,1])dia(a*32,b*32,7,COB)})}
 {const L=new Path2D();for(let x=X0;x<X1;x+=64){L.moveTo(x,60);L.lineTo(x,1010)}for(let y=60;y<1010;y+=64){L.moveTo(X0,y);L.lineTo(X1,y)}ink(L,4,gr)}R(X0,46,XW,20,C.tealL);ln(X0,46,X1,46,5);ln(X0,67,X1,67,5);
 glow(420,470,210,230,o);
 win(...g,o,{view:'shaft',v:[.5],h:[],frame:'#5FA89C'});
 // parsley in a yoghurt pot
 at(626,430,()=>{for(const q of[[-16,-48],[0,-62],[16,-46],[-6,-38],[10,-34]]){ln(0,-20,q[0],q[1],3,LEAF);shape(ell(q[0],q[1],11,10,q[0]+20,.4),'#5FAE63',3,1,-1)}quad([[-20,-30],[20,-30],[15,0],[-15,0]],C.cream,4,3);R(-15,-20,32,8,C.pink)});
 // calendar from the butcher, one day matters
 at(116,214,()=>{ln(0,-108,-26,-88,3);ln(0,-108,26,-88,3);dot(0,-108,5,C.ink);box(-58,-88,118,184,'#FFFDF3',5,2);R(-54,-84,110,74,'#8FD0D6');fill(ell(30,-62,12,12,1,0),C.yel);R(-54,-34,110,24,'#2F8C96');fill(poly([[-34,-30],[18,-30],[8,-16],[-26,-16]],1,0),C.tom);fill(poly([[-10,-32],[-10,-72],[18,-34]],1,0),'#FFFFFF');txt('AGOSTO',1,11,17,C.tomD);const D=new Path2D();for(let i=0;i<28;i++){const x=-45+(i%7)*15,y=26+Math.floor(i/7)*17;D.rect(x-3.5,y-4,7,8)}fill(D,'#8299A8');ink(ell(16,60,13,11,2,.8),4,C.tom);const K=new Path2D();for(let i=0;i<17;i++){const x=-45+(i%7)*15,y=26+Math.floor(i/7)*17;K.moveTo(x-5,y-5);K.lineTo(x+5,y+5)}ink(K,2.5,C.ink)},1,-.02);
 // shelf with the good oil
 shelf(188,346,216);at(246,346,()=>{shape(poly([[-46,0],[-46,-138],[-36,-152],[36,-152],[46,-138],[46,0]],3,.5),'#E7B93B',6);R(-42,-128,86,18,'#2F7A4C');R(-42,-22,86,16,'#2F7A4C');shape(rr(-34,-172,26,20,4),C.tomD,4);ink(curve([[-2,-154],[8,-176],[30,-176],[36,-154]],1,.3),6);fill(ell(1,-76,36,30,1,.3),'#FFF6D8');for(const q of[[-14,-84,-.5],[8,-88,.4],[0,-68,0]])at(q[0],q[1],()=>shape(ell(0,0,8,11,1,0),'#7F9A35',3,1,-1),1,q[2]);line([[-16,-96],[2,-100],[20,-96]],3,'#5E7A2C');txt('ACEITE',1,-32,15.5,C.tomD)});
 at(326,346,()=>{box(-24,-64,48,64,C.tomD,5,1);R(-20,-50,42,28,C.cream);fill(blob([[-8,-42],[2,-46],[10,-38],[4,-26],[-6,-30]],1,.2),C.tom);shape(rr(-27,-74,54,14,4),C.yel,4)});at(378,346,()=>{shape(rr(-20,-58,40,58,9),'#E4F1EC',5,3,-2);for(const q of[[-8,-14],[7,-12],[0,-28],[-7,-38],[8,-36]])fill(ell(q[0],q[1],8,8,1,0),C.cream);for(const q of[[-8,-14],[7,-12],[0,-28],[-7,-38],[8,-36]])ink(ell(q[0],q[1],8,8,1,0),2,'#C9A878');shape(rr(-17,-68,34,12,3),C.crust,4)});
 dial(364,166,42);
 // painted plates and the rail
 const dish=(x,y,r,k)=>at(x,y,()=>{shape(ell(0,0,r,r,k,.5),'#FFFDF3',6);ink(ell(0,0,r*.84,r*.84,k+2,.4),6,k===1?C.tealL:COB);const P=new Path2D();for(let i=0;i<14;i++){const a=i/14*TAU;P.moveTo(Math.cos(a)*r*.92+4,Math.sin(a)*r*.92);P.arc(Math.cos(a)*r*.92,Math.sin(a)*r*.92,3.6,0,7)}fill(P,k===1?C.tom:C.yel);
  if(k===0){fill(blob([[-34,6],[-10,-18],[18,-12],[30,2],[16,16],[-10,20]],1,.4),COB);fill(poly([[26,2],[46,-16],[44,18]],1,.4),COB);dot(-18,-2,4,'#FFFDF3');for(const q of[0,12])ink(curve([[q,-8],[q+5,2],[q,12]],1,0),3,'#FFFDF3')}
  else if(k===1){fill(blob([[-20,26],[-30,4],[-16,-8],[0,4],[8,-20],[18,-30],[28,-20],[24,6],[10,26]],1,.4),C.tom);fill(blob([[-22,14],[-44,2],[-42,-24],[-30,-12],[-16,-2]],1,.4),COB);fill(blob([[10,-28],[14,-42],[20,-34],[28,-40],[28,-26]],1,.3),C.yel);fill(poly([[28,-20],[40,-15],[28,-11]],1,0),C.yel);dot(20,-20,3,C.ink);ln(-4,26,-6,38,4,C.yel);ln(6,26,8,38,4,C.yel)}
  else for(let i=0;i<6;i++){ctx.rotate(TAU/6);fill(blob([[0,-4],[8,-16],[0,-28],[-8,-16]],i,.2),i%2?COB:C.yel)}});
 dish(744,186,56,0);dish(872,178,64,1);dish(984,212,42,2);ln(712,306,1040,306,9,C.wood);for(const[x,k]of[[740,0],[806,1],[872,2],[938,0],[1004,1]]){ln(x,308,x,k===2?330:384,7);if(k===0)shape(blob([[x-22,384],[x+22,384],[x+16,410],[x-16,410]],x,.3),C.blueL,5);else if(k===1)shape(ell(x,398,24,20,x,.3),C.blueL,5);else{box(x-20,330,40,72,C.blueL,5,x);const D=new Path2D();for(let i=0;i<12;i++){D.moveTo(x-12+(i%4)*8+2,342+Math.floor(i/4)*20);D.arc(x-12+(i%4)*8,342+Math.floor(i/4)*20,2.4,0,7)}fill(D,C.ink)}}
 // cupboards and worktop
 box(X0-10,800,XW+20,216,cab,6,3);for(const x of[-440,-300,214,704,856,1010,1160,1310,1460]){const w=x===214?176:134;ink(rr(x,822,w,164,6),6,cabD);shape(rr(x+w-26,846,11,42,5),C.cream,4,1,-1)}R(X0,1010,XW,30,'#7A3A2C');box(X0-10,768,XW+20,34,'#F4F1E6',6,4);{const S=new Path2D();for(let i=0;i<70;i++){const x=X0+hash(i,14)*XW;S.moveTo(x,778+hash(i,15)*16);S.lineTo(x+9,776+hash(i,15)*16)}ink(S,3,'#CFC9BC')}
 // gas stove with the big pan
 box(404,776,272,240,'#FFFDF6',7,5);R(410,800,262,40,'#E9E4D8');for(const x of[446,494,586,634]){shape(ell(x,820,13,13,x,.2),C.ink,0);ln(x,820,x+(x===494?8:0),810,4,C.cream)}dot(540,820,6,C.tom);box(440,856,200,112,'#3A3340',5,3);ln(446,846,634,846,8,'#B9C2CC');ln(446,846,634,846,3);G(()=>{ctx.globalAlpha=.2;fill(poly([[470,966],[540,858],[580,858],[510,966]],1,0),'#FFFFFF')});R(410,984,262,4,'#D9D2C4');
 ln(412,768,668,768,9);for(const x of[436,500,560,626])ln(x-20,764,x+20,764,7);
 // paella: rice, prawns, peppers, one lemon and no peas
 at(508,762,()=>{for(const s of[-1,1])ink(curve([[s*112,-34],[s*146,-46],[s*146,-22],[s*118,-20]],1,.4),9,C.tomD);shape(blob([[-130,-42],[130,-42],[116,-8],[60,0],[-60,0],[-116,-8]],1,.4),'#4A4652',6);shape(ell(0,-42,131,25,1,.4),'#5E5966',6);fill(ell(0,-41,118,19,1,.4),C.cheese);const P=new Path2D();for(let i=0;i<34;i++){const a=hash(i,21)*TAU,r=Math.sqrt(hash(i,22));P.moveTo(Math.cos(a)*r*108,-41+Math.sin(a)*r*15);P.lineTo(Math.cos(a)*r*108+7,-43+Math.sin(a)*r*15)}ink(P,3,'#E09A28');for(const q of[[-78,-46],[-26,-36],[34,-48],[82,-38],[2,-52]]){const A=new Path2D();A.arc(q[0],q[1],10,2.4,6.6);ink(A,12);ink(A,7,'#F08A6A')}for(const q of[[-52,-50],[56,-32],[-4,-44]])ln(q[0]-12,q[1]+2,q[0]+12,q[1]-3,7,C.tom);shape(blob([[92,-52],[106,-60],[114,-46],[98,-42]],1,.2),C.yel,3,1,-1)},.92);
 // moka pot, cruet, tomatoes, bread, sink
 at(660,760,()=>{quad([[-20,-32],[20,-32],[25,0],[-25,0]],'#C9D4DC',5,1);quad([[-24,-72],[22,-72],[16,-32],[-16,-32]],'#DDE5EA',5,2);quad([[-22,-74],[0,-88],[20,-74]],'#C9D4DC',4,3);dot(0,-90,5,C.ink);ink(curve([[22,-68],[42,-62],[38,-34]],1,.3),7)},.92);
 for(const[x,y,c]of[[244,750,C.tom],[284,748,C.tom],[264,722,'#E9633F'],[324,752,C.yel]]){shape(ell(x,y,22,20,x,.4),c,5);if(c!==C.yel)fill(poly([[x-9,y-16],[x,y-11],[x+9,y-16],[x+3,y-7],[x-3,y-7]],1,0),LEAF)}at(366,768,()=>{shape(blob([[-24,0],[-26,-34],[-8,-56],[-6,-82],[8,-82],[10,-56],[28,-34],[26,0]],1,.3),'#E4F1EC',5);fill(blob([[-20,-4],[-22,-30],[24,-30],[22,-4]],1,.3),'#C9B23C');ink(curve([[-10,-62],[-36,-66],[-44,-86]],1,.3),6);shape(ell(1,-86,9,7,1,0),C.crust,4)});
 shape(rr(760,756,190,22,8),'#C9D4DC',5);ink(curve([[860,756],[860,690],[880,664],[908,672],[912,692]],1,.3),19);ink(curve([[860,756],[860,690],[880,664],[908,672],[912,692]],1,.3),10,'#DDE5EA');ln(836,724,860,724,8,C.tom);
 // ham on its stand, the embroidered bread bag
 at(1178,768,()=>{box(-150,-16,300,16,C.wood,5,2);ln(-120,-16,-120,-112,10,C.wood);ink(curve([[-140,-118],[-120,-104],[-100,-118]],1,0),9);ln(110,-16,110,-60,10,C.wood);shape(blob([[-150,-116],[-96,-128],[-40,-150],[20,-164],[90,-140],[132,-92],[110,-52],[40,-46],[-30,-72],[-90,-104],[-146,-108]],3,.7),'#A8482F',6);fill(blob([[-20,-138],[30,-150],[84,-128],[70,-108],[10,-112]],1,.4),'#EDB878');fill(blob([[4,-134],[40,-140],[70,-124],[40,-116]],1,.3),C.tom);shape(poly([[-150,-120],[-172,-116],[-176,-104],[-150,-104]],1,.3),C.ink,0);R(-116,-126,9,20,C.cream)});
 at(1096,320,()=>{dot(0,-24,6,C.ink);ln(0,-24,-18,8,4);ln(0,-24,18,8,4);shape(blob([[-34,6],[34,6],[46,120],[40,230],[-40,230],[-46,120]],1,.7),'#FFFDF3',6);for(const y of[54,200])ink(curve([[-42,y],[0,y+4],[42,y]],1,0),6,C.tom);txt('PAN',0,138,30,C.tomD);shape(blob([[-16,8],[-22,-30],[-8,-40],[4,8]],1,.3),C.crust,5);shape(blob([[6,8],[4,-22],[18,-28],[24,8]],1,.3),C.crust,5)});
 // washing machine under the worktop, fridge with the magnets of twenty holidays
 box(34,806,164,206,'#F7F5EE',6,7);R(40,812,154,30,'#DDE3E6');for(const x of[60,82])dot(x,827,7,C.ink);R(130,820,52,14,C.ink);
 box(-420,330,280,740,'#F2EFE4',7,8);ln(-416,560,-146,560,6);for(const y of[420,620])shape(rr(-176,y,14,90,6),'#B9C2CC',4);for(const[x,y,c,r]of[[-380,400,C.tom,0],[-330,380,C.yel,1],[-280,410,C.tealL,0],[-372,470,COB,1],[-236,390,C.pink,0]])r?shape(rr(x-16,y-12,34,26,4),c,4,1,-1):shape(ell(x,y,16,16,x,.2),c,4,1,-1);at(-290,660,()=>{box(-60,-60,120,130,'#FFFFFF',4,1);ink(curve([[-30,40],[-26,0],[-34,-30],[-18,-18],[10,-18],[26,-30],[20,0],[26,40]],1,1),5,C.tealL);dot(-10,2,4,C.ink);dot(12,2,4,C.ink);ink(curve([[-6,16],[2,20],[10,16]],1,0),4,C.tom);dot(0,-58,9,C.tom)},1,.05);
 for(let i=0;i<4;i++)shape(rr(-394+i*8,288-i*34+8,170-i*16,30,6),[C.tealL,C.tom,C.yel,COB][i],5);
 // terrazzo floor
 R(X0,FL,XW,Y1-FL,'#E9DDCB');{const L=new Path2D();for(let r=1;r<8;r++){L.moveTo(X0,ROW[r]);L.lineTo(X1,ROW[r])}for(let q=-9;q<=9;q++){L.moveTo(fx(q*150,FL),FL);L.lineTo(fx(q*150,Y1),Y1)}ink(L,4,'#CDBFA8');const D=[0,1,2,3].map(()=>new Path2D());for(let i=0;i<520;i++){const x=X0+hash(i,31)*XW,v=hash(i,32),y=FL+8+v*(Y1-FL),r=2.5+v*4+hash(i,33)*4,a=hash(i,34)*3,P=D[i%4];for(let k=0;k<4;k++){const u=a+k*1.57+hash(i,k+35)*.7,X=x+Math.cos(u)*r*1.5,Y=y+Math.sin(u)*r*.8;k?P.lineTo(X,Y):P.moveTo(X,Y)}P.closePath()}['#D98A6A','#B7AC9C','#8FB0A6','#FFFDF3'].forEach((c,i)=>fill(D[i],c))}ln(X0,FL,X1,FL,7);
 // the orange gas bottle, waiting its turn
 at(1070,1132,()=>{fill(ell(6,2,74,10,1,0),'rgba(27,33,56,.18)');shape(rr(-52,-22,104,22,6),'#C96A28',5);shape(blob([[-60,-24],[-62,-130],[-40,-172],[0,-182],[40,-172],[62,-130],[60,-24],[0,-18]],2,.5),'#F08A3C',6);ink(curve([[-61,-104],[0,-98],[61,-104]],1,0),5,'#C96A28');R(-30,-84,60,34,C.cream);fill(blob([[-8,-54],[-12,-66],[0,-82],[4,-70],[12,-64],[8,-54]],1,.2),C.tom);shape(rr(-26,-212,52,36,6),'#B9C2CC',5);R(-14,-204,28,14,C.ink)});
 wash(o)},
live(o){const n=N(o);// washing on the lines of the light shaft
 G(()=>{const P=new Path2D();for(const q of pan)P.rect(...q);ctx.clip(P);const f=n?h=>mix(h,'#2A3768',.55):h=>h,s=WET(o)?2.4:1;for(const[y,I]of[[214,[[452,C.tom,0],[500,'#FFFFFF',1],[566,C.tealL,2],[590,C.yel,2],[628,COB,0]]],[318,[[470,C.yel,1],[522,C.pink,0],[572,'#FFFFFF',0],[622,C.tom,2],[640,C.tom,2]]]]){line([[420,y-5],[544,y+3],[668,y-5]],3);I.forEach(([x,c,k],i)=>at(x,y,()=>{ctx.rotate(Math.sin(T*1.6*s+i*1.3+y)*.07*s);const q=k===0?[[-16,0],[16,0],[26,16],[16,20],[15,50],[-15,50],[-16,20],[-26,16]]:k===1?[[-20,0],[20,0],[19,58],[-19,58]]:[[-6,0],[6,0],[7,26],[18,34],[14,44],[-4,42],[-7,28]];shape(poly(q,1,0),f(c),3,1,-1);if(k===1)R(-18,44,36,5,f(C.blue));for(const e of k===2?[0]:[-10,10])R(e-2,-6,4,11,C.crust)}))}
  if(WET(o)){const A=new Path2D();for(let i=0;i<14;i++){const u=(T*(.9+hash(i,1)*.5)+hash(i,2))%1,x=440+hash(i,3)*220,y=140+u*290;A.moveTo(x,y);A.lineTo(x-6,y+28)}ink(A,3,'#EAF5F4')}});
 clockHands(364,166,42,o);pendant(540,o,'cone',C.tealL,214,.92);
 // drum of the washing machine
 {shape(ell(116,924,62,62,1,.4),'#DDE3E6',6);fill(ell(116,924,46,46,1,0),'#7FB0C4');G(()=>{const P=new Path2D();P.arc(116,924,46,0,7);ctx.clip(P);ctx.translate(116,924);ctx.rotate(T%9<6?T*5:Math.sin(T*2)*.5);for(const[a,c]of[[0,C.tom],[1.5,'#FFFFFF'],[2.9,C.yel],[4.4,COB]])fill(blob([[Math.cos(a)*18-16,Math.sin(a)*18],[Math.cos(a)*24,Math.sin(a)*24-16],[Math.cos(a)*26+16,Math.sin(a)*24],[Math.cos(a)*18,Math.sin(a)*18+14]],1,0),c)});ink(ell(116,924,46,46,1,0),5);ink(curve([[86,900],[98,888],[112,884]],1,0),5,'#FFFFFF')}
 // flames, steam, tap
 {const F=new Path2D();for(let i=0;i<9;i++){const x=436+i*20,h=10+Math.abs(Math.sin(T*9+i*1.9))*7;F.moveTo(x-6,770);F.quadraticCurveTo(x-5,770-h*.6,x,770-h);F.quadraticCurveTo(x+5,770-h*.6,x+6,770);F.closePath()}fill(F,'#4F86D9')}
 steam([[462,700,70],[520,694,92],[574,702,66]],'#FFFFFF',.75);{const u=(T*.7)%1;if(u<.4)fill(ell(912,698+u*u*360,4.5,7,1,0),'#BFE3EC')}}}}
})();
