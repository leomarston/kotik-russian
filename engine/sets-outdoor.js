/* Outdoor places. Every set has its own colour mood; all colours go through c(hex, far) = the light of this hour and weather. */
(()=>{
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),st=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mix=(a,b,k)=>{const p=hx(a),q=hx(b);return st(p.map((v,i)=>v+(q[i]-v)*k))};
const X0=-480,X1=1560,LEAF='#2F8F62',SNOW='#FBFDFD',SNOW2='#DCE8F0',GLOW='#FFD977';
const memo={},NO={'#FFD257':'#B2965F','#F9C440':'#957C55','#C9772F':'#7A5560','#F08A3C':'#A5645A','#F2A08C':'#94708F','#E8492F':'#8A3A4C'};
/* things standing in lamp light after dark keep more of their own colour */
const warm=(c,h,k=.3,far=0)=>c.night?mix(h,'#3F2E5A',k):c(h,far);
/* M = mood of the place: sky[time]=[top,low]; nt = night tint [mul,add] */
function light(o,id,M){const t=o.time||'day',w=o.weather||'none',key=id+t+w;if(memo[key])return memo[key];
 const cc={},nt=M.nt||[[.28,.35,.46],[14,24,56]],ns=M.ns||['#93A7D8','#7F94C8'],et=M.et||[[.98,.79,.74],[6,8,32]];
 const ov={...(t==='night'?NO:{}),...(M.ov&&M.ov[t]||{})};const tone=h=>{if(ov[h])return ov[h];if(t==='night'){if(h===SNOW)return ns[0];if(h==='#EEF4F8')return mix(ns[0],ns[1],.5);if(h===SNOW2||h==='#CBDBE7'||h==='#C4D5E3')return ns[1]}let a=hx(h);if(w==='rain')a=a.map((v,i)=>v*.74+[126,142,154][i]*.2);if(t==='evening')a=a.map((v,i)=>v*et[0][i]+et[1][i]);if(t==='night')a=a.map((v,i)=>v*nt[0][i]+nt[1][i]);return st(a)};
 let s=M.sky[t];if(w==='rain')s=s.map((h,i)=>mix(h,t==='night'?'#28344F':t==='evening'?'#A08A9A':['#93A6B2','#AFBEC5'][i],t==='night'?.6:.72));if(w==='snow'&&t==='day')s=s.map(h=>mix(h,'#E3EDF1',.45));
 const c=(h,far=0)=>cc[h+far]||(cc[h+far]=far?mix(tone(h),s[1],far):tone(h));
 c.s=s;c.t=t;c.w=w;c.day=t==='day';c.eve=t==='evening';c.night=t==='night';c.snow=w==='snow';c.rain=w==='rain';c.sun=w==='sun';c.lit=!c.day;c.mix=mix;
 return memo[key]=c}
const box=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)};
const line=(a,w,col)=>ink(curve(a,0,0),w,col);
const text=(s,x,y,px,col,font='400 %px Dela')=>{ctx.fillStyle=col;ctx.font=font.replace('%',px);ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillText(s,x,y)};
const dia=(x,y,r,col,k=1)=>{ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r*k,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r*k,y);ctx.fill()};
/* wavy horizontal edge from X0 to X1 closed down to yb */
function wave(y,amp,id,yb=1520,step=150){const a=[];for(let x=X0,i=0;x<=X1+step;x+=step,i++)a.push([x,y+(hash(id,i)-.5)*2*amp]);const P=curve(a,id,0);P.lineTo(X1+step,yb);P.lineTo(X0,yb);P.closePath();return P}
function cloud(x,y,s,col){const P=new Path2D();P.moveTo(x-95*s,y);P.arc(x-70*s,y-26*s,28*s,Math.PI*.75,Math.PI*1.6);P.arc(x-22*s,y-52*s,44*s,Math.PI*1.05,Math.PI*1.85);P.arc(x+44*s,y-38*s,34*s,Math.PI*1.25,Math.PI*.1);P.arc(x+84*s,y-16*s,18*s,Math.PI*1.4,Math.PI*.5);P.closePath();fill(P,col)}
/* sky with two flat tones, stars+moon / evening sun / clouds. k: {sun:[x,y], moon:[x,y], low:[x,y] evening sun, clouds:[[x,y,s]..], hor:y of the light band} */
function sky(c,k){box(X0,-320,X1-X0,1840,c.s[0]);fill(wave(k.hor||330,36,k.id||3,1520,220),c.s[1]);
 if(c.night&&!c.rain){for(let i=0;i<46;i++){const x=X0+hash(i,81)*(X1-X0),y=-290+hash(i,82)*(k.stars||620);dia(x,y,3+hash(i,83)*6,hash(i,84)>.3?mix(GLOW,c.s[0],.15+hash(i,85)*.5):mix('#DDE6FF',c.s[0],.3),.55)}
  const [x,y]=k.moon||k.sun;fill(ell(x,y,58,58,71,.6),C.yel);fill(ell(x-18,y-14,12,10,72,.3),C.cheese);fill(ell(x+20,y+16,16,14,73,.3),C.cheese);fill(ell(x+16,y-28,7,6,74,.2),C.cheese)}
 if(c.eve&&!c.rain){const [x,y]=k.low||k.sun;fill(ell(x,y,104,104,75,1),mix(C.tom,c.s[1],.62));fill(ell(x,y,74,74,76,1),'#F0603C')}
 const cl=c.rain?mix(c.s[0],'#55677A',c.night?.18:.34):c.night?mix(c.s[0],'#7F95CC',.22):c.eve?mix('#FFE3C4',c.s[1],.35):mix('#FFFFFF',c.s[0],c.snow?.35:.12);
 (k.clouds||[]).forEach(q=>cloud(q[0],q[1],q[2],cl));
 if(c.rain)for(const[y,sh,col,st]of[[96,0,mix(cl,c.s[0],.5),150],[34,70,cl,170]]){const P=new Path2D();P.moveTo(X0,-340);for(let x=X0+sh-120,i=0;x<X1+200;x+=st*(.8+hash(i,y)*.5),i++){const r=st*(.52+hash(i,y+1)*.14);P.moveTo(x+r,y-r*.5);P.ellipse(x,y-r*.5,r,r*(.62+hash(i,y+2)*.22),0,0,6.2832)}P.rect(X0,-340,X1-X0,340+y-60);fill(P,col)}}
/* day sun with slowly turning rays, drawn live */
function sunLive(c,x,y,r=62){if(!c.sun||!c.day)return;G(()=>{ctx.translate(x,y);G(()=>{ctx.rotate(T*.12);const P=new Path2D();for(let i=0;i<12;i++){const a=i/12*6.2832,b=.12,q=i%2?r*1.5:r*1.75;P.moveTo(Math.cos(a-b)*r*1.22,Math.sin(a-b)*r*1.22);P.lineTo(Math.cos(a)*q,Math.sin(a)*q);P.lineTo(Math.cos(a+b)*r*1.22,Math.sin(a+b)*r*1.22);P.closePath()}fill(P,C.yel);ink(P,4)});const D=new Path2D();D.arc(0,0,r,0,7);shape(D,C.yel,6);line([[-r*.6,-r*.2],[-r*.36,-r*.56],[0,-r*.7]],6,C.cream)})}
/* lumpy snow lying on a top edge given as a polyline from left to right */
function cap(c,pts,h,id,w=5,st0=44){if(!c.snow)return;const up=[],dn=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/st0));for(let j=i?1:0;j<=n;j++){const x=lerp(a[0],b[0],j/n),y=lerp(a[1],b[1],j/n);up.push([x,y])}}
 const n=up.length;const U=up.map((p,i)=>[p[0]+(i===0?-4:i===n-1?4:0),p[1]-(i===0||i===n-1?h*.4:h*(.85+hash(id,i)*.3))]);up.forEach((p,i)=>{if(i<n-1){const q=up[i+1];dn.push([lerp(p[0],q[0],.2),lerp(p[1],q[1],.2)+h*.12]);dn.push([lerp(p[0],q[0],.6),lerp(p[1],q[1],.6)+h*(.35+hash(id,i+40)*.55)])}});dn.push([up[n-1][0],up[n-1][1]+h*.1]);
 const P=blob([...U,...dn.reverse()],id,0);if(w)shape(P,c(SNOW),w,2,-2);else fill(P,c(SNOW))}
function snowGround(c,y,id){fill(wave(y,14,id),c(SNOW));fill(wave(y+95,20,id+1),c('#EEF4F8'));for(let i=0;i<7;i++){const x=X0+60+i*290+hash(i,id)*120,yy=y+50+hash(i,id+2)*300;fill(ell(x,yy,70+hash(i,id+3)*80,7+hash(i,id+5)*6,id+i,0),c(SNOW2))}
 for(let i=0;i<40;i++)dia(X0+hash(i,id+6)*(X1-X0),y+30+hash(i,id+7)*430,5,c('#CBDBE7'),1.4)}
function steps(c,x,y,n,dx,dy,id){if(c.snow)for(let i=0;i<n;i++){const k=1+i*.06;fill(ell(x+i*dx+(i%2?14:-14),y+i*dy,15*k,6.5*k,id+i,0),c('#C4D5E3'))}}
function puddle(c,x,y,rx,id){if(!c.rain)return;const P=blob([[x-rx,y],[x-rx*.5,y-rx*.13],[x+rx*.1,y-rx*.1],[x+rx*.75,y-rx*.15],[x+rx,y+rx*.02],[x+rx*.4,y+rx*.14],[x-rx*.3,y+rx*.11]],id,1);fill(P,c.night?mix(c.s[1],'#A9BDE6',.42):mix(c.s[1],c('#DCEBEE'),.4));line([[x-rx*.6,y-rx*.02],[x-rx*.2,y-rx*.05]],4,mix(c.s[1],'#FFFFFF',c.night?.3:.75));line([[x+rx*.1,y+rx*.05],[x+rx*.6,y+rx*.02]],4,mix(c.s[1],'#FFFFFF',c.night?.2:.55))}
function ripples(c,l){if(!c.rain)return;ctx.lineWidth=3.5;ctx.strokeStyle=mix(c.s[1],'#FFFFFF',c.night?.4:.85);l.forEach((p,i)=>{const u=(T*.9+i*.37)%1;ctx.globalAlpha=1-u;ctx.beginPath();ctx.ellipse(p[0]+(hash(i,Math.floor(T*.9+i*.37))-.5)*p[2],p[1],8+u*34,2.5+u*9,0,0,7);ctx.stroke()});ctx.globalAlpha=1}
/* plants */
const frost=(c,far)=>c('#E6F0F5',far);
function bush(c,x,y,w,h,col,id,far=0,iw=0){const n=Math.max(3,Math.round(w/(h*.55))),P=new Path2D(),r=w/n*.66;for(let i=0;i<n;i++){const u=(i+.5)/n,e=.62+.38*Math.sin(Math.PI*u)-hash(id,i)*.16,cx=x-w/2+u*w,cy=y-h*e+r;P.moveTo(cx+r,cy);P.arc(cx,cy,r,0,Math.PI,true);P.lineTo(cx-r,y);P.lineTo(cx+r,y);P.closePath()}const q=c.snow?c('#E6F0F5',far):c(col,far);if(iw){G(()=>{ctx.translate(3,-3);ink(P,iw*2)})}fill(P,q)}
function tree(c,x,y,s,col,id,far=0,iw=0){G(()=>{ctx.translate(x,y);ctx.scale(s,s);const t=poly([[-13,0],[-9,-170],[9,-170],[14,0]],id,0);if(iw)shape(t,c(C.wood,far),iw);else fill(t,c('#8A5A44',far));const a=[];for(let i=0;i<9;i++){const u=i/9*6.2832,r=1+hash(id,i)*.2;a.push([Math.cos(u)*118*r,-268+Math.sin(u)*140*r])}const P=blob(a,id,0),cc=c.snow?frost(c,far):c(col,far);if(iw)shape(P,cc,iw);else fill(P,cc);const d=c.snow?c('#C9DCE6',far):c(mix(col,C.ink,.16),far);for(const q of[[-40,-250],[36,-300],[30,-210],[-24,-330]])ink(curve([[q[0]-20,q[1]],[q[0],q[1]+13],[q[0]+20,q[1]]],0,0),6,d);line([[0,-150],[0,-215]],7,d)})}
function fir(c,x,y,w,h,col,id,far=0,iw=0,n=4){fill(poly([[x-w*.05,y],[x-w*.05,y-h*.14],[x+w*.05,y-h*.14],[x+w*.05,y]],id,0),c('#7A5140',far));
 const tier=i=>{const b=(i+1)/n,yb=y-h+h*b*.92,wi=w*.5*(.34+.66*b),ya=i?yb-h/n*1.5:y-h;return[ya,yb,wi]};const P=new Path2D();for(let i=0;i<n;i++){const[ya,yb,wi]=tier(i),d=yb-ya;P.moveTo(x,ya);P.quadraticCurveTo(x-wi*.34,ya+d*.66,x-wi,yb-d*.05);P.quadraticCurveTo(x-wi*.8,yb+d*.06,x-wi*.6,yb);P.quadraticCurveTo(x-wi*.4,yb+d*.12,x-wi*.2,yb+d*.04);P.quadraticCurveTo(x,yb+d*.14,x+wi*.2,yb+d*.04);P.quadraticCurveTo(x+wi*.4,yb+d*.12,x+wi*.6,yb);P.quadraticCurveTo(x+wi*.8,yb+d*.06,x+wi,yb-d*.05);P.quadraticCurveTo(x+wi*.34,ya+d*.66,x,ya);P.closePath()}
 if(iw)G(()=>{ctx.translate(3,-3);ink(P,iw*2)});fill(P,c(col,far));
 for(let i=n-1;i>=0;i--){const[ya,yb,wi]=tier(i),d=yb-ya;if(i<n-1){const S=new Path2D();S.moveTo(x-wi,yb-d*.05);S.quadraticCurveTo(x-wi*.8,yb+d*.06,x-wi*.6,yb);S.quadraticCurveTo(x-wi*.4,yb+d*.12,x-wi*.2,yb+d*.04);S.quadraticCurveTo(x,yb+d*.14,x+wi*.2,yb+d*.04);S.quadraticCurveTo(x+wi*.4,yb+d*.12,x+wi*.6,yb);S.quadraticCurveTo(x+wi*.8,yb+d*.06,x+wi,yb-d*.05);ink(S,iw?6:Math.max(3,w*.02),c(mix(col,C.ink,iw?.4:.2),far))}
  if(c.snow){const k=i?.4:0,q=i?.82:.55,e=u=>wi*(u*u*.62+u*.3),A=new Path2D();const yk=ya+d*k,yq=ya+d*q;A.moveTo(x-e(k),yk);A.lineTo(x-e(q)*1.06,yq);A.quadraticCurveTo(x-e(q)*.8,yq+d*.06,x-e(q)*.62,yq-d*.08);A.quadraticCurveTo(x-e(q)*.3,yq+d*.12,x-e(q)*.1,yq-d*.06);A.quadraticCurveTo(x+e(q)*.25,yq+d*.08,x+e(q)*.45,yq-d*.1);A.quadraticCurveTo(x+e(q)*.8,yq+d*.02,x+e(q)*1.02,yq-d*.04);A.lineTo(x+e(k),yk);A.closePath();fill(A,c(SNOW,far))}}}
