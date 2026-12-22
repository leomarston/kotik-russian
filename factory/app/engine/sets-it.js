/* Italian places. Outdoors all colours go through c(hex, far) = the light of this hour and weather, as in sets-outdoor.js; rooms follow sets-indoor.js.
   Outdoor sets carry `out:true` (rain, snow and the blue night of the player), rooms carry `lamp`. All four times of day are drawn, morning too. */
(()=>{
const TAU=6.2832,X0=-480,X1=1560,Y1=1500,GLOW='#FFD977',SNOW='#FBFDFD',SNOW2='#DCE8F0',PER='#3F8F6E',PERD='#2A6B50',COTTO='#CB6A44',LEAF='#3F8A5C',STONE='#EADFC9';
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),st=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mix=(a,b,k)=>{const p=hx(a),q=hx(b);return st(p.map((v,i)=>v+(q[i]-v)*k))};
const memo={},NO={'#FFD257':'#B2965F','#F9C440':'#957C55','#C9772F':'#7A5560','#F08A3C':'#A5645A','#F2A08C':'#94708F','#E8492F':'#8A3A4C','#FBEFD6':'#9690AE','#3F8F6E':'#2F6164','#2A6B50':'#204A55','#CB6A44':'#7C4A52','#3F8A5C':'#2D5F5C'};
/* M = mood: sky[time]=[top,low]; ov = colours that stay warm in lamp light */
function light(o,id,M){const t=o.time||'day',w=o.weather||'none',key=id+t+w;if(memo[key])return memo[key];
 const cc={},nt=M.nt||[[.28,.35,.46],[14,24,56]],ns=M.ns||['#93A7D8','#7F94C8'],et=M.et||[[.98,.79,.74],[6,8,32]],mt=M.mt||[[.94,.9,.87],[14,12,26]],ov={...(t==='night'?NO:{}),...(M.ov&&M.ov[t]||{})};
 const tone=h=>{if(ov[h])return ov[h];if(t==='night'){if(h===SNOW)return ns[0];if(h==='#EEF4F8')return mix(ns[0],ns[1],.5);if(h===SNOW2||h==='#CBDBE7'||h==='#C4D5E3')return ns[1]}
  let a=hx(h);if(w==='rain')a=a.map((v,i)=>v*.74+[126,142,154][i]*.2);const k=t==='evening'?et:t==='night'?nt:t==='morning'?mt:0;if(k)a=a.map((v,i)=>v*k[0][i]+k[1][i]);return st(a)};
 let s=M.sky[t]||M.sky.day;if(w==='rain')s=s.map((h,i)=>mix(h,t==='night'?'#28344F':t==='evening'?'#A08A9A':t==='morning'?'#B3B1BA':['#93A6B2','#AFBEC5'][i],t==='night'?.6:.72));if(w==='snow'&&t==='day')s=s.map(h=>mix(h,'#E3EDF1',.45));
 const c=(h,far=0)=>cc[h+far]||(cc[h+far]=far?mix(tone(h),s[1],far):tone(h));
 c.s=s;c.t=t;c.w=w;c.day=t==='day';c.eve=t==='evening';c.night=t==='night';c.morn=t==='morning';c.snow=w==='snow';c.rain=w==='rain';c.sun=w==='sun'||w==='none';c.lit=c.eve||c.night;
 c.I=far=>mix(c.night?'#10173A':C.ink,s[1],far*.75);return memo[key]=c}
/* things in lamp light after dark keep more of their own colour */
const warm=(c,h,k=.3,far=0)=>c.night?mix(h,'#3F2E5A',k):c(h,far);
const R=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)};
const line=(a,w,col)=>ink(curve(a,0,0),w,col);
const B=(x,y,w,h,col,k=6,id=x+y,ic)=>{const P=poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],id,.7);fill(P,col);if(k)G(()=>{ctx.translate(k>4?4:2,k>4?-3:-2);ink(P,k,ic||C.ink)})};
const Q=(p,col,k=6,id=p[0][0]+p[0][1])=>shape(poly(p,id,.6),col,k);
const dot=(x,y,r,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()};
const at=(x,y,f,s=1,r=0)=>G(()=>{ctx.translate(x,y);if(r)ctx.rotate(r);if(s!==1)ctx.scale(s,s);f()});
const text=(s,x,y,px,col,font='400 %px Dela',al='center')=>{ctx.fillStyle=col;ctx.font=font.replace('%',px);ctx.textAlign=al;ctx.textBaseline='alphabetic';ctx.fillText(s,x,y)};
const SH8='800 %px Sh',SH7='700 %px Sh';
const dia=(x,y,r,col,k=1)=>{ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r*k,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r*k,y);ctx.fill()};
const grain=(x,y,w,h,a)=>{if(!SPK)return;G(()=>{ctx.globalAlpha=a;ctx.fillStyle=SPK;ctx.fillRect(x,y,w,h)})};
const archP=(x,y,w,h)=>{const P=new Path2D();P.moveTo(x,y+h);P.lineTo(x,y+w/2);P.arc(x+w/2,y+w/2,w/2,Math.PI,0);P.lineTo(x+w,y+h);P.closePath();return P};
const segs=(l,w,col)=>{const P=new Path2D();for(const[a,b,x,y]of l){P.moveTo(a,b);P.lineTo(x,y)}ink(P,w,col)};
/* ---------- sky, weather, ground */
function wave(y,amp,id,yb=1520,step=150){const a=[];for(let x=X0,i=0;x<=X1+step;x+=step,i++)a.push([x,y+(hash(id,i)-.5)*2*amp]);const P=curve(a,id,0);P.lineTo(X1+step,yb);P.lineTo(X0,yb);P.closePath();return P}
function cloud(x,y,s,col){const P=new Path2D();P.moveTo(x-95*s,y);P.arc(x-70*s,y-26*s,28*s,Math.PI*.75,Math.PI*1.6);P.arc(x-22*s,y-52*s,44*s,Math.PI*1.05,Math.PI*1.85);P.arc(x+44*s,y-38*s,34*s,Math.PI*1.25,Math.PI*.1);P.arc(x+84*s,y-16*s,18*s,Math.PI*1.4,Math.PI*.5);P.closePath();fill(P,col)}
function sky(c,k){R(X0,-320,X1-X0,1840,c.s[0]);fill(wave(k.hor||330,36,k.id||3,1520,220),c.s[1]);
 if(c.night&&!c.rain){for(let i=0;i<46;i++){const x=X0+hash(i,81)*(X1-X0),y=-290+hash(i,82)*(k.stars||620);dia(x,y,3+hash(i,83)*6,hash(i,84)>.3?mix(GLOW,c.s[0],.15+hash(i,85)*.5):mix('#DDE6FF',c.s[0],.3),.55)}
  const[x,y]=k.moon||k.sun;fill(ell(x,y,54,54,71,.6),C.yel);fill(ell(x-18,y-14,12,10,72,.3),C.cheese);fill(ell(x+20,y+16,16,14,73,.3),C.cheese);fill(ell(x+16,y-28,7,6,74,.2),C.cheese)}
 if((c.eve||c.morn)&&!c.rain){const[x,y]=(c.morn&&k.dawn)||k.low||k.sun;fill(ell(x,y,104,104,75,1),c.eve?mix(C.tom,c.s[1],.62):mix(C.yel,c.s[1],.55));fill(ell(x,y,72,72,76,1),c.eve?'#F0603C':'#FFDF8C')}
 const cl=c.rain?mix(c.s[0],'#55677A',c.night?.18:.34):c.night?mix(c.s[0],'#7F95CC',.22):c.eve?mix('#FFE3C4',c.s[1],.35):c.morn?mix('#FFF6EA',c.s[1],.2):mix('#FFFFFF',c.s[0],c.snow?.35:.12);
 (k.clouds||[]).forEach(q=>cloud(q[0],q[1],q[2],cl));
 if(c.rain)for(const[y,sh,col,sp]of[[96,0,mix(cl,c.s[0],.5),150],[34,70,cl,170]]){const P=new Path2D();P.moveTo(X0,-340);for(let x=X0+sh-120,i=0;x<X1+200;x+=sp*(.8+hash(i,y)*.5),i++){const r=sp*(.52+hash(i,y+1)*.14);P.moveTo(x+r,y-r*.5);P.ellipse(x,y-r*.5,r,r*(.62+hash(i,y+2)*.22),0,0,TAU)}P.rect(X0,-340,X1-X0,340+y-60);fill(P,col)}}
function sunLive(c,x,y,r=58){if(!c.sun||!c.day)return;G(()=>{ctx.translate(x,y);G(()=>{ctx.rotate(T*.12);const P=new Path2D();for(let i=0;i<12;i++){const a=i/12*TAU,b=.12,q=i%2?r*1.5:r*1.75;P.moveTo(Math.cos(a-b)*r*1.22,Math.sin(a-b)*r*1.22);P.lineTo(Math.cos(a)*q,Math.sin(a)*q);P.lineTo(Math.cos(a+b)*r*1.22,Math.sin(a+b)*r*1.22);P.closePath()}fill(P,C.yel);ink(P,4)});const D=new Path2D();D.arc(0,0,r,0,7);shape(D,C.yel,6);line([[-r*.6,-r*.2],[-r*.36,-r*.56],[0,-r*.7]],6,C.cream)})}
function cap(c,pts,h,id,w=5,st0=44){if(!c.snow)return;const up=[],dn=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/st0));for(let j=i?1:0;j<=n;j++)up.push([lerp(a[0],b[0],j/n),lerp(a[1],b[1],j/n)])}
 const n=up.length,U=up.map((p,i)=>[p[0]+(i===0?-4:i===n-1?4:0),p[1]-(i===0||i===n-1?h*.4:h*(.85+hash(id,i)*.3))]);up.forEach((p,i)=>{if(i<n-1){const q=up[i+1];dn.push([lerp(p[0],q[0],.2),lerp(p[1],q[1],.2)+h*.12]);dn.push([lerp(p[0],q[0],.6),lerp(p[1],q[1],.6)+h*(.35+hash(id,i+40)*.55)])}});dn.push([up[n-1][0],up[n-1][1]+h*.1]);
 const P=blob([...U,...dn.reverse()],id,0);if(w)shape(P,c(SNOW),w,2,-2);else fill(P,c(SNOW))}
function snowGround(c,y,id){fill(wave(y,10,id),c(SNOW));fill(wave(y+95,20,id+1),c('#EEF4F8'));for(let i=0;i<7;i++){const x=X0+60+i*290+hash(i,id)*120,yy=y+50+hash(i,id+2)*300;fill(ell(x,yy,70+hash(i,id+3)*80,7+hash(i,id+5)*6,id+i,0),c(SNOW2))}
 for(let i=0;i<40;i++)dia(X0+hash(i,id+6)*(X1-X0),y+30+hash(i,id+7)*430,5,c('#CBDBE7'),1.4)}
function puddle(c,x,y,rx,id){if(!c.rain)return;fill(blob([[x-rx,y],[x-rx*.5,y-rx*.13],[x+rx*.1,y-rx*.1],[x+rx*.75,y-rx*.15],[x+rx,y+rx*.02],[x+rx*.4,y+rx*.14],[x-rx*.3,y+rx*.11]],id,1),c.night?mix(c.s[1],'#A9BDE6',.42):mix(c.s[1],c('#DCEBEE'),.4));line([[x-rx*.6,y-rx*.02],[x-rx*.2,y-rx*.05]],4,mix(c.s[1],'#FFFFFF',c.night?.3:.75));line([[x+rx*.1,y+rx*.05],[x+rx*.6,y+rx*.02]],4,mix(c.s[1],'#FFFFFF',c.night?.2:.55))}
function ripples(c,l){if(!c.rain)return;ctx.lineWidth=3.5;ctx.strokeStyle=mix(c.s[1],'#FFFFFF',c.night?.4:.85);l.forEach((p,i)=>{const u=(T*.9+i*.37)%1;ctx.globalAlpha=1-u;ctx.beginPath();ctx.ellipse(p[0]+(hash(i,Math.floor(T*.9+i*.37))-.5)*p[2],p[1],8+u*34,2.5+u*9,0,0,7);ctx.stroke()});ctx.globalAlpha=1}
/* low morning mist */
const mist=(c,y,h,a=.4)=>{if(!c.morn||c.rain)return;G(()=>{ctx.globalAlpha=a;fill(wave(y,14,77,y+h,190),mix(c.s[1],'#FFFFFF',.45))})};
/* halo of a lamp */
const halo=(c,x,y,r)=>{if(!c.lit)return;G(()=>{ctx.globalAlpha=.15;fill(ell(x,y,r,r,1,0),GLOW);fill(ell(x,y,r*.62,r*.62,1,0),GLOW)})};
/* ---------- plants */
function cypress(c,x,y,w,h,id,far=0,iw=0){const P=blob([[x-w*.12,y],[x-w*.5,y-h*.16],[x-w*.42,y-h*.5],[x-w*.2,y-h*.82],[x,y-h],[x+w*.2,y-h*.82],[x+w*.42,y-h*.5],[x+w*.5,y-h*.16],[x+w*.12,y]],id,1.5),q=c.snow?c('#DCEAF0',far):c('#2F7355',far);if(iw)shape(P,q,iw);else fill(P,q);segs([[x-w*.16,y-h*.2,x-w*.08,y-h*.5],[x+w*.16,y-h*.3,x+w*.06,y-h*.62],[x-w*.04,y-h*.55,x,y-h*.8]],Math.max(3,w*.07),c.snow?c('#B9D0DB',far):c('#235A43',far))}
/* the pine that looks like an open umbrella */
function pino(c,x,y,s,id,far=0,iw=0){G(()=>{ctx.translate(x,y);ctx.scale(s,s);const tr='#9A5F42';const t=c(tr,far);const T1=curve([[4,0],[-6,-90],[2,-190],[0,-250]],id,0);if(iw){ink(T1,18+iw*1.5,c.I(far));}ink(T1,18,t);for(const b of[[[0,-170],[-40,-225],[-86,-256]],[[0,-190],[46,-232],[88,-262]],[[1,-215],[-16,-246],[-28,-276]]]){if(iw)ink(curve(b,0,0),9+iw*1.5,c.I(far));ink(curve(b,0,0),9,t)}
 const P=blob([[-150,-262],[-168,-292],[-128,-330],[-70,-352],[0,-366],[72,-350],[132,-326],[166,-290],[146,-260],[90,-250],[40,-262],[-10,-248],[-60,-260],[-104,-248]],id,2),q=c.snow?c('#E6F0F5',far):c('#4C9062',far);if(iw)shape(P,q,iw);else fill(P,q);const d=c.snow?c('#C9DCE6',far):c('#38744D',far);for(const p of[[-96,-288],[-30,-310],[40,-296],[100,-298],[-50,-336],[36,-338]])ink(curve([[p[0]-22,p[1]],[p[0],p[1]+10],[p[0]+22,p[1]]],0,0),6,d)})}
/* geraniums in a long box; x = left edge, y = top edge of the box */
function gerani(c,x,y,w,id,far=0,iw=4,pot='#B9573A'){const L=new Path2D(),F=[new Path2D(),new Path2D()];const n=Math.max(3,Math.round(w/17));for(let i=0;i<n;i++){const px=x+8+(i+.5)*(w-16)/n,h=12+hash(id,i)*20;L.moveTo(px+13,y-h*.4);L.arc(px,y-h*.4,13,0,7);const a=px+(hash(i,id)-.5)*8,b=y-h-6;for(const q of[[0,0],[6,-5],[-6,-4],[1,-9]]){F[i%2].moveTo(a+q[0]+5.5,b+q[1]);F[i%2].arc(a+q[0],b+q[1],5.5,0,7)}}
 if(iw){ctx.save();ctx.translate(2,-2);ink(L,iw*1.6,c.I(far));ctx.restore()}fill(L,c.snow?c('#DCEAF0',far):c('#4F9A5E',far));if(!c.snow){fill(F[0],warm(c,C.tom,.25,far));fill(F[1],warm(c,'#F27C86',.25,far))}const P=rr(x,y,w,24,3);fill(P,c(pot,far));R(x+4,y+6,w-8,4,c(mix(pot,C.ink,.2),far));if(iw)G(()=>{ctx.translate(2,-2);ink(P,iw,c.I(far))});cap(c,[[x,y+2],[x+w,y+2]],10,id+3,iw?4:0,26)}
/* ---------- houses */
/* one leaf of a louvred green shutter */
function pers(c,x,y,w,h,far=0,iw=4,col=PER){const P=rr(x,y,w,h,2);fill(P,c(col,far));const S=[];for(let q=y+9;q<y+h-6;q+=9)if(Math.abs(q-y-h*.52)>8)S.push([x+6,q,x+w-6,q]);segs(S,3.2,c(col===PER?PERD:mix(col,C.ink,.3),far));if(iw)G(()=>{ctx.translate(2,-2);ink(P,iw,c.I(far))})}
/* window with shutters; x = middle, y = top. k:{far,iw,sh:open|half|shut,lit,box,arch,col} */
function fin(c,x,y,w,h,id,k={}){const far=k.far||0,iw=k.iw==null?4:k.iw,sh=k.sh||'open',on=c.lit&&(k.lit!=null?k.lit:hash(id,7)>(c.night?.45:.6)),fr=c(k.fr||'#FBEFD6',far),sw=k.sw||w*.52;
 const P=k.arch?archP(x-w/2-9,y-10,w+18,h+10):rr(x-w/2-9,y-9,w+18,h+9,2);fill(P,fr);if(iw)G(()=>{ctx.translate(2,-2);ink(P,iw,c.I(far))});
 const D=k.arch?archP(x-w/2,y,w,h):rr(x-w/2,y,w,h,1);fill(D,on?mix(GLOW,c('#FFFFFF'),c.eve?.15:.05):c('#7DA5B3',far));G(()=>{ctx.clip(D);if(!on){ctx.fillStyle=c('#A6C8D2',far);ctx.beginPath();ctx.moveTo(x-w*.4,y+h);ctx.lineTo(x+w*.05,y);ctx.lineTo(x+w*.34,y);ctx.lineTo(x-w*.1,y+h);ctx.fill()}
  if(k.lace){ctx.fillStyle=on?'#FFF3CF':c('#FFFFFF',far);ctx.beginPath();ctx.moveTo(x-w/2,y);ctx.lineTo(x-2,y);ctx.quadraticCurveTo(x-w*.1,y+h*.5,x-w/2,y+h*.7);ctx.moveTo(x+w/2,y);ctx.lineTo(x+2,y);ctx.quadraticCurveTo(x+w*.1,y+h*.5,x+w/2,y+h*.7);ctx.fill()}
  if(!k.free){R(x-3,y,6,h,fr);R(x-w/2,y+h*.36,w,5,fr)}});
 if(sh==='open'){pers(c,x-w/2-9-sw,y-4,sw,h+4,far,iw,k.col);pers(c,x+w/2+9,y-4,sw,h+4,far,iw,k.col)}else if(sh==='half'){pers(c,x-w/2-9-sw,y-4,sw,h+4,far,iw,k.col);pers(c,x,y,w/2,h,far,iw,k.col)}else{pers(c,x-w/2,y,w/2,h,far,iw,k.col);pers(c,x,y,w/2,h,far,iw,k.col)}
 const S=rr(x-w/2-20,y+h,w+40,12,2);fill(S,fr);if(iw)G(()=>{ctx.translate(2,-2);ink(S,iw,c.I(far))});if(k.box)gerani(c,x-w/2-6,y+h-14,w+12,id,far,iw);else cap(c,[[x-w/2-18,y+h+1],[x+w/2+18,y+h+1]],10,id+2,iw?4:0,26)}
/* roof of round clay tiles; y = eaves */
function roof(c,x0,x1,y,h,id,far=0,iw=6,col=COTTO){const P=new Path2D(),n=Math.round((x1-x0+44)/30),s=(x1-x0+44)/n;P.moveTo(x0+12,y-h);P.lineTo(x1-12,y-h);P.lineTo(x1+22,y);for(let i=n-1;i>=0;i--)P.arc(x0-22+s*(i+.5),y,s/2,0,Math.PI);P.closePath();
 for(let x=x0+24;x<x1-10;x+=44)R(x,y,14,24,c('#8A5A44',far));R(x0,y,x1-x0,7,c('#8A5A44',far));fill(P,c(col,far));
 G(()=>{ctx.clip(P);const A=new Path2D();for(let r=1;r*20<h+10;r++){const yy=y-r*20,q=lerp(x0-22,x0+12,cl(r*20/h)),q1=lerp(x1+22,x1-12,cl(r*20/h)),m=(q1-q)/n;for(let i=0;i<n;i++){A.moveTo(q+m*(i+1),yy);A.arc(q+m*(i+.5),yy,m/2,0,Math.PI)}}ink(A,3.6,c(mix(col,C.ink,.26),far));for(let i=0;i<n;i++)if(hash(i,id)>.72)R(x0-22+s*i+5,y-14-20*Math.floor(hash(i,id+1)*Math.max(1,h/20-1)),s-10,9,c(mix(col,'#FFD9A0',.45),far))});
 if(iw)G(()=>{ctx.translate(3,-3);ink(P,iw,c.I(far))});cap(c,[[x0+8,y-h+4],[x1-8,y-h+4]],24,id,iw?5:0,56)}