function birch(c,x,y0,y1,w,id,far=0,iw=6){const m=(y0+y1)/2,b=hash(id,1)*16-8;const P=new Path2D();P.moveTo(x-w*.7,y1);P.quadraticCurveTo(x-w*.45+b,m,x-w*.36,y0);P.lineTo(x+w*.36,y0);P.quadraticCurveTo(x+w*.45+b,m,x+w*.72,y1);P.closePath();if(iw)shape(P,c(C.cream,far),iw);else fill(P,c(C.cream,far));G(()=>{ctx.clip(P);const d=c('#2B3044',far);for(let y=y0+20,i=0;y<y1;y+=38+hash(id,i)*46,i++){const s=hash(id,i+30)>.5?1:-1,l=w*(.25+hash(id,i+60)*.35);ctx.fillStyle=d;ctx.beginPath();ctx.ellipse(x+b*.6+s*w*.36,y,l,4+hash(id,i+90)*4,0,0,7);ctx.fill()}box(x+w*.2,y0,w,y1-y0,c.night?'rgba(20,30,70,.18)':'rgba(130,153,184,.28)')})}
const plate=(c,d=C.cream)=>c.lit?'#FFEDB8':c(d);
/* little town things */
function church(c,x,y,s,far){G(()=>{ctx.translate(x,y);ctx.scale(s,s);const w=c('#FFF6E4',far),w2=c('#DCE3DD',far),g=c(C.tealL,far*.8),gd=c(C.teal,far*.8),au=c(C.yel,far*.5);
 const dome=(q,yy,k,col,dk)=>{G(()=>{ctx.translate(q,yy);ctx.scale(k,k);box(-24,-46,48,50,w2);fill(blob([[-26,-44],[-46,-78],[-22,-116],[0,-156],[22,-116],[46,-78],[26,-44]],1,0),col);ctx.lineCap='round';ink(curve([[-16,-56],[-20,-86],[0,-138]],0,0),5,dk);ink(curve([[12,-54],[20,-84],[4,-130]],0,0),5,dk);box(-2.5,-192,5,40,au);box(-12,-182,24,5,au);box(-8,-170,16,4,au)})};
 box(-112,-170,224,170,w);box(-62,-250,124,90,w);for(const q of[-78,0,78])fill(poly([[q-34,-168],[q,-206],[q+34,-168]],1,0),w);
 dome(-84,-176,.62,au,c(C.cheese,far));dome(84,-176,.62,au,c(C.cheese,far));dome(0,-246,1.1,g,gd);
 box(-118,-172,236,8,w2);for(const q of[-72,0,72]){const P=new Path2D();P.arc(q,-96,15,Math.PI,0);P.lineTo(q+15,-40);P.lineTo(q-15,-40);P.closePath();fill(P,c.lit?mix(GLOW,c.s[1],far*.5):c(C.blue,far))}})}
function pigeon(c,x,y,s,f,u,col='#8FA0B8'){G(()=>{ctx.translate(x,y);ctx.scale(s*f,s);line([[-4,0],[-4,-16]],4,c(C.tom));line([[8,0],[8,-16]],4,c(C.tom));shape(blob([[-58,-22],[-30,-44],[6,-54],[30,-40],[26,-18],[0,-8],[-28,-12]],1,0),c(col),4,2,-2);line([[-34,-30],[-10,-22],[10,-30]],4,c(C.blueD));ctx.translate(20,-40);ctx.rotate(u*1.5);fill(poly([[14,-32],[32,-26],[14,-20]],1,0),c(C.yel));shape(ell(6,-26,14,14,1,0),c(C.tealL),4,2,-2);fill(ell(10,-29,3.4,3.4,1,0),C.ink);fill(ell(10.5,-29.5,1.2,1.2,1,0),'#fff')})}
const peck=(i,sp=1)=>{const u=(T*.45*sp+hash(i,5))%1;return u<.4?Math.abs(Math.sin(u/.4*Math.PI*3)):0};
function lampPost(c,x,y,h,far=0){const i=c(C.tealD,far);if(far)box(x-5,y-h,10,h,i);else shape(poly([[x-6,y],[x-5,y-h],[x+5,y-h],[x+6,y]],1,0),i,4);box(x-15,y-26,30,26,i);box(x-11,y-h+6,22,10,i);const P=blob([[x-18,y-h],[x-30,y-h-34],[x-18,y-h-66],[x+18,y-h-66],[x+30,y-h-34],[x+18,y-h]],1,0);if(c.lit){ctx.globalAlpha=.16;fill(ell(x,y-h-34,118,118,1,0),GLOW);fill(ell(x,y-h-34,74,74,1,0),GLOW);ctx.globalAlpha=1}if(far)fill(P,c.lit?GLOW:c(C.cream,far));else shape(P,c.lit?GLOW:c(C.cream),5);fill(poly([[x-24,y-h-64],[x+24,y-h-64],[x+8,y-h-82],[x-8,y-h-82]],1,0),i);cap(c,[[x-24,y-h-70],[x,y-h-82],[x+24,y-h-70]],13,5,4,20)}
function awning(c,x,y,w,h,a,b,n,id,far=0,iw=6){const sw=w/n,P=new Path2D();P.moveTo(x+22,y);P.lineTo(x+w-22,y);P.lineTo(x+w,y+h);for(let i=n-1;i>=0;i--)P.arc(x+sw*(i+.5),y+h,sw/2,0,Math.PI);P.closePath();fill(P,c(a,far));G(()=>{ctx.clip(P);for(let i=0;i<n;i+=2){const u0=i/n,u1=(i+1)/n;ctx.fillStyle=c(b,far);ctx.beginPath();ctx.moveTo(x+22+(w-44)*u0,y);ctx.lineTo(x+22+(w-44)*u1,y);ctx.lineTo(x+w*u1,y+h);ctx.lineTo(x+w*u1,y+h+sw);ctx.lineTo(x+w*u0,y+h+sw);ctx.lineTo(x+w*u0,y+h);ctx.fill()}ctx.fillStyle=c.night?'rgba(16,24,60,.2)':'rgba(27,33,56,.1)';ctx.fillRect(x,y+h,w,sw)});if(iw)G(()=>{ctx.translate(3,-3);ink(P,iw);});cap(c,[[x+20,y+2],[x+w-20,y+2]],20,id,iw?5:0,50)}

/* string of warm bulbs, every third one breathing */
function garland(c,pts,n,id){const P=curve(pts,0,0);ink(P,4,c.night?'#0E1733':C.ink);const m=pts.length-1;for(let k=0;k<3;k++){const B=new Path2D();for(let i=k;i<n;i+=3){const u=(i+.5)/n*m,q=Math.min(m-1,Math.floor(u)),f=u-q,a=pts[Math.max(0,q-1)],b=pts[q],d=pts[q+1],e=pts[Math.min(m,q+2)],h=j=>.5*(2*b[j]+(d[j]-a[j])*f+(2*a[j]-5*b[j]+4*d[j]-e[j])*f*f+(3*b[j]-a[j]-3*d[j]+e[j])*f*f*f);const x=h(0),y=h(1)+13;B.moveTo(x+10,y);B.arc(x,y,10,0,7)}ctx.globalAlpha=.8+.2*Math.sin(T*1.6+k*2);fill(B,[GLOW,C.pink,'#9FE0D2'][k])}ctx.globalAlpha=1}

/* ================= STREET: cool aqua courtyard ================= */
const ST={et:[[.90,.78,.82],[12,10,36]],sky:{day:['#B4DCE6','#D6EEEC'],evening:['#D7A0B4','#F9CFA6'],night:['#1E2C55','#2C3F72']}};
function panelWin(c,x,y,w,h,id,far){const on=c.lit&&hash(id,7)>(c.night?.42:.6);fill(rr(x-6,y-6,w+12,h+12,3),c(C.cream,far));box(x,y,w,h,on?mix(hash(id,8)>.75?C.pink:GLOW,c('#FFFFFF'),c.eve?.15:.05):c('#86B3C6',far));if(!on){ctx.fillStyle=c('#A9CDD8',far);ctx.beginPath();ctx.moveTo(x+w*.12,y+h);ctx.lineTo(x+w*.5,y);ctx.lineTo(x+w*.78,y);ctx.lineTo(x+w*.4,y+h);ctx.fill()}box(x+w/2-3,y,6,h,c(C.cream,far));if(c.snow)fill(rr(x-9,y+h+1,w+18,11,5),c(SNOW))}
SETS.street={floor:1180,bg(o){const c=light(o,'street',ST);
 sky(c,{id:3,hor:380,sun:[560,150],moon:[640,120],low:[430,640],clouds:[[470,210,1.1],[730,90,.8]]});
 // far blocks + church in the gap
 for(const b of[[300,600,150],[430,690,110],[720,560,140]]){box(b[0],b[1],b[2],420,c('#8FB7C6',.5));for(let i=0;i<3;i++)for(let j=0;j<6;j++)if(!c.night||hash(i+b[0],j)>.5)box(b[0]+16+i*b[2]/3.3,b[1]+26+j*44,16,20,c.lit&&hash(i,j+b[0])>.4?mix(GLOW,c.s[1],.35):c('#E6F3F2',.4))}
 church(c,628,900,1.22,c.night?.2:.3);
 for(const b of[[380,980,200,120,1],[560,985,240,150,2],[720,985,180,130,3]])bush(c,b[0],b[1],b[2],b[3],LEAF,b[4],.34);
 // two panel houses
 const house=(x0,x1,top,wall,seam,col0,step,id,cols)=>{const P=poly([[x0,top],[x1,top],[x1,1010],[x0,1010]],id,0);fill(P,c(wall));for(let y=top+124,r=0;y<1000;y+=124,r++)box(x0,y,x1-x0,4,c(seam));for(let x=col0+step/2+12,i=0;x<x1&&x<1560;x+=step)box(x,top,4,1010-top,c(seam));for(let x=col0+step/2+12-step;x>x0;x-=step)box(x,top,4,1010-top,c(seam));
  G(()=>{ctx.translate(4,-3);ink(P,6)});shape(rr(x0-14,top-22,x1-x0+28,26,3),c(C.blueL),6);cap(c,[[x0-14,top-20],[x1+14,top-20]],26,id+1,5,66)};
 house(X0,322,78,'#CBDEE3','#B5CDD5',70,140,11);house(792,X1,196,'#F2E7D2','#DDD2BD',868,140,12);
 for(let r=0;r<7;r++){const y=108+r*124,far=r<3?0:.3;for(let q=-4;q<2;q++){const x=32+q*140+(q>0?28:0);panelWin(c,x+14,y,64,66,r*9+q+40,far);}
  // balconies on the right column of the left house
  }
 for(let r=0;r<6;r++){const y=228+r*124,far=r<2?0:.3;for(let q=0;q<5;q++)panelWin(c,852+q*140,y,64,66,r*11+q+90,far)}
 const bal=(x,y,w,col,far,id)=>{shape(rr(x,y,w,50,3),c(col,far),far?4:5,3,-2);for(let i=1;i<5;i++)box(x+i*w/5-2,y+5,4,40,c(mix(col,C.ink,.18),far));cap(c,[[x,y+2],[x+w,y+2]],13,id,far?3:4,30)};
 for(let r=0;r<7;r++)bal(184,152+r*124,118,[C.yel,C.tealL,C.pink,C.tealL,C.yel,C.pink,C.tealL][r],r<2?0:.42,r+20);
 for(let r=0;r<6;r++)bal(834,272+r*124,118,[C.tealL,C.yel,C.tealL,C.pink,C.yel,C.tealL][r],r<1?0:.42,r+30);
 // life on the balconies: carpet, laundry, cat
 shape(poly([[206,148],[270,148],[272,226],[204,226]],41,.5),c(C.tom),5);fill(poly([[214,156],[262,156],[264,218],[212,218]],42,0),c(C.maroon));dia(238,187,24,c(C.yel),.75);dia(238,187,12,c(C.tom),.75);for(let i=0;i<6;i++)line([[208+i*12.4,228],[208+i*12.4,236]],4,c(C.cream));
 G(()=>{ctx.translate(1022,292);shape(poly([[-24,0],[-27,-30],[-25,-64],[-12,-48],[10,-48],[24,-64],[25,-30],[22,0]],43,0),c(C.crust),4,2,-2);fill(poly([[-9,-48],[-1,-34],[7,-48]],1,0),c(C.wood));fill(ell(-11,-28,4,6,1,0),C.ink);fill(ell(10,-28,4,6,1,0),C.ink);fill(poly([[-5,-19],[4,-19],[0,-14]],1,0),c(C.pink));line([[-9,-10],[-4,-7],[0,-11],[4,-7],[9,-10]],3,C.ink)});shape(rr(982,290,82,12,2),c(C.cream),4,2,-2);
 line([[846,262],[900,272],[950,262]],3,C.ink);for(const q of[[862,C.tom],[890,C.cream],[920,C.blue]]){shape(poly([[q[0]-11,268],[q[0]+11,268],[q[0]+12,300],[q[0]+2,300],[q[0],284],[q[0]-3,300],[q[0]-12,300]],q[0],0),c(q[1]),3,2,-1)}
 // antennas
 for(const a of[[40,56],[1040,174]]){line([[a[0],a[1]],[a[0],a[1]-90]],5,C.ink);for(const k of[30,52,74])line([[a[0]-30+k*.2,a[1]-k-10],[a[0]+30-k*.2,a[1]-k-10]],4,C.ink)}
 // lawn, low fence, curb, asphalt
 if(c.snow)fill(wave(978,10,51),c(SNOW));else{fill(wave(978,8,51),c('#7FBF8B'));for(let i=0;i<34;i++)line([[X0+i*62,1010+hash(i,2)*30],[X0+i*62+5,1000+hash(i,2)*30]],4,c(LEAF,.1))}
 // kiosk
 G(()=>{ctx.translate(498,1040);const f=.1;if(c.lit){ctx.globalAlpha=.15;fill(ell(0,-120,230,200,1,0),GLOW);ctx.globalAlpha=1}
  shape(rr(-116,-216,232,216,6),c(C.tom,f),6);shape(rr(-92,-146,134,82,4),c.lit?GLOW:c(C.aqua,f),5);for(const q of[[-74,C.yel],[-48,C.tealL],[-22,C.pink],[4,C.yel],[26,C.tealL]])fill(rr(q[0]-8,-92,17,26,3),c(q[1],f));box(-92,-112,134,5,c(C.cream,f));shape(rr(-104,-62,158,16,3),c(C.cream,f),5);shape(rr(58,-148,44,148,3),c(C.tomD,f),5);fill(ell(68,-72,4,4,1,0),c(C.yel));
  for(let i=0;i<4;i++)fill(poly([[-96+i*42,-36],[-74+i*42,-36],[-74+i*42,-8],[-96+i*42,-8]],1,0),c(C.tomD,f));
  awning(c,-128,-196,256,32,C.cream,C.tealL,9,61,f,5);shape(rr(-112,-262,224,66,5),plate(c),6);text('КИОСК',2,-213,42,c.lit?C.tomD:c(C.tomD));cap(c,[[-112,-260],[112,-260]],18,62,5,40);
  // ice cream on the roof
  G(()=>{ctx.translate(74,-262);ctx.rotate(.14);shape(poly([[-17,-46],[17,-46],[0,0]],1,0),c(C.crust),5);shape(blob([[-22,-44],[-25,-70],[0,-92],[25,-70],[22,-44],[0,-38]],1,0),c(c.snow?SNOW:C.pink),5);fill(ell(2,-93,8,8,1,0),c(C.tom))})});
 if(c.snow)G(()=>{ctx.translate(690,1052);shape(ell(0,-34,44,40,1,0),c(SNOW),5);shape(ell(0,-94,32,30,2,0),c(SNOW),5);shape(ell(0,-142,24,23,3,0),c(SNOW),5);fill(poly([[-4,-142],[-34,-136],[-4,-134]],1,0),c(C.crust));fill(ell(-10,-150,3.4,4,1,0),C.ink);fill(ell(5,-150,3.4,4,1,0),C.ink);shape(poly([[-22,-160],[-15,-190],[17,-190],[22,-160]],1,0),c(C.blueD),5);line([[-30,-96],[-64,-116]],5,c(C.wood));line([[-24,-118],[0,-110],[24,-118]],10,c(C.tom))});
 for(let x=X0,i=0;x<X1;x+=150,i++){const col=c(i%2?C.yel:C.tealL,.15);if(x>300&&x<720)continue;for(let k=0;k<5;k++){const P=new Path2D();P.moveTo(x+12+k*28,1072);P.lineTo(x+12+k*28,1034);ink(P,7,col)}line([[x+4,1034],[x+134,1034]],8,col);line([[x+4,1060],[x+134,1060]],8,col);cap(c,[[x+2,1032],[x+136,1032]],11,x+5,0,30)}
 if(c.snow){snowGround(c,1078,53);steps(c,200,1370,7,96,-17,400)}else{
  box(X0,1076,X1-X0,460,c('#C6CBD2'));box(X0,1070,X1-X0,20,c('#EDEBE3'));line([[X0,1091],[X1,1091]],4,c('#9CA5B3'));for(let x=X0;x<X1;x+=112)line([[x,1072],[x-3,1088]],3,c('#B9BEC4'));
  fill(wave(1300,16,55),c('#BBC1CA'));for(let i=0;i<60;i++)dia(X0+hash(i,12)*(X1-X0),1110+hash(i,13)*390,3+hash(i,14)*3,c('#A9B0BC'),1.6);line([[70,1130],[118,1146],[104,1168],[160,1182]],4,c('#A9B0BC'));line([[930,1236],[984,1222],[1010,1240]],4,c('#A9B0BC'));
  // chalk hopscotch
  const ch=c.night?mix(c('#FFFFFF'),c.s[0],.15):c('#FFFFFF'),yy=k=>1392-k*38+k*k*1.6,xx=(q,k)=>556+q*(58-k*3.6)+k*20;const cell=(a,b,k)=>{ink(poly([[xx(a,k),yy(k)],[xx(b,k),yy(k)],[xx(b,k+1),yy(k+1)],[xx(a,k+1),yy(k+1)]],k+a*7,.8),4,ch)};
  cell(-.5,.5,0);cell(-1,0,1);cell(0,1,1);cell(-.5,.5,2);cell(-1,0,3);cell(0,1,3);[[1,0,0],[2,-.5,1],[3,.5,1],[4,0,2],[5,-.5,3],[6,.5,3]].forEach(([n,q,k])=>{G(()=>{ctx.translate((xx(q,k)+xx(q,k+1))/2,(yy(k)+yy(k+1))/2+9);ctx.scale(1.3,.72);text(n,0,0,32,ch,'700 %px Ru')})})}
 puddle(c,250,1290,170,56);puddle(c,880,1340,200,57);puddle(c,690,1130,90,58)},
 live(o){const c=light(o,'street',ST);sunLive(c,560,140);ripples(c,[[250,1290,200],[880,1340,260],[820,1342,160],[690,1130,90]]);if(!c.night){pigeon(c,96,1108,.62,1,peck(1));pigeon(c,30,1124,.66,-1,peck(2,.8),'#B9A79C')}}};

/* ================= PARK: mint green and pink ================= */
const PK={sky:{day:['#BFE6CF','#E2F2D4'],evening:['#F0A88E','#FBDDA6'],night:['#1F3358','#2F4C74']},nt:[[.28,.38,.43],[16,28,58]],et:[[.98,.87,.66],[4,4,18]],ov:{night:{'#E9E4DA':'#A9B7D6','#C3C9CC':'#7F90BC','#8CCFC8':'#3D7FA6','#F6E3B6':'#6F7FA6','#E6CB92':'#5E6E98','#CBAA6E':'#4C5A86'}}};
SETS.park={floor:1180,bg(o){const c=light(o,'park',PK);
 sky(c,{id:5,hor:300,sun:[430,150],moon:[460,150],low:[560,470],clouds:[[560,250,1],[360,130,.7]]});
 // wheel legs (the wheel itself turns in live)
 const wl=c('#DE8E8A',.3);ink(poly([[820,270],[740,620],[900,620]],1,0),11,wl);
 // far trees, three flat layers
 const G1='#86C796';for(let i=0;i<15;i++)bush(c,X0+i*148,800,250,250+hash(i,91)*130,G1,i+90,.5);for(let i=0;i<14;i++)bush(c,X0+60+i*158,900,260,210+hash(i,92)*100,'#58AE7C',i+120,.34);fill(wave(800,8,94),c.snow?frost(c,.2):c('#58AE7C',.34));
 for(const b of[[330,920,.72,LEAF],[742,930,.78,'#48A070'],[1010,935,.86,LEAF],[110,935,.8,'#48A070']])tree(c,b[0],b[1],b[2],b[3],b[0],.22);
 if(c.snow)snowGround(c,930,96);else{fill(wave(930,10,96),c('#8CCB86'));fill(wave(1010,14,97),c('#79BE7C'));
  for(let i=0;i<70;i++){const x=X0+hash(i,15)*(X1-X0),y=960+hash(i,16)*440;line([[x-7,y-9],[x,y],[x+7,y-10]],4,c(LEAF))}}
 // path
 const P=blob([[430,985],[560,972],[690,985],[800,1040],[1080,1100],[1420,1180],[1600,1330],[1300,1420],[600,1440],[-200,1420],[-540,1320],[-300,1180],[60,1100],[330,1040]],98,0);fill(P,c.snow?c('#EEF4F8'):c('#F6E3B6'));if(!c.snow){G(()=>{ctx.clip(P);for(let r=0;r<9;r++)for(let q=0;q<26;q++)dia(X0+q*84+(r%2)*42,1010+r*48+r*r*2,8+r,c('#E6CB92'),1.8)});G(()=>{ctx.translate(0,-3);ink(P,6,c('#CBAA6E'))})}else steps(c,330,1360,6,90,-14,410);
 // fish fountain
 G(()=>{ctx.translate(532,1010);ctx.scale(.84,.84);const s1='#E9E4DA',s2='#C3C9CC';shape(rr(-150,-58,300,60,12),c(s1,.1),6);for(let i=0;i<7;i++)dia(-120+i*40,-28,10,c(s2),.8);fill(ell(0,-60,142,20,1,0),c.snow?c('#D6E8F1'):c('#8CCFC8'));G(()=>{ctx.translate(3,-3);ink(ell(0,-60,150,24,1,0),6)});
  shape(poly([[-40,-62],[-28,-150],[28,-150],[40,-62]],2,0),c(s1,.1),5);shape(rr(-46,-164,92,18,4),c(s2,.1),5);
  // monument to a fish
  G(()=>{ctx.translate(0,-236);shape(poly([[-74,6],[-128,-58],[-116,0],[-136,52]],1,0),c(s2,.06),6);shape(poly([[-44,-50],[-30,-92],[-6,-74],[8,-98],[26,-74],[40,-84],[46,-44]],1,0),c(s2,.06),5);shape(blob([[-92,2],[-50,-48],[10,-62],[66,-44],[94,-8],[70,36],[14,58],[-48,44]],3,0),c(s1,.06),6);shape(poly([[-10,52],[-22,78],[22,78],[14,52]],1,0),c(s2,.06),5);shape(blob([[-4,8],[-38,0],[-44,26],[-12,34]],1,0),c(s2,.06),5);for(const q of[[-46,-18],[-16,-30],[-18,-4]])line([[q[0]-11,q[1]],[q[0],q[1]+9],[q[0]+11,q[1]]],4,c('#9FB0BE'));shape(ell(52,-20,17,17,1,0),c(C.cream),4,2,-2);fill(ell(56,-20,6,8,1,0),C.ink);shape(ell(93,0,9,14,1,0),c(s2),5,2,-2);line([[62,24],[78,20]],4,C.ink)});
  cap(c,[[-146,-60],[-60,-46],[60,-46],[146,-60]],16,99,4,40);cap(c,[[-40,-288],[10,-300],[58,-284]],16,97,4,24);cap(c,[[-126,-296],[-104,-262]],10,94,0,16);cap(c,[[-44,-164],[-24,-164]],12,96,0,10);cap(c,[[24,-164],[44,-164]],12,95,0,10)});
 // big framing tree left, lamp, flower corners
 G(()=>{shape(poly([[-70,1060],[-44,700],[-60,200],[36,200],[30,700],[58,1060],[20,1048],[-8,1064],[-36,1050]],81,0),c(C.wood),6);line([[-20,960],[-14,760],[-24,560]],5,c('#6E3520'));line([[8,700],[10,500],[4,420]],5,c('#6E3520'));const K=blob([[-420,120],[-380,-260],[-60,-420],[220,-330],[330,-120],[300,70],[210,130],[190,250],[70,270],[0,330],[-110,270],[-240,300],[-330,230]],82,0);shape(K,c.snow?frost(c,0):c(LEAF),7);G(()=>{ctx.clip(K);for(let i=0;i<34;i++){const x=-400+hash(i,17)*700,y=-300+hash(i,18)*600;line([[x-20,y],[x,y+14],[x+20,y]],6,c.snow?c('#BFD5E1'):c('#1F7350'))}if(!c.snow)for(let i=0;i<26;i++){const x=-380+hash(i,19)*680,y=-280+hash(i,20)*570;for(let k=0;k<5;k++){const a=k*1.2566;fill(ell(x+Math.cos(a)*9,y+Math.sin(a)*9,7,7,1,0),c(C.pink))}fill(ell(x,y,5,5,1,0),c(C.yel))}})});
 lampPost(c,1030,1070,640);
 if(!c.snow)for(const b of[[-20,1],[1100,2]]){shape(blob([[b[0]-200,1520],[b[0]-190,1350],[b[0]-60,1318],[b[0]+90,1330],[b[0]+180,1390],[b[0]+200,1520]],b[1]+83,0),c(LEAF),6);for(let i=0;i<11;i++){const x=b[0]-160+i*31,y=1318+hash(i,b[1]+21)*54+Math.abs(i-5)*5;line([[x,y+50],[x,y]],6,c('#1F7350'));shape(poly([[x-17,y-30],[x-8,y-18],[x,y-32],[x+8,y-18],[x+17,y-30],[x+14,y+2],[x-14,y+2]],i,0),c([C.pink,C.tom,C.yel][i%3]),4,2,-2)}}else for(const b of[[-20,1],[1110,2]])shape(blob([[b[0]-200,1520],[b[0]-190,1370],[b[0]-60,1330],[b[0]+90,1345],[b[0]+180,1400],[b[0]+200,1520]],b[1]+83,0),c(SNOW),6);
 puddle(c,330,1280,170,86);puddle(c,800,1330,180,87)},
 live(o){const c=light(o,'park',PK);const x=820,y=270,R=196,r=c('#DE8E8A',.22);
  G(()=>{ctx.translate(x,y);const a=T*.06;const S=new Path2D();for(let i=0;i<5;i++){const q=a+i*Math.PI/5;S.moveTo(Math.cos(q)*R,Math.sin(q)*R);S.lineTo(-Math.cos(q)*R,-Math.sin(q)*R)}ink(S,4,r);const K=new Path2D();K.arc(0,0,R,0,7);K.moveTo(R-24,0);K.arc(0,0,R-24,0,7);ink(K,7,r);for(const s of[0,1]){const B=new Path2D();for(let i=s;i<10;i+=2){const q=a+i*Math.PI/5,u=Math.cos(q)*R,v=Math.sin(q)*R;B.moveTo(u+25,v+8);B.arc(u,v+8,25,0,Math.PI);B.closePath();B.moveTo(u-26,v-6);B.lineTo(u,v-26);B.lineTo(u+26,v-6);B.closePath()}fill(B,c.lit?mix(s?GLOW:C.pink,c.s[0],.12):c(s?C.yel:C.tealL,.2))}fill(ell(0,0,17,17,1,0),c(C.yel,.1))});
  sunLive(c,430,160);
  if(!c.snow){const w=c.night?'#A9C4EA':c(C.aqua),j=Math.sin(T*7)*4;line([[616,810],[634,788+j],[644,826],[640,958]],8,w);line([[616,808],[626,792-j],[632,834],[624,958]],4,'#FFFFFF');ctx.strokeStyle='#FFFFFF';ctx.lineWidth=4;for(const s of[0,1]){const u=(T*.8+s*.5)%1;ctx.globalAlpha=1-u;ctx.beginPath();ctx.ellipse(624,959,6+u*20,2+u*4,0,0,7);ctx.stroke()}ctx.globalAlpha=1}
  if(c.lit)garland(c,[[196,290],[430,400],[700,430],[1030,372]],18,7);
  pigeon(c,526,c.snow?733:739,.5,1,Math.max(0,Math.sin(T*.7)-.8)*2,'#B9A79C');ripples(c,[[330,1280,200],[800,1330,240]])}};