/* a hole in the plaster with the old bricks looking out */
function bricks(c,x,y,w,h,id,far=0){const P=blob([[x-w*.5,y-h*.1],[x-w*.36,y-h*.42],[x-w*.02,y-h*.5],[x+w*.3,y-h*.38],[x+w*.5,y-h*.04],[x+w*.34,y+h*.36],[x+w*.04,y+h*.5],[x-w*.34,y+h*.4]],id,5);fill(P,warm(c,'#E8CDA8',.62,far));G(()=>{ctx.clip(P);const n=Math.ceil(h/22);for(let r=-1;r<n+1;r++)for(let q=-1;q<w/44+1;q++){const bx=x-w/2+q*44+(r%2)*22,by=y-h/2+r*22;fill(rr(bx+2,by+2,39,17,3),warm(c,hash(q+id,r)>.6?'#C96C4C':'#D9805C',.62,far))}});ink(P,3.5,warm(c,'#B98A62',.62,far))}
/* patches where the paint has faded */
function worn(c,x,y,w,h,col,k,id,far=0){fill(blob([[x-w*.5,y],[x-w*.3,y-h*.45],[x+w*.12,y-h*.5],[x+w*.5,y-h*.12],[x+w*.38,y+h*.4],[x-w*.08,y+h*.5],[x-w*.42,y+h*.34]],id,8),mix(c(col,far),k>0?'#FFF0CC':c.night?'#141B42':'#A2452C',Math.abs(k)*(c.night?.5:1)))}
function lantern(c,x,y,dir=1,far=0){const i=c('#2E4A50',far);halo(c,x+dir*44,y+44,120);line([[x,y-6],[x+dir*20,y-14],[x+dir*44,y]],6,c.I(far));line([[x,y+26],[x+dir*22,y+4]],4,c.I(far));at(x+dir*44,y+4,()=>{Q([[-14,0],[14,0],[22,14],[-22,14]],i,4,3);Q([[-18,14],[18,14],[11,58],[-11,58]],c.lit?'#FFE49A':c('#FBEFD6',far),4,4);segs([[0,16,0,56]],3,c.I(far));Q([[-12,58],[12,58],[6,68],[-6,68]],i,4,5);cap(c,[[-20,4],[20,4]],9,7,4,16)})}
const plate=(c,d='#FBEFD6')=>c.lit?'#FFEDB8':c(d);
function sign(c,x,y,w,h,s,px,{bg='#FBEFD6',fg=C.tealD,rim,iw=5}={}){shape(rr(x-w/2,y,w,h,6),bg==='#FBEFD6'?plate(c):c.lit?mix(bg,'#1D2356',.08):c(bg),iw);if(rim)ink(rr(x-w/2+8,y+8,w-16,h-16,4),3,c.lit?rim:c(rim));ctx.font=`400 ${px}px Dela`;px=Math.floor(px*Math.min(1,(w-(rim?40:26))/ctx.measureText(s).width));text(s,x,y+h/2+px*.36,px,c.lit?fg:c(fg));cap(c,[[x-w/2,y+2],[x+w/2,y+2]],13,x+y,4,36)}
function awning(c,x,y,w,h,a,b,n,id,far=0,iw=6){const sw=w/n,P=new Path2D();P.moveTo(x+22,y);P.lineTo(x+w-22,y);P.lineTo(x+w,y+h);for(let i=n-1;i>=0;i--)P.arc(x+sw*(i+.5),y+h,sw/2,0,Math.PI);P.closePath();fill(P,c(a,far));G(()=>{ctx.clip(P);for(let i=0;i<n;i+=2){const u0=i/n,u1=(i+1)/n;ctx.fillStyle=c(b,far);ctx.beginPath();ctx.moveTo(x+22+(w-44)*u0,y);ctx.lineTo(x+22+(w-44)*u1,y);ctx.lineTo(x+w*u1,y+h);ctx.lineTo(x+w*u1,y+h+sw);ctx.lineTo(x+w*u0,y+h+sw);ctx.lineTo(x+w*u0,y+h);ctx.fill()}ctx.fillStyle=c.night?'rgba(16,24,60,.2)':'rgba(27,33,56,.1)';ctx.fillRect(x,y+h,w,sw)});if(iw)G(()=>{ctx.translate(3,-3);ink(P,iw,c.I(far))});cap(c,[[x+20,y+2],[x+w-20,y+2]],20,id,iw?5:0,50)}
/* ---------- creatures */
function pigeon(c,x,y,s,f,u,col='#8FA0B8'){G(()=>{ctx.translate(x,y);ctx.scale(s*f,s);line([[-4,0],[-4,-16]],4,c(C.tom));line([[8,0],[8,-16]],4,c(C.tom));shape(blob([[-58,-22],[-30,-44],[6,-54],[30,-40],[26,-18],[0,-8],[-28,-12]],1,0),c(col),4,2,-2);line([[-34,-30],[-10,-22],[10,-30]],4,c(C.blueD));ctx.translate(20,-40);ctx.rotate(u*1.5);fill(poly([[14,-32],[32,-26],[14,-20]],1,0),c(C.yel));shape(ell(6,-26,14,14,1,0),c(C.tealL),4,2,-2);fill(ell(10,-29,3.4,3.4,1,0),C.ink);fill(ell(10.5,-29.5,1.2,1.2,1,0),'#fff')})}
const peck=(i,sp=1)=>{const u=(T*.45*sp+hash(i,5))%1;return u<.4?Math.abs(Math.sin(u/.4*Math.PI*3)):0};
/* scooter from the side, looking right, standing on y=0 */
function vespa(c,col,far=0){const I=C.ink;for(const x of[-62,70]){dot(x,-24,27,I);dot(x,-24,13,c('#E4DCCB',far))}
 shape(blob([[50,-44],[84,-64],[104,-34],[96,-20],[84,-40],[62,-34]],1,0),c(col,far),4,2,-2);
 line([[38,-40],[-14,-36]],13,I);line([[38,-40],[-14,-36]],6,c(col,far));
 shape(blob([[-112,-36],[-104,-78],[-70,-96],[-26,-90],[-4,-58],[-10,-32],[-34,-26],[-58,-54],[-84,-30]],1,0),c(col,far),4,2,-2);
 shape(poly([[36,-36],[52,-128],[64,-128],[58,-36]],1,0),c(col,far),4,2,-2);line([[58,-126],[44,-146]],6,I);dot(66,-136,10,I);dot(68,-136,7,c.lit?'#FFF0B0':c(C.cream,far));shape(rr(-84,-110,62,17,8),c('#7A3B2A',far),4,2,-2)}

/* ================= PIAZZA: azure sky, ochre and coral houses, striped marble church ================= */
const PZ={sky:{day:['#86C3E3','#D3ECEF'],morning:['#EDC3BC','#FCE9C8'],evening:['#D9776F','#FBCB8E'],night:['#1A2758','#35498A']},et:[[1,.8,.7],[4,6,26]],ov:{night:{'#F2B75C':'#A67A52','#E58E70':'#8E5560','#FBF0DC':'#C9B08C','#9CC4B0':'#6F8A84','#EBCFA2':'#6C6C94','#DDB98A':'#5C5C86','#F8E7C6':'#8485A8'}}};
/* cobbles laid in peacock tails; strength of perspective grows downwards */
function tails(c,y0,col,n=9){const P=new Path2D();let y=y0;for(let r=0;r<n;r++){const k=1+r*.2,s=132*k;for(let q=-Math.ceil(1100/s);q<=Math.ceil(1100/s);q++){const x=540+q*s+(r%2)*s/2;for(const u of[1,.68,.36]){P.moveTo(x-s*.5*u,y+s*.3);P.ellipse(x,y+s*.3,s*.5*u,s*.3*u,0,Math.PI,0)}}y+=s*.3}G(()=>{ctx.beginPath();ctx.rect(X0,y0+8,X1-X0,600);ctx.clip();ctx.setLineDash([15,9]);ink(P,5,c(col))})}
function facade(c,X,by,f){const I=c.I(f+.1),m=c('#FBF0DC',f),g=c('#9CC4B0',f),d=c('#DCCBAC',f),gl=c.lit?mix(GLOW,c.s[1],.15):c('#7FA3AE',f);
 // steps, lower floor with marble stripes
 for(let i=0;i<3;i++)B(X-150-i*16,by-6+i*13,300+i*32,14,c(i%2?'#F8E7C6':STONE,f*.5),3,i,I);
 const lo=poly([[X-202,by-348],[X+202,by-348],[X+202,by],[X-202,by]],1,0);fill(lo,m);for(let i=0;i<7;i++)R(X-202,by-322+i*48,404,15,g);
 // shoulders: big scrolls hide the low side roofs
 const V=new Path2D();V.moveTo(X-206,by-350);V.quadraticCurveTo(X-204,by-414,X-164,by-420);V.quadraticCurveTo(X-116,by-432,X-112,by-540);V.lineTo(X-112,by-592);V.lineTo(X+112,by-592);V.lineTo(X+112,by-540);V.quadraticCurveTo(X+116,by-432,X+164,by-420);V.quadraticCurveTo(X+204,by-414,X+206,by-350);V.closePath();fill(V,m);
 for(let i=0;i<5;i++)R(X-110,by-574+i*42,220,13,g);
 G(()=>{ctx.translate(3,-3);ink(V,5,I);ink(lo,5,I)});
 for(const k of[-1,1]){fill(ell(X+k*166,by-384,27,27,1,0),m);ink(ell(X+k*166,by-384,24,24,1,0),7,g);dot(X+k*166,by-384,9,c(C.tom,f+.1))}
 R(X-112,by-590,10,240,d);R(X+102,by-590,10,240,d);
 // rose window
 fill(ell(X,by-466,66,66,3,0),m);G(()=>{ctx.translate(2,-2);ink(ell(X,by-466,66,66,3,0),4,I)});fill(ell(X,by-466,54,54,3,0),gl);for(let i=0;i<10;i++)at(X,by-466,()=>{fill(ell(0,-38,9,12,1,0),c.lit?[C.tom,'#FFF0C0',C.tealL][i%3]:c([C.tom,C.yel,C.tealL][i%3],f+.12));line([[0,-14],[0,-54]],4,m)},1,(i+.5)/10*TAU);dot(X,by-466,15,m);dot(X,by-466,8,c(C.tom,f));
 // cornices and gable
 B(X-216,by-362,432,18,m,4,2,I);B(X-124,by-604,248,17,m,4,3,I);const T3=poly([[X-134,by-604],[X,by-690],[X+134,by-604]],3,0);fill(T3,m);fill(poly([[X-88,by-614],[X,by-672],[X+88,by-614]],3,0),g);G(()=>{ctx.translate(3,-3);ink(T3,5,I)});dot(X,by-634,13,c(C.yel,f));
 line([[X,by-690],[X,by-740]],6,I);line([[X-15,by-724],[X+15,by-724]],6,I);
 // three doors; the lunette shows the local saint: a fish with a halo
 for(const k of[-1,1]){const D=archP(X+k*138-33,by-228,66,228);fill(D,m);ink(D,9,g);const E=archP(X+k*138-20,by-150,40,150);fill(E,c('#A9694A',f));ink(E,3.5,I);line([[X+k*138,by-126],[X+k*138,by-2]],3,I)}
 const O=archP(X-76,by-292,152,292);fill(O,m);ink(O,4,I);fill(archP(X-64,by-280,128,280),c(C.pink,f));const N=archP(X-52,by-268,104,268);fill(N,c(C.yel,f));ink(N,3.5,I);
 at(X,by-228,()=>{ink(ell(-15,-6,15,6,1,0),3.5,c(C.tomD,f));fill(blob([[-28,8],[-8,-4],[12,2],[24,8],[12,16],[-10,18]],2,0),c(C.tealL,f));fill(poly([[18,8],[36,-3],[36,20]],2,0),c(C.tealL,f));dot(-16,6,2.5,c(C.cream,f))},.9);
 const dw=c('#A9694A',f),dd=c('#7E4632',f);R(X-52,by-196,104,196,dw);R(X-52,by-200,104,8,m);line([[X,by-190],[X,by-2]],4,I);for(const k of[-1,1])for(let i=0;i<3;i++)ink(rr(X+k*26-17,by-180+i*62,34,46,2),4,dd);dot(X-8,by-92,4,c(C.yel,f));dot(X+8,by-92,4,c(C.yel,f));ink(N,3.5,I);
 cap(c,[[X-134,by-604],[X,by-690],[X+134,by-604]],20,301,4,40);cap(c,[[X-206,by-362],[X-150,by-420]],14,302,3,30);cap(c,[[X+150,by-420],[X+206,by-362]],14,303,3,30)}
/* bell tower; the bell itself swings in live */
const BELL=[238,214];
function campanile(c,X,by,f){const I=c.I(f+.05),m=c('#FBF0DC',f),g=c('#9CC4B0',f),w=50;const P=poly([[X-w,by],[X-w,140],[X+w,140],[X+w,by]],5,0);fill(P,m);for(let y=360,i=0;y<by;y+=46,i++)R(X-w,y,w*2,14,g);
 for(const y of[470,640]){const D=archP(X-15,y,30,70);fill(D,c.lit?GLOW:c('#7FA3AE',f));ink(D,4,m)}
 const O=archP(X-34,152,68,102);fill(O,c.lit?mix(GLOW,c.s[0],.25):c('#6E96A8',f));ink(O,4,I);R(X-w-4,262,w*2+8,1,I);
 G(()=>{ctx.translate(3,-3);ink(P,5,I)});B(X-w-10,256,w*2+20,15,m,4,3,I);B(X-w-10,128,w*2+20,15,m,4,4,I);
 // the clock is seven minutes slow and nobody minds
 fill(ell(X,316,35,35,1,0),c(C.cream,f));G(()=>{ctx.translate(2,-2);ink(ell(X,316,35,35,1,0),5,I)});for(let k=0;k<12;k++){const a=k/12*TAU;line([[X+Math.cos(a)*25,316+Math.sin(a)*25],[X+Math.cos(a)*28,316+Math.sin(a)*28]],3,I)}const h=c.night?-1.75:c.eve?1.75:c.morn?2.2:-2.3;line([[X,316],[X+Math.cos(h)*14,316+Math.sin(h)*14]],5,I);line([[X,316],[X+16,298]],3.5,I);
 const S=poly([[X-w-6,128],[X,8],[X+w+6,128]],6,0);fill(S,c(COTTO,f));segs([[X-34,100,X-6,34],[X-12,112,X-2,60],[X+14,112,X+4,60],[X+36,100,X+8,40]],3.5,c('#A34F35',f));G(()=>{ctx.translate(3,-3);ink(S,5,I)});cap(c,[[X-w-4,126],[X,10],[X+w+4,126]],16,304,4,34);line([[X,8],[X,-40]],5,I);dot(X,-44,7,c(C.yel,f))}
/* round basin; on top a proud fish */
function fontana(c,x,y){const f=.05,I=c.I(.12),s=c('#F1E8D6',f),d=c('#CDC4B6',f),a=c.snow?c('#D6E8F1'):c('#83CBD0');at(x,y,()=>{
 fill(ell(0,0,168,17,1,0),c('#DDB98A'));Q([[-140,-4],[-152,-56],[152,-56],[140,-4]],s,0,3);G(()=>{ctx.translate(3,-3);ink(poly([[-140,-4],[-152,-56],[152,-56],[140,-4]],3,.6),5,I)});for(let i=0;i<6;i++){const q=-112+i*45;ink(rr(q-15,-44,30,28,3),4,d)}
 fill(ell(0,-60,160,20,1,0),s);G(()=>{ctx.translate(2,-2);ink(ell(0,-60,160,20,1,0),5,I)});fill(ell(0,-60,142,13,1,0),a);
 Q([[-20,-58],[-12,-122],[12,-122],[20,-58]],s,0,4);segs([[-20,-60,-12,-122],[20,-60,12,-122]],5,I);
 const U=new Path2D();U.moveTo(-74,-138);U.quadraticCurveTo(-56,-108,0,-108);U.quadraticCurveTo(56,-108,74,-138);U.closePath();fill(U,s);ink(U,5,I);fill(ell(0,-138,74,10,1,0),a);ink(ell(0,-138,74,10,1,0),5,I);
 // the fish stands on its chin
 shape(blob([[-20,-142],[-34,-160],[-26,-184],[-8,-204],[4,-232],[16,-228],[14,-200],[24,-172],[20,-148],[2,-136]],2,0),s,0);ink(blob([[-20,-142],[-34,-160],[-26,-184],[-8,-204],[4,-232],[16,-228],[14,-200],[24,-172],[20,-148],[2,-136]],2,0),4.5,I);
 const F=blob([[6,-228],[-16,-248],[-30,-246],[-14,-262],[10,-250],[34,-266],[48,-252],[30,-246],[16,-226]],3,0);fill(F,s);ink(F,4.5,I);dot(-14,-162,4,I);line([[-28,-150],[-18,-146],[-10,-150]],3,I);for(const q of[[0,-170],[4,-190],[8,-156]])line([[q[0]-7,q[1]],[q[0],q[1]+6],[q[0]+7,q[1]]],3,d);
 cap(c,[[-150,-62],[-60,-76],[60,-76],[150,-62]],13,305,3,40);cap(c,[[-70,-140],[0,-150],[70,-140]],10,306,3,26)})}
SETS.piazza={floor:1180,out:true,bg(o){const c=light(o,'piazza',PZ);
 sky(c,{id:21,hor:360,sun:[706,120],moon:[700,120],low:[712,430],dawn:[372,470],clouds:[[430,130,.8],[640,60,.62],[360,250,.55]]});
 fill(wave(800,34,401,1020,200),c.snow?c(SNOW,.4):c('#7DB58F',.42));for(const q of[[338,900,40,300],[366,900,34,230],[762,900,40,320],[792,900,36,250]])cypress(c,q[0],q[1],q[2],q[3],q[0],.32);pino(c,322,900,1.02,402,.36);
 campanile(c,BELL[0],980,.1);facade(c,555,980,.12);
 // ochre house on the left, a lady who sees everything
 const L=poly([[X0,96],[172,96],[172,1000],[X0,1000]],403,0);fill(L,c('#F2B75C'));G(()=>{ctx.clip(L);worn(c,130,560,120,190,'#F2B75C',.28,404);worn(c,-120,300,200,120,'#F2B75C',-.14,405);worn(c,20,780,220,90,'#F2B75C',-.14,406);bricks(c,150,840,86,90,407);R(X0,930,700,80,c('#D79A52'));grain(X0,96,660,910,.05)});R(X0,372,652,9,c('#F8DDA6'));ink(L,6);
 fin(c,74,146,92,142,410,{lace:1,lit:1,free:1,sw:36});fin(c,74,440,92,146,411,{box:1,sw:36,sh:'half'});fin(c,-130,146,92,142,412,{box:1,sw:36});fin(c,-130,440,92,146,413,{sh:'shut'});fin(c,-330,146,92,142,414,{sw:36});fin(c,-330,440,92,146,415,{box:1,sw:36});
 roof(c,X0,172,96,54,416);
 at(74,288,()=>{const sk=warm(c,'#F0B992',.3);shape(blob([[-44,0],[-46,-30],[-22,-52],[22,-52],[46,-30],[44,0]],1,0),warm(c,C.blueD,.35),4,2,-2);shape(ell(0,-74,27,28,1,0),sk,4,2,-2);shape(blob([[-31,-70],[-34,-96],[-14,-112],[16,-112],[34,-94],[31,-70],[18,-92],[-16,-92]],1,0),warm(c,'#E9E6E2',.3),4,2,-2);shape(ell(2,-116,14,11,1,0),warm(c,'#E9E6E2',.3),4,2,-2);for(const k of[-1,1])ink(ell(k*11,-74,9,9,1,0),3);line([[-8,-56],[0,-59],[9,-56]],3.5,C.ink);
  shape(rr(-52,-14,104,18,8),warm(c,C.tom,.3),4,2,-2);line([[-38,-22],[0,-13],[36,-24]],13,C.ink);line([[-38,-22],[0,-13],[36,-24]],7,sk)});
 // door of the ochre house
 {const D=archP(-234,752,104,250);fill(D,c('#F8E7C6'));ink(D,5);const E=archP(-220,768,76,234);fill(E,c('#2F6E58'));ink(E,4);line([[-182,790],[-182,1000]],4,C.ink);for(const k of[-203,-169])for(const y of[850,924])ink(rr(k,y,14,52,2),3.5,c('#1F5141'));dot(-188,900,4,c(C.yel))}
 lantern(c,170,650,-1);
 // coral house on the right with a bar downstairs
 const H=poly([[806,150],[X1,150],[X1,1000],[806,1000]],420,0);fill(H,c('#E58E70'));G(()=>{ctx.clip(H);worn(c,952,500,130,140,'#E58E70',.24,421);worn(c,880,330,120,80,'#E58E70',-.18,422);worn(c,1330,260,220,90,'#E58E70',-.18,423);bricks(c,1104,420,70,60,424);R(806,940,760,70,c('#C4705A'));grain(806,150,754,850,.05)});R(806,556,754,9,c('#F6C3A6'));ink(H,6);
 for(const[x,i]of[[874,0],[1026,1],[1180,2],[1336,3],[1490,4]])fin(c,x,226,64,118,430+i,{sw:28,box:i%2,sh:i===3?'shut':'open'});for(const[x,i]of[[874,5],[1026,6],[1180,7],[1340,8],[1490,9]])fin(c,x,430,64,104,430+i,{sw:28});roof(c,806,X1,150,52,425);
 {const g=c.lit?GLOW:c('#8FB8BE');B(884,744,190,250,c('#5B3A33'),5,1);R(898,758,162,150,g);R(898,914,162,70,c('#7A4B3E'));B(1106,744,96,256,c('#5B3A33'),5,2);R(1118,758,72,236,g);for(const q of[930,964,998,1032]){R(q-9,888,18,20,c.lit?'#D9A24F':c('#6C98A0'));R(q-4,874,8,16,c.lit?'#D9A24F':c('#6C98A0'))}R(898,826,162,5,c.lit?'#D9A24F':c('#6C98A0'))}
 awning(c,850,652,520,92,'#FBEFD6','#E8492F',12,431);sign(c,1014,572,150,70,'BAR',42,{fg:C.tomD,rim:C.tom});
 // paving: warm stone, pale travertine lines run to the church
 if(c.snow)snowGround(c,992,432);else{R(X0,992,X1-X0,540,c('#EBCFA2'));tails(c,984,'#DDB98A');for(const k of[-1,1])fill(poly([[540+k*196,994],[540+k*226,994],[540+k*1010,1520],[540+k*860,1520]],1,0),c('#F8E7C6'));R(X0,1012,X1-X0,11,c('#F8E7C6'));line([[X0,992],[X1,992]],5,c('#C79D6C'));grain(X0,992,X1-X0,520,.05)}
 mist(c,912,84,.38);if(c.morn&&c.sun)G(()=>{ctx.globalAlpha=.17;for(const k of[0,1])fill(poly([[180+k*330,1000],[330+k*330,1000],[620+k*420,1520],[300+k*420,1520]],1,0),'#FFF3C4')});
 if(c.lit)G(()=>{ctx.globalAlpha=.16;fill(poly([[884,1000],[1200,1000],[1330,1180],[760,1180]],1,0),GLOW)});
 fontana(c,540,1062);
 // near: lemon tree in a clay pot, little table with a coffee nobody drinks sitting down
 at(26,1196,()=>{fill(ell(0,-2,92,13,1,0),c('#C9A272'));line([[0,-130],[-4,-190],[4,-250]],15,C.ink);line([[0,-130],[-4,-190],[4,-250]],8,c('#8A5A44'));const K=blob([[-92,-262],[-108,-320],[-84,-380],[-40,-412],[14,-420],[70,-396],[104,-346],[100,-286],[62,-242],[4,-230],[-50,-236]],2,3);shape(K,c.snow?c('#DCEAF0'):c('#3F8A5C'),6);G(()=>{ctx.clip(K);const A=new Path2D();for(let i=0;i<22;i++){const x=-96+hash(i,17)*190,y=-404+hash(i,18)*160;A.moveTo(x-14,y);A.quadraticCurveTo(x,y+14,x+14,y)}ink(A,5,c.snow?c('#BFD5E1'):c('#2C6B45'))});
  if(!c.snow)for(const q of[[-58,-346],[-14,-288],[34,-372],[64,-300],[-70,-284],[4,-334],[78,-346]]){shape(blob([[q[0]-15,q[1]],[q[0]-8,q[1]-12],[q[0]+8,q[1]-12],[q[0]+19,q[1]],[q[0]+8,q[1]+12],[q[0]-8,q[1]+12]],q[0],0),c('#FFD93F'),4,2,-2)}
  Q([[-66,-128],[66,-128],[50,0],[-50,0]],c('#CB6A44'),6,3);B(-76,-146,152,28,c('#D97E55'),5,4);line([[-56,-78],[-30,-56],[0,-76],[30,-56],[56,-78]],6,c('#A34F35'));dot(0,-90,9,c('#A34F35'))});
 at(1040,1200,()=>{fill(ell(0,-2,92,13,1,0),c('#C9A272'));line([[0,-300],[0,-20]],13,C.ink);line([[-46,-2],[0,-34],[46,-2]],9,C.ink);shape(ell(0,-306,88,17,1,0),c('#FBEFD6'),6);fill(ell(0,-309,70,10,1,0),c('#F3DDB4'));shape(blob([[-30,-346],[-26,-322],[0,-316],[18,-322],[22,-346]],1,0),c('#FFFFFF'),4,2,-2);ink(curve([[21,-342],[36,-340],[32,-326],[19,-326]],0,0),4);fill(ell(-4,-346,24,5,1,0),c('#6B3A24'));line([[-46,-312],[34,-312]],5,c('#CFC6B8'))});
 cap(c,[[956,886],[1124,886]],14,433,4,40);puddle(c,300,1268,170,434);puddle(c,820,1330,190,435);puddle(c,660,1120,80,436)},
live(o){const c=light(o,'piazza',PZ),I=c.I(.12);sunLive(c,706,120,52);
 // bell
 G(()=>{ctx.translate(BELL[0],164);const q=T%14;ctx.rotate(q<4?Math.sin(q*4.4)*.42*Math.min(1,q,4-q):0);const P=blob([[-7,6],[-14,30],[-24,58],[24,58],[14,30],[7,6]],1,0);fill(P,warm(c,'#D9A53C',.25));ink(P,4,I);dot(0,64,6,I)});
 // the lady looks after everybody below, now and then she blinks
 {const e=Math.max(-1,Math.min(1,Math.sin(T*.5)*1.8))*4,b=1-blinkAt(T,71);for(const k of[-1,1]){if(b>.4)dot(74+k*11+e,215,3.6,C.ink);else line([[74+k*11-5,215],[74+k*11+5,215]],3,C.ink)}}
 // water
 if(!c.snow){const w=c.night?'#A9C4EA':'#FFFFFF',j=Math.sin(T*6)*3,A=new Path2D();for(const k of[-1,1]){A.moveTo(540+k*66,926);A.quadraticCurveTo(540+k*(92+j),930,540+k*(98+j),1000);A.moveTo(540+k*40,934);A.quadraticCurveTo(540+k*(50-j),950,540+k*(54-j),1002)}ink(A,6,c.night?'#7F9FD0':c('#B5E3E4'));ink(A,2.5,w);ctx.strokeStyle=w;ctx.lineWidth=3;for(let i=0;i<3;i++){const u=(T*.8+i/3)%1;ctx.globalAlpha=(1-u)*.9;ctx.beginPath();ctx.ellipse(540+[-98,98,-54][i],1003,5+u*20,1.5+u*4,0,0,7);ctx.stroke()}ctx.globalAlpha=1}
 // sister Agnese is late for lunch again
 {const u=(T+9)%27/7;if(u<1&&!c.snow){const x=lerp(1700,-620,u);G(()=>{ctx.translate(x,1096+Math.abs(Math.sin(T*16))*-2);ctx.scale(-.62,.62);vespa(c,'#8CC7C0');const f=Math.sin(T*13)*7;shape(blob([[-46,-190],[-92,-196-f],[-134,-170+f],[-110,-156],[-60,-150]],1,0),C.ink,0);shape(blob([[-78,-100],[-66,-160],[-34,-196],[0,-170],[4,-120],[24,-70],[4,-58],[-14,-96]],2,0),C.ink,0);line([[-24,-160],[14,-138],[44,-146]],17,C.ink);dot(46,-147,8,c('#F0B992'));shape(ell(-16,-212,25,27,1,0),'#FFFFFF',0);fill(ell(-10,-210,19,21,1,0),c('#F0B992'));const H=new Path2D();H.arc(-16,-216,30,Math.PI*.96,Math.PI*1.98);H.closePath();shape(H,c(C.tom),4,2,-2);dot(0,-212,3,C.ink);line([[-8,-198],[0,-196],[6,-201]],3,C.ink)})}}
 if(!c.night){pigeon(c,404,1096,.6,1,peck(1));pigeon(c,664,1090,.58,-1,peck(2,.8),'#B9A79C');pigeon(c,486,1124,.64,-1,peck(6,.6))}pigeon(c,560,812,.42,-1,Math.max(0,Math.sin(T*.7)-.8)*2,'#B9A79C');
 ripples(c,[[300,1268,200],[820,1330,240],[660,1120,80]])}};