/* ================= BUS STOP: pink sky, Soviet folded roof with mosaic ================= */
const BS={sky:{day:['#F6BFAE','#FBDCC8'],evening:['#CF6F86','#F5AE8C'],night:['#2A2352','#45366C']},nt:[[.31,.32,.44],[24,20,56]],ns:['#A9A6DC','#8C88C6']};
SETS.busstopset={floor:1180,bg(o){const c=light(o,'bus',BS);
 sky(c,{id:7,hor:260,sun:[160,170],moon:[150,170],low:[300,600],clouds:[[820,140,1.1],[330,90,.7]]});
 // lilac city far away with a crane
 const l1=c('#B79BBE',.5),l2=c('#A98DB4',.28),cr=c('#A98DB4',.35);box(702,210,9,600,cr);box(560,232,330,8,cr);line([[706,180],[560,234]],4,cr);line([[706,180],[890,234]],4,cr);box(706,180,5,40,cr);box(600,240,4,70,cr);box(586,310,32,20,cr);
 for(const b of[[-440,480,210],[-190,560,170],[10,520,190],[240,600,130],[420,500,150],[600,580,200],[830,520,160],[1010,450,200],[1240,540,260]]){box(b[0],b[1],b[2],520,l1);for(let i=0;i<3;i++)for(let j=0;j<8;j++)if(hash(i+b[0],j)>.3)box(b[0]+22+i*b[2]/3.4,b[1]+28+j*50,20,24,c.lit&&hash(i+b[0],j+3)>.5?mix(GLOW,c.s[1],.3):c('#FBE6DC',.35))}
 for(let i=0;i<9;i++)bush(c,X0+60+i*235,1010,250,170+hash(i,23)*90,['#E39A5C','#D9825A','#EBB05E'][i%3],i+140,.3);
 tree(c,-10,1030,2.1,'#E08A4F',141,.08);tree(c,1160,1030,1.9,'#EBA94F',142,.08);
 // pavement and road
 if(c.snow){snowGround(c,1000,143)}else{box(X0,1000,X1-X0,260,c('#E6D0CB'));fill(wave(1002,3,143,1010),c('#E6D0CB'));const g=c('#D2B6B5');for(const y of[1040,1094,1160,1236])box(X0,y,X1-X0,4,g);for(let i=-14;i<=14;i++)line([[540+i*88,1002],[540+i*136,1250]],3.5,g)}
 box(X0,1262,X1-X0,30,c('#F3E9DF'));line([[X0,1262],[X1,1262]],5,C.ink);line([[X0,1293],[X1,1293]],6,C.ink);box(X0,1296,X1-X0,240,c.snow?c('#A9AEC6'):c('#8B8199'));for(let x=X0;x<X1;x+=230){fill(poly([[x+14,1388],[x+150,1388],[x+144,1408],[x,1408]],1,0),c(C.cream,.1))}for(let x=X0+60;x<X1;x+=160)line([[x,1264],[x-4,1290]],4,c('#CDBDB8'));
 if(c.snow){const a=[];for(let i=0;i<=20;i++)a.push([X0+i*104,1262-hash(i,24)*30]);const P=curve(a,0,0);P.lineTo(X1+60,1297);P.lineTo(X0,1297);P.closePath();shape(P,c(SNOW),6,0,0)}
 // shelter: lit glass wall, posts, bench
 const gl=c.night?'#E2B08F':c.eve?'#FBDDB4':c('#DDF0EC');ctx.globalAlpha=c.lit?.92:.7;box(96,440,790,540,gl);ctx.globalAlpha=1;
 ctx.fillStyle=c.lit?mix(gl,'#FFFFFF',.22):c('#F3FAF6',.1);for(const q of[[150,90],[280,30],[560,120],[760,40]]){ctx.beginPath();ctx.moveTo(q[0]+130,440);ctx.lineTo(q[0]+130+q[1],440);ctx.lineTo(q[0]-60+q[1],980);ctx.lineTo(q[0]-60,980);ctx.fill()}
 for(const x of[96,356,618,876])box(x,440,10,560,c(C.tealL,.18));box(96,960,790,12,c(C.tealL,.18));box(96,440,790,12,c(C.teal,.1));
 // bench with a forgotten string bag of oranges
 for(const x of[170,470,790]){box(x,906,14,110,c(C.tealD,.1))}shape(rr(130,886,720,24,5),c(C.crust,.08),5);shape(rr(130,918,720,14,4),c(C.wood,.1),4);
 G(()=>{ctx.translate(560,886);for(const q of[[-22,-18],[6,-18],[30,-18],[-8,-42],[18,-42]])fill(ell(q[0],q[1],17,17,1,0),c('#F08A3C'));const P=blob([[-42,-6],[-44,-36],[-20,-62],[4,-70],[28,-62],[50,-36],[46,-6],[4,2]],1,0);ink(P,4);G(()=>{ctx.clip(P);for(let i=-2;i<6;i++){line([[-60+i*22,0],[-10+i*22,-72]],2.5,C.ink);line([[-10+i*22,0],[-60+i*22,-72]],2.5,C.ink)}});line([[-12,-66],[4,-104],[22,-66]],4,C.ink)});
 // mosaic pillar with a cat notice
 shape(poly([[886,440],[1052,440],[1066,1010],[880,1010]],151,0),c('#E9DDD0'),6);G(()=>{const t=[C.tealL,C.tom,C.yel,C.blue,C.pink];for(let r=0;r<13;r++)for(let q=0;q<4;q++){const x=908+q*41,y=462+r*42;const d=Math.abs(q-1.5)+Math.abs(r-6);box(x,y,34,34,c(t[Math.floor(d)%5],.2))}});
 G(()=>{ctx.translate(540,640);ctx.rotate(-.05);ctx.scale(.9,.9);shape(poly([[-62,-74],[62,-74],[62,58],[46,58],[46,82],[44,58],[16,58],[16,82],[14,58],[-14,58],[-14,82],[-16,58],[-46,58],[-46,82],[-48,58],[-62,58]],1,0),plate(c),4,2,-2);box(-62,-74,124,132,plate(c));G(()=>{ctx.translate(2,-2);ink(rr(-62,-74,124,132,1),4)});for(let i=0;i<5;i++){if(i!==3){ctx.fillStyle=plate(c);ctx.fillRect(-60+i*25,58,20,26);ink(rr(-60+i*25,57,20,27,1),3)}}text('КОТ?',0,-42,27,C.tomD);fill(poly([[-32,40],[-34,4],[-32,-28],[-16,-12],[16,-12],[32,-28],[34,4],[32,40]],1,0),c.lit?C.blue:c(C.blue));fill(ell(-13,8,6,8,1,0),C.ink);fill(ell(13,8,6,8,1,0),C.ink);line([[-10,24],[0,20],[10,24]],4,C.ink)});
 // folded roof and the sign
 const z=[];for(let i=0;i<=12;i++)z.push([44+i*87,i%2?344:392]);const R=poly([...z,[1088,444],[44,444]],152,0);shape(R,c(C.tealL),7);ctx.fillStyle=c(C.teal);for(let i=0;i<12;i+=2){ctx.beginPath();ctx.moveTo(44+i*87+87,344);ctx.lineTo(44+i*87+174,392);ctx.lineTo(44+i*87+174,440);ctx.lineTo(44+i*87+87,440);ctx.fill()}G(()=>{ctx.translate(4,-3);ink(R,7)});cap(c,z,24,153,5,50);
 for(const x of[300,780])shape(rr(x-7,300,14,66,2),c(C.tealD),4);shape(rr(196,206,688,118,10),plate(c),7);G(()=>{ctx.translate(0,0);ink(rr(212,220,656,88,6),4,c.lit?C.tomD:c(C.tom))});text('ОСТАНОВКА',540,293,74,c.lit?C.tomD:c(C.tom));cap(c,[[196,208],[884,208]],24,154,5,60);
 // bus plate on a pole
 G(()=>{ctx.translate(38,0);shape(rr(26,300,12,760,2),c(C.tealD),4);shape(rr(-26,262,118,118,12),c.lit?'#4F74B8':c('#5B7FB5'),6);G(()=>{ctx.translate(33,322);fill(rr(-38,-32,76,56,9),'#FFFFFF');box(-30,-22,27,20,c('#5B7FB5'));box(4,-22,27,20,c('#5B7FB5'));fill(ell(-20,26,9,9,1,0),'#FFFFFF');fill(ell(20,26,9,9,1,0),'#FFFFFF')});shape(rr(-10,400,84,110,4),plate(c),5);for(let i=0;i<5;i++)box(4,418+i*17,i%2?38:56,6,c('#8A7F99'));cap(c,[[-26,264],[92,264]],16,155,5,34);});
 puddle(c,300,1220,150,156);puddle(c,760,1354,210,157)},
 live(o){const c=light(o,'bus',BS);sunLive(c,160,170);ripples(c,[[300,1220,160],[760,1354,260]]);
  const w=(T*.06)%1,px=w<.5?lerp(700,860,cl(w*4-.5)):lerp(860,700,cl(w*4-2.5));if(!c.night)pigeon(c,px,c.snow?192:206,.72,w<.5?1:-1,w>.4&&w<.6||w>.9?Math.abs(Math.sin(T*8)):0);
  if(!c.snow)for(let i=0;i<5;i++){const u=(T*.07+hash(i,31))%1,x=hash(i,32)*1180-50+Math.sin(T*.9+i*2)*50,y=-60+u*1240;G(()=>{ctx.translate(x,y);ctx.rotate(Math.sin(T*1.3+i)*1.1);ctx.fillStyle=c(i%2?'#E08A4F':C.yel);ctx.beginPath();ctx.moveTo(0,-15);ctx.quadraticCurveTo(14,0,0,15);ctx.quadraticCurveTo(-14,0,0,-15);ctx.fill();ink(curve([[0,-12],[0,22]],0,0),3,c(C.wood))})}}};

/* ================= STATION: turquoise sky, pale yellow palace of trains ================= */
const SN={et:[[1,.83,.68],[2,4,18]],sky:{day:['#7FCAC8','#BCE5DB'],evening:['#E27F63','#F9C88C'],night:['#143154','#235072']},nt:[[.27,.36,.42],[14,28,54]],ov:{night:{'#F8E2A6':'#B8966A','#FDF3DA':'#DDBE8C','#E8CB84':'#967A60','#F8E2A5':'#4E6A88','#FDF3D9':'#7C95B0','#E8CB83':'#42597A','#DCD6C8':'#56688A','#C5BFB2':'#47587C'}}};
SETS.station={floor:1180,clock:[540,322],bg(o){const c=light(o,'station',SN);
 sky(c,{id:9,hor:240,sun:[930,170],moon:[930,170],low:[910,330],clouds:[[130,180,1.1],[960,110,.8]]});
 const W1='#F8E2A6',W2='#FDF3DA',W3='#E8CB84',RF='#9A4034';
 for(let i=0;i<8;i++)bush(c,X0+i*290,480,260,120,LEAF,i+160,.45);
 // wings
 fill(rr(X0,440,X1-X0,580,0),c('#F8E2A5',.06));for(const s of[[X0,262],[818,X1]]){const P=poly([[s[0]-20,444],[s[0]+(s[0]<0?0:20),376],[s[1]-(s[1]>1000?0:20),376],[s[1]+20,444]],161,0);shape(P,c(RF),6);for(let x=s[0]+30;x<s[1];x+=34)line([[x,386],[x,432]],3.5,c('#7E3029'));cap(c,[[s[0],378],[s[1],378]],26,162+s[0],5,60);box(s[0],446,s[1]-s[0],16,c('#FDF3D9'));box(s[0],462,s[1]-s[0],5,c('#E8CB83'))}
 const arch=(x,y,w,h,far,W2='#FDF3DA')=>{const A=(q,e)=>{const P=new Path2D();P.arc(x,y+w/2,w/2+q,Math.PI,0);P.lineTo(x+w/2+q,y+h+e);P.lineTo(x-w/2-q,y+h+e);P.closePath();return P};fill(A(16,0),c(W2,far));fill(A(0,0),c.lit?mix(GLOW,c.s[1],.2):c('#A9D4D2',far));const m=c(W2,far);box(x-4,y,8,h,m);box(x-w/2,y+w/2,w,7,m);for(let k=1;k<4;k++)box(x-w/2,y+w/2+k*(h-w/2)/4,w,4,m);fill(rr(x-w/2-22,y+h,w+44,14,3),c(W2,far))};
 for(const x of[-330,-170,-10,150,930,1090,1250,1410])arch(x,590,86,270,.12,'#FDF3D9');
 // middle block with tall arches
 shape(poly([[258,430],[822,430],[822,1018],[258,1018]],163,0),c(W1),5);shape(rr(240,410,600,30,4),c(W2),6);box(262,444,556,8,c(W3));
 for(const x of[268,424,626,784])box(x,456,28,562,c(W2,.04));for(const x of[268,424,626,784])box(x+21,456,7,562,c(W3,.1));arch(360,560,86,300,.08);arch(720,560,86,300,.08);
 // attic with the clock
 shape(poly([[352,412],[352,236],[728,236],[728,412]],164,0),c(W1),6);shape(rr(334,216,412,28,4),c(W2),6);for(const x of[384,696]){shape(rr(x-15,262,30,132,14),c(W3),0);}
 shape(ell(540,322,82,82,165,0),c(RF),6);shape(ell(540,322,66,66,166,0),c.lit?'#FFF0C0':C.cream,5);for(let k=0;k<12;k++){const a=k/12*6.2832,r=k%3?52:46;line([[540+Math.cos(a)*r,322+Math.sin(a)*r],[540+Math.cos(a)*57,322+Math.sin(a)*57]],k%3?4:6,C.ink)}
 for(const s of[-1,1])shape(blob([[540+s*104,236+176],[540+s*188,412],[540+s*232,412],[540+s*210,368],[540+s*188,330],[540+s*188,280]],1,0),c(W2),0);
 // big letters on a frame
 for(const x of[320,380,440,500,560,620,680,740,760])box(x,168,5,50,c(C.ink));box(312,190,458,6,c(C.ink));
 G(()=>{const s=sign('ВОКЗАЛ');ctx.font=`400 ${s.length>6?84:108}px Dela`;ctx.textAlign='left';ctx.textBaseline='alphabetic';const w=[...s].map(q=>ctx.measureText(q).width+5),t=w.reduce((a,b)=>a+b,0);let x=540-t/2;[...s].forEach((q,i)=>{ctx.lineJoin='round';ctx.lineWidth=13;ctx.strokeStyle=C.ink;ctx.strokeText(q,x+3,185);ctx.fillStyle=c.lit?'#FF8A5C':c(C.tom);ctx.fillText(q,x,187);x+=w[i]})});
 cap(c,[[336,218],[744,218]],18,167,5,44);cap(c,[[240,412],[336,412]],18,168,5,30);cap(c,[[744,412],[840,412]],18,169,5,30);
 // ticket window
 shape(rr(462,600,156,52,5),plate(c),5);text('КАССА',540,637,31,c.lit?C.tomD:c(C.tomD));{const P=new Path2D();P.arc(540,742,52,Math.PI,0);P.lineTo(592,850);P.lineTo(488,850);P.closePath();shape(P,c.lit?GLOW:c('#A9D4D2'),5);box(486,780,108,6,C.ink);fill(poly([[512,850],[512,826],[536,812],[558,826],[558,850]],1,0),c.lit?'#D9A24F':c('#8FBFC0'))}shape(rr(466,848,148,18,3),c(C.wood),5);box(470,900,140,118,c(W3,.1));
 box(X0,1004,X1-X0,18,c('#CBB89A'));
 // platform
 if(c.snow){snowGround(c,1020,170)}else{box(X0,1020,X1-X0,330,c('#DCD6C8'));for(let r=0;r<5;r++)for(let q=0;q<22;q++){const x=X0+q*100+(r%2)*50+ (q-10)*r*6,y=1052+r*50+r*r*3;dia(x,y,10+r,c('#C5BFB2'),1.9)}}
 box(X0,1292,X1-X0,22,c(C.yel));for(let x=X0;x<X1;x+=44)dia(x+20,1303,7,c(C.cheese),1.6);box(X0,1330,X1-X0,200,c('#5E6275'));box(X0,1326,X1-X0,16,c('#F0EADB'));line([[X0,1324],[X1,1324]],5,C.ink);line([[X0,1344],[X1,1344]],6,C.ink);for(let x=X0;x<X1;x+=92)fill(poly([[x,1378],[x+46,1378],[x+40,1480],[x-12,1480]],1,0),c('#7A4A3A'));for(const y of[1382,1450]){box(X0,y,X1-X0,13,c(C.blueL));line([[X0,y+14],[X1,y+14]],4,C.ink)}
 if(c.snow)cap(c,[[X0,1330],[X1,1330]],22,171,5,90);
 // lamp with the platform number, travel-ready cactus
 lampPost(c,1034,1082,600);shape(rr(984,520,88,104,6),c.lit?'#3F8C86':c(C.teal),5);text('ПУТЬ',1028,550,23,C.cream);text('1',1028,608,56,C.cream);
 G(()=>{ctx.translate(70,1096);shape(rr(-72,-96,150,96,10),c(C.tealL),6);line([[-70,-64],[76,-64]],4,c(C.tealD));box(-38,-70,16,22,c(C.yel));box(28,-70,16,22,c(C.yel));shape(rr(-50,-160,112,64,9),c(C.crust),6);shape(rr(-12,-176,36,16,5),c(C.wood),4);shape(ell(34,-128,15,12,1,0),c(C.tom),3,2,-1);shape(poly([[-28,-176],[-22,-206],[22,-206],[28,-176]],1,0),c(C.tom),5);shape(blob([[-18,-206],[-24,-250],[0,-282],[24,-250],[18,-206]],1,0),c(LEAF),5);for(const q of[[-8,-230],[8,-246],[0,-262],[10,-222]])line([[q[0],q[1]],[q[0]+5,q[1]-6]],3,c(C.cream));shape(ell(2,-284,10,8,1,0),c(C.pink),4,2,-2);cap(c,[[-72,-94],[-52,-94]],12,172,0,10)});
 puddle(c,640,1262,160,173);puddle(c,170,1240,120,174)},
 live(o){const c=light(o,'station',SN);sunLive(c,930,170);const a=T*.02;line([[540,322],[540+Math.cos(a-.9)*28,322+Math.sin(a-.9)*28]],9,C.ink);line([[540,322],[540+Math.cos(a*12-2)*43,322+Math.sin(a*12-2)*43]],6,C.ink);const s=Math.floor(T)/60*6.2832-1.57;line([[540-Math.cos(s)*10,322-Math.sin(s)*10],[540+Math.cos(s)*48,322+Math.sin(s)*48]],3,C.tom);fill(ell(540,322,6,6,1,0),C.ink);
  // pigeons stand in line for tickets
  pigeon(c,548,1068,.72,1,0,'#8FA0B8');pigeon(c,470,1072,.66,1,peck(4,.7),'#B9A79C');pigeon(c,400,1070,.7,1,peck(9,.5),'#8FA0B8');ripples(c,[[640,1262,180],[170,1240,130]])}};


/* ================= DACHA: butter sky, teal house, red roof, garden ================= */
const DC={sky:{day:['#F8DD98','#FDF1CC'],evening:['#EC8B6B','#FBCF93'],night:['#1E2A58','#34477E']},ov:{night:{'#8B5A3C':'#33304E'}}};
/* carved wooden window frame */
function carved(c,x,y,w,h,far,id,fl){const cr=c(C.cream,far),iw=5;
 shape(poly([[x-w/2-44,y-14],[x-w/2-30,y-52],[x-w/2+6,y-50],[x-22,y-92],[x,y-108],[x+22,y-92],[x+w/2-6,y-50],[x+w/2+30,y-52],[x+w/2+44,y-14]],id,0),cr,iw);
 const hole=c(C.tealL,far);fill(ell(x,y-64,11,11,1,0),c(C.tom,far));for(const k of[-1,1]){dia(x+k*34,y-36,10,hole,.8);dia(x+k*(w/2+10),y-34,10,hole,.8);line([[x+k*12,y-42],[x+k*20,y-58]],4,c(C.tom,far))}
 for(const k of[-1,1]){const q=x+k*(w/2+18);shape(rr(q-16,y-14,32,h+28,3),cr,iw);for(let i=0;i<4;i++)dia(q,y+16+i*(h-18)/3.4,9,hole,.7)}
 box(x-w/2-6,y-12,w+12,h+18,cr);box(x-w/2+6,y,w-12,h,c.lit?GLOW:c('#A9D4D2',far));
 fill(poly([[x-w/2+6,y],[x-6,y],[x-w/2+20,y+h*.42],[x-w/2+6,y+h*.5]],1,0),c.lit?'#FFF0C4':c('#FFFFFF',far));fill(poly([[x+w/2-6,y],[x+6,y],[x+w/2-20,y+h*.42],[x+w/2-6,y+h*.5]],1,0),c.lit?'#FFF0C4':c('#FFFFFF',far));
 box(x-4,y,8,h,cr);box(x-w/2+6,y+h*.52,w-12,7,cr);
 if(fl){shape(poly([[x-40,y+h],[x-46,y+h-30],[x-12,y+h-30],[x-18,y+h]],1,0),c(C.crust),4,2,-2);for(const q of[[-42,-44],[-28,-58],[-14,-44]])fill(ell(x+q[0],y+h+q[1],10,10,1,0),c(C.tom));line([[x-28,y+h-32],[x-28,y+h-48]],4,c(LEAF))}
 const P=new Path2D();P.moveTo(x-w/2-46,y+h+12);P.lineTo(x+w/2+46,y+h+12);P.lineTo(x+w/2+36,y+h+34);const n=7,sw=(w+72)/n;for(let i=n-1;i>=0;i--)P.arc(x-w/2-36+sw*(i+.5),y+h+34,sw/2,0,Math.PI);P.closePath();shape(P,cr,iw);cap(c,[[x-w/2-42,y+h+12],[x+w/2+42,y+h+12]],13,id+1,4,30);cap(c,[[x-w/2-40,y-30],[x-w/2-4,y-52],[x,y-106],[x+w/2+4,y-52],[x+w/2+40,y-30]],14,id+2,4,34)}