/* ================= VICOLO: a strip of sky full of laundry, the sea at the end ================= */
const VC={sky:{day:['#9BD0E6','#DCF0EA'],morning:['#F1C8B4','#FCE6C6'],evening:['#E08A72','#F9C795'],night:['#1C2A5C','#334A86']},et:[[.98,.8,.7],[6,4,26]],ov:{night:{'#E09070':'#8C5A60','#F0C274':'#A8815C','#F3D9A6':'#A08A78','#E3A096':'#7E5C72','#F7E3A8':'#A79274','#C9BDB4':'#5E628C','#B4A7A2':'#50547E','#DCD2C6':'#7378A2'}}};
/* clothes on the line; origin = where the pegs bite */
const WASH={
 sheet(c,f){shape(poly([[-62,0],[0,5],[62,0],[60,112],[20,118],[-22,110],[-60,116]],1,0),c('#FFFFFF',f),5,2,-2);line([[-30,8],[-32,104]],3,c('#D5DEE8',f));line([[24,8],[28,108]],3,c('#D5DEE8',f));line([[-60,100],[-22,95],[20,102],[60,97]],5,c(C.blue,f))},
 pants(c,f){shape(poly([[-46,0],[46,0],[54,58],[58,104],[10,108],[0,46],[-10,108],[-58,104],[-54,58]],1,0),c('#F7D9DC',f),5,2,-2);for(const k of[-1,1]){const P=new Path2D();for(let i=0;i<4;i++)P.arc(k*(17+i*12),106,6,0,Math.PI);ink(P,4,c(C.cream,f));dia(k*32,60,7,c('#E58CA0',f))}line([[-44,9],[44,9]],4,c('#E58CA0',f))},
 shirt(c,f){shape(poly([[-30,0],[30,0],[62,28],[46,50],[33,38],[34,112],[-34,112],[-33,38],[-46,50],[-62,28]],1,0),c('#4E9ED0',f),5,2,-2);text('10',0,88,46,c('#FFFFFF',f));R(-14,0,28,7,c('#FFFFFF',f))},
 stripes(c,f){const P=poly([[-28,0],[28,0],[52,34],[38,48],[29,40],[30,102],[-30,102],[-29,40],[-38,48],[-52,34]],1,0);fill(P,c('#FFFFFF',f));G(()=>{ctx.clip(P);for(let i=0;i<6;i++)R(-60,10+i*18,120,8,c(C.blueD,f))});G(()=>{ctx.translate(2,-2);ink(P,5)})},
 socks(c,f){for(const k of[-20,14])shape(blob([[k-9,0],[k+9,0],[k+9,40],[k+27,54],[k+23,68],[k-2,66],[k-9,50]],1,0),c(k<0?C.tom:'#F2B13C',f),4,2,-2)},
 towel(c,f){const P=poly([[-24,0],[24,0],[25,88],[-25,90]],1,0);fill(P,c('#FBEFD6',f));for(const y of[58,72])R(-24,y,49,7,c(C.tom,f));G(()=>{ctx.translate(2,-2);ink(P,5)})},
 apron(c,f){shape(poly([[-18,0],[18,0],[24,34],[44,42],[40,104],[-40,104],[-44,42],[-24,34]],1,0),c('#4FA088',f),5,2,-2);shape(rr(-20,56,40,28,4),c('#F7E3A8',f),3,1,-1)}};
/* items hang along a sagging rope; every piece swings a little by itself */
function rope(c,a,b,sag,items,s=1,far=0){const p=u=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u)+Math.sin(u*Math.PI)*sag];ink(curve([0,.25,.5,.75,1].map(p),0,0),4,c.I(far));const g=c.rain?1.8:1,k=(h,f)=>warm(c,h,.5,f);items.forEach(([u,n],i)=>{const[x,y]=p(u);at(x,y,()=>{WASH[n](k,far);const w=n==='sheet'?46:n==='towel'?16:n==='socks'?0:22;for(const k of w?[-w,w]:[-20,14])fill(rr(k-3,-9,7,17,2),c('#D9A45B',far))},s,Math.sin(T*1.15*g+i*1.7+x)*.045*g)})}
/* the same scooter from the front: mint green, a helmet on the handlebar */
function vespaFront(c0){const c=h=>warm(c0,h,.42);c.lit=c0.lit;const m='#8FD0BE',md='#6BB3A0',I=C.ink;fill(ell(0,-2,104,12,1,0),c('#A3968F'));
 shape(rr(-21,-92,42,92,17),I,0);R(-7,-88,3,84,c('#5B6072'));R(5,-88,3,84,c('#5B6072'));
 shape(blob([[-78,-96],[-90,-150],[-88,-240],[-60,-304],[-24,-320],[24,-320],[60,-304],[88,-240],[90,-150],[78,-96],[40,-84],[-40,-84]],1,0),c(m),6);line([[-72,-110],[-78,-160],[-74,-240],[-52,-290]],5,c('#C9EDE2'));
 shape(blob([[-38,-52],[-44,-100],[-28,-140],[0,-150],[28,-140],[44,-100],[38,-52],[0,-66]],1,0),c(md),5);
 shape(blob([[-17,-170],[-13,-270],[0,-296],[13,-270],[17,-170],[0,-156]],1,0),c('#F4EAD6'),5);for(let i=0;i<4;i++)line([[-7,-236+i*13],[7,-236+i*13]],3.5,C.ink);dot(0,-184,6,c(C.tom));
 line([[-112,-352],[-60,-366],[60,-366],[112,-352]],15,I);for(const k of[-1,1]){line([[k*86,-359],[k*116,-351]],20,I);line([[k*88,-359],[k*114,-352]],11,c('#5B6072'));line([[k*66,-370],[k*86,-420]],5,I);shape(ell(k*92,-436,21,16,1,0),c('#CDE4E8'),5,2,-2)}
 shape(blob([[-46,-352],[-42,-396],[0,-412],[42,-396],[46,-352],[0,-338]],1,0),c(m),6);if(c.lit)halo(c,0,-372,60);shape(ell(0,-374,28,27,1,0),c.lit?'#FFF0B8':c('#FFF6DC'),5);line([[-14,-384],[-4,-392]],4,'#FFFFFF');
 // helmet
 line([[-100,-350],[-106,-318]],5,I);shape(blob([[-146,-262],[-144,-300],[-108,-322],[-74,-302],[-68,-262]],1,0),c(C.tom),5);R(-140,-280,70,8,c('#FBEFD6'));shape(blob([[-150,-262],[-108,-268],[-64,-262],[-70,-252],[-108,-256],[-146,-252]],1,0),I,0)}
SETS.vicolo={floor:1180,out:true,bg(o){const c=light(o,'vicolo',VC);
 sky(c,{id:23,hor:300,sun:[540,120],moon:[566,128],low:[520,420],dawn:[600,300],clouds:[[450,120,.7],[640,40,.6]]});
 // dome with majolica scales, far away
 G(()=>{ctx.translate(596,232);const f=.3,P=blob([[-62,0],[-66,-44],[-40,-92],[0,-112],[40,-92],[66,-44],[62,0]],1,0);R(-70,0,140,90,c('#F7E3A8',f));fill(P,c('#5FA98A',f));G(()=>{ctx.clip(P);for(let r=0;r<7;r++){const A=new Path2D();for(let i=-5;i<6;i++){A.moveTo(i*22+(r%2)*11+11,-r*16);A.arc(i*22+(r%2)*11,-r*16,11,0,Math.PI)}fill(A,c(r%3===1?C.yel:r%3===2?'#3F8D72':'#5FA98A',f))}});R(-9,-142,18,34,c('#F7E3A8',f));fill(poly([[-12,-140],[0,-160],[12,-140]],1,0),c('#3F8D72',f));line([[0,-160],[0,-182]],3.5,c.I(f+.2));R(-74,-6,148,10,c('#FFF6E0',f))});
 // the end of the lane: a house on an arch, behind it the sea
 {const f=.2,I=c.I(.35);R(476,540,140,400,c.s[1]);if(c.night&&!c.rain)R(0,0,0,0,'#000');const s1='#2F97A8';fill(poly([[470,700],[505,672],[530,646],[548,650],[574,676],[620,700]],1,0),c('#8AA6BF',.35));R(470,700,150,120,c(s1,.12));R(470,752,150,100,c('#4FB3B4',.08));R(470,818,150,60,c('#8FD6CB',.05));segs([[486,722,506,722],[548,734,580,734],[500,768,530,768],[560,786,588,786],[492,800,512,800]],3,c('#BFE9E2',.1));fill(poly([[552,716],[552,672],[576,716]],1,0),c('#FFFFFF',.1));fill(poly([[536,720],[584,720],[574,730],[546,730]],1,0),c(C.tom,.2));
  const W=new Path2D();W.rect(424,262,244,660);W.moveTo(594,925);W.lineTo(594,634);W.arc(543,634,51,0,Math.PI,true);W.lineTo(492,925);W.closePath();ctx.fillStyle=c('#F7E3A8',f);ctx.fill(W,'evenodd');const A=archP(492,583,102,340);ink(A,13,c('#FFF6E0',f));ink(A,3.5,I);
  R(424,530,244,8,c('#E9CC86',f));fin(c,543,350,54,96,501,{far:f,iw:3,sw:27,lit:1,box:1});roof(c,424,668,262,34,502,f,3)}
 // middle houses and the little flying arch that holds them apart
 {const f=.1,I=c.I(.2);for(const[x0,x1,col,id]of[[300,446,'#F3D9A6',1],[640,790,'#E3A096',2]]){R(x0,-320,x1-x0,1360,c(col,f));G(()=>{ctx.beginPath();ctx.rect(x0,-320,x1-x0,1360);ctx.clip();worn(c,(x0+x1)/2,250,120,190,col,.3,id+503,f);worn(c,(x0+x1)/2+20,700,140,160,col,-.13,id+505,f);R(x0,900,x1-x0,140,mix(c(col,f),c('#7A4A3A'),.26))});line(id===1?[[x1,-320],[x1,968]]:[[x0,-320],[x0,968]],5,I)}
  fin(c,396,96,48,92,510,{far:f,iw:4,sw:22});fin(c,692,70,48,92,511,{far:f,iw:4,sw:22,sh:'shut'});fin(c,398,470,46,96,512,{far:f,iw:4,sw:20,box:1});fin(c,690,520,46,96,513,{far:f,iw:4,sw:20});
  const P=new Path2D();P.moveTo(444,352);P.lineTo(642,352);P.lineTo(642,470);P.quadraticCurveTo(636,384,543,382);P.quadraticCurveTo(450,384,444,470);P.closePath();fill(P,c('#F0CFA0',f));G(()=>{ctx.translate(2,-2);ink(P,4.5,I)});cap(c,[[446,354],[640,354]],14,506,4,34);
  {const D=archP(398,770,44,190);fill(D,c('#7A5A50',f));ink(D,4,I);const E=archP(650,790,44,176);fill(E,c('#2F6E58',f));ink(E,4,I)}}
 // steps climb towards the light
 {const n=6;for(let i=n-1;i>=0;i--){const u=i/n,y=1034-i*21,w=lerp(224,96,Math.pow(u,.8)),x=543;fill(poly([[x-w,y-21],[x+w,y-21],[x+w+12,y],[x-w-12,y]],i,0),c.snow?c('#EEF4F8'):c('#DCD2C6'));R(x-w-12,y,w*2+24,13,c('#B4A7A2'));line([[x-w-12,y],[x+w+12,y]],3.5,c.I(.35))}}
 // near houses
 const near=(x0,x1,col,id)=>{const P=poly([[x0,-320],[x1,-320],[x1,1040],[x0,1040]],id,0);fill(P,c(col));return P};
 const L=near(X0,330,'#E09070',520);G(()=>{ctx.clip(L);worn(c,220,330,260,150,'#E09070',.24,521);worn(c,60,640,260,190,'#E09070',-.16,522);worn(c,-240,420,260,240,'#E09070',.24,523);bricks(c,286,560,130,150,524);bricks(c,150,966,190,120,525);bricks(c,-260,700,200,160,526);R(X0,1004,830,40,c('#A86A54'));grain(X0,-300,830,1340,.06)});ink(L,6);
 const D=near(752,X1,'#F0C274',530);G(()=>{ctx.clip(D);worn(c,900,420,250,170,'#F0C274',.32,531);worn(c,1060,700,230,150,'#F0C274',-.14,532);worn(c,1330,420,260,240,'#F0C274',-.14,533);bricks(c,1072,428,120,90,534);bricks(c,806,900,120,130,535);R(752,1004,810,40,c('#B98A4E'));grain(752,-300,820,1340,.06)});ink(D,6);
 fin(c,78,206,78,136,540,{sw:38,box:1,lace:1,lit:1});fin(c,248,206,78,136,541,{sw:38,sh:'half'});fin(c,-120,206,78,136,542,{sw:38});fin(c,-300,206,78,136,543,{sw:38,sh:'shut'});fin(c,-120,520,78,150,544,{sw:38,box:1});fin(c,-300,520,78,150,545,{sw:38});
 for(const[x,q]of[[78,0],[248,1],[-120,2],[-300,3],[846,4],[1010,5],[1200,6],[1380,7]])fin(c,x,-128,78,136,570+q,{sw:38,box:q%3===1,sh:q===4||q===2?'shut':'open'});
 fin(c,846,200,78,136,550,{sw:38,box:1});fin(c,1010,200,78,136,551,{sw:38,lit:1,free:1});fin(c,1200,200,78,136,552,{sw:38});fin(c,1380,200,78,136,553,{sw:38,box:1});fin(c,1012,520,84,132,554,{sw:36,lit:0,free:1});fin(c,1200,520,78,132,555,{sw:38,box:1});fin(c,1380,520,78,132,556,{sw:38});
 // drain pipe, cables, a doorbell nobody hears
 line([[318,-300],[318,1020]],13,C.ink);line([[318,-300],[318,1020]],7,c('#8FA79E'));for(const y of[130,480,840])B(306,y,24,14,c('#6F8A80'),4,y);
 // little shrine: a star, a candle, fresh flowers every morning
 at(62,452,()=>{const P=archP(-46,0,92,150);shape(P,c('#FBEFD6'),5);const Z=archP(-32,14,64,120);fill(Z,c.lit?'#4C78B4':c('#6FA6CC'));if(c.lit)G(()=>{ctx.clip(Z);ctx.globalAlpha=.5;fill(ell(-10,104,46,46,1,0),GLOW)});ink(Z,4);const S=new Path2D();for(let i=0;i<10;i++){const a=i/10*TAU-TAU/4,r=i%2?8:20;S[i?'lineTo':'moveTo'](Math.cos(a)*r,58+Math.sin(a)*r)}S.closePath();shape(S,c.lit?GLOW:c(C.yel),3.5,1,-1);B(-54,134,108,15,c('#FBEFD6'),4,1);R(-15,108,9,26,c('#FFFFFF'));line([[-10,108],[-10,102]],3,C.ink);shape(poly([[6,134],[2,112],[26,112],[22,134]],1,0),c(C.tealL),3.5,1,-1);for(const q of[[2,102,C.tom],[14,94,C.pink],[26,103,C.tom],[14,107,C.yel]])shape(ell(q[0],q[1],8,8,1,0),c(q[2]),3,1,-1);cap(c,[[-40,10],[0,-2],[40,10]],10,507,4,20)});
 // number tile and a door with a bead curtain
 at(1012,756,()=>{const O=archP(-66,0,132,280);fill(O,c('#FBEFD6'));ink(O,5);const E=archP(-50,16,100,264);fill(E,c.lit?'#F3C56E':c('#5B4A52'));G(()=>{ctx.clip(E);const cs=[C.tom,'#FBEFD6',C.tealL,C.yel];for(let k=0;k<4;k++){const P=new Path2D();for(let i=k;i<17;i+=4)for(let j=0;j<18;j++){const x=-48+i*6.1,y=62+j*12.5+((i*7)%5);P.moveTo(x+2.9,y);P.ellipse(x,y,2.9,5.6,0,0,7)}fill(P,warm(c,cs[k],.35))}R(-50,50,100,9,c(C.wood))});ink(E,4)});
 at(918,810,()=>{shape(rr(-24,-24,48,48,3),c('#FFFFFF'),4,2,-2);ink(rr(-18,-18,36,36,2),3,c('#3F7FBF'));text('7',0,13,33,c('#2F62A0'))});
 lantern(c,756,436,1);
 // flower pots by the doorstep
 for(const[x,s,k]of[[1096,.9,1],[928,.72,2]])at(x,1064,()=>{shape(blob([[-36,-58],[-46,-88],[-20,-118],[18,-116],[44,-90],[36,-58]],k,2),c.snow?c('#DCEAF0'):c(LEAF),5);if(!c.snow)for(const q of[[-22,-88],[2,-104],[24,-84],[-2,-78]])shape(ell(q[0],q[1],9,9,1,0),c(k===1?C.pink:C.yel),3,1,-1);Q([[-38,-60],[38,-60],[27,0],[-27,0]],c(COTTO),5,k)},s);
 // dark flagstones
 if(c.snow)snowGround(c,1036,560);else{R(X0,1036,X1-X0,490,c('#C9BDB4'));const P=new Path2D(),yy=[1036,1082,1138,1206,1290,1394,1530];for(let r=0;r<6;r++){P.moveTo(X0,yy[r]);P.lineTo(X1,yy[r]);const k=1+r*.2;for(let q=-9;q<9;q++){const x=540+(q+(r%2)*.5)*170;const a=540+(x-540)*k,b=540+(x-540)*(k+.2);P.moveTo(a,yy[r]);P.lineTo(b,yy[r+1])}}ink(P,4,c('#A3968F'));for(let i=0;i<14;i++){const x=X0+hash(i,61)*(X1-X0),y=1060+hash(i,62)*430;fill(ell(x,y,40+hash(i,63)*40,6+(y-1036)*.02,i,0),c(i%2?'#DCD2C6':'#B4A7A2'))}line([[X0,1036],[X1,1036]],5,C.ink);grain(X0,1036,X1-X0,480,.07)}
 if(c.lit)G(()=>{ctx.globalAlpha=.16;fill(poly([[962,1036],[1062,1036],[1110,1200],[900,1200]],1,0),GLOW)});mist(c,900,130,.3);
 at(50,1128,()=>vespaFront(c),1.02);
 puddle(c,470,1258,150,561);puddle(c,850,1330,170,562)},
live(o){const c=light(o,'vicolo',VC);
 // swallows
 if(c.day&&!c.rain||c.morn)for(let i=0;i<3;i++){const u=(T*.09+i*.31)%1,x=lerp(330,760,u)+Math.sin(T+i)*20,y=[70,160,40][i]+Math.sin(u*7+i)*30,f=Math.sin(T*14+i*2)*7;line([[x-18,y-6-f],[x-6,y-2],[x,y+3],[x+6,y-2],[x+18,y-6-f]],4,C.ink)}
 if(!c.snow){rope(c,[430,196],[656,186],16,[[.2,'towel'],[.5,'stripes'],[.8,'socks']],.72,.1);rope(c,[140,2],[952,-10],58,[[.07,'socks'],[.2,'pants'],[.39,'sheet'],[.57,'shirt'],[.74,'apron'],[.89,'towel']],1.02)}
 // lunch goes up in a basket: the lady upstairs does not like stairs
 {const u=(T*.055)%1,q=u<.25?EZ.s(u*4):u<.45?1:u<.75?EZ.s(1-(u-.45)/.3):0,y=lerp(400,476,q)-(c.snow?8:0),a=Math.sin(T*1.3)*.03;G(()=>{ctx.translate(1010,330);ctx.rotate(a);line([[0,-4],[0,y-372]],3.5,C.ink);for(const k of[-9,9])shape(ell(k,1,9,8,1,0),warm(c,'#F0B992',.3),3,1,-1);ctx.translate(0,y-330);ink(curve([[-27,0],[-20,-34],[0,-43],[20,-34],[27,0]],0,0),5);shape(blob([[-16,2],[-26,-24],[-18,-30],[-2,0]],1,0),c('#D98B3E'),4,2,-2);shape(blob([[2,2],[4,-18],[16,-22],[22,2]],1,0),c(C.tom),4,2,-2);shape(poly([[-31,0],[31,0],[23,31],[-23,31]],1,0),c('#C98E4E'),5,2,-2);segs([[-27,11,27,11],[-25,21,25,21]],3,c('#8E5A2E'))});
  // the cat below has noticed
  G(()=>{ctx.translate(1012,651);const f=warm(c,'#E6E1DA',.32),g=warm(c,'#8C8FA0',.35),w=Math.sin(T*1.6)*12;const tl=curve([[34,-6],[52,14],[44+w*.4,44],[56+w,66]],0,0);ink(tl,19);ink(tl,11,g);shape(blob([[-30,0],[-34,-36],[-20,-70],[14,-72],[36,-40],[38,0]],1,0),f,5,2,-2);fill(blob([[8,-70],[34,-42],[36,-8],[16,-20],[6,-44]],1,0),g);
   ctx.translate(-8,-74);ctx.rotate(-.1-(1-q)*.16);shape(blob([[-31,-4],[-34,-32],[-31,-58],[-15,-44],[13,-44],[29,-58],[32,-32],[29,-4],[0,8]],1,0),f,5,2,-2);fill(blob([[8,-43],[29,-56],[31,-32],[14,-26]],1,0),g);const b=blinkAt(T,83);for(const k of[-1,1]){if(b>.6)line([[k*13-7,-22],[k*13+6,-22]],3.5,C.ink);else{fill(ell(k*13,-23,8.5,10,1,0),c.lit?'#D9F07A':'#C9E27A');fill(ell(k*13+1,-26-(1-q)*2,3.6,6,1,0),C.ink)}}fill(poly([[-5,-10],[4,-10],[0,-5]],1,0),c(C.pink));for(const k of[-1,1])line([[k*14,-6],[k*34,-9]],2.5,C.ink)})}
 // candle of the shrine
 {const f=Math.sin(T*9)*1.5;fill(blob([[49,551],[52,540-f],[55,551],[52,556]],1,0),'#FFB347')}
 if(c.lit&&!c.rain)for(let i=0;i<3;i++)dot(800+Math.cos(T*2.6+i*2.2)*(24+i*9),462+Math.sin(T*3.3+i*1.7)*(18+i*6),3.4,'#FFF3D2');
 ripples(c,[[470,1258,180],[850,1330,220]])}};

/* ================= STREET: arcades, small shops, two far towers (one is tired) and an umbrella pine ================= */
const SI={sky:{day:['#A5BFEA','#DCE7F6'],morning:['#E7B9C4','#FBE3CC'],evening:['#C2688A','#F7B58C'],night:['#1F2558','#3A4688']},et:[[.95,.77,.74],[10,6,34]],ov:{night:{'#D9785F':'#87505A','#F0C06C':'#A8805A','#F7E6C4':'#B29C8A','#C69C86':'#C08A58','#D8B49C':'#CE9C66','#CFC5BE':'#6C6E98','#B9ADA8':'#575A86','#E4DCD4':'#888AB0','#9DC2AE':'#5E7A7C','#86AE9A':'#4E6A70','#6F9886':'#41595F'}}};
const loaf=(c,x,y,w,k,far)=>{const col=warm(c,k%3===1?'#E0A55C':'#C9803F',.2,far);if(k%3===2){fill(ell(x,y-w*.26,w*.5,w*.27,k,0),col);segs([[x-w*.2,y-w*.36,x-w*.05,y-w*.2],[x+w*.05,y-w*.38,x+w*.2,y-w*.22]],3,warm(c,'#F3D3A0',.2,far))}else{fill(rr(x-w*.5,y-w*.44,w,w*.44,w*.2),col);segs([[x-w*.22,y-w*.36,x-w*.12,y-w*.16],[x,y-w*.36,x+w*.1,y-w*.16],[x+w*.22,y-w*.36,x+w*.32,y-w*.16]],3,warm(c,'#F3D3A0',.2,far))}};
SETS.street_it={floor:1180,out:true,bg(o){const c=light(o,'streetit',SI);
 sky(c,{id:25,hor:180,sun:[512,60],moon:[512,64],low:[548,196],dawn:[540,170],clouds:[[430,60,.6],[700,110,.6]]});
 // hill, two towers, pines
 fill(wave(214,16,601,420,170),c.snow?c(SNOW,.4):c('#86B48E',.38));for(const q of[[398,250,16,300,.012],[432,250,17,190,.105]])at(q[0],q[1],()=>{const f=.34;R(-q[2],-q[3],q[2]*2,q[3]+20,c('#B5654C',f));R(-q[2]-4,-q[3]-10,q[2]*2+8,12,c('#B5654C',f));for(let y=-q[3]+22;y<-10;y+=44)R(-4,y,8,14,c.lit?mix(GLOW,c.s[1],.3):c('#7A4238',f));segs([-9,0,9].map(x=>[x,-q[3]-10,x,-q[3]-18]),6,c('#B5654C',f))},1,q[4]);
 for(const q of[[480,262,22,110],[504,262,20,86],[560,262,20,72]])cypress(c,q[0],q[1],q[2],q[3],q[0],.3);pino(c,640,266,.7,602,.16);pino(c,724,268,.5,603,.26);
 // three houses above one long arcade
 const house=(x0,x1,top,col,id)=>{const P=poly([[x0,top],[x1,top],[x1,1012],[x0,1012]],id,0);fill(P,c(col));return P};
 {const M=house(345,742,262,'#F7E6C4',610);G(()=>{ctx.clip(M);worn(c,420,330,150,60,'#F7E6C4',-.1,611);grain(345,262,400,300,.05)});ink(M,5);roof(c,345,742,262,34,612,.04,5);B(648,196,28,40,c('#D9785F',.08),4,1,c.I(.1))}
 const L=house(X0,345,58,'#D9785F',613);G(()=>{ctx.clip(L);worn(c,260,240,190,130,'#D9785F',.18,614);worn(c,-80,120,220,120,'#D9785F',-.16,615);worn(c,-320,260,200,130,'#D9785F',.18,616);bricks(c,330,300,70,60,617);grain(X0,58,830,500,.06)});ink(L,6);
 const D=house(742,X1,24,'#F0C06C',620);G(()=>{ctx.clip(D);worn(c,820,240,180,120,'#F0C06C',.3,621);worn(c,1110,120,200,120,'#F0C06C',-.14,622);worn(c,1400,240,220,150,'#F0C06C',.3,623);bricks(c,760,330,70,60,624);grain(742,24,820,520,.06)});ink(D,6);
 for(const[x,i]of[[-380,0],[-230,1],[-80,2],[76,3],[240,4]])fin(c,x,112,64,122,630+i,{sw:32,box:i%2,sh:i===0||i===4?'half':'open',lace:i===3,lit:i===3?1:undefined});
 for(const[x,i]of[[838,0],[1000,1],[1160,2],[1320,3],[1480,4]])fin(c,x,92,64,136,640+i,{sw:32,box:i%2===0,sh:i===3?'shut':'open',lit:i===1?1:undefined});
 roof(c,X0,345,58,50,625);roof(c,742,X1,24,46,626);
 // arcade: openings, vaults and shops in the shade
 const bays=[-437,53,543,1033,1523],AR=205;const open=(x,e=0)=>{const P=new Path2D();P.moveTo(x-AR-e,1014);P.lineTo(x-AR-e,640);P.bezierCurveTo(x-AR-e,540-e,x-AR*.62,470-e,x,470-e);P.bezierCurveTo(x+AR*.62,470-e,x+AR+e,540-e,x+AR+e,640);P.lineTo(x+AR+e,1014);P.closePath();return P};
 bays.forEach((x,i)=>{const P=open(x),col=['#D9785F','#D9785F','#F7E6C4','#F0C06C','#F0C06C'][i],G1=c.lit?mix(GLOW,c('#FFFFFF'),.08):c('#93BCC4',.06),fr=[0,c('#3E5A78'),c('#9DC2AE'),c('#F4EFE2'),0][i]||c('#7A5A50');fill(open(x,15),mix(c(col),'#FFF3DA',c.night?.12:.38));fill(P,c('#C69C86'));
  G(()=>{ctx.clip(P);fill(poly([[x-AR,1014],[x-AR+34,985],[x+AR-34,985],[x+AR,1014]],1,0),c('#9A7A70'));const V=new Path2D();V.moveTo(x-AR,630);V.quadraticCurveTo(x,480,x+AR,630);V.lineTo(x+AR,460);V.lineTo(x-AR,460);V.closePath();fill(V,c('#D8B49C'));ink(curve([[x-AR,632],[x-90,566],[x,550],[x+90,566],[x+AR,632]],0,0),4,c('#A67E6C'));
   if(i===0||i===4){pers(c,x-60,640,60,350,.05,4,'#8A6A5A');pers(c,x,640,60,350,.05,4,'#8A6A5A')}
   if(i===1){// tobacco and newspapers; the iron shutter comes down at night
    B(x-160,610,330,384,fr,5,1,c.I(.1));R(x-144,632,212,250,G1);R(x+86,632,68,358,G1);R(x-144,892,212,88,c('#2F4862'));
    const cs=['#FBEFD6',C.tom,C.yel,C.pink,C.aqua];for(let r=0;r<4;r++)for(let q=0;q<5;q++){const a=x-138+q*41,b=644+r*58;fill(rr(a,b,33,44,2),warm(c,cs[(q+r*2)%5],.25,.05));R(a+5,b+7,23,5,c('#5B6072'));R(a+5,b+16,q%2?14:23,q%2?20:4,c('#5B6072',.4))}
    if(c.night){R(x-146,630,216,360,c('#8792A6'));const S=[];for(let y=640;y<990;y+=13)S.push([x-146,y,x+70,y]);segs(S,3,c('#667089'))}else{const S=[];R(x-146,630,216,22,c('#8792A6'));for(let y=636;y<652;y+=8)S.push([x-146,y,x+70,y]);segs(S,3,c('#667089'))}}
   if(i===2){// the bakery: the door on the left, warm bread on the right
    B(x-160,610,330,384,fr,5,2,c.I(.12));R(x-60,632,214,214,G1);for(const y of[700,768,838]){R(x-60,y,214,8,c('#A9724A',.1));for(let q=0;q<4;q++)loaf(c,x-32+q*52,y,q%2?44:40,q+y%7+(y===768?1:0),.08)}for(const q of[72,96,120])fill(rr(x+q,634,9,40,4),warm(c,'#D99B55',.2,.05));
    R(x-60,856,214,130,c('#86AE9A'));ink(rr(x-50,868,194,106,3),4,c('#6F9886'));R(x-144,632,72,354,c('#86AE9A'));R(x-134,644,52,214,G1);dot(x-80,880,5,c(C.yel));
    at(x-108,700,()=>{line([[-18,-10],[0,-30],[18,-10]],3,C.ink);shape(rr(-37,-12,74,32,4),c.night?'#F2E0C0':c('#FBEFD6'),4,1,-1);text(c.night?'CHIUSO':'APERTO',0,10,16,c.night?C.tomD:c('#2F6E58'),SH8)},1,-.05)}
   if(i===3){// the chemist
    B(x-172,610,330,384,fr,5,3,c.I(.1));R(x-88,632,230,240,c.lit?'#EAF7DF':c('#BFE0DC',.05));R(x-158,632,58,356,c.lit?'#EAF7DF':c('#BFE0DC',.05));R(x-88,884,230,100,c('#5FAE84'));for(const y of[712,790]){R(x-88,y,230,7,c('#8FB3AE'));for(let q=0;q<7;q++)fill(rr(x-80+q*32,y-[40,28,48,34,40,26,46][q],22,[40,28,48,34,40,26,46][q],3),warm(c,['#FFFFFF','#8FC9B0',C.pink,'#FFFFFF','#8CB4DC',C.yel,'#FFFFFF'][q],.2,.05))}
    at(x-46,872,()=>{fill(poly([[-26,-34],[26,-34],[17,0],[-17,0]],1,0),c('#FFFFFF'));ink(poly([[-26,-34],[26,-34],[17,0],[-17,0]],1,0),4);line([[8,-34],[26,-66]],8,C.ink);dia(0,-17,9,c('#3E9C68'))});at(x+90,872,()=>{line([[0,0],[0,-54]],5,C.ink);line([[-28,-46],[28,-46]],4,C.ink);for(const k of[-28,28]){segs([[k,-46,k-10,-26],[k,-46,k+10,-26]],2,C.ink);line([[k-12,-26],[k,-20],[k+12,-26]],4,C.ink)}})}
   G(()=>{ctx.globalAlpha=c.lit?.1:.2;fill(poly([[x-AR,640],[x-AR,460],[x+AR,460],[x+AR,640],[x+AR-30,600],[x,545],[x-AR+30,600]],1,0),c('#6B4A52'))})});
  G(()=>{ctx.translate(3,-3);ink(P,6)});
  if(i<4){const q=x+245,cl2=[0,1,2,3][i];if(i===0||i===1||i===2||i===3){B(q-50,612,100,22,mix(c(col),'#FFF3DA',c.night?.2:.6),4,4);B(q-46,972,92,42,mix(c(col),c('#8A6A5A'),.35),4,5)}}
  // lamps hang in the arches
  {const a=c.lit;line([[x,470],[x,520]],4,C.ink);if(a)halo(c,x,546,92);shape(blob([[x-20,532],[x-15,518],[x+15,518],[x+20,532],[x+13,562],[x-13,562]],1,0),a?'#FFE9A8':c('#FBEFD6'),4,2,-2)}});
 // signs
 {const T1=rr(-6,288,82,90,8);shape(T1,c.lit?'#274A86':c('#274A86'),5);text('T',35,362,74,c.lit?'#FFF6DC':c('#FFFFFF'));cap(c,[[-6,290],[76,290]],13,651,4,30)}sign(c,204,300,244,66,'TABACCHI',30,{bg:'#274A86',fg:'#FFF6DC'});
 sign(c,543,300,290,70,'PANIFICIO',34,{fg:'#8A4523',rim:'#C9803F'});sign(c,893,298,214,66,'FARMACIA',26,{fg:'#1F7A4C',rim:'#3E9C68'});
 line([[1046,276],[1046,296]],6,C.ink);
 // pavement and an old street: pebbles with two smooth tracks for the wheels
 if(c.snow)snowGround(c,1022,660);else{R(X0,1012,X1-X0,60,c('#E4DCD4'));R(X0,1066,X1-X0,12,c('#A89C98'));line([[X0,1012],[X1,1012]],5,C.ink);const S=[];for(let x=X0+40;x<X1;x+=150)S.push([x,1014,x+(x-540)*.05,1066]);segs(S,3.5,c('#C2B6AF'));R(X0,1078,X1-X0,450,c('#CFC5BE'));const P=new Path2D();let y=1092,r=0;while(y<1520){const k=.55+(y-1078)*.0022,s=42*k;for(let x=X0+(r%2)*s*.5;x<X1;x+=s){const a=hash(r,Math.round(x));P.moveTo(x+s*.38,y);P.ellipse(x,y+a*3,s*.36,s*.2,0,0,7)}y+=s*.52;r++}ink(P,2.8,c('#B9ADA8'));
  for(const[a,h]of[[1118,44],[1272,64]]){R(X0,a,X1-X0,h,c('#E4DCD4'));line([[X0,a],[X1,a]],3.5,c('#A89C98'));line([[X0,a+h],[X1,a+h]],3.5,c('#A89C98'));const Z=[];for(let x=X0+90;x<X1;x+=230)Z.push([x,a+3,x+(x-540)*.04,a+h-3]);segs(Z,3.5,c('#B9ADA8'))}grain(X0,1012,X1-X0,510,.06)}
 if(c.lit)G(()=>{ctx.globalAlpha=.17;for(const x of[53,543,1033])fill(poly([[x-160,1014],[x+160,1014],[x+240,1190],[x-240,1190]],1,0),GLOW)});mist(c,936,90,.3);if(c.morn&&c.sun)G(()=>{ctx.globalAlpha=.18;for(const x of[53,543,1033])fill(poly([[x-150,1080],[x+110,1080],[x+260,1500],[x-60,1500]],1,0),'#FFF3C4')});
 // road works, the best free show in town
 at(-20,1106,()=>{fill(ell(-6,-2,104,20,1,0),c('#6E5A5C'));fill(ell(-6,2,90,14,1,0),c('#4A3A44'));shape(blob([[-150,6],[-140,-24],[-108,-44],[-76,-22],[-66,8]],1,2),c('#A9805E'),5)});
 at(1064,1118,()=>{// bicycle with today's bread
  const bl=c('#3F7FA8');for(const x of[-74,78]){ink(ell(x,-52,51,51,1,0),8,C.ink);const S=[];for(let i=0;i<6;i++){const a=i/6*Math.PI+.2;S.push([x+Math.cos(a)*47,-52+Math.sin(a)*47,x-Math.cos(a)*47,-52-Math.sin(a)*47])}segs(S,1.8,c('#8A8FA0'));dot(x,-52,6,C.ink)}
  const Fm=[[-74,-52,-36,-128],[-36,-128,30,-52],[30,-52,-62,-150],[-36,-128,48,-138],[78,-52,42,-160],[30,-52,78,-52]];segs(Fm,12,C.ink);segs(Fm,6,bl);line([[42,-160],[26,-174],[-2,-172]],7,C.ink);line([[-34,-128],[-30,-150]],6,C.ink);shape(rr(18,-164,46,12,5),c('#7A3B2A'),4,2,-2);
  for(const[a,b]of[[-108,-196],[-96,-206],[-122,-190]])shape(poly([[-96,-140],[-84,-140],[b+110,b*1],[a+4,b]],1,0),c('#D99B55'),0);Q([[-132,-150],[-70,-150],[-80,-104],[-122,-104]],c('#C98E4E'),5,7);segs([[-128,-136,-74,-136],[-126,-120,-77,-120]],3,c('#8E5A2E'))});
 puddle(c,330,1240,150,661);puddle(c,800,1370,190,662);puddle(c,600,1108,90,663)},
live(o){const c=light(o,'streetit',SI);sunLive(c,512,60,38);
 // the green cross never sleeps
 {const k=Math.floor(T*2.2)%6,cr=(r,w)=>{const P=new Path2D();P.rect(1046-w,330-r,w*2,r*2);P.rect(1046-r,330-w,r*2,w*2);return P};if(c.lit){ctx.globalAlpha=.16+.06*Math.sin(T*3);fill(ell(1046,330,86,86,1,0),'#7DF0A0');ctx.globalAlpha=1}const O=cr(40,17);ink(O,13);fill(O,c.day||c.morn?c('#2E9C5E'):'#1F8A50');if(k<4){const g=cr(9+k*9,4+k*3.4);fill(g,'#8DF5AE')}else{ctx.strokeStyle='#D9FFE2';ctx.lineWidth=4;ctx.stroke(cr(34,12))}}
 // the digger's helmet and the pensioner who knows how it should be done
 if(!c.night){const u=(T*.42)%1,h=u<.5?EZ.s(u*2):EZ.s(2-u*2);G(()=>{ctx.translate(-20,1106);G(()=>{ctx.beginPath();ctx.rect(-120,-200,260,200);ctx.clip();const P=blob([[-34,30],[-30,-2],[0,-20],[28,-2],[32,30]],1,0);G(()=>{ctx.translate(22,20-h*30);shape(P,c(C.yel),5,2,-2);line([[-36,20],[36,20]],7,C.ink)});G(()=>{ctx.translate(-46,-10-h*34);ctx.rotate(-.5+h*.5);line([[6,60],[0,0]],8,C.ink);line([[6,60],[0,0]],3.5,c('#C98E4E'));shape(blob([[-15,0],[-14,-26],[0,-38],[14,-26],[15,0]],1,0),c('#9AA6B8'),4,2,-2)})});if(u>.42&&u<.62){const v=(u-.42)/.2,A=new Path2D();for(let i=0;i<5;i++){const x=-60-v*50-i*7,y=-70-Math.sin(v*3.14)*30+i*6;A.moveTo(x+5,y);A.arc(x,y,5,0,7)}fill(A,c('#8A6248'))}})}
 // barrier
 G(()=>{ctx.translate(-32,1122);for(const x of[-66,62]){line([[x-14,0],[x,-92],[x+14,0]],6,C.ink)}const P=rr(-96,-98,190,30,3);fill(P,c('#FBEFD6'));G(()=>{ctx.clip(P);const S=new Path2D();for(let i=0;i<6;i++){const x=-110+i*40;S.moveTo(x,-66);S.lineTo(x+20,-66);S.lineTo(x+38,-100);S.lineTo(x+18,-100);S.closePath()}fill(S,c(C.tom))});G(()=>{ctx.translate(2,-2);ink(P,5)});const on=Math.sin(T*4)>0;if(on&&c.lit)halo(c,62,-116,60);shape(ell(62,-114,12,14,1,0),on?'#FFC04A':c('#D9803A'),4,2,-2)});
 if(!c.night&&!c.rain){const n=Math.max(0,Math.sin(T*.8)-.5)*Math.sin(T*9)*.16;G(()=>{ctx.translate(84,1112);for(const x of[-13,15]){line([[x,-112],[x,-8]],23,C.ink);line([[x,-112],[x,-12]],13,c('#7B7F92'));shape(blob([[x-24,0],[x-20,-13],[x+6,-15],[x+10,0]],1,0),c('#5A3A34'),4,1,-1)}
  shape(blob([[-34,-104],[-42,-160],[-40,-214],[-12,-240],[22,-232],[40,-196],[42,-148],[38,-104],[2,-98]],1,0),c('#D3BC8E'),5,2,-2);line([[24,-206],[42,-166],[26,-140]],19,C.ink);line([[24,-206],[42,-166],[26,-140]],11,c('#BFA573'));shape(ell(21,-138,11,9,1,0),c('#F0B992'),4,1,-1);
  ctx.translate(-14,-238);ctx.rotate(-.1+n);shape(ell(0,-22,25,27,1,0),c('#F0B992'),5,2,-2);shape(ell(-27,-17,9,7,1,0),c('#E89A78'),4,1,-1);line([[-16,-6],[-24,-7]],3,C.ink);dot(-13,-25,3,C.ink);shape(ell(9,-20,6,8,1,0),c('#F0B992'),3,1,-1);fill(ell(16,-8,9,7,1,0),c('#EDEBE8'));shape(blob([[-44,-32],[-30,-46],[-4,-56],[22,-46],[27,-30],[0,-33]],1,0),c('#8A7F6E'),5,2,-2)})}
 ripples(c,[[330,1240,170],[800,1370,220],[600,1108,90]])}};