function sunflower(c,x,y,h,r,id){line([[x,y],[x+6,y-h*.5],[x,y-h]],10,c('#4A8F4E',.08));for(const k of[-1,1])fill(blob([[x,y-h*.42-k*14],[x+k*34,y-h*.5-k*14],[x+k*56,y-h*.42-k*14],[x+k*30,y-h*.37-k*14]],1,0),c('#4A8F4E',.08));const P=new Path2D();for(let i=0;i<12;i++){const a=i/12*6.2832+id;P.moveTo(x+Math.cos(a-.26)*r*.6,y-h+Math.sin(a-.26)*r*.6);P.quadraticCurveTo(x+Math.cos(a-.22)*r*1.1,y-h+Math.sin(a-.22)*r*1.1,x+Math.cos(a)*r*1.25,y-h+Math.sin(a)*r*1.25);P.quadraticCurveTo(x+Math.cos(a+.22)*r*1.1,y-h+Math.sin(a+.22)*r*1.1,x+Math.cos(a+.26)*r*.6,y-h+Math.sin(a+.26)*r*.6)}shape(P,c(C.yel),4,2,-2);shape(ell(x,y-h,r*.62,r*.62,1,0),c(C.wood),4,2,-2);fill(ell(x-r*.2,y-h-2,3.5,4,1,0),C.ink);fill(ell(x+r*.2,y-h-2,3.5,4,1,0),C.ink);line([[x-r*.2,y-h+r*.22],[x,y-h+r*.34],[x+r*.2,y-h+r*.22]],3.5,C.ink)}
SETS.dacha={floor:1180,bg(o){const c=light(o,'dacha',DC);
 sky(c,{id:11,hor:300,sun:[130,160],moon:[130,160],low:[120,470],clouds:[[220,110,.9],[1010,250,.9]]});
 const f1='#B9D68C',f2='#93C477';fill(wave(720,40,181,1520,260),c.snow?c(SNOW,.4):c(f1,.4));for(let i=0;i<12;i++)bush(c,X0+60+i*180,860,170,90+hash(i,33)*70,LEAF,i+182,.4);fill(wave(830,24,183),c.snow?c(SNOW,.2):c(f2,.2));
 // apple tree behind the fence
 tree(c,96,1020,1.8,'#6FB56C',184,.12);if(!c.snow)for(let i=0;i<11;i++){const a=hash(i,34)*6.283,r=60+hash(i,35)*130;fill(ell(96+Math.cos(a)*r*.9,545+Math.sin(a)*r*1.05,17,17,1,0),c(C.tom,.12))}
 bush(c,1120,1020,420,330,'#6FB56C',185,.15);
 // house
 const wall='#43A092',X=640;
 shape(rr(838,158,66,190,2),c('#C9694A'),6);shape(rr(828,140,86,26,3),c(C.cream),5);for(let i=0;i<3;i++)line([[842,198+i*40],[900,198+i*40]],4,c('#8E3B2E'));cap(c,[[828,142],[914,142]],18,186,5,26);
 shape(poly([[352,440],[X,190],[928,440],[928,1024],[352,1024]],187,0),c(wall),6);for(let y=464;y<1010;y+=42)box(352,y,576,4,c('#36897E'));for(let y=254;y<440;y+=42){const k=(y-190)/250*288;box(X-k+14,y,k*2-28,4,c('#36897E'))}
 for(const x of[352,904]){shape(rr(x-6,430,32,594,2),c(C.cream,.06),5);for(let i=0;i<11;i++)dia(x+10,470+i*50,9,c(C.tealL,.1),.8)}
 box(340,996,602,30,c('#B9B2A8'));
 // roof boards with carved lace
 for(const k of[-1,1]){const A=[X,150],B=[X+k*392,492],nx=-k*.658,ny=.754;const lace=new Path2D();for(let i=1;i<15;i++){const u=i/15,x=lerp(A[0],B[0],u)+nx*52,y=lerp(A[1],B[1],u)+ny*52;lace.moveTo(x+17,y);lace.arc(x,y,17,0,7)}shape(lace,c(C.cream),4,2,-2);shape(poly([A,B,[B[0]+nx*52,B[1]+ny*52],[X,A[1]+69]],188+k,0),c(C.cream),6);shape(poly([[X,104],[X+k*430,482],[X+k*406,510],[X,158]],190+k,0),c(C.tom),6);for(let i=1;i<14;i++){const u=i/14.5;dia(lerp(A[0],B[0],u)+nx*27,lerp(A[1],B[1],u)+ny*27,8,c(C.tealL))}}
 cap(c,[[216,480],[X,108],[1064,480]],32,192,6,52);
 // sun ornament and cat weather vane on the ridge
 box(X-4,44,8,70,C.ink);line([[X-34,82],[X+34,82]],6,C.ink);G(()=>{ctx.translate(X,66);fill(blob([[-56,0],[-52,-26],[-26,-34],[14,-30],[20,-52],[28,-42],[40,-42],[48,-52],[52,-24],[40,-12],[38,0],[26,0],[22,-10],[-18,-10],[-22,0]],1,0),C.ink);line([[-52,-20],[-84,-30],[-78,-58]],9,C.ink)});
 carved(c,X,322,78,88,0,193);carved(c,560,640,124,170,.1,196,1);carved(c,800,640,124,170,.22,199);
 // low bench under the window with a resting watering can
 // fence
 const fc=c(C.cream,.14);for(let i=0;i<31;i++){const x=X0+i*27;if(x>338)break;fill(poly([[x,1040],[x,900],[x+9,884],[x+18,900],[x+18,1040]],1,0),fc)}box(X0,922,826,12,fc);box(X0,990,826,12,fc);for(let i=0;i<24;i++){const x=946+i*27;fill(poly([[x,1040],[x,900],[x+9,884],[x+18,900],[x+18,1040]],1,0),fc)}box(946,922,660,12,fc);box(946,990,660,12,fc);cap(c,[[X0,886],[340,886]],13,201,0,27);cap(c,[[944,886],[X1,886]],13,202,0,27);
 if(!c.snow){sunflower(c,36,1050,330,40,.1);sunflower(c,1050,1050,410,44,.4)}
 // grass
 if(c.snow)snowGround(c,1016,203);else{fill(wave(1018,8,203),c('#8CC46E'));fill(wave(1120,14,204),c('#7DB865'));for(let i=0;i<56;i++){const x=X0+hash(i,36)*(X1-X0),y=1040+hash(i,37)*220;line([[x-8,y-10],[x,y],[x+7,y-12]],4,c('#57974F'))}for(let i=0;i<16;i++){const x=X0+hash(i,38)*(X1-X0),y=1040+hash(i,39)*200;for(let k=0;k<4;k++)fill(ell(x+Math.cos(k*1.57)*6,y+Math.sin(k*1.57)*5,5,4.5,1,0),c('#FFFFFF'));fill(ell(x,y,4,3.5,1,0),c(C.yel))}}
 // garden bed in front
 shape(blob([[X0-40,1540],[X0-30,1318],[-100,1300],[300,1306],[700,1298],[1100,1304],[X1+30,1316],[X1+40,1540]],205,0),c.snow?c(SNOW):c('#8B5A3C'),6);
 if(c.snow){for(let i=0;i<9;i++){const x=X0+i*236+hash(i,42)*60;fill(ell(x,1386,74+hash(i,43)*26,24,1,0),c(SNOW2));for(const q of[-18,6,26])line([[x+q*.5,1380],[x+q,1342-hash(i,q+50)*16]],5,c('#8A7A5A'))}for(const b of[[28,884,1],[70,886,-1],[1016,884,1]])G(()=>{ctx.translate(b[0],b[1]);ctx.scale(b[2],1);line([[-22,-18],[-46,-8]],9,C.ink);shape(blob([[-26,-14],[-14,-40],[8,-46],[24,-28],[14,-4],[-8,0]],1,0),c(C.tom),5,2,-2);fill(blob([[-26,-16],[-14,-42],[2,-44],[-8,-18]],1,0),c(C.blueD));shape(ell(14,-44,14,12,1,0),C.ink,0);fill(poly([[26,-48],[36,-42],[25,-39]],1,0),c(C.crust));fill(ell(17,-47,2.6,2.6,1,0),'#fff')});steps(c,250,1250,7,80,-12,420)}else{for(let i=0;i<40;i++)dia(X0+hash(i,40)*(X1-X0),1330+hash(i,41)*170,5,c('#6E4229'),1.8);
  for(let i=0;i<13;i++){const x=X0+24+i*168,y=1392;if(i%2){for(const q of[[-46,0],[46,0]])shape(blob([[x+q[0]*1.35,y-18],[x+q[0]*1.1,y-54],[x+q[0]*.3,y-40],[x+q[0]*.2,y+4]],1,0),c('#5FAE63'),5);shape(ell(x,y-28,42,38,1,0),c('#A5D67A'),5);line([[x-24,y-40],[x-4,y-26],[x-2,y]],4,c('#5FAE63'));line([[x+24,y-44],[x+6,y-28],[x-2,y]],4,c('#5FAE63'))}else if(i!==6)carrot(c,x,y,0)}}
 puddle(c,300,1256,130,220);puddle(c,860,1230,110,221)},
 live(o){const c=light(o,'dacha',DC);sunLive(c,130,170);ripples(c,[[300,1256,150],[860,1230,120]]);
  if(!c.rain||c.lit)for(let i=0;i<4;i++){const u=(T*.11+i*.25)%1;ctx.globalAlpha=.75*Math.min(1,u*8)*(1-u);fill(ell(872+Math.sin(u*5+i)*18+u*60,128-u*240,16+u*34,13+u*26,1,0),c.night?'#8E9CCB':c(u>.5?'#F2EDE6':'#FFFFFF'))}ctx.globalAlpha=1;
  // one carrot that somebody below wants too
  if(!c.snow){const u=(T/11)%1;const d=u<.62?0:u<.8?cl((u-.62)/.1)*16+Math.sin(T*26)*3:u<.84?lerp(16,120,(u-.8)/.04):u<.95?120:lerp(120,0,(u-.95)/.05);G(()=>{const P=new Path2D();P.rect(460,1240,160,152);ctx.clip(P);carrot(c,552,1392,d)});line([[522,1394],[582,1394]],7,c('#6E4229'))}}};
function carrot(c,x,y,d){G(()=>{ctx.translate(x,y+d);for(const q of[[-30,-74],[-10,-92],[12,-90],[32,-70]])line([[0,-20],[q[0]*.5,-50],[q[0],q[1]]],8,c(LEAF));shape(blob([[-24,10],[-26,-14],[0,-28],[26,-14],[24,10]],1,0),c('#F08A3C'),5);line([[-12,-8],[2,-6]],4,c('#C9602A'))})}

/* ================= FOREST: emerald mist, birches and firs ================= */
const FR={sky:{day:['#9DD2AE','#D3EAB4'],evening:['#E08F72','#F6D59B'],night:['#0F2B40','#1D4C5A']},nt:[[.22,.36,.38],[10,30,46]],ns:['#8FB9D2','#739DBB'],et:[[.95,.80,.62],[6,8,18]]};
SETS.forest={floor:1180,bg(o){const c=light(o,'forest',FR);
 sky(c,{id:13,hor:420,sun:[560,160],moon:[590,170],low:[560,620],clouds:[],stars:520});
 if(c.sun&&c.day){ctx.globalAlpha=.4;for(const q of[[-40,150],[130,120],[300,170]])fill(poly([[560+q[0]*.3,-40],[560+q[0]*.3+q[1]*.6,-40],[q[0]*2.4+q[1]*1.9,1100],[q[0]*2.4-60,1100]],1,0),'#FFF7CF');ctx.globalAlpha=1}
 for(let i=0;i<19;i++)fir(c,X0+i*112+hash(i,51)*50,950,170+hash(i,52)*50,430+hash(i,53)*230,'#4FA37F',i+230,.5);
 fill(wave(880,16,231),c.snow?c(SNOW,.45):c('#6FB587',.35));
 for(let i=0;i<13;i++)if(i!==6)fir(c,X0+30+i*164+hash(i,54)*50,985,230+hash(i,55)*60,560+hash(i,56)*210,'#2C7D5E',i+250,.2);
 for(const b of[[212,26],[424,34],[690,28],[830,22]])birch(c,b[0],-340,1000,b[1],b[0],.2,0);
 fill(wave(960,14,232),c.snow?c(SNOW,.15):c('#5DA877',.08));
 // ground
 if(c.snow)snowGround(c,1010,233);else{fill(wave(1012,10,233),c('#559E69'));const P=blob([[440,1010],[560,1002],[690,1012],[760,1070],[1050,1130],[1440,1230],[1500,1520],[-420,1520],[-380,1250],[20,1140],[360,1070]],234,0);fill(P,c('#D9CF9A'));for(let i=0;i<34;i++)dia(X0+120+hash(i,57)*(X1-X0-240),1110+hash(i,58)*370,5+hash(i,59)*4,c('#BDB27A'),1.8);for(let i=0;i<46;i++){const x=X0+hash(i,60)*(X1-X0),y=1030+hash(i,61)*80;line([[x-9,y-14],[x,y],[x+8,y-16]],4,c('#3D8A5C'))}}
 // framing trees
 fir(c,1340,1150,560,1150,LEAF,235,0,7,5);fir(c,-262,1120,470,980,'#2B8560',236,0,7,5);
 birch(c,52,-340,1130,74,237,0,7);birch(c,1012,-340,1110,92,238,.04,7);
 if(!c.snow){shape(blob([[-480,-340],[-480,60],[-360,120],[-240,70],[-130,150],[-10,90],[90,170],[190,80],[280,120],[350,30],[330,-60],[420,-130],[400,-340]],239,0),c('#A9CF5C'),7);shape(blob([[700,-340],[690,-150],[780,-70],[830,40],[900,10],[990,110],[1090,50],[1200,130],[1330,60],[1560,100],[1560,-340]],240,0),c('#A9CF5C'),7);for(let i=0;i<44;i++){const x=i%2?-470+hash(i,62)*760:800+hash(i,62)*740,y=-300+hash(i,63)*(i%2?360:290);dia(x,y,12,c('#83B043'),.62)}}
 else for(const q of[[[52,120],[190,60],[300,-30]],[[1012,150],[880,90],[780,-20]],[[52,-40],[-60,-120],[-160,-240]]]){line(q,12,C.ink);line(q,7,c('#BFA892'));cap(c,[q[0][0]<q[2][0]?q[0]:q[2],q[1],q[0][0]<q[2][0]?q[2]:q[0]],14,q[0][0]+241,4,40)}
 // owl hollow
 shape(ell(1012,324,39,56,1,0),c('#4A3440'),6,0,0);G(()=>{ctx.translate(1012,378);ctx.scale(.92,.98);shape(blob([[-34,0],[-36,-46],[-38,-76],[-20,-64],[20,-64],[38,-76],[36,-46],[34,0]],1,0),c('#B98A62'),5,2,-2);line([[-14,-12],[-6,-6],[2,-12],[10,-6],[18,-12]],4,c(C.wood))});
 // stump with mushrooms, big fly agarics, hedgehog
 G(()=>{ctx.translate(912,1392);shape(poly([[-86,60],[-70,-58],[70,-58],[90,60]],1,0),c(C.wood),6);shape(ell(0,-60,74,22,1,0),c('#EBCB98'),6);ink(ell(0,-60,44,12,1,0),4,c(C.crust));ink(ell(0,-60,18,5,1,0),4,c(C.crust));cap(c,[[-70,-66],[0,-78],[70,-66]],20,242,5,40);
  if(!c.snow){for(const q of[[-96,16,.8],[-66,34,.6]])G(()=>{ctx.translate(q[0],q[1]);ctx.scale(q[2],q[2]);shape(poly([[-9,0],[-7,-34],[7,-34],[10,0]],1,0),c(C.cream),5);shape(blob([[-36,-30],[-24,-56],[0,-64],[24,-56],[36,-30],[0,-24]],1,0),c(C.crust),5)})}});
 const aga=(x,y,k)=>G(()=>{ctx.translate(x,y);ctx.scale(k,k);shape(poly([[-22,10],[-15,-96],[15,-96],[24,10]],1,0),c(C.cream),6);shape(poly([[-30,-62],[0,-70],[30,-62],[22,-44],[0,-50],[-22,-44]],1,0),c(C.cream),5);shape(blob([[-82,-92],[-62,-140],[0,-168],[62,-140],[82,-92],[0,-80]],1,0),c(C.tom),6);for(const q of[[-42,-112,11],[-8,-140,14],[36,-120,12],[6,-104,8],[58,-100,7]])fill(ell(q[0],q[1],q[2],q[2]*.8,1,0),c('#FFFFFF'));cap(c,[[-58,-146],[0,-168],[58,-146]],18,243,5,36)});aga(176,1394,.95);aga(84,1404,.62);
 if(!c.snow){for(const b of[[-30,1],[1120,2]]){bush(c,b[0],1520,360,200,'#3F9A68',b[1]+244,0,5);for(let i=0;i<9;i++)fill(ell(b[0]-130+i*32,1372+hash(i,b[1])*70,8,8,1,0),c(i%3?C.tom:C.blue))}}
 puddle(c,560,1330,150,245);puddle(c,240,1230,120,246)},
 live(o){const c=light(o,'forest',FR);if(c.sun)sunLive(c,560,160,56);ripples(c,[[560,1330,180],[240,1230,130]]);
  const b=1-blinkAt(T,61),lk=Math.sin(T*.5)>.2?5:Math.sin(T*.5)<-.5?-5:0;for(const k of[-1,1]){fill(ell(1012+k*14,328,13,14*Math.max(.12,b),1,0),c.lit?'#FFE36A':c(C.yel));if(b>.5)fill(ell(1012+k*14+lk*.8,328,5.5,6.5,1,0),C.ink)}fill(poly([[1006,336],[1018,336],[1012,349]],1,0),c(C.crust));
  if(c.night&&!c.snow&&!c.rain)for(let i=0;i<8;i++){const x=120+hash(i,64)*840+Math.sin(T*.5+i*2)*60,y=470+hash(i,65)*560+Math.cos(T*.7+i)*36,g=.35+.65*Math.max(0,Math.sin(T*1.7+i*1.9));ctx.globalAlpha=g*.28;fill(ell(x,y,20,20,1,0),'#E6F58A');ctx.globalAlpha=g;fill(ell(x,y,6,6,1,0),'#F2FFA8')}ctx.globalAlpha=1;
  // a small hedgehog with an apple crosses the clearing in the back now and then
  const u=(T*.028+.22)%1;if(!c.snow)G(()=>{const x=lerp(-160,1240,u);ctx.translate(x,1040+Math.abs(Math.sin(T*7))*-4);ctx.scale(.8,.8);const s=Math.sin(T*14)*5;line([[-18,-6],[-18+s,4]],7,C.ink);line([[16,-6],[16-s,4]],7,C.ink);const P=new Path2D();P.moveTo(-50,-4);for(let i=0;i<=9;i++){const a=Math.PI*(1-i/10),r=i%2?44:58;P.lineTo(Math.cos(a)*r-4,-6-Math.sin(a)*r*.95)}P.lineTo(34,-4);P.closePath();shape(P,c('#7A5A4A'),4,2,-2);shape(blob([[26,-34],[50,-18],[64,-10],[50,0],[22,-2]],1,0),c('#EBCB98'),4,2,-2);fill(ell(64,-11,5,5,1,0),C.ink);fill(ell(42,-18,3,4,1,0),C.ink);shape(ell(-8,-70,16,15,1,0),c(C.tom),4,2,-2);line([[-8,-84],[-4,-94]],4,C.ink)})}};