/* ================= MARKET: mint sky, three striped stalls, swordfish and hanging cheese ================= */
const MI={sky:{day:['#93D6C8','#D9F2DF'],morning:['#F0C6A8','#FCEBC4'],evening:['#D7685F','#F9C486'],night:['#17305A','#2E5580']},et:[[.98,.8,.7],[8,4,24]],ov:{night:{'#F4DFB6':'#B58A5E','#E4CB9B':'#9A744F','#EBD8B8':'#6E6D94','#E3CEAA':'#64638D','#F5F9FA':'#A9B9DC','#D5E8EE':'#8398C6','#FFF9EC':'#A99C9E','#CFE6EA':'#99958F','#A9CDD6':'#837F84','#DCECEF':'#8C92AA','#A8CBDA':'#6A79A0','#4C86A8':'#3D6189','#3F9468':'#37695F','#4FA06E':'#3E6E66'}}};
function heap(c,x,y,w,r,col,id,d,rows=2){const n=Math.floor(w/(r*1.75));for(let k=rows;k>=0;k--){const m=n-k;for(let i=0;i<m;i++){const px=x+(i-(m-1)/2)*r*1.78,py=y-r*.7-k*r*1.2;dot(px,py,r+3,warm(c,mix(col,C.ink,.5),.4));dot(px,py,r-1,warm(c,hash(i+k,id)>.7?mix(col,'#FFF0B0',.2):col,.22));if(d)d(px,py)}}}
/* price on a stick */
const tag=(c,x,y,s,w=78,r=-.04)=>at(x,y,()=>{ctx.font='800 25px Sh';w=Math.max(w,ctx.measureText(s).width+20);line([[0,0],[0,34]],4,C.ink);shape(poly([[-w/2,-20],[w/2,-23],[w/2-2,17],[-w/2+2,19]],w,.5),c.lit?'#FFF3CF':c('#FFFDF5'),4,2,-2);text(s,0,9,25,c.lit?C.tomD:c(C.tomD),SH8)},1,r);
/* open wooden crate seen a little from above; fruit first, then the front board */
function crate(c,x,y,w,h,id){const col=warm(c,'#D9A366',.35),d=warm(c,'#A8713F',.4);for(let i=0;i<2;i++)B(x-w/2,y-h+i*h/2+2,w,h/2-5,col,4.5,id+i);for(const k of[-1,1])B(x+k*(w/2-9)-7,y-h-5,14,h+4,d,4,id+k+5)}
function fish(c,x,y,l,col,id,r=0,far=0){at(x,y,()=>{const h=l*.17;shape(poly([[l*.36,0],[l*.56,-h],[l*.5,0],[l*.56,h]],id,.5),c(mix(col,C.ink,.12),far),4,1,-1);const P=blob([[-l*.5,2],[-l*.3,-h],[0,-h*1.15],[l*.26,-h*.6],[l*.4,0],[l*.26,h*.6],[0,h],[-l*.3,h*.8]],id,.6);fill(P,c(col,far));G(()=>{ctx.clip(P);fill(ell(-l*.02,h*.9,l*.42,h*.7,1,0),c('#F5F9FA',far))});G(()=>{ctx.translate(1,-1);ink(P,4)});dot(-l*.36,-h*.2,4.2,'#FFFFFF');dot(-l*.36,-h*.2,2.2,C.ink);line([[-l*.24,-h*.7],[-l*.2,0],[-l*.25,h*.6]],2.5,C.ink)},1,r)}
SETS.market_it={floor:1180,out:true,bg(o){const c=light(o,'marketit',MI);
 sky(c,{id:27,hor:230,sun:[404,92],moon:[404,92],low:[390,210],dawn:[688,190],clouds:[[660,96,.72],[60,110,.8],[980,90,.7]]});
 // town hall with battlements far behind
 {const f=.32,b='#D98F6A',I=c.I(.45);R(X0,520,X1-X0,520,c('#E8B98E',.5));const P=new Path2D();P.rect(392,250,304,780);for(let x=392;x<690;x+=44)P.rect(x,232,26,22);P.rect(498,60,92,200);for(let x=490;x<592;x+=36)P.rect(x,28,20,26);P.rect(488,50,112,18);fill(P,c(b,f));R(484,64,120,7,c('#B86F50',f));R(388,250,312,8,c('#B86F50',f));
  fill(ell(544,132,28,28,1,0),c.lit?'#FFEDB8':c(C.cream,.1));ink(ell(544,132,28,28,1,0),4,I);const h=c.night?-1.75:c.eve?1.9:c.morn?2.6:-.6;segs([[544,132,544+Math.cos(h)*13,132+Math.sin(h)*13],[544,132,544,112]],4,I);line([[544,30],[544,-22]],4,I);fill(poly([[546,-22],[584,-12],[546,-2]],1,0),c(C.tom,.2));
  for(const x of[440,544,648]){const W=archP(x-17,282,34,62);fill(W,c.lit?mix(GLOW,c.s[1],.25):c('#8A5A50',f));R(x-2,282,4,62,c('#F2D9B8',f));R(x-17,308,34,4,c('#F2D9B8',f))}}
 // pavement of pale lozenges
 if(c.snow)snowGround(c,1008,701);else{R(X0,1008,X1-X0,520,c('#EBD8B8'));const y0=1008,row=n=>y0+(1/(1-n*.055)-1)/.0013,q=(u,y)=>540+u*(1+(y-y0)*.0013),P=new Path2D();for(let r=0;r<9;r+=1)for(let k=-12;k<12;k++){const a=row(r),b=row(r+1),m=(a+b)/2,u=(k+(r%2)*.5)*128;P.moveTo(q(u,a),a);P.lineTo(q(u+64,m),m);P.lineTo(q(u,b),b);P.lineTo(q(u-64,m),m);P.closePath()}fill(P,c('#E3CEAA'));line([[X0,1008],[X1,1008]],5,c('#B99A72'));grain(X0,1008,X1-X0,520,.06)}
 if(c.lit)G(()=>{ctx.globalAlpha=.15;fill(blob([[60,1030],[1020,1030],[1240,1180],[540,1260],[-160,1180]],702,0),GLOW)});mist(c,930,90,.3);
 // back walls of the side stalls
 for(const[L,E]of[[-270,330],[752,1400]]){R(L,360,E-L,520,c('#F4DFB6',.06));const S=[];for(let q=L+62;q<E;q+=84)S.push([q,440,q,880]);segs(S,4,c('#E4CB9B',.06));for(const q of[L,E-18])shape(rr(q,330,18,740,2),c(C.wood,.06),5)}
 // fish stall in the middle, a step further back
 {const f=.06,I=c.I(.12);R(398,470,292,400,c('#CFE6EA',.12));{const S=new Path2D();for(let y=480,r=0;y<760;y+=40,r++)for(let x=410+(r%2)*24;x<680;x+=48)S.rect(x,y,1,40);ink(S,2.5,c('#A9CDD6',.12));const Z=[];for(let y=480;y<760;y+=40)Z.push([398,y,690,y]);segs(Z,2.5,c('#A9CDD6',.12))}
  for(const x of[396,676])B(x,440,16,590,c('#4C86A8',f),4,x,I);
  // scale and lemons on hooks
  line([[456,500],[456,540]],4,I);fill(ell(456,568,27,27,1,0),c('#FBEFD6',f));ink(ell(456,568,27,27,1,0),4.5,I);line([[456,568],[470,554]],4,c(C.tom));segs([[456,596,456,612],[430,648,456,612],[482,648,456,612]],3,I);fill(poly([[424,648],[488,648],[476,664],[436,664]],1,0),c('#9AB3C2',f));ink(poly([[424,648],[488,648],[476,664],[436,664]],1,0),4,I);
  for(const[x,y]of[[626,548],[640,574],[618,586],[636,606]]){shape(blob([[x-13,y],[x-7,y-10],[x+7,y-10],[x+16,y],[x+7,y+10],[x-7,y+10]],x,0),c('#FFD93F',f),3.5,1,-1)}line([[630,500],[630,540]],4,I);fill(blob([[630,540],[648,530],[656,544],[640,552]],1,0),c(LEAF,f));
  // ice
  const J=blob([[404,884],[408,828],[430,802],[470,790],[520,796],[570,786],[620,794],[662,806],[682,832],[686,884]],703,3);fill(J,c('#F5F9FA'));G(()=>{ctx.clip(J);for(let i=0;i<26;i++)dia(400+hash(i,71)*290,796+hash(i,72)*90,5+hash(i,73)*6,c('#D5E8EE'),1.4)});ink(J,4.5,I);
  // the swordfish looks at the clock, too
  at(600,842,()=>{shape(blob([[-44,26],[-40,-22],[-24,-62],[-10,-88],[-5,-150],[0,-206],[5,-150],[12,-86],[30,-50],[40,-14],[42,28]],1,0),warm(c,'#6F8FAE',.42),5,2,-2);fill(blob([[4,-84],[24,-44],[32,-10],[34,24],[6,24],[8,-30]],1,0),warm(c,'#F5F9FA',.35));shape(ell(-7,-40,13,14,1,0),'#FFFFFF',4,1,-1);line([[12,-60],[16,-40],[12,-18]],3.5,C.ink)});
  const w=(h,q=0)=>warm(c,h,.42,q);fish(w,472,828,108,'#E58A86',704,-.05);fish(w,462,862,120,'#8FAFC4',705,.03);for(let i=0;i<4;i++)fish(w,668-i*4,822+i*15,54,'#7F9DB8',706+i,.12);
  for(const[x,y]of[[528,820],[546,870]]){fill(blob([[x-22,y+4],[x-12,y-14],[x+4,y-6],[x+16,y-16],[x+24,y+4],[x,y+12]],x,0),c('#5FAE63'));shape(ell(x,y,13,13,1,0),c('#FFE45C'),3.5,1,-1);segs([[x-9,y,x+9,y],[x-5,y-8,x+5,y+8],[x+5,y-8,x-5,y+8]],2,c('#FFFBE0'))}
  B(388,878,312,24,c('#4C86A8',f),4.5,4,I);R(396,902,296,118,c('#DCECEF',f));for(let i=0;i<7;i++)if(i%2)R(396+i*42.3,902,42.3,118,c('#A8CBDA',.1));ink(rr(396,902,296,118,0),4.5,I);
  tag(c,506,790,'9,90 €',84,-.05);
  awning(c,372,396,344,70,'#FBEFD6','#4C86A8',11,707,.05,5);sign(c,544,322,196,70,'PESCE',40,{fg:'#2B5F86',rim:'#4C86A8'})}
 // fruit on the left
 {const L=-270,E=330;B(L+16,628,E-L-32,14,c('#C98E4E',.1),4,1);[[-190,C.yel],[-140,C.tom],[-90,'#5FAE63']].forEach(q=>B(q[0],560,40,66,c(q[1],.1),4,q[0]));for(let i=0;i<4;i++){const x=10+i*36;shape(rr(x,566,26,62,6),c(['#C94A36','#D9913A','#C94A36','#8FB35A'][i],.05),4,2,-2);R(x+3,586,20,20,c('#FBEFD6',.05));R(x+5,556,16,10,c('#5B6072'))}
  heap(c,-190,874,130,25,'#8A5A9A',1);heap(c,-50,874,130,24,'#F5B63B',2);heap(c,88,874,140,24,'#F0845A',3,(x,y)=>{ctx.fillStyle=warm(c,'#F9B98A',.3);ctx.beginPath();ctx.arc(x-6,y-6,6,0,7);ctx.fill()});heap(c,238,874,140,25,'#B9D04C',4);
  B(L-12,872,E-L+24,22,c('#B5743F',.04),5,2);R(L,894,E-L,164,c('#4FA06E',.14));for(let i=0;i<14;i++)if(i%2)R(L+i*(E-L)/14,894,(E-L)/14,164,c('#FBEFD6',.1));G(()=>{ctx.translate(3,-2);ink(rr(L,894,E-L,164,0),5)});
  tag(c,28,794,'1,80 €',84,-.05);tag(c,-120,800,'2,50 €',84,.04);tag(c,232,792,'2,20 €',84,.03);
  // chillies, garlic and a sieve full of dried figs
  for(const[x,k]of[[34,0],[78,1]]){line([[x,390],[x,444]],4,C.ink);if(k){for(let i=0;i<13;i++){const s=i%2?1:-1,y=446+i*9;shape(blob([[x,y-4],[x+s*10,y-2],[x+s*21,y+16],[x+s*18,y+18],[x+s*3,y+8]],i,.4),warm(c,i%3?C.tom:C.tomD,.3),3,1,-1)}}else{for(let i=0;i<9;i++){const s=i%2?9:-9;shape(blob([[x+s,y0(i)-14],[x+s+13,y0(i)-2],[x+s+9,y0(i)+11],[x+s-9,y0(i)+11],[x+s-13,y0(i)-2]],i,.4),warm(c,i%3?'#FBF3E4':'#EBCFD6',.3),3.5,1,-1)}}}
  awning(c,L-34,274,E-L+76,96,'#FBEFD6','#3F9468',14,711,0,7);sign(c,186,196,238,72,'FRUTTA',42,{fg:'#1F6B4A',rim:'#3F9468'})}
 function y0(i){return 454+i*16}
 // cheese on the right
 {const L=752,E=1400;B(L+18,640,E-L-36,14,c('#C98E4E',.1),4,3);
  const wheel=(x,y,w,h)=>{const P=rr(x-w/2,y-h,w,h,9);fill(P,warm(c,'#DDA24A',.3));G(()=>{ctx.clip(P);const S=new Path2D();for(let j=0;j<h/13;j++)for(let i=0;i<w/13;i++)S.rect(x-w/2+5+i*13+(j%2)*5,y-h+6+j*13,5,3);fill(S,warm(c,'#A86F2C',.35));R(x-w/2,y-h,w,7,warm(c,'#EFC277',.3))});G(()=>{ctx.translate(2,-2);ink(P,5)})};
  for(const[x,y]of[[806,640],[806,582],[1012,640],[1012,584],[1142,640],[1270,640],[1206,582]])wheel(x,y,118,54);
  // mozzarella swims, gorgonzola does not
  wheel(804,874,118,62);at(938,874,()=>{for(const[x,y]of[[-34,-44],[2,-50],[36,-42],[-14,-30],[22,-28]])shape(ell(x,y,23,21,x+50,.5),c('#FFFFFF'),4,1,-1);shape(poly([[-68,-34],[68,-34],[48,0],[-48,0]],1,0),c('#8FC9D6'),5)});at(1050,874,()=>{shape(poly([[-46,0],[-46,-52],[46,-30],[46,0]],1,0),c('#FBF3DC'),5);shape(poly([[-46,-52],[14,-78],[46,-30]],2,0),c('#FFF9EC'),5);for(const q of[[-28,-24],[-6,-14],[16,-20],[-14,-34],[30,-10]])fill(blob([[q[0]-7,q[1]],[q[0],q[1]-5],[q[0]+7,q[1]+1],[q[0],q[1]+5]],q[0],0),c('#5E93A8'))});wheel(1180,874,120,64);at(1300,874,()=>{for(const x of[-36,0,36])shape(ell(x,-22,24,22,x,.4),c('#FFF9EC'),4,1,-1)});
  B(L-12,872,E-L+24,22,c('#B5743F',.04),5,4);R(L,894,E-L,164,c('#E8604A',.14));for(let i=0;i<14;i++)if(i%2)R(L+i*(E-L)/14,894,(E-L)/14,164,c('#FBEFD6',.1));G(()=>{ctx.translate(3,-2);ink(rr(L,894,E-L,164,0),5)});
  tag(c,1052,786,'14 €',68,.05);tag(c,806,790,'19 €',68,-.04);tag(c,1184,790,'16 €',68,.03);
  // ham and pear shaped cheeses under the roof
  const pear=(x,y,s)=>at(x,y,()=>{line([[0,-60],[0,-8]],4,C.ink);shape(blob([[-9,0],[-13,-14],[0,-22],[13,-14],[9,0],[27,30],[24,62],[0,76],[-24,62],[-27,30]],1,0),warm(c,'#F0CB7E',.3),5,2,-2);line([[-11,2],[11,2]],5,c(C.wood));line([[-14,34],[-13,52]],5,warm(c,'#FBE6B0',.3))},s);
  pear(1064,456,1);pear(790,456,.9);at(1004,432,()=>{line([[0,-50],[0,0]],4,C.ink);shape(blob([[-6,0],[-10,26],[-34,66],[-36,112],[-6,138],[28,116],[30,68],[12,28],[7,0]],1,0),warm(c,'#B5523E',.3),5,2,-2);shape(blob([[-28,84],[-8,70],[16,82],[14,110],[-8,122],[-26,110]],1,0),warm(c,'#F3D3B8',.3),4,1,-1);shape(ell(-6,96,6,6,1,0),'#FFFFFF',3,1,-1)});
  awning(c,L-42,266,E-L+76,96,'#FBEFD6','#E8492F',14,712,0,7);sign(c,872,188,282,72,'FORMAGGI',36,{fg:C.tomD,rim:C.tom})}
 // crates in front of the fruit; the handwriting is the owner's mother's
 at(30,1150,()=>{for(let i=0;i<5;i++)for(const k of[0,1]){const x=-74+i*37+k*18,y=-150-k*22;if(k&&i===4)continue;shape(ell(x,y,21,20,i+k,.5),warm(c,'#F08A3C',.2),4,1,-1)}crate(c,0,-78,196,70,3);for(let i=0;i<6;i++)shape(ell(-80+i*32,-82,18,16,i,.4),warm(c,i%2?'#FFD93F':'#F7C531',.2),4,1,-1);crate(c,0,0,204,74,4);
  at(24,-150,()=>{line([[0,24],[0,50]],5,C.ink);shape(poly([[-72,-34],[72,-39],[70,24],[-70,27]],1,0),c.lit?'#FFF3CF':c('#FFFDF5'),5,2,-2);text('NON',0,-9,25,c.lit?C.tomD:c(C.tomD),SH8);text('TOCCARE!',0,17,25,c.lit?C.tomD:c(C.tomD),SH8)},1,-.04)});
 // wheels of parmesan and a grater
 at(1052,1146,()=>{for(const[y,x,w]of[[0,0,190],[-62,8,182]]){const P=rr(x-w/2,y-62,w,62,13);fill(P,warm(c,'#DDA24A',.3));G(()=>{ctx.clip(P);const S=new Path2D();for(let j=0;j<5;j++)for(let i=0;i<14;i++)S.rect(x-w/2+8+i*14+(j%2)*6,y-54+j*11,6,3);fill(S,warm(c,'#A86F2C',.35))});G(()=>{ctx.translate(3,-3);ink(P,6)})}
  shape(ell(8,-126,91,15,1,0),warm(c,'#F0C98A',.3),6);shape(poly([[-20,-128],[-66,-152],[-50,-196],[14,-150]],1,0),warm(c,'#FBE3A6',.3),5);line([[-56,-152],[8,-132]],4,warm(c,'#D9B05E',.3))});
 // what fell down
 if(!c.snow){fill(blob([[338,1262],[358,1250],[384,1253],[394,1267],[370,1277],[346,1273]],1,0),c('#7DB865'));line([[344,1265],[388,1264]],3.5,c('#A9D68C'));shape(blob([[742,1232],[752,1220],[770,1220],[784,1232],[770,1244],[752,1244]],2,0),c('#FFD93F'),4,2,-2);fill(blob([[118,1332],[140,1320],[166,1330],[142,1342]],3,0),c('#5FAE63'))}
 puddle(c,360,1290,160,721);puddle(c,840,1350,180,722)},
live(o){const c=light(o,'marketit',MI);sunLive(c,404,92,42);
 if(c.lit){const b=[[330,300],[430,352],[543,300],[660,352],[752,296]];ink(curve(b.map(q=>[q[0],q[1]-26]),0,0),4,c.I(.1));for(let k=0;k<3;k++){const P=new Path2D();for(let i=k;i<12;i+=3){const u=(i+.5)/12*4,q=Math.floor(u),f=u-q,x=lerp(b[q][0],b[q+1][0],f),y=lerp(b[q][1],b[q+1][1],EZ.s(f))-14;P.moveTo(x+9,y);P.arc(x,y,9,0,7)}ctx.globalAlpha=.8+.2*Math.sin(T*1.6+k*2);fill(P,[GLOW,C.pink,'#9FE0D2'][k])}ctx.globalAlpha=1}
 // swordfish eye, and one that is not dead at all
 {const a=Math.sin(T*.6)*4;dot(593+a,802+Math.cos(T*.45)*3,5.5,C.ink);const w=blinkAt(T,91);if(w>.3){dot(429,826,6,c('#E58A86'));line([[424,826],[434,826]],2.5,C.ink)}}
 // an octopus arm feels its way out
 {const a=Math.sin(T*.9),b=Math.cos(T*.7),p=[[640,872],[650,892+a*3],[644,920],[652+a*5,944],[642+b*9,962],[628+b*12,956+a*5]];const P=curve(p,0,0);ink(P,24,c.I(.1));ink(P,15,warm(c,'#B8577E',.3));const S=new Path2D();for(const q of[[651,900],[647,922],[651+a*4,942]]){S.moveTo(q[0]+3,q[1]);S.arc(q[0],q[1],3,0,7)}fill(S,warm(c,'#F3B8CC',.3))}
 // a customer with four legs
 if(!c.rain)G(()=>{ctx.translate(430,1086);ctx.scale(.86,.86);const f=c('#3B3F52'),w=Math.sin(T*1.8)*16,I=C.ink;const tl=curve([[-26,-10],[-54,-4],[-66,-22+w*.4],[-62+w*.5,-48+w*.2]],0,0);ink(tl,13,I);shape(blob([[-34,0],[-36,-34],[-16,-72],[6,-92],[26,-80],[26,-34],[30,0]],1,0),f,5,2,-2);fill(blob([[14,-60],[25,-68],[26,-30],[20,-14],[12,-30]],1,0),c('#FBEFD6'));shape(ell(20,-4,15,7,1,0),c('#FBEFD6'),4,1,-1);
  ctx.translate(12,-94);ctx.rotate(-.24+Math.sin(T*.8)*.05);shape(blob([[-25,0],[-28,-24],[-26,-48],[-12,-36],[10,-36],[24,-48],[26,-24],[23,0],[0,9]],1,0),f,5,2,-2);const b=blinkAt(T,53);for(const k of[-1,1])if(b<.6){fill(ell(k*10+2,-18,7,8,1,0),'#E6F07A');dot(k*10+4,-20,3.4,I)}else line([[k*10-5,-17],[k*10+7,-17]],3,'#E6F07A');fill(poly([[-1,-8],[7,-8],[3,-3]],1,0),c(C.pink))});
 ripples(c,[[360,1290,170],[840,1350,210]])}};

/* ================= ROOMS: wall y<1040, floor 1040..1500 ================= */
const FL=1040,RM={sky:{day:['#9CD0E6','#DDF0EC'],morning:['#F3C9B4','#FDEBC8'],evening:['#E58F74','#FAD09A'],night:['#22336B','#3C5290']}};
const room=o=>light(o,'room',RM);
const fx=(u,y)=>540+u*(1+(y-FL)*.0012),ROW=[0,1,2,3,4,5,6,7].map(n=>FL+(1/(1-n*.06)-1)/.0012);
const skirt=(col,h=36)=>{R(X0,FL-h,X1-X0,h,col);line([[X0,FL-h],[X1,FL-h]],6,C.ink)};
/* light of the hour: patches of sun on wall or floor, and a thin wash over the whole room */
function patch(c,x,y,w,h,k=.3){if(c.night||c.rain||c.snow)return;G(()=>{ctx.globalAlpha=c.eve?.24:c.morn?.36:.16;const col=c.eve?'#FFAE74':c.morn?'#FFEBA6':'#FFF8D2',a=(w-16)/2,b=(h-16)/2,q=(u,v)=>[x+u+v*k,y+v];for(const i of[0,a+16])for(const j of[0,b+16])fill(poly([q(i,j),q(i+a,j),q(i+a,j+b),q(i,j+b)],1,0),col)})}
function wash(c){const m=c.eve?'#FFE0C8':c.morn?'#FFF3E4':c.rain?'#E6EAF0':0;if(m)G(()=>{ctx.globalCompositeOperation='multiply';R(X0,-320,X1-X0,1840,m)})}
/* what an Italian window looks at: hills, cypresses, tiled roofs and a bell tower */
function vista(c,P,x,y,w,h,k={}){G(()=>{ctx.clip(P);R(x-4,y-4,w+8,h+8,c.s[0]);const s=(k.s||1)*Math.min(w,h)/230;fill(blob([[x-40,y+h*.5],[x+w*.25,y+h*.4],[x+w*.6,y+h*.46],[x+w+40,y+h*.38],[x+w+40,y+h+40],[x-40,y+h+40]],1,0),c.s[1]);
 const sx=x+w*(k.sun||.24),sy=y+h*.17;if(c.night&&!c.rain){dot(sx,sy,25*s,C.yel);dot(sx+11*s,sy-7*s,21*s,c.s[0]);for(let i=0;i<13;i++)dot(x+hash(i,81)*w,y+hash(i,82)*h*.45,1.6+hash(i,3)*1.5,'#E8E4C8')}else if(!c.rain&&!c.snow)dot(sx,sy+(c.day?0:h*.16),25*s,c.eve?'#F0603C':c.morn?'#FFD873':C.yel);if(!c.night)for(const q of[[.7,.14],[.42,.28]])cloud(x+w*q[0],y+h*q[1],.42*s,c.rain?mix(c.s[0],'#55677A',.3):c.eve?'#FFDDBE':'#FFFFFF');
 ctx.translate(x+w/2,y+h);ctx.scale(s,s);const f=.28,b=k.b||0;fill(blob([[-320,-96],[-180,-126],[-60,-104],[60,-132],[190,-108],[320,-126],[320,80],[-320,80]],3,0),c.snow?c(SNOW,.3):c('#8DBE84',.34));for(const q of[[-96,-104,56],[-80,-100,44],[84,-116,60],[100,-112,46]])cypress(c,q[0],q[1]+6,14,q[2],q[0],.25);
 // bell tower
 at(b,0,()=>{R(-23,-206,46,220,c('#F2D8A8',f*.7));R(-28,-160,56,7,c('#FFF3DA',.12));R(-28,-208,56,8,c('#FFF3DA',.12));const O=archP(-11,-196,22,34);fill(O,c.lit?GLOW:c('#6F8FA0',.1));dot(0,-172,6,c('#C9922F'));fill(poly([[-29,-208],[0,-252],[29,-208]],1,0),c(COTTO,.1));line([[0,-252],[0,-268]],3,c.I(.3));dot(0,-136,12,c(C.cream));segs([[0,-136,0,-144],[0,-136,6,-133]],2.5,C.ink);if(c.snow)fill(poly([[-20,-222],[0,-254],[20,-222]],1,0),c(SNOW))});
 // roofs
 [[-190,120,58,'#F0B08A'],[-64,96,34,'#F6D9A0'],[52,120,50,'#E9A08E'],[176,110,40,'#F6D9A0']].forEach(([a,W,H,col],i)=>{R(a,-H,W,H+20,c(col,.12));fill(poly([[a-10,-H],[a+8,-H-24],[a+W-8,-H-24],[a+W+10,-H]],1,0),c.snow?c(SNOW):c(COTTO,.08));const S=[];for(let q=a+12;q<a+W-4;q+=11)S.push([q,-H-21,q-1,-H-2]);segs(S,2.4,c.snow?c(SNOW2):c('#A34F35',.1));for(let q=0;q<2;q++)R(a+18+q*46,-H+13,17,20,c.lit&&hash(i,q)>.35?GLOW:c('#5F8F7C',.1))})})}
/* rain or snow behind the panes; r = list of pane rectangles */
function panes(c,r){if(!c.rain&&!c.snow)return;const P=new Path2D();let a=1e9,b=1e9,e=-1e9,f=-1e9;for(const[x,y,w,h]of r){P.rect(x,y,w,h);a=Math.min(a,x);b=Math.min(b,y);e=Math.max(e,x+w);f=Math.max(f,y+h)}G(()=>{ctx.clip(P);const A=new Path2D(),w=e-a,h=f-b;if(c.snow){for(let i=0;i<26;i++){const u=(T*(.07+hash(i,1)*.07)+hash(i,2))%1,q=2.5+hash(i,4)*3.5,X=a+hash(i,3)*w+Math.sin(T+i)*12,Y=b+u*(h+20)-10;A.moveTo(X+q,Y);A.arc(X,Y,q,0,7)}fill(A,'#FFFFFF')}else{for(let i=0;i<22;i++){const u=(T*(.9+hash(i,1)*.5)+hash(i,2))%1,X=a+hash(i,3)*(w+60)-u*30,Y=b+u*(h+60)-50;A.moveTo(X,Y);A.lineTo(X-8,Y+34)}ink(A,3.5,'#EAF5F4')}})}
function photo(x,y,w,h,f,bg,draw,r=0,oval=0){at(x,y,()=>{if(oval){shape(ell(0,0,w/2+13,h/2+13,1,.4),f,5);const E=ell(0,0,w/2,h/2,2,.3);fill(E,bg);G(()=>{ctx.clip(E);ctx.translate(0,h/2);draw()});ink(E,3.5)}else{B(-w/2-12,-h/2-12,w+24,h+24,f,5,3);R(-w/2,-h/2,w,h,bg);G(()=>{ctx.beginPath();ctx.rect(-w/2,-h/2,w,h);ctx.clip();ctx.translate(0,h/2);draw()});ink(rr(-w/2,-h/2,w,h,1),3.5)}},1,r)}
/* tiny person for a photo, standing on y=0: skin, hair, clothes */
const bust=(x,k,o={})=>at(x,0,()=>{fill(blob([[-30,6],[-27,-22],[-10,-34],[10,-34],[27,-22],[30,6]],1,0),o.c||'#4A5568');if(o.w)fill(poly([[-8,-34],[8,-34],[0,-12]],1,0),'#FFFFFF');fill(ell(0,-50,17,19,1,0),o.s||'#EFC19C');if(o.h)fill(blob([[-19,-50],[-18,-68],[0,-76],[18,-68],[19,-50],[10,-62],[-10,-62]],1,0),o.h);for(const q of[-6,6])dot(q,-51,2,C.ink);if(o.m)line([[-9,-41],[0,-44],[9,-41]],5,o.m);else line([[-5,-41],[0,-39],[5,-41]],2.4,C.ink);if(o.f)o.f()},k);
/* crochet: scallops with holes, one path each */
function doily(x0,x1,y,h,id,col='#FFF9EC',k=4){const n=Math.max(3,Math.round((x1-x0)/26)),s=(x1-x0)/n,P=new Path2D();P.moveTo(x0,y);P.lineTo(x1,y);P.lineTo(x1,y+h*.5);for(let i=n-1;i>=0;i--)P.arc(x0+s*(i+.5),y+h*.5,s/2,0,Math.PI);P.closePath();shape(P,col,k,1,-1);const H=new Path2D();for(let i=0;i<n;i++){const x=x0+s*(i+.5);H.moveTo(x+3.4,y+h*.55);H.arc(x,y+h*.55,3.4,0,7);H.moveTo(x+s/2+2.4,y+h*.28);H.arc(x+s/2,y+h*.28,2.4,0,7)}G(()=>{ctx.clip(P);fill(H,'#C9A58E')})}
function swing(x,len,f,sp=1){G(()=>{ctx.translate(x,-260);ctx.rotate(Math.sin(T*sp+x)*.014);line([[0,-70],[0,len]],5,C.ink);ctx.translate(0,len);f()})}

/* ---------- LIVING ROOM: grandmother's best room, nobody may sit on it */
SETS.livingroom_it={floor:1180,lamp:[543,-190],bg(o){const c=room(o),w='#D98E80',w2='#E19C8D',wd='#7E4430',wd2='#96563C',wdD='#5E2F24';R(X0,-320,X1-X0,1400,w);
 // old wallpaper
 for(let x=X0,i=0;x<X1;x+=124,i++){R(x+44,-320,36,1360,'#DD9586');const P=new Path2D();for(let r=0;r<13;r++){const y=-300+r*112+(i%2)*56;for(const s of[-1,1]){P.moveTo(x,y+30);P.quadraticCurveTo(x+s*28,y+12,x+s*14,y-14);P.quadraticCurveTo(x+s*2,y+2,x,y+30);P.moveTo(x,y-34);P.quadraticCurveTo(x+s*12,y-20,x,y-6)}}fill(P,w2)}
 skirt('#7E4430',44);patch(c,392,560,210,250);
 // tall window: glass, green shutters outside, lace inside
 {const x=420,y=84,W=246,H=760,P=rr(x,y,W,H,4);vista(c,P,x,y,W,400,{b:34,sun:.34});R(x,y+400,W,400,c('#F0B08A',.1));R(x,y+452,W,12,c('#F6D9A0'));for(let q=x+6;q<x+W;q+=20)R(q,y+464,5,300,c('#5B6072'));gerani(c,x+30,y+436,W-60,8,.05,3);
  G(()=>{ctx.clip(P);if(c.morn){pers(c,x+2,y,W/2-4,H,0,4);R(x+W-34,y,34,H,c(PER));const S=[];for(let q=y+10;q<y+H;q+=9)S.push([x+W-30,q,x+W-6,q-5]);segs(S,3,c(PERD));line([[x+W-34,y],[x+W-34,y+H]],4,C.ink);G(()=>{ctx.globalAlpha=.7;const A=[];for(let q=y+13;q<y+H-6;q+=9)if(Math.abs(q-y-H*.52)>14)A.push([x+10,q,x+W/2-12,q]);segs(A,2.4,'#FFE9A0')})}else for(const s of[0,1]){const q=s?x+W-34:x;R(q,y,34,H,c(PER));const S=[];for(let v=y+10;v<y+H;v+=9)S.push(s?[q+6,v,q+30,v-5]:[q+4,v-5,q+28,v]);segs(S,3,c(PERD));line([[s?q:q+34,y],[s?q:q+34,y+H]],4,C.ink)}});
  ctx.strokeStyle=C.cream;ctx.lineWidth=24;ctx.stroke(P);R(x+W/2-8,y,16,H,C.cream);R(x,y+232,W,13,C.cream);R(x,y+470,W,13,C.cream);ink(rr(x-12,y-14,W+26,H+30,5),5);
  for(const s of[0,1])G(()=>{ctx.translate(s?x+W+34:x-34,y-34);if(s)ctx.scale(-1,1);const K=blob([[-16,44],[-14,8],[28,4],[66,8],[69,44],[71,140],[50,320],[20,452],[26,600],[32,770],[-20,772],[-16,400]],8+s,.8);G(()=>{ctx.globalAlpha=.9;fill(K,'#FFF9EC')});ink(K,5);G(()=>{ctx.clip(K);const H1=new Path2D();for(let r=0;r<19;r++)for(let q=0;q<4;q++){const a=6+q*26+(r%2)*13,b=30+r*40;H1.moveTo(a,b-8);H1.lineTo(a+6,b);H1.lineTo(a,b+8);H1.lineTo(a-6,b)}fill(H1,'#EBD3C0')});segs([[14,20,0,430],[38,16,14,420]],3.5,'#DFC3AE');line([[-20,448],[24,456]],10,C.yel)});
  line([[x-70,y-36],[x+W+70,y-36]],13,C.ink);line([[x-70,y-36],[x+W+70,y-36]],7,'#C9922F');for(const q of[x-76,x+W+76])shape(ell(q,y-36,12,12,q,.3),'#C9922F',4)}
 // the family on the wall: grandfather, the wedding, Vesuvius
 photo(260,268,90,116,'#C9922F','#E9DDBF',()=>bust(0,1.35,{c:'#4B4A4F',w:1,h:'#5A5560',m:'#3E3A44',s:'#E9C7A4'}),0,1);
 photo(318,120,76,90,wd,'#BFD6D2',()=>{bust(-17,.95,{c:'#33364A',w:1,h:'#2E2430'});bust(17,.92,{c:'#FFFFFF',h:'#6B3A24',f(){fill(blob([[-20,-60],[0,-80],[20,-60],[32,0],[20,-30],[0,-68],[-20,-30],[-32,0]],1,0),'#FFFFFF')}})},.02);
 photo(846,184,222,150,'#C9922F','#F6C79A',()=>{R(-130,-160,260,74,'#F3B08C');dot(66,-116,19,'#F0603C');fill(blob([[-130,-60],[-74,-86],[-34,-116],[-12,-112],[8,-122],[34,-110],[78,-76],[130,-62]],1,0),'#6B7FA6');fill(blob([[-14,-116],[-26,-136],[-8,-150],[14,-156],[34,-146],[18,-134],[4,-118]],1,0),'#E9E2DC');R(-130,-62,260,70,'#3E9AA6');segs([[-60,-40,-20,-40],[20,-28,70,-28],[-90,-20,-62,-20],[40,-48,90,-48]],3,'#8FD0CF');fill(poly([[-30,-38],[-30,-66],[-8,-38]],1,0),'#FFFFFF');fill(poly([[-40,-35],[2,-35],[-6,-25],[-32,-25]],1,0),C.tom);line([[-98,6],[-92,-50],[-96,-84]],7,'#5E3A2E');fill(blob([[-144,-86],[-120,-108],[-90,-112],[-62,-104],[-52,-88],[-90,-82]],1,0),'#3F7F58')},-.008);
 photo(1026,152,72,92,wd,'#CFE0B8',()=>{R(-40,-26,80,30,'#7DB865');bust(0,.98,{c:'#4E9ED0',h:'#8A4A2A'});dot(26,-10,11,'#FFFFFF');dot(26,-10,4,C.ink)},-.03);
 photo(1022,470,84,104,'#C9922F','#F4D9C4',()=>{bust(0,1.18,{c:'#C94A5A',h:'#D9D4CE'});for(const q of[-7,7])ink(ell(q,-61,7,7,1,0),2.4)},.015);
 // the sideboard came with the house
 {B(-330,166,508,876,wd,7,2);shape(blob([[-346,168],[-344,146],[-210,142],[-130,118],[-76,96],[-20,118],[60,142],[192,146],[194,168]],3,.6),wd2,6);dia(-76,132,13,'#C9922F',1.5);
  for(const[x,W]of[[-306,134],[-150,134],[14,134]]){B(x,196,W,356,'#4C2822',5,x);G(()=>{ctx.beginPath();ctx.rect(x+3,199,W-6,350);ctx.clip();for(const y of[306,420,545]){R(x,y,W,9,wd2)}for(const[a,y,r]of[[34,276,29],[98,276,29],[66,394,24]]){dot(x+a,y+1,r,'#FBF6EA');dot(x+a,y+1,r*.62,'#8FB8D6');dot(x+a,y+1,r*.45,'#FBF6EA');dot(x+a,y+1,r*.18,C.tom)}for(const a of[22,112]){fill(poly([[x+a-13,386],[x+a+13,386],[x+a+9,420],[x+a-9,420]],1,0),'#F3D3C8');R(x+a-13,392,26,5,'#C9922F')}for(let i=0;i<4;i++){fill(poly([[x+13+i*30,512],[x+31+i*30,512],[x+27+i*30,528],[x+17+i*30,528]],1,0),'#CFE3E8');R(x+20+i*30,526,4,18,'#CFE3E8')}ctx.fillStyle='rgba(255,255,255,.14)';ctx.beginPath();ctx.moveTo(x,480);ctx.lineTo(x+W,250);ctx.lineTo(x+W,330);ctx.lineTo(x,560);ctx.fill()});ink(rr(x-1,195,W+2,358,3),5);dot(x+W-9,390,5,'#C9922F')}
  R(-326,560,500,78,'#5B3024');B(-346,638,540,24,wd2,6,5);doily(-34,164,638,34,1);
  // on the lace: wax fruit and the glass fish from Murano
  at(36,640,()=>{shape(blob([[-20,-34],[-42,-56],[-34,-28],[-44,-8],[-22,-20]],1,0),'#F4B63F',4,2,-2);shape(blob([[-6,-48],[4,-70],[20,-46]],2,0),'#F4B63F',4,2,-2);shape(blob([[-28,-27],[-6,-48],[18,-48],[38,-30],[16,-12],[-8,-10]],1,.3),'#4FA8C9',4.5,2,-2);line([[-8,-38],[4,-42],[14,-40]],4,'#CDEBF3');dot(24,-32,5,'#FFFFFF');dot(25,-32,2.6,C.ink);shape(ell(4,-4,24,7,1,0),'#BFE3E8',4,1,-1)});
  at(116,640,()=>{for(const[a,b,k]of[[-20,-34,C.tom],[2,-44,'#F4B63F'],[22,-34,'#8FB35A']])shape(ell(a,b,15,15,a,.3),k,4,1,-1);shape(blob([[-38,-28],[38,-28],[26,-4],[0,2],[-26,-4]],1,0),'#FBF6EA',4,2,-2)});
  for(const[x,W]of[[-306,134],[-150,134],[14,134]]){B(x,686,W,54,wd2,4.5,x+7);dot(x+W/2,713,6,'#C9922F');B(x,756,W,232,wd2,4.5,x+8);const P=new Path2D();P.moveTo(x+18,972);P.lineTo(x+18,806);P.quadraticCurveTo(x+W/2,752,x+W-18,806);P.lineTo(x+W-18,972);P.closePath();ink(P,5,wdD);dia(x+W/2,880,19,wdD,.8);dia(x+W/2,880,9,'#C9922F',.8)}R(-330,1000,506,42,wdD);
  // soup tureen that is too good for soup
  at(58,146,()=>{doily(-70,70,-2,26,4);shape(blob([[-54,-34],[54,-34],[44,-6],[0,0],[-44,-6]],1,.3),'#FBF6EA',5);shape(blob([[-52,-36],[-36,-60],[0,-70],[36,-60],[52,-36]],2,.3),'#FBF6EA',5);shape(ell(0,-76,8,8,1,0),C.tom,4,1,-1);line([[-38,-22],[-16,-15],[0,-22],[16,-15],[38,-22]],4,'#5F9AC4')})}
 // TV corner
 {B(948,868,230,150,wd2,6,3);R(964,884,198,52,wdD);R(964,884,70,46,'#5B6072');line([[950,948],[1176,948]],5,C.ink);for(const x of[966,1160])line([[x,1018],[x,1042]],12,C.ink);line([[1054,672],[1000,572]],4,C.ink);line([[1062,672],[1072,556]],4,C.ink);dot(1000,572,7,'#CFD6DE');shape(blob([[1060,562],[1064,546],[1080,542],[1082,558],[1070,568]],1,.4),'#CFD6DE',3,1,-1);
  B(954,678,220,190,'#8A4E34',7,5);shape(rr(968,694,164,150,26),'#2A3048',5);for(const y of[712,746])dot(1152,y,8,'#E9D9B8');segs([[1142,790,1162,790],[1142,802,1162,802],[1142,814,1162,814]],3.5,wdD);
  {const P=poly([[960,672],[1166,672],[1150,700],[1116,698],[1062,742],[1008,698],[976,700]],1,.5);shape(P,'#FFF9EC',4,2,-2);const H1=new Path2D();for(const q of[[984,684],[1010,684],[1036,686],[1062,686],[1088,686],[1114,684],[1140,684],[1062,704],[1042,700],[1082,700],[1062,722]]){H1.moveTo(q[0]+3,q[1]);H1.arc(q[0],q[1],3,0,7)}fill(H1,'#C9A58E')}
  // the gondola lamp from the honeymoon
  at(1022,676,()=>{shape(blob([[-84,-58],[-72,-50],[-62,-26],[-30,-12],[30,-12],[60,-22],[78,-44],[74,-18],[46,0],[-46,0],[-74,-18]],1,0),'#2A3048',4,1,-1);line([[-62,-14],[0,-3],[60,-12]],4,'#E0B03F');for(const q of[[-88,-60],[-82,-46],[-76,-36]])line([q,[q[0]+13,q[1]+3]],4,'#E0B03F');if(c.lit)halo(c,-14,-36,60);shape(blob([[-34,-12],[-32,-36],[-14,-46],[4,-36],[6,-12]],2,0),c.lit?'#FFD98A':C.tom,4.5,2,-2);line([[-14,-44],[-14,-14]],3,c.lit?'#D9903A':C.tomD);line([[24,-60],[58,4]],3.5,C.ink);shape(rr(30,-38,13,26,4),'#FFFFFF',3.5,1,-1);segs([[32,-30,42,-30],[32,-22,42,-22]],3,C.tom);dot(37,-46,7.5,'#EFC19C');line([[28,-51],[46,-51]],5,'#E0B03F');line([[33,-55],[41,-55]],5,'#E0B03F')},.8)}
 // sofa under plastic
 {const f='#C2A663',fd='#AD9152',x0=316,x1=770;for(const x of[350,736])line([[x,1040],[x,1064]],13,wdD);
  shape(blob([[x0+30,960],[x0+24,824],[x0+50,792],[x0+140,784],[543,776],[x1-140,784],[x1-50,792],[x1-24,824],[x1-30,960]],3,.8),f,6);line([[543,784],[543,908]],4,fd);
  for(const s of[0,1])shape(rr(s?545:x0+36,898,191,62,16),mix(f,'#FFF0CC',.16),5);shape(rr(x0+30,954,x1-x0-60,82,8),f,5);line([[x0+44,1000],[x1-44,1000]],4,fd);
  for(const s of[0,1]){const q=s?x1:x0;shape(blob([[q-32,1040],[q-36,900],[q-22,868],[q+22,868],[q+36,900],[q+32,1040]],5+s,.6),f,6);ink(ell(q,902,19,17,1,0),4,fd)}
  // roses, quiet ones
  {const A=new Path2D(),D=new Path2D();for(let i=0;i<15;i++){const x=x0+58+(i%8)*48+(i>7?24:0),y=i>7?874:820;A.moveTo(x+8,y);A.arc(x,y,8,0,7);D.moveTo(x-16,y+7);D.quadraticCurveTo(x-9,y+14,x-6,y+5);D.moveTo(x+6,y+5);D.quadraticCurveTo(x+9,y+14,x+16,y+7)}fill(A,'#CC8F72');ink(D,4,'#97945A')}
  doily(478,608,777,56,2);
  G(()=>{ctx.globalAlpha=.2;const P=blob([[x0-44,1010],[x0-46,890],[x0-14,856],[x0+14,820],[x0+46,782],[543,766],[x1-46,782],[x1-14,820],[x1+14,856],[x1+46,890],[x1+44,1010],[x1-60,1002],[543,1012],[x0+70,1002]],9,1);fill(P,'#FFFFFF');ctx.globalAlpha=.8;ink(P,3,'#FFFFFF');segs([[x0+62,884,x0+112,804],[x0+82,886,x0+130,810],[x1-150,880,x1-104,806],[640,890,664,850]],7,'#FFFFFF');segs([[x0+60,942,x0+130,936],[600,944,690,938],[x0-20,930,x0-12,886],[x1+10,926,x1+18,888]],5,'#FFFFFF');ctx.globalAlpha=.5;const Z=[];for(let q=x0+40;q<x1-30;q+=23)Z.push([q,958,q+(hash(q,1)-.5)*10,1036]);segs(Z,3,'#FFFFFF')})}
 // cement tiles with a flower each
 R(X0,FL,X1-X0,480,'#E6D1AE');{const P=new Path2D(),D=new Path2D(),S=[];for(let r=0;r<7;r++)for(let q=-9;q<9;q++){const a=ROW[r],b=ROW[r+1],m=(a+b)/2,u=q*138;P.moveTo(fx(u+69,a),a);P.lineTo(fx(u+138,m),m);P.lineTo(fx(u+69,b),b);P.lineTo(fx(u,m),m);P.closePath();const X=fx(u+69,m),k=(b-a);D.moveTo(X+20*k/60,m);D.ellipse(X,m,20*k/60+6,8*k/60+2,0,0,7)}fill(P,'#DBAE8E');fill(D,'#EFE0C0');for(let r=1;r<7;r++)S.push([X0,ROW[r],X1,ROW[r]]);for(let q=-9;q<=9;q++)S.push([fx(q*138,FL),FL,fx(q*138,Y1),Y1]);segs(S,3.2,'#D0A987')}grain(X0,FL,X1-X0,460,.06);line([[X0,FL],[X1,FL]],7,C.ink);
 if(c.morn&&!c.rain&&!c.snow)G(()=>{ctx.globalAlpha=.4;for(let i=0;i<7;i++)fill(poly([[330+i*34,1200+i*0],[346+i*34,1200],[470+i*46,1440],[448+i*46,1440]],1,0),'#FFEFB0')});else patch(c,470,1210,240,170,.6);wash(c)},
live(o){const c=room(o);panes(c,[[484,98,50,210],[552,98,50,210],[470,332,64,210],[552,332,64,210]]);
 // Sunday match, zero to zero
 G(()=>{const P=new Path2D();P.moveTo(976,704);P.lineTo(1016,704);P.lineTo(1062,744);P.lineTo(1108,704);P.lineTo(1126,704);P.lineTo(1126,820);P.quadraticCurveTo(1126,838,1108,838);P.lineTo(992,838);P.quadraticCurveTo(974,838,974,820);P.closePath();ctx.clip(P);R(970,696,160,146,'#4FA45E');for(let i=0;i<4;i+=2)R(970+i*40,696,40,146,'#5BB26A');line([[1050,696],[1050,842]],3,'#E9F5E6');ctx.strokeStyle='#E9F5E6';ctx.lineWidth=3;ctx.beginPath();ctx.arc(1050,770,24,0,7);ctx.stroke();for(let i=0;i<7;i++){const x=1050+Math.sin(T*(.5+hash(i,1)*.5)+i*2)*62,y=728+i*15+Math.cos(T*.7+i)*8;R(x-4,y-9,8,11,i%2?'#F4F0E4':'#D9473A');dot(x,y-12,4,C.ink)}dot(1050+Math.sin(T*1.1)*58,770+Math.sin(T*1.7)*40,4,'#FFFFFF');ctx.fillStyle='rgba(255,255,255,.16)';ctx.beginPath();ctx.moveTo(990,696);ctx.lineTo(1030,696);ctx.lineTo(990,800);ctx.lineTo(970,800);ctx.fill();R(982,816,40,16,'#1B2138');text('0-0',1002,829,13,'#FFFFFF',SH8)});
 // chandelier of pink glass flowers
 swing(543,262,()=>{const l=c.lit;for(const s of[-1,1])for(const[a,b]of[[44,0],[86,-18]])ink(curve([[0,-8],[s*a*.5,22],[s*a,b]],0,0),6,'#C9922F');shape(blob([[-15,-26],[15,-26],[22,4],[0,24],[-22,4]],1,.3),'#F2C9CE',5,2,-2);for(const[a,b]of[[-86,-18],[-44,0],[44,0],[86,-18]])shape(blob([[a-9,b+6],[a-25,b-14],[a-14,b-32],[a,b-24],[a+14,b-32],[a+25,b-14],[a+9,b+6]],a,.3),l?'#FFF0B4':'#F6D3D6',4,2,-2);shape(ell(0,30,7,9,1,0),'#C9922F',4,1,-1)},.9)}};