/* ================= BEACH: turquoise sea, yellow sand ================= */
const BC={sky:{day:['#8FDAD8','#D2F1E4'],evening:['#EF8570','#FCD08E'],night:['#1C2C62','#3C4684']},nt:[[.28,.35,.44],[16,28,60]],ov:{night:{'#F9DE9C':'#6E77A0','#EFCB80':'#5E668F','#D9B368':'#4B5480','#E2BE78':'#525B86','#F3D28A':'#626B96','#FFF3CC':'#8088AE'}}};
const pole=c=>shape(poly([[1052,180],[1062,178],[1046,1130],[1034,1130]],1,0),c(C.wood),5);
function sandToys(c){
 // sand castle that is of course an onion-dome church
 G(()=>{ctx.translate(520,1092);const a=c('#EFCB80'),b=c('#D9B368');shape(blob([[-124,0],[-96,-26],[0,-34],[96,-26],[126,0],[0,10]],1,0),c.snow?c(SNOW):a,5);const tower=(x,y,w,h,r)=>{shape(poly([[x-w/2,y],[x-w/2+3,y-h],[x+w/2-3,y-h],[x+w/2,y]],1,0),a,5);shape(blob([[x-r*.6,y-h],[x-r,y-h-r*.75],[x-r*.42,y-h-r*1.6],[x,y-h-r*2.4],[x+r*.42,y-h-r*1.6],[x+r,y-h-r*.75],[x+r*.6,y-h]],1,0),b,5);cap(c,[[x-r*.5,y-h-r*1.4],[x,y-h-r*2.3],[x+r*.5,y-h-r*1.4]],8,307+x,3,14)};tower(-58,-22,40,42,22);tower(58,-22,40,42,22);tower(0,-20,58,74,32);fill(rr(-11,-52,22,34,11),b);for(const q of[-58,58])fill(rr(q-6,-50,12,18,6),b);line([[0,-168],[0,-206]],4,C.ink);fill(poly([[2,-206],[30,-196],[2,-186]],1,0),c(C.tom))});
 // bucket with spade
 G(()=>{ctx.translate(672,1108);line([[34,-10],[58,-74]],8,c(C.yel));shape(blob([[24,4],[26,-22],[44,-24],[48,0],[34,12]],1,0),c(C.yel),4,2,-2);line([[-30,-48],[-22,-82],[14,-84],[26,-48]],5,C.ink);shape(poly([[-34,-50],[30,-50],[20,0],[-24,0]],1,0),c(C.tom),5);dia(-2,-25,11,c(C.yel))});}
SETS.beach={floor:1180,bg(o){const c=light(o,'beach',BC);
 sky(c,{id:15,hor:380,sun:[210,190],moon:[480,170],low:[500,600],clouds:[[560,270,1],[180,90,.8]],stars:800});
 // cape with a lighthouse
 fill(blob([[-480,690],[-480,560],[-300,540],[-120,574],[40,586],[140,622],[210,652],[230,690]],301,0),c.snow?c(SNOW,.3):c('#7FBF95',.3));G(()=>{ctx.translate(96,600);if(c.lit){ctx.globalAlpha=.16;fill(poly([[10,-198],[1500,-420],[1500,-60]],1,0),GLOW);ctx.globalAlpha=1}fill(poly([[-28,0],[-18,-176],[18,-176],[28,0]],1,0),c(C.cream,.12));for(const k of[0,1])fill(poly([[-26+k*5,-30-k*84],[26-k*5,-30-k*84],[24-k*5,-72-k*84],[-24+k*5,-72-k*84]],1,0),c(C.tom,.25));box(-24,-184,48,10,c(C.tealD,.2));box(-14,-212,28,28,c.lit?GLOW:c(C.yel,.1));fill(poly([[-22,-210],[0,-238],[22,-210]],1,0),c(C.tom,.2))});
 // sea bands
 const S1='#238A90',S2='#35A5A3',S3='#62C4B8';box(X0,650,X1-X0,320,c(S1,.12));fill(wave(716,5,302,980,90),c(S2,.04));fill(wave(820,8,303,980,110),c(S3));
 for(let i=0;i<34;i++){const y=670+hash(i,71)*250,k=(y-640)/300,x=X0+hash(i,72)*(X1-X0);line([[x-16-40*k,y],[x-8*k,y-4*k-2],[x+16+40*k,y]],3+k*2,y<716?c('#4FB0AC'):y<820?c('#62C4B8'):c('#8FDCCD'))}
 if(c.lit&&!c.rain){const g=c.night?GLOW:'#FFB07A',mx=c.night?480:500;for(let i=0;i<9;i++)fill(rr(mx-22-hash(i,73)*50,664+i*26,60+hash(i,74)*70,7,4),mix(g,c(S2),.15+i*.07))}
 if(c.snow)for(const q of[[180,760,70],[700,730,50],[560,868,110],[930,820,80],[60,890,90]]){fill(ell(q[0],q[1]+7,q[2],q[2]*.16,1,0),c('#8FC6D6'));fill(ell(q[0],q[1],q[2],q[2]*.16,1,0),c(SNOW))}
 // buoy
 G(()=>{ctx.translate(716,812);shape(poly([[-22,0],[-12,-44],[12,-44],[22,0]],1,0),c(C.tom,.15),4,2,-2);box(-17,-24,34,9,c(C.cream));fill(ell(0,-50,7,7,1,0),c.lit?GLOW:c(C.yel))});
 // sand
 fill(wave(968,9,304,1520,120),c.snow?c(SNOW2):c('#E2BE78'));if(c.snow)snowGround(c,1010,305);else{fill(wave(1012,10,305,1520,130),c('#F9DE9C'));fill(wave(1270,26,306,1520,210),c('#F3D28A'));for(let i=0;i<90;i++){const y=1020+hash(i,75)*480;dia(X0+hash(i,76)*(X1-X0),y,3+(y-1000)*.008,c(i%4?'#E2BE78':'#FFF3CC'),1.5)}for(const q of[[90,1240],[420,1300],[760,1250],[1010,1200]])line([[q[0]-60,q[1]],[q[0]-20,q[1]-9],[q[0]+20,q[1]],[q[0]+64,q[1]-8]],5,c('#EFCB80'))}
 // umbrella, towel, slippers
 pole(c);G(()=>{ctx.translate(1058,210);ctx.rotate(.07);const n=6,w=520,P=new Path2D();P.moveTo(-w/2,130);P.bezierCurveTo(-w/2+20,-10,-110,-92,0,-96);P.bezierCurveTo(110,-92,w/2-20,-10,w/2,130);for(let i=n-1;i>=0;i--){const a=-w/2+i*w/n;P.quadraticCurveTo(a+w/n/2,98,a,130)}P.closePath();fill(P,c(C.cream));G(()=>{ctx.clip(P);for(let i=0;i<n;i+=2){const a=-w/2+i*w/n,b=a+w/n;ctx.fillStyle=c(C.tom);ctx.beginPath();ctx.moveTo(0,-100);ctx.quadraticCurveTo(a*.86,-40,a,140);ctx.lineTo(b,140);ctx.quadraticCurveTo(b*.86,-40,0,-100);ctx.fill()}});G(()=>{ctx.translate(3,-3);ink(P,7)});shape(ell(0,-102,12,11,1,0),c(C.yel),5);cap(c,[[-210,18],[-120,-64],[0,-96],[120,-64],[210,18]],30,308,6,56)});
 fill(ell(1040,1136,150,18,1,0),c.snow?c(SNOW2):c('#E2BE78'));
 if(!c.snow){shape(poly([[846,1330],[1190,1306],[1250,1410],[850,1440]],1,0),c(C.tealL),6);for(let i=0;i<4;i++)fill(poly([[880+i*86,1328-i*6],[912+i*86,1326-i*6],[926+i*92,1434-i*7],[890+i*92,1436-i*7]],1,0),c(C.aqua));
  for(const q of[[742,1372,-.25],[792,1384,.05]])G(()=>{ctx.translate(q[0],q[1]);ctx.rotate(q[2]);shape(ell(0,0,19,40,1,0),c(C.pink),5,2,-2);line([[-15,-2],[0,-22],[15,-2]],6,c(C.tom))});
  G(()=>{ctx.translate(96,1368);ctx.rotate(.3);const P=new Path2D();for(let i=0;i<10;i++){const a=i/10*6.2832-1.57,r=i%2?20:50;P[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r*.8)}P.closePath();ink(P,18);ink(P,9,c('#F08A3C'));fill(P,c('#F08A3C'));fill(ell(-8,-4,3.5,4,1,0),C.ink);fill(ell(8,-4,3.5,4,1,0),C.ink);line([[-6,6],[0,10],[6,6]],3,C.ink)})}else steps(c,760,1380,5,70,-14,430);
 puddle(c,260,1300,130,309);puddle(c,690,1250,110,310)},
 live(o){const c=light(o,'beach',BC);sunLive(c,210,190,70);const A=c('#8FDCCD'),F=c.night?'#AFC3EC':c('#FFFFFF');
  // gulls
  if(!c.rain)for(const q of[[700,150,1],[790,214,.7]]){const f=Math.sin(T*3+q[0])*12*q[2],x=q[0]+Math.sin(T*.3+q[2])*40;line([[x-38*q[2],q[1]-10*q[2]-f],[x-16*q[2],q[1]-14*q[2]-f*.4],[x,q[1]],[x+16*q[2],q[1]-14*q[2]-f*.4],[x+38*q[2],q[1]-10*q[2]-f]],6*q[2],c.lit?'#E8ECF8':C.ink)}
  // sail boat
  G(()=>{ctx.translate(690+Math.sin(T*.08)*50,672+Math.sin(T*1.2)*2);ctx.rotate(Math.sin(T*1.2)*.03);fill(poly([[0,-12],[0,-108],[46,-12]],1,0),c(C.cream,.1));fill(poly([[-6,-12],[-6,-88],[-38,-12]],1,0),c(C.tom,.25));fill(poly([[-48,-6],[54,-6],[36,14],[-34,14]],1,0),c(C.wood,.2))});
  // a snorkel on patrol
  {const u=(T*.035+.35)%1,x=lerp(-200,1260,u),y=782+Math.sin(T*2)*3;G(()=>{ctx.translate(x,y);fill(poly([[-7,0],[-7,-52],[7,-52],[7,0]],1,0),c(C.yel));box(-7,-52,14,12,c(C.tom));ink(curve([[8,-2],[8,-50],[-6,-52],[-6,-2]],0,0),4);shape(blob([[14,2],[16,-24],[40,-30],[58,-18],[60,2]],1,0),c('#E9B58E'),4,2,-2);line([[-34,3],[-14,-2],[20,4],[62,0],[86,4]],5,F);line([[-70,12],[-40,8],[-16,12]],4,F)})}
  // surf
  const s=Math.sin(T*.8),y0=958+s*12,a=[];for(let x=X0,i=0;x<=X1+80;x+=110,i++)a.push([x,y0+Math.sin(i*1.35+T*.35)*10]);const P=curve(a,0,0);P.lineTo(X1+80,920);P.lineTo(X0,920);P.closePath();ctx.globalAlpha=.85;fill(P,A);ctx.globalAlpha=1;ink(curve(a,0,0),10,F);G(()=>{ctx.beginPath();ctx.rect(1000,900,110,110);ctx.clip();pole(c)});sandToys(c);
  for(const r of[[866,26,.5,7],[742,16,.35,5]]){const w=new Path2D();for(let i=0;i<9;i++){const x=X0+((i*250+T*r[1]+(i%2)*60)%(X1-X0));w.moveTo(x-60,r[0]+(i%3)*14);w.quadraticCurveTo(x-30,r[0]+(i%3)*14-13,x,r[0]+(i%3)*14);w.quadraticCurveTo(x+30,r[0]+(i%3)*14-13,x+60,r[0]+(i%3)*14)}ctx.globalAlpha=r[2]+.1*s;ink(w,r[3],F);ctx.globalAlpha=1}
  // crab going sideways, stopping to think
  if(!c.snow){const u=(T*.05)%1,q=u<.5?u*2:2-u*2,x=250+EZ.s(q)*330,m=Math.sin(u*12.566)!==0?Math.sin(T*16)*4:0;G(()=>{ctx.translate(x,1362);for(const k of[-1,1]){for(let i=0;i<3;i++)line([[k*18,-12],[k*(34+i*5),-20+i*6],[k*(40+i*7),4+(i%2?m:-m)]],5,C.ink);line([[k*24,-22],[k*40,-40]],6,C.ink);shape(blob([[k*34,-40],[k*38,-58],[k*52,-56],[k*46,-48],[k*56,-42],[k*44,-34]],1,0),c(C.tom),4,1,-1);line([[k*8,-32],[k*9,-46]],4,C.ink);fill(ell(k*9,-49,6.5,6.5,1,0),'#FFFFFF');fill(ell(k*9+2,-49,3,3,1,0),C.ink)}shape(blob([[-32,-18],[-20,-34],[20,-34],[32,-18],[20,-2],[-20,-2]],1,0),c(C.tom),5,2,-2);line([[-8,-16],[0,-12],[8,-16]],3.5,C.ink)})}
  ripples(c,[[260,1300,150],[690,1250,130],[300,830,700],[700,740,700]])}};