/* ---------- KITCHEN: majolica with lemons, moka on the fire, garlic against everything */
const mattoni=(col,ln2)=>{R(X0,FL,X1-X0,480,col);const P=new Path2D(),D=new Path2D();for(let r=0;r<10;r++){const h=k=>FL+(1/(1-k*.042)-1)/.0012,a=h(r),b=h(r+1),e=(b-a)*.32,w=104;for(let q=-13;q<14;q++){const u=(q+(r%2)*.5)*w,pt=[[u,a+e],[u+w/2,a],[u+w,a+e],[u+w,b],[u+w/2,b+e],[u,b]].map(p=>[fx(p[0],p[1]),p[1]]);const T1=hash(q,r)>.72?D:0;P.moveTo(...pt[0]);for(let i=1;i<4;i++)P.lineTo(...pt[i]);if(T1){D.moveTo(...pt[0]);for(let i=1;i<6;i++)D.lineTo(...pt[i]);D.closePath()}}}fill(D,mix(col,'#F2A070',.22));ink(P,3.6,ln2);grain(X0,FL,X1-X0,460,.08);line([[X0,FL],[X1,FL]],7,C.ink)};
/* enamel tin with a lid and a word on it */
const tin=(x,y,w,h,col,s,px,fg='#FFFFFF')=>at(x,y,()=>{shape(rr(-w/2,-h,w,h,5),col,5);R(-w/2+5,-h+14,w-8,5,mix(col,'#FFFFFF',.5));R(-w/2+5,-17,w-8,5,mix(col,'#FFFFFF',.5));shape(rr(-w/2-4,-h-16,w+8,18,5),mix(col,C.ink,.14),5);shape(ell(0,-h-22,9,7,1,0),C.ink,0);ctx.font=`800 ${px}px Sh`;px=Math.min(px,px*(w-14)/ctx.measureText(s).width);text(s,1,-h/2+px*.36,px,fg,SH8)});
const jar=(x,y,w,h,col,s)=>at(x,y,()=>{shape(rr(-w/2,-h,w,h,12),'#E3EFEA',5);fill(rr(-w/2+6,-h+18,w-12,h-24,8),col);line([[-w/2+15,-h+30],[-w/2+15,-24]],5,mix(col,'#FFFFFF',.45));shape(rr(-w/2+3,-h-15,w-6,17,3),'#FBEFD6',4,2,-2);segs([[-w/2+8,-h-6,w/2-8,-h-6]],3,C.tom);if(s){shape(rr(-w/2-3,-h*.62,w+6,h*.34,2),'#FFFDF5',3.5,1,-1);ctx.font='800 20px Sh';text(s,0,-h*.45+6,Math.min(20,20*(w-4)/ctx.measureText(s).width),C.tomD,SH8)}});
function moka(x,y,k=1){at(x,y,()=>{const m='#C9D2DA',d='#9CA8B6',I=C.ink;shape(poly([[-40,0],[-31,-54],[31,-54],[40,0]],1,.3),m,5.5);segs([[-13,-4,-10,-50],[15,-4,12,-50]],4,d);fill(poly([[-38,-3],[-30,-50],[-18,-50],[-22,-3]],1,0),'#EEF2F5');shape(rr(-34,-63,68,13,4),d,5,2,-2);shape(poly([[-28,-62],[-40,-124],[38,-124],[28,-62]],2,.3),m,5.5);segs([[-11,-66,-15,-120],[13,-66,17,-120]],4,d);fill(poly([[-26,-66],[-36,-120],[-22,-120],[-17,-66]],1,0),'#EEF2F5');shape(poly([[-39,-122],[-58,-120],[-37,-100]],3,.2),m,5);shape(poly([[-40,-124],[-20,-142],[20,-142],[38,-124]],4,.3),d,5.5);shape(rr(-8,-158,16,16,5),I,0);ink(curve([[36,-114],[64,-116],[62,-76],[56,-52]],0,0),15,I);line([[42,-114],[58,-110]],4,'#5B6072')},k)}
const garlic=(x,y,n)=>{line([[x,y-46],[x,y]],5,C.wood);for(let i=0;i<n;i++){const s=i%2?11:-11,v=y+i*17;shape(blob([[x+s,v-15],[x+s+15,v-2],[x+s+10,v+13],[x+s-10,v+13],[x+s-15,v-2]],i,.4),i%3?'#FBF3E4':'#EBCFD6',4,1,-1);line([[x+s,v-10],[x+s+3,v+8]],2.4,'#D9BFB4')}};
const chilli=(x,y,n)=>{line([[x,y-46],[x,y]],5,C.wood);for(let i=0;i<n;i++){const s=i%2?1:-1,v=y+i*10;shape(blob([[x,v-5],[x+s*11,v-3],[x+s*24,v+18],[x+s*21,v+21],[x+s*3,v+9]],i,.4),i%3?C.tom:C.tomD,3.5,1,-1);dot(x+s*3,v-1,3.5,'#4F8F4A')}};
SETS.kitchen_it={floor:1180,lamp:[543,-160],bg(o){const c=room(o),w='#F3DCB2';R(X0,-320,X1-X0,1400,w);
 for(let i=0;i<46;i++){const x=X0+hash(i,1)*(X1-X0),y=-300+hash(i,2)*860;line([[x,y],[x+14,y+4],[x+30,y+1]],5,i%2?'#EACE9C':'#F9E7C6')}{const p=h=>h;worn(p,150,150,300,150,w,.35,1);worn(p,900,300,260,170,w,.35,2);worn(p,-240,60,260,150,w,.35,3)}
 // tiles: quiet blue flowers, one row of lemons
 {R(X0,592,X1-X0,450,'#EEF0E2');const S=[],P=new Path2D(),D=new Path2D();for(let y=664;y<FL;y+=76)S.push([X0,y,X1,y]);for(let x=X0+16;x<X1;x+=76)S.push([x,664,x,FL]);for(let r=0;r<5;r++)for(let q=0;q<27;q++){const x=X0+16+q*76+38,y=664+r*76+38;for(let k=0;k<4;k++){const a=k*TAU/4+(q+r)%2*TAU/8,X=x+Math.cos(a)*13,Y=y+Math.sin(a)*13;P.moveTo(X+8,Y);P.arc(X,Y,8,0,7)}D.moveTo(x+4,y);D.arc(x,y,4,0,7);for(const[u,v]of[[-38,-38]]){D.moveTo(x+u+9,y+v);D.lineTo(x+u,y+v+9);D.lineTo(x+u-9,y+v);D.lineTo(x+u,y+v-9)}}fill(P,'#C6DCE4');fill(D,'#E9C97E');segs(S,3.5,'#DADFCE');
  R(X0,590,X1-X0,74,'#FFF8E4');line([[X0,592],[X1,592]],6,'#3F7FA8');line([[X0,662],[X1,662]],6,'#3F7FA8');const V=[];for(let x=X0+16,i=0;x<X1;x+=76,i++){V.push([x,596,x,658]);at(x+38,628,()=>{fill(blob([[-28,2],[-16,-16],[-2,-8],[-10,6]],1,0),'#6BA56A');shape(blob([[-12,4],[-2,-9],[13,-9],[25,3],[13,14],[-2,14]],1,0),'#FFD23F',3,1,-1)},1,i%2?.35:-.35)}segs(V,3,'#D6D9C4')}
 skirt('#B9623F',30);patch(c,396,470,200,240);
 // window with green shutters, basil on the sill
 {const x=438,y=92,W=212,H=330,P=new Path2D();P.moveTo(x,y+H);P.lineTo(x,y+70);P.quadraticCurveTo(x+8,y,x+W/2,y);P.quadraticCurveTo(x+W-8,y,x+W,y+70);P.lineTo(x+W,y+H);P.closePath();vista(c,P,x,y,W,H,{b:34,sun:.22,s:1.12});
  G(()=>{ctx.strokeStyle='#FFFDF2';ctx.lineWidth=26;ctx.stroke(P);R(x+W/2-7,y,14,H,'#FFFDF2');R(x,y+116,W,12,'#FFFDF2')});ink((()=>{const A=new Path2D();A.moveTo(x-12,y+H+4);A.lineTo(x-12,y+66);A.quadraticCurveTo(x-4,y-14,x+W/2,y-15);A.quadraticCurveTo(x+W+6,y-14,x+W+14,y+66);A.lineTo(x+W+14,y+H+4);return A})(),5);
  for(const s of[0,1]){const q=s?x+W+14:x-84;const L=poly(s?[[q,y+54],[q+72,y+70],[q+72,y+H-4],[q,y+H+4]]:[[q,y+70],[q+72,y+54],[q+72,y+H+4],[q,y+H-4]],s,.4);fill(L,PER);const S=[];for(let v=y+92;v<y+H-12;v+=11)if(Math.abs(v-y-200)>10)S.push([q+10,v,q+62,v]);segs(S,4,PERD);G(()=>{ctx.translate(3,-3);ink(L,5)})}
  // checked half curtain
  for(const s of[0,1]){const q=s?x+W/2+9:x+13,B1=poly([[q,y+214],[q+84,y+214],[q+84,y+288],[q+63,y+296],[q+42,y+288],[q+21,y+296],[q,y+288]],3+s,.5);fill(B1,'#FFFDF2');G(()=>{ctx.clip(B1);ctx.globalAlpha=.5;for(let i=0;i<7;i+=2)R(q+i*12,y+210,12,90,C.tom);for(let i=0;i<7;i+=2)R(q,y+214+i*12,88,12,C.tom)});ink(B1,4)}line([[x-6,y+212],[x+W+6,y+212]],7,'#C9922F');
  Q([[x-34,y+H+8],[x+W+36,y+H+8],[x+W+28,y+H+34],[x-26,y+H+34]],'#FFFDF2',6,4);
  at(x+38,y+H+10,()=>{shape(blob([[-30,-36],[-42,-62],[-24,-92],[4,-102],[30,-88],[42,-60],[28,-36]],1,1.5),'#4C9F57',5);const A=new Path2D();for(const q of[[-20,-62],[0,-82],[18,-62],[-2,-54],[-14,-80],[24,-80]]){A.moveTo(q[0]-9,q[1]);A.quadraticCurveTo(q[0],q[1]+9,q[0]+9,q[1])}ink(A,4,'#2F7A3E');Q([[-32,-42],[32,-42],[24,0],[-24,0]],COTTO,5,3)});
  at(x+W-34,y+H+10,()=>{for(const[a,b,k]of[[-14,-12,C.tom],[14,-12,C.tom],[0,-34,'#E8622F']]){shape(ell(a,b,17,15,a+20,.4),k,4,1,-1);fill(poly([[a-8,b-14],[a,b-10],[a+8,b-14],[a+2,b-7],[a-2,b-7]],1,0),'#3F8A4C')}})}
 // shelf on the left
 for(const q of[10,306])Q([[q,350],[q+18,350],[q+3,384]],C.wood,5);B(-34,326,376,26,'#B5622F',6);doily(-28,336,328,24,9,'#FFFDF2',3.5);
 tin(53,326,90,112,'#4C8DB5','SALE',30);tin(141,326,64,84,'#E8604A','CAFFÈ',24);jar(222,326,84,112,'#D9452F','POMODORI');jar(304,326,62,86,'#D9452F');jar(304,226,52,54,'#D9452F');
 // pans on hooks under the shelf
 for(const[x,r]of[[34,30],[108,36]]){line([[x,352],[x,414]],8,C.ink);shape(ell(x,414+r,r,r,x,.5),'#D98248',5.5);ink(ell(x,414+r,r*.62,r*.62,x,.3),4,'#A85A2C');line([[x-r*.5,414+r*.7],[x-r*.2,414+r*.4]],4,'#F6C08A')}
 // things that smell good, on a rail to the right
 line([[716,104],[990,104]],15,C.ink);line([[716,104],[990,104]],8,'#C9922F');for(const q of[712,994])shape(ell(q,104,10,10,q,.3),'#C9922F',4);garlic(752,154,9);chilli(824,154,14);
 at(902,108,()=>{line([[0,0],[0,40]],5,C.ink);shape(ell(0,92,52,52,1,.4),'#D98248',6);ink(ell(0,92,34,34,1,.3),4,'#A85A2C');line([[-26,72],[-10,58]],5,'#F6C08A')});garlic(972,154,8);
 // old stone sink in the middle, a curtain hides the bucket
 {B(330,770,566,30,'#F1EADB',6,3);R(338,800,550,216,'#E7D3AC');G(()=>{ctx.translate(3,-3);ink(rr(338,800,550,240,2),5)});for(const x of[350,722]){B(x,818,152,186,'#F1E2BF',4.5,x);dot(x+(x<500?132:20),906,6,'#C9922F')}
  const K=poly([[514,812],[710,812],[712,1016],[686,1022],[660,1014],[634,1022],[608,1014],[582,1022],[556,1014],[530,1022],[512,1016]],5,.6);fill(K,'#F5EBD2');G(()=>{ctx.clip(K);const S=[];for(let q=526;q<712;q+=26)S.push([q,820,q+(hash(q,1)-.5)*8,1020]);segs(S,3.5,'#DFCBA2');R(510,988,210,7,'#E3A08A');R(510,1000,210,4,'#E3A08A')});ink(K,4.5);line([[508,812],[716,812]],6,'#C9922F');
  // tap, with a cork because it drips
  ink(curve([[600,770],[598,700],[620,668],[646,680],[646,706]],0,0),17,C.ink);ink(curve([[600,770],[598,700],[620,668],[646,680],[646,704]],0,0),9,'#CFD8DE');for(const k of[-1,1]){line([[600,738],[600+k*26,732]],9,C.ink);dot(600+k*28,731,8,k<0?C.tom:'#4C8DB5')}
  for(const[x,h1]of[[398,1],[426,.9],[452,.8]])shape(ell(x,770-28*h1,8,28*h1,x,0),'#FFFFFF',4,1,-1);line([[384,768],[470,768]],7,C.wood)}
 // hood and the enamel stove
 {shape(poly([[920,560],[964,440],[1138,440],[1182,560]],3,.5),'#F1EADB',6);B(912,556,278,30,'#B5622F',6,4);R(1006,-320,92,760,'#F1EADB');segs([[1009,-320,1009,438],[1101,-320,1101,438]],5,C.ink);R(1011,60,87,9,'#D9CFB6');for(let i=0;i<4;i++){const x=972+i*42;shape(rr(x-14,500,28,34,3),['#8FB8D6','#F4B63F','#8FB35A','#E8604A'][i],3.5,1,-1);R(x-10,520,22,8,'#FFFDF2')}
  B(910,776,268,262,'#F4F1E8',7,5);B(900,756,288,24,'#D5DADF',6,6);B(934,850,220,132,'#EBE6DA',5,7);R(956,870,176,76,'#3A3F55');ink(rr(956,870,176,76,6),4.5);line([[950,962],[1140,962]],9,C.ink);for(let i=0;i<5;i++){dot(950+i*46,816,12,C.ink);line([[950+i*46,816],[950+i*46+Math.cos(i*2)*8,816+Math.sin(i*2)*8]],3,'#FFFFFF')}R(918,1006,252,30,'#3A3F55');line([[976,756],[1054,756]],9,C.ink);line([[1084,756],[1160,756]],9,C.ink);
  at(1122,748,()=>{for(let i=0;i<9;i++)line([[-22+i*5,-62],[-34+i*9,-126-hash(i,3)*16]],3.5,'#F1CE7A');shape(rr(-44,-72,88,72,8),'#4C8DB5',5.5);R(-40,-56,82,8,'#FFFFFF');for(const k of[-1,1])line([[k*44,-50],[k*58,-48],[k*56,-34],[k*44,-32]],6,C.ink)});moka(1018,750,.88)}
 mattoni('#C96F4B','#B25C3C');
 // table with the checked cloth
 {fill(ell(-70,1196,250,20,1,0),'#A8543A');for(const x of[-236,86])line([[x,960],[x+(x<0?-6:6),1192]],20,C.ink);for(const x of[-236,86])line([[x,960],[x+(x<0?-6:6),1190]],11,C.wood);const z=[[-300,846],[122,846]];for(let i=0;i<=8;i++)z.push([140-i*58,i%2?1004:966]);const K=poly(z,3,.6);fill(K,'#FFFDF2');G(()=>{ctx.clip(K);ctx.globalAlpha=.5;for(let i=0;i<12;i++)fill(poly([[-300+i*36,846],[-282+i*36,846],[-286+i*37.4,1010],[-306+i*37.4,1010]],1,0),C.tom);for(let i=0;i<5;i++)R(-340,852+i*36,500,18,C.tom)});G(()=>{ctx.translate(3,-3);ink(K,6)});line([[-304,846],[124,846]],6,C.ink);
  at(78,846,()=>{shape(blob([[-9,-150],[-10,-104],[-32,-74],[-38,-40],[-28,-4],[28,-4],[38,-40],[32,-74],[10,-104],[9,-150]],1,.3),'#2F6B4C',5.5);shape(blob([[-34,-62],[34,-62],[38,-36],[28,0],[-28,0],[-38,-36]],2,.3),'#E0B262',5);const S=[];for(let i=0;i<5;i++)S.push([-33+i*2,-52+i*11,33-i*2,-52+i*11]);segs(S,3.5,'#A9783A');shape(rr(-9,-164,18,18,3),'#B5834A',4,1,-1)});
  at(-4,846,()=>{shape(blob([[-44,0],[-48,-26],[-26,-46],[22,-48],[42,-26],[40,0]],1,.4),'#D99B55',5.5);segs([[-20,-40,-10,-22],[0,-43,10,-24],[20,-40,28,-24]],5,'#F6DDB0')});at(-120,846,()=>{shape(ell(0,-6,62,10,1,0),'#FFFFFF',5);shape(poly([[-34,-10],[-34,-40],[24,-24],[24,-10]],1,.3),'#F6D27E',4.5,2,-2)})}
 patch(c,470,1210,240,170,.6);wash(c)},
live(o){const c=room(o);panes(c,[[452,110,85,96],[553,110,83,96],[452,222,85,80],[553,222,83,80]]);
 // blue flame, steam, and the lid that wants to say something
 {const f=Math.sin(T*22)*2,P=new Path2D();for(let i=0;i<5;i++){const x=990+i*11;P.moveTo(x-5,756);P.quadraticCurveTo(x-4,747,x,742-f*(i%2?1:-1));P.quadraticCurveTo(x+4,747,x+5,756)}fill(P,'#5FA8E8');
  const A=new Path2D();for(const k of[0,1,2]){const x=956+k*16,y=640-k*4,s=Math.sin(T*2+k*1.4)*9;A.moveTo(x,y);A.bezierCurveTo(x+s+10,y-22,x-s-10,y-46,x+s,y-70)}G(()=>{ctx.globalAlpha=.8;ink(A,5.5,'#FFFFFF')})}
 // a drop beats time in the sink
 {const u=(T*.6)%1;if(u<.45){const y=708+u*u*4.9*62;fill(blob([[646,y-9],[652,y+1],[646,y+7],[640,y+1]],3,0),'#8FC9E0')}}
 swing(543,212,()=>{const n=c.lit;if(c.eve)halo(c,0,50,120);shape(blob([[-20,0],[-66,34],[-104,78],[0,90],[104,78],[66,34],[20,0]],1,.4),'#FFFDF2',6);line([[-98,74],[0,86],[98,74]],8,'#3F8F6E');shape(blob([[-26,84],[-20,106],[0,114],[20,106],[26,84],[0,89]],2,.3),n?'#FFF0B4':'#F3EEDC',5,2,-2)},1.1)}};

/* ---------- COFFEE BAR: you stand, you drink, you talk about football, you go */
const tazza=(x,y,k=1,col='#FFFFFF')=>at(x,y,()=>{shape(blob([[-19,-25],[19,-25],[15,-6],[7,0],[-7,0],[-15,-6]],1,0),col,4,1,-1);ink(curve([[17,-20],[29,-19],[26,-7],[13,-7]],0,0),4)},k);
const cornetto=(x,y,k,id)=>at(x,y,()=>{shape(blob([[-37,-2],[-32,-20],[-14,-33],[10,-33],[30,-21],[38,-3],[24,-6],[8,-14],[-10,-14],[-25,-5]],id,.4),id%3===1?'#E3A851':'#D28F3C',4,2,-2);segs([[-22,-24,-16,-12],[-8,-31,-6,-15],[8,-32,5,-15],[21,-25,15,-12]],3.5,'#9C5F22');line([[-20,-26],[-12,-30]],3.5,'#F6CE8A')},k,id%2?.05:-.06);
/* one bottle; shape 0 slim, 1 round, 2 square */
const boccia=(x,y,h,k,col,lab)=>at(x,y,()=>{const w=k===1?17:k===2?16:12,P=k===1?blob([[-5,-h],[-5,-h*.66],[-w,-h*.46],[-w-1,-6],[-8,0],[8,0],[w+1,-6],[w,-h*.46],[5,-h*.66],[5,-h]],1,0):poly([[-5,-h],[-5,-h*.7],[-w,-h*.56],[-w,0],[w,0],[w,-h*.56],[5,-h*.7],[5,-h]],1,0);fill(P,col);R(-w+3,-h*.4,w*2-6,h*.24,lab);R(-6,-h-7,12,10,C.ink);ink(P,3.5);line([[-w+5,-h*.46],[-w+5,-h*.1]],2.5,mix(col,'#FFFFFF',.5))});
SETS.barcaffe={floor:1180,lamp:[543,-190],bg(o){const c=room(o),w='#F0D49A',g='#2F6A58',gd='#234F43',br='#D9A441',mh='#A9553A',mhD='#7F3A2A',mir=c.night?'#7E93B8':c.eve?'#F2D3B8':'#CFE4DF',mi2=c.night?'#93A7C9':c.eve?'#F9E3CB':'#E2F0EC';
 R(X0,-320,X1-X0,1400,w);for(let x=X0,i=0;x<X1;x+=68,i++)if(i%2)R(x,-320,68,1040,'#F5DDAB');
 // green cornice with brass studs
 R(X0,-20,X1-X0,52,g);R(X0,20,X1-X0,12,gd);line([[X0,-20],[X1,-20]],6,C.ink);line([[X0,33],[X1,33]],6,C.ink);{const P=new Path2D();for(let x=X0+20;x<X1;x+=44){P.moveTo(x+4.5,2);P.arc(x,2,4.5,0,7)}fill(P,br)}
 // mirror wall in three arches, bottles stand in front of themselves
 const bay=(x0,x1,id)=>{const y=62,b=716,m=(x0+x1)/2,P=new Path2D(),O=new Path2D(),pt=(Z,e)=>{Z.moveTo(x0-e,b);Z.lineTo(x0-e,y+52);Z.quadraticCurveTo(x0-e,y-e,x0+52,y-e);Z.lineTo(x1-52,y-e);Z.quadraticCurveTo(x1+e,y-e,x1+e,y+52);Z.lineTo(x1+e,b);Z.closePath()};pt(O,18);pt(P,0);shape(O,g,6);fill(P,mir);G(()=>{ctx.clip(P);for(const q of[-.34,.1,.32])fill(poly([[m+q*(x1-x0),y-20],[m+q*(x1-x0)+(q>.2?26:62),y-20],[m+q*(x1-x0)+(q>.2?26:62)-250,b],[m+q*(x1-x0)-250,b]],1,0),mi2)});ink(P,5);
  for(const[yy,s]of[[196,1],[330,2]]){R(x0+3,yy,x1-x0-6,11,'#F4F8F6');segs([[x0+3,yy,x1-3,yy],[x0+3,yy+11,x1-3,yy+11]],3.5,C.ink);for(const q of[x0+34,x1-34])fill(poly([[q-6,yy+13],[q+6,yy+13],[q,yy+27]],1,0),br)}};
 bay(-420,-96,1);bay(-44,318,2);bay(366,720,3);bay(768,1130,4);bay(1178,1520,5);
 {const cs=['#C8472F','#E8A23A','#3E8E5A','#8A4B2E','#F0E3C0','#5F9AC4','#D9694A','#6B3E63','#B9C94A'],lb=['#FBF3DC','#F4C8B0','#FFFFFF','#F6DE9A'];const row=(xs,y,s,hm)=>xs.forEach((x,i)=>boccia(x,y,hm*(.8+hash(i,s)*.24),Math.floor(hash(i,s+3)*3),cs[Math.floor(hash(i,s+7)*9)],lb[Math.floor(hash(i,s+9)*4)]));
  row([398,434,472,512,552,592,632,672],196,4,94);row([-18,18,54],196,2,92);row([260,294],196,9,92);row([398,434,472],330,14,96);row([600,640,678],330,17,96);row([1000,1034,1068,1102],196,6,92);row([1000,1038,1076,1110],330,8,92);for(const b of[[-404,5],[1190,6]])for(let i=0;i<8;i++)for(const y of[196,330])boccia(b[0]+24+i*37,y,74+hash(i,y)*22,Math.floor(hash(i,y+2)*3),cs[Math.floor(hash(i,y+b[1])*9)],lb[i%4]);
  // glasses upside down
  const Z=new Path2D();for(const x of[504,530,556])Z.rect(x-9,302,19,28);fill(Z,'#F4FAF8');ink(Z,3.5)}
 // football pennant of a team that has never won
 at(18,226,()=>{line([[0,-14],[0,100]],7,C.ink);line([[0,-14],[0,100]],3,br);const P=poly([[2,-4],[196,42],[2,88]],1,.6);fill(P,'#2E9AA6');G(()=>{ctx.clip(P);fill(poly([[2,-4],[2,42],[196,42]],1,0),'#F2A0A8')});G(()=>{ctx.translate(3,-3);ink(P,5)});shape(ell(36,43,22,22,1,.2),'#FFFFFF',4,1,-1);fill(poly([[36,33],[45,40],[42,51],[30,51],[27,40]],1,0),C.ink);segs([[36,33,36,22],[45,40,56,37],[42,51,48,60],[30,51,24,60],[27,40,16,37]],2.6,C.ink);text('FORZA!',102,51,21,'#FFFFFF',SH8);const F=[];for(let i=0;i<7;i++)F.push([6+i*28,-3+i*6.8,4+i*28,-14+i*6.8]);segs(F,3.5,br)});
 at(180,130,()=>{line([[0,-58],[-46,-36]],3,C.ink);line([[0,-58],[46,-36]],3,C.ink);shape(poly([[-70,-38],[70,-38],[70,46],[-70,46]],1,.7),'#FFFDF2',5);ink(rr(-62,-30,124,68,3),2.5,C.tom);text('OGGI NIENTE',0,-10,15.5,C.ink,SH8);text('CREDITO,',0,10,15.5,C.ink,SH8);text('DOMANI SÌ!',0,30,15.5,C.tomD,SH8)},1,-.03);
 // price board
 at(836,196,()=>{for(const q of[-70,70])line([[q,-112],[q,-134]],4,C.ink);B(-108,-114,216,242,mhD,6,2);R(-94,-100,188,214,'#26362F');ink(rr(-94,-100,188,214,2),3.5);text('LISTINO',0,-66,29,C.yel);[['CAFFÈ','1,10'],['CAPPUCCINO','1,60'],['CORNETTO','1,40'],['SPREMUTA','3,00']].forEach(([a,b],i)=>{const y=-30+i*34;text(a,-85,y,17,'#FBF0D9',SH7,'left');text(b+' €',87,y,17,C.pink,SH7,'right')});tazza(-8,108,.62,'#FBEFD6')});
 // CASSA hangs over the till
 for(const q of[968,1058])line([[q,33],[q,236]],3.5,C.ink);shape(rr(949,234,128,62,8),C.tom,6);ink(rr(957,242,112,46,5),3,'#FBEFD6');text('CASSA',1013,273,22.5,'#FFF6DC');
 // the counter: marble, mahogany, brass rail
 B(X0-10,716,X1-X0+20,36,'#F4EFE4',6,7);{const S=[];for(let i=0;i<26;i++){const x=X0+i*80+hash(i,2)*50;S.push([x,724+hash(i,3)*18,x+26,728+hash(i,4)*14])}segs(S,3,'#D2CCC0')}R(X0,752,X1-X0,288,mh);line([[X0,753],[X1,753]],6,C.ink);R(X0,756,X1-X0,16,mhD);
 for(let x=X0+30;x<X1;x+=170){R(x+8,796,138,164,'#B8644A');ink(rr(x,788,154,180,7),5,mhD);ink(rr(x+16,804,122,148,5),3.5,'#C9785C')}R(X0,1000,X1-X0,40,gd);line([[X0,1000],[X1,1000]],5,C.ink);
 for(let x=X0+20;x<X1;x+=170)line([[x,1016],[x,988],[x,976]],9,C.ink);line([[X0,976],[X1,976]],17,C.ink);line([[X0,976],[X1,976]],9,br);line([[X0,973],[X1,973]],2.5,'#FFE7A6');
 // glass case with cornetti
 {const x=-226,W=344,P=new Path2D();P.moveTo(x,716);P.lineTo(x,556);P.quadraticCurveTo(x,508,x+40,508);P.lineTo(x+W-58,508);P.quadraticCurveTo(x+W,520,x+W,600);P.lineTo(x+W,716);P.closePath();fill(P,'#E9F3EE');G(()=>{ctx.clip(P);R(x,604,W,9,'#A9C3BE');R(x,694,W,24,'#F6D9A0');for(let i=0;i<4;i++)cornetto(x+58+i*76,604,.92,i);for(let i=0;i<4;i++){if(i%2)cornetto(x+58+i*76,694,.95,i+4);else{for(const q of[-18,18])shape(ell(x+58+i*76+q,676,17,17,i+q,.3),'#F1C57F',4,1,-1);shape(ell(x+58+i*76,652,16,15,i,.3),'#F1C57F',4,1,-1);for(const q of[[-18,664],[18,664],[0,641]])fill(ell(x+58+i*76+q[0],q[1],9,5,1,0),'#FFFFFF')}}
   ctx.globalAlpha=.4;fill(poly([[x+60,500],[x+104,500],[x+20,720],[x-24,720]],1,0),'#FFFFFF');fill(poly([[x+W-88,500],[x+W-70,500],[x+W-150,720],[x+W-168,720]],1,0),'#FFFFFF')});G(()=>{ctx.translate(3,-3);ink(P,6)});line([[x+40,510],[x+W-60,510]],4,'#FFFFFF');
  at(66,642,()=>{shape(poly([[-46,-17],[46,-19],[45,16],[-45,18]],1,.4),'#FFFDF2',3.5,1,-1);text('1,40 €',0,8,22,C.tomD,SH8)});at(46,508,()=>{shape(rr(-30,-10,60,10,3),'#D5DADF',4,1,-1);for(let i=0;i<3;i++){fill(ell(-14+i*14,-22-(i%2)*6,9,9,i,.2),'#FFFFFF')}shape(blob([[-34,-12],[-30,-40],[0,-52],[30,-40],[34,-12]],1,0),'rgba(255,255,255,.35)',4,1,-1);dot(0,-57,5,C.ink)})}
 // saucers ready for the next eight people
 for(let i=0;i<4;i++){shape(ell(296,711-i*8,30,6,1,0),'#FFFFFF',3.5,1,-1)}
 // the machine
 at(543,716,()=>{const st='#DCE3E8',sd='#A9B4C1',rd='#C93F2E',I=C.ink;for(const k of[-118,118])shape(rr(k-13,-20,26,20,4),I,0);
  shape(rr(-150,-42,300,28,8),sd,5.5);segs([-120,-96,-72,-48,-24,0,24,48,72,96,120].map(q=>[q,-36,q,-24]),4,'#7C8896');
  shape(blob([[-150,-150],[-158,-96],[-144,-44],[-116,-40],[-104,-100],[-112,-150]],1,0),rd,5);shape(blob([[150,-150],[158,-96],[144,-44],[116,-40],[104,-100],[112,-150]],1,0),rd,5);R(-110,-146,220,108,'#4B566A');R(-110,-146,220,14,'#38425A');
  shape(blob([[-164,-150],[-162,-202],[-144,-222],[144,-222],[162,-202],[164,-150],[150,-138],[-150,-138]],2,.4),st,6);line([[-144,-208],[-60,-210]],6,'#FFFFFF');R(-150,-160,300,7,rd);
  // two coffee groups with handles, gauges, name plate
  for(const k of[-58,58]){shape(rr(k-25,-140,50,24,5),st,5);shape(rr(k-29,-118,58,15,5),sd,5);line([[k,-106],[k+4,-86]],16,I);line([[k,-106],[k+4,-88]],7,'#7A4A34');segs([[k-10,-101,k-10,-93],[k+15,-101,k+15,-93]],5,I)}tazza(-58,-43,.8);tazza(58,-43,.8);
  shape(ell(-122,-181,20,20,1,.2),'#FFFFFF',4.5,1,-1);shape(rr(-86,-204,172,38,5),rd,4.5,2,-2);text('LA SBUFFONA',0,-179,16.5,'#FFF6DC');for(const[q,k]of[[106,C.yel],[126,'#7DB865']])shape(ell(q,-181,8,8,1,0),c.lit?mix(k,'#FFFFFF',.25):k,3.5,1,-1);
  // steam arm and jug
  ink(curve([[132,-138],[146,-108],[136,-72]],0,0),11,I);ink(curve([[132,-138],[146,-108],[136,-74]],0,0),5,st);
  // cups warm themselves on the roof
  shape(rr(-150,-234,300,14,4),sd,5);for(let i=0;i<8;i++)tazza(-122+i*34,-234,.72,i===5?'#F2B0A0':'#FFFFFF');for(let i=0;i<5;i++)tazza(-88+i*42,-254,.72,i===1?'#9FCFC4':'#FFFFFF')});
 // the till, older than the euro
 at(1024,716,()=>{shape(blob([[-84,0],[-82,-64],[-62,-88],[62,-88],[82,-64],[84,0]],1,.3),br,6);shape(rr(-92,-24,184,24,4),mhD,5);dot(0,-12,5,br);shape(rr(-56,-140,112,54,8),br,5.5);R(-44,-130,90,34,'#26362F');ink(rr(-44,-130,90,34,3),3.5);text('1,10',1,-104,25,C.green,SH8);for(let r=0;r<2;r++)for(let i=0;i<5;i++)shape(ell(-46+i*23,-68+r*22,8,7,i+r,0),i===4?C.tom:'#FBF6EA',3.5,1,-1);line([[84,-48],[104,-56],[104,-86]],7,C.ink);dot(104,-92,10,C.tom);line([[-40,-80],[40,-80]],4,'#F6D78E')});
 at(1130,716,()=>{shape(rr(-20,-58,40,58,8),'#E3EFEA',4.5);for(const[a,b,k]of[[-8,-14,C.tom],[8,-14,C.yel],[0,-30,'#5F9AC4'],[-9,-42,'#7DB865'],[9,-40,C.pink]])dot(a,b,8,k);R(-16,-68,32,12,C.tom)});
 // terrazzo floor, one step lighter than the wood
 R(X0,FL,X1-X0,480,'#EBDFC8');{const P=['#C98A6C','#8FA89C','#D9B36A','#A89A8C'].map(()=>new Path2D());for(let i=0;i<340;i++){const v=hash(i,41),y=FL+8+v*v*450+v*4,k=.5+(y-FL)*.0026,x=X0+hash(i,42)*(X1-X0),a=hash(i,43)*3,Z=P[i%4],s=(4+hash(i,44)*7)*k;Z.moveTo(x-s,y);Z.lineTo(x-s*.2,y-s*.6*(1+a*.2));Z.lineTo(x+s,y-s*.1);Z.lineTo(x+s*.3,y+s*.6);Z.closePath()}['#D3A088','#A9BDB0','#E2C488','#BFB3A4'].forEach((k,i)=>fill(P[i],k));const S=[];for(let q=-6;q<=6;q++)S.push([fx(q*230,FL),FL,fx(q*230,Y1),Y1]);segs(S,4,br);for(const y of[ROW[2],ROW[5]])line([[X0,y],[X1,y]],4,br)}R(X0,FL,X1-X0,16,'#D6C7AC');line([[X0,FL],[X1,FL]],7,C.ink);
 // paper napkins and one sugar bag, as tradition demands
 for(const[x,y,a]of[[398,1096,.3],[742,1262,-.4],[190,1286,.7]])at(x,y,()=>{fill(poly([[-16,-5],[2,-10],[17,-2],[0,7]],1,0),'#FFFFFF');ink(poly([[-16,-5],[2,-10],[17,-2],[0,7]],1,0),2.5,'#BFB3A4')},1,a*.4);
 patch(c,-60,1200,250,190,.6);patch(c,320,1200,250,190,.6);patch(c,700,1200,250,190,.6);wash(c)},
live(o){const c=room(o);
 // three opal lamps
 for(const[x,l]of[[178,226],[543,258],[958,226]])swing(x,l,()=>{if(c.eve)halo(c,0,40,110);Q([[-20,-8],[20,-8],[26,10],[-26,10]],'#D9A441',5,4);shape(ell(0,42,42,40,2,.4),c.lit?'#FFF0B4':'#FFFDF2',5.5);line([[-22,30],[-24,44],[-16,58]],5,'#FFFFFF')},1.05);
 // needle, drops, steam: the machine complains while it works
 {const a=-2.4+Math.sin(T*1.3)*.4+Math.sin(T*17)*.07;line([[421,535],[421+Math.cos(a)*13,535+Math.sin(a)*13]],3.5,C.tom);const u=(T*1.6)%1,P=new Path2D();for(const k of[475,611,489,625]){const y=624+((u+k*.13)%1)*28;P.moveTo(k+2.6,y);P.ellipse(k,y,2.6,6,0,0,7)}fill(P,'#5A2E1C');
  const A=new Path2D();for(let i=0;i<3;i++){const x=678+i*13,y=644-i*8,s=Math.sin(T*2.3+i*1.5)*10;A.moveTo(x,y);A.bezierCurveTo(x+s+12,y-26,x-s-6,y-52,x+s+6,y-82)}G(()=>{ctx.globalAlpha=.75;ink(A,6,'#FFFFFF')})}
 // the jug trembles under the steam
 at(680+Math.sin(T*31)*1.2,716,()=>{shape(poly([[-20,-46],[22,-46],[24,0],[-24,0]],1,0),'#DCE3E8',4.5,2,-2);line([[-12,-36],[-14,-10]],4,'#FFFFFF');ink(curve([[22,-38],[40,-34],[36,-12],[24,-10]],0,0),5)})}};
})();