/* ================= MARKET: lilac sky, red and yellow awnings ================= */
const MK={et:[[.86,.70,.76],[22,12,44]],sky:{day:['#B9BFE4','#DCDDF1'],evening:['#B9698F','#F4B595'],night:['#1D2356','#323F80']},ov:{night:{'#F6E0BC':'#C2925F','#EBD0A4':'#A87B52','#EAC9A6':'#6B6590','#E2BF9A':'#5F5A86','#DDB48E':'#57517D'}}};
function heap(c,x,y,w,r,col,id,far,d){const n=Math.floor(w/(r*1.75));for(let k=2;k>=0;k--){const m=n-k;for(let i=0;i<m;i++){const px=x+(i-(m-1)/2)*r*1.78,py=y-r*.7-k*r*1.25;fill(ell(px,py,r+3,r+3,1,0),warm(c,mix(col,C.ink,.5),.4,far));fill(ell(px,py,r-1,r-1,1,0),warm(c,col,.22,far));if(d)d(px,py)}}}
SETS.market={floor:1180,bg(o){const c=light(o,'market',MK);
 sky(c,{id:17,hor:250,sun:[130,120],moon:[120,120],low:[540,560],clouds:[[170,170,.9],[960,110,1]]});
 // market hall in the back
 const H='#EFB19B',hf=.3;const hp=new Path2D();hp.moveTo(230,1010);hp.lineTo(230,470);hp.quadraticCurveTo(300,330,540,322);hp.quadraticCurveTo(780,330,850,470);hp.lineTo(850,1010);hp.closePath();box(X0,560,X1-X0,460,c('#D9A3A0',.45));fill(hp,c(H,hf));const gp=new Path2D();gp.moveTo(320,600);gp.lineTo(320,500);gp.quadraticCurveTo(400,396,540,392);gp.quadraticCurveTo(680,396,760,500);gp.lineTo(760,600);gp.closePath();fill(gp,c.lit?mix(GLOW,c.s[1],.35):c('#CFE4EA',hf));for(const x of[400,470,540,610,680])box(x-4,390,8,212,c(H,hf));box(318,520,444,8,c(H,hf));box(230,622,620,14,c(C.cream,.35));for(const x of[320,430,540,650,760]){const P=new Path2D();P.arc(x,740,36,Math.PI,0);P.lineTo(x+36,900);P.lineTo(x-36,900);P.closePath();fill(P,c.lit?mix(GLOW,c.s[1],.45):c('#C98A86',hf))}
 cap(c,[[236,462],[330,370],[540,322],[750,370],[846,462]],24,321,0,50);
 // ground
 if(c.snow)snowGround(c,1010,322);else{box(X0,1012,X1-X0,520,c('#EAC9A6'));for(let r=0;r<8;r++)for(let q=0;q<22;q++){const y=1034+r*44+r*r*4,k=1+r*.13,x=540+(q-11)*96*k+(r%2)*48*k;fill(rr(x-38*k,y-11*k,76*k,23*k,11*k),c(hash(q,r)>.72?'#DDB48E':'#E2BF9A'))}}
 // watermelon pyramid in the middle with one slice cut out
 G(()=>{ctx.translate(530,1072);const mel=(x,y)=>{shape(ell(x,y,47,43,1,0),warm(c,'#3F9A5C',.4,.06),5);G(()=>{ctx.translate(x,y);for(const k of[-26,-9,9,26])ink(curve([[k*.5,-38],[k*1.25,0],[k*.5,37]],0,0),6,warm(c,'#1F6B4A',.4,.06))});cap(c,[[x-26,y-36],[x+26,y-36]],10,323+x,0,18)};mel(-92,-40);mel(0,-40);mel(92,-40);mel(-46,-116);mel(46,-116);
  G(()=>{ctx.translate(0,-178);const P=new Path2D();P.arc(0,-8,48,0,Math.PI);P.closePath();shape(P,warm(c,'#3F9A5C'),5);const Q=new Path2D();Q.arc(0,-8,38,0,Math.PI);Q.closePath();fill(Q,warm(c,C.tom,.15));for(const q of[[-18,6],[0,14],[18,6]])fill(ell(q[0],q[1]-4,3,5,1,0),C.ink)})});
 // stalls
 const stall=(x,w,a,b,txt,px,tx,tw,fr)=>{const L=x+26,R=x+w-26;box(L,400,R-L,460,c(a===C.tom?'#F6E0BC':'#F6E0BC',.1));for(let q=L+70;q<R;q+=96)box(q,470,4,390,c('#EBD0A4',.1));
  for(const q of[L,R-16])shape(rr(q,360,18,700,2),c(C.wood,.06),5);
  box(L+18,640,R-L-36,12,c(C.crust,.15));
  const n=Math.round((R-L)/150),cw=(R-L)/n;fr.slice(0,n).forEach((f,i)=>{const cx=L+cw*(i+.5);heap(c,cx,872,cw-16,f[1],f[0],i,.12,f[2]);shape(poly([[cx-cw/2+4,862],[cx+cw/2-4,862],[cx+cw/2-12,914],[cx-cw/2+12,914]],1,0),warm(c,C.crust,.3,.1),5);line([[cx-cw/2+16,888],[cx+cw/2-16,888]],4,c(C.wood,.2));shape(poly([[cx-24,868],[cx+26,864],[cx+24,900],[cx-22,902]],1,0),plate(c),3,2,-2);line([[cx-12,880],[cx+14,878]],3.5,c(C.tomD));line([[cx-10,890],[cx+6,889]],3.5,c(C.tomD))});
  shape(rr(L-12,912,R-L+24,20,3),c(C.wood,.06),5);fill(rr(L,932,R-L,122,0),c(a,.22));for(let q=L,i=0;q<R-4;q+=(R-L)/8,i++)if(i%2)box(q,932,(R-L)/8,122,c(b,.22));G(()=>{ctx.translate(3,-2);ink(rr(L,932,R-L,122,0),5)});
  awning(c,x,286,w,104,b,a,Math.round(w/64),x+330,0,7);shape(rr(tx,214,tw,84,6),plate(c),6);ink(rr(tx+9,223,tw-18,66,3),3,C.tealL);text(txt,tx+tw/2,270,px,c.lit?C.tealD:c(C.tealD));cap(c,[[tx,216],[tx+tw,216]],16,x+331,5,36)};
 const leaf=(x,y)=>{fill(poly([[x-9,y-13],[x,y-8],[x+9,y-13],[x+2,y-4],[x-2,y-4]],1,0),c(LEAF))};
 stall(-260,640,C.tom,C.cream,'ОВОЩИ',40,70,236,[['#A5D67A',34,(x,y)=>line([[x-14,y-10],[x,y+4],[x+12,y-12]],4,c('#5FAE63'))],['#F08A3C',26],[C.tom,27,leaf],['#A5D67A',34,(x,y)=>line([[x-14,y-10],[x,y+4],[x+12,y-12]],4,c('#5FAE63',.1))]]);
 stall(668,640,C.yel,C.tealL,'ФРУКТЫ',36,686,256,[[C.tom,27,(x,y)=>line([[x,y-20],[x+5,y-30]],4,C.ink)],['#F08A3C',28],['#B7D94C',28,(x,y)=>line([[x,y-20],[x+5,y-30]],4,C.ink)],['#8A5A9A',24]]);
 // things hanging from the beams at the sides
 for(const q of[[18,0],[62,1]]){line([[q[0],420],[q[0],470]],4,C.ink);for(let i=0;i<4;i++)shape(ell(q[0]+(i%2?9:-9),482+i*26,16,15,1,0),warm(c,q[1]?'#C9602A':C.cream),4,2,-2)}
 G(()=>{ctx.translate(1034,430);line([[0,-10],[0,24]],4,C.ink);for(const k of[-2,-1,0,1,2])shape(blob([[k*7-6,20],[k*17-12,56],[k*18-4,92],[k*18+6,88],[k*17+10,54],[k*7+6,20]],1,0),warm(c,C.yel),4,2,-2)});
 // banner РЫНОК on a rope
 for(const x of[214,866]){shape(poly([[x-8,220],[x-7,34],[x+7,34],[x+8,220]],1,0),c(C.wood),5);shape(ell(x,26,14,14,1,0),c(C.yel),5)}line([[214,44],[376,62],[540,68],[704,62],[866,44]],6,C.ink);const cols=[C.tom,C.yel,C.tealL,C.pink,C.blue];[...'РЫНОК'].forEach((q,i)=>{const x=540+(i-2)*118,y=60-Math.abs(i-2)*3;G(()=>{ctx.translate(x,y);ctx.rotate((i-2)*-.015+(i%2?.025:-.02));shape(poly([[-54,-4],[54,-4],[54,120],[0,144],[-54,120]],i,0),c.lit?mix(cols[i],'#1D2356',.12):c(cols[i]),6);text(q,0,92,78,c.lit?'#FFF3D2':C.cream);G(()=>{ctx.font='400 78px Dela'})});cap(c,[[x-54,y-2],[x+54,y-2]],12,i+340,4,30)});
 // the mandarin that got away
 for(const q of[[404,1096],[130,1262],[452,1330]])if(!c.snow||q[0]>400){shape(ell(q[0],q[1],20,19,1,0),c('#F08A3C'),5,2,-2);fill(ell(q[0]+3,q[1]-13,4,3,1,0),c(LEAF))}
 puddle(c,760,1286,170,345);puddle(c,250,1360,150,346)},
 live(o){const c=light(o,'market',MK);sunLive(c,120,120,54);ripples(c,[[760,1286,190],[250,1360,170]]);
  if(c.lit)garland(c,[[370,330],[460,392],[580,396],[690,330]],9,5);
  // cat asleep on the warm awning
  const b=Math.sin(T*1.4)*2.5,w=Math.sin(T*1.1)*10;G(()=>{ctx.translate(1018,c.snow?270:284);ctx.scale(.8,.8);const f=c(C.crust);const tl=curve([[-74,-14],[-92,14],[-84+w*.4,52],[-96+w,84]],0,0);ink(tl,24);ink(tl,14,f);shape(blob([[-84,0],[-80,-36-b],[-30,-62-b],[34,-54-b],[62,-30],[66,0]],1,0),f,6);for(const k of[-46,-20,6])line([[k,-52-b],[k+5,-34-b]],6,c(C.wood));shape(blob([[26,2],[18,-30],[26,-62],[40,-46],[64,-46],[78,-62],[86,-30],[78,2]],1,0),f,6);line([[34,-20],[41,-15],[48,-20]],4,C.ink);line([[58,-20],[65,-15],[72,-20]],4,C.ink);fill(poly([[49,-12],[57,-12],[53,-7]],1,0),c(C.pink))})}};

})();
