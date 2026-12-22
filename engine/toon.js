/* Cartoon director: turns a list of timed events into drawn frames. TOON.compile(clip) once, then TOON.draw(ctx, clip, t, viewW, viewH). */
let VH=1400;
(()=>{
const SLOT={LL:90,L:250,CL:400,C:540,CR:680,R:830,RR:990,OFFL:-330,OFFR:1410};
const ID=new Proxy({},{get:(_,k)=>k}),CODE=ID;
const COL={red:'#E8492F',blue:'#4F79B8',green:'#2F8F62',yellow:'#FFD257',black:'#1B2138',white:'#FBF0D9',orange:'#EF8A2C',pink:'#F2A08C',brown:'#9C4F2A',grey:'#9AA3AE'};
const BEHIND=new Set(['table','bathtub','bed','box','stove','car','taxi','boat','basket']),ONTOP=new Set(['sofa','chair','bench']);
/* ---- special props: num: clock: color: word: ---- */
function prop(n){if(!n)return null;const mp=window.PACK&&PACK.props;if(mp&&mp[n])n=mp[n];if(PROPS[n])return PROPS[n];const [k,v]=[n.slice(0,n.indexOf(':')),n.slice(n.indexOf(':')+1)];
 if(k==='num'||k==='word'){const wd=k==='num'?Math.max(170,90+v.length*80):Math.max(190,64+v.length*64);return PROPS[n]={w:wd,h:190,d(){shape(poly([[-wd/2+6,-184],[wd/2-4,-188],[wd/2-8,-6],[-wd/2+2,-2]],n.length+7,1),C.cream,7);ctx.font=`400 ${k==='num'?120:72}px Dela`;ctx.textAlign='center';ctx.fillStyle=k==='num'?C.tom:C.ink;ctx.fillText(v,0,k==='num'?-52:-70)}}}
 if(k==='color')return PROPS[n]={w:190,h:190,d(){shape(blob([[-70,-160],[20,-182],[84,-120],[80,-40],[10,-6],[-76,-30],[-90,-100]],n.length+3,1.5),COL[v]||v,7)}};
 if(k==='clock'){const [h,m]=v.split(':').map(Number);return PROPS[n]={w:230,h:230,d(){shape(ell(0,-115,108,108,31),C.cream,8);for(let i=0;i<12;i++){const a=i/12*6.283;ink(curve([[Math.cos(a)*84,-115+Math.sin(a)*84],[Math.cos(a)*95,-115+Math.sin(a)*95]],0,0),i%3?5:9)}const a=(h%12+m/60)/12*6.283-1.571,b=m/60*6.283-1.571;ink(curve([[0,-115],[Math.cos(a)*50,-115+Math.sin(a)*50]],0,0),13);ink(curve([[0,-115],[Math.cos(b)*78,-115+Math.sin(b)*78]],0,0),8,C.tom);fill(ell(0,-115,9,9,0,0),C.ink)}}}
 return PROPS[n]={w:150,h:150,miss:1,d(){shape(ell(0,-75,70,70,5),C.pink,6);ctx.font='700 90px Ru';ctx.textAlign='center';ctx.fillStyle=C.ink;ctx.fillText('?',0,-42)}}}
window.getProp=prop;
const FB={h:700,w:380,head:[0,-520],draw(p){shape(blob([[0,-400],[-150,-300],[-160,-20],[160,-20],[150,-300]],1),C.blueL,7);shape(ell(0,-520,130,130,2),C.blue,7);for(const s of[-1,1]){fill(ell(s*45,-540,24,26,3),C.cream);fill(ell(s*45+p.lx*8,-540+p.ly*8,11,13,4),C.ink)}ink(ell(0,-470,30,8+p.mo.o*30,5),6)}};
const base=n=>n.split('#')[0],actor=n=>ACTORS[base(n)]||FB;
/* picture areas of things that can show something inside: [x0,y0,x1,y1] or oval */
const FRAME={tv:[-132,-225,72,-69],picture:[-113,-183,119,-37],mirror:[-77,-306,79,-92,1],phone:[-46,-200,46,-34],computer:[-125,-262,131,-114],window:[-105,-356,117,-42],newspaper:[-104,-108,-14,-38],book:[-56,-190,66,-60],door:[-58,-440,62,-10]};
/* ---- compile: split events into scenes with per-entity timelines ---- */
function compile(D){const segs=[];let S=null;const end=D.ev.find(e=>e.a==='endstory');
 const A=(w,t)=>S.act[w]||(S.act[w]={x:[[t,540]],y:[[t,0]],s:[[t,1]],vis:[[t,0]],mood:[[t,'neutral']],gest:[[t,'rest']],look:[[t,null]],hold:[[t,null]],mv:[],face:[[t,1]],sleep:[[t,0]],rot:[[t,0]]});
 const last=(k)=>k[k.length-1][1];
 const warp=(o,t,d,id,dir)=>{(o.warp=o.warp||[]).push({t,d,id,dir})};
 const tw=(k,t,d,v,e='io')=>{k.push([t,last(k),'h']);k.push([t+d,v,e])};
 const addP=(e,t,d)=>{if(S.pr[e.id]){const o=S.pr[e.id];o.vis.push([t,last(o.vis),'h'],[t+.12,0,'i']);S.pr[e.id+'~'+S.pn]=o;delete S.pr[e.id]}const base=e.on?S.pr[e.on]:null;const x=(e.at?SLOT[e.at]:base?last(base.x):540)+(e.dx||0);const P={id:e.id,p:[[t,e.p]],x:[[t,x]],y:[[t,0]],s0:e.s||1,vis:[[t-1e-3,0]],on:[[t,e.on||null]],air:[[t,e.y]],drop:[],n:S.pn++,tags:{}};
  if(d===0)P.vis.push([t,1]);else if(e.how==='drop'){P.vis.push([t,1,'h']);P.drop.push([t,d])}else if(e.how==='slide'){P.vis.push([t,1,'h']);P.x=[[t,x>540?1500:-420],[t+d,x,'o']]}else P.vis.push([t,0],[t+d,1,'b']);S.pr[e.id]=P};
 const scene=(e,t)=>{if(S)S.t1=t;S={t0:t,t1:1e9,set:e.set||'kitchen',color:e.color,act:{},pr:{},pn:0,time:[[t,e.time||'day']],wx:[[t,e.weather||'none']],scr:{},tilt:[[t,0]],kind:e.a==='cut'?(e.match?'match':e.wipe||'ink'):'',cam:[{t:-1,z:'wide'}],lab:[],th:[],fx:[],quake:[]};segs.push(S);
  for(const w in e.cast||{}){const a=A(w,t);a.x=[[t,SLOT[e.cast[w]]]];a.vis=[[t,1]];a.face=[[t,SLOT[e.cast[w]]>560?-1:1]]}for(const p of e.props||[])addP(p,t,0)};
 for(const e of D.ev){const t=e.t,d=e.d||.1,w=e.who;switch(e.a){
  case'scene':case'cut':scene(e,t);break;case'endstory':if(S)S.t1=t;break;
  case'enter':{const a=A(w,t),x=SLOT[e.at||'C'],L=(e.from||(x<540?'left':'right'))==='left',h=e.how||'walk';
   if(h==='walk'||h==='hop'||h==='slide'){a.y.push([t,0,'h']);a.x.push([t,L?-330:1410,'h'],[t+d,x,h==='slide'?'o':'l']);a.vis.push([t,1,'h']);a.face.push([t,L?1:-1]);if(h!=='slide')a.mv.push({k:h,t,d})}
   else if(h==='drop'){a.x.push([t,x,'h']);a.y.push([t,1300,'h'],[t+d*.8,0,'i']);a.vis.push([t,1,'h']);a.mv.push({k:'land',t:t+d*.8,d:.35})}
   else{a.y.push([t,0,'h']);a.x.push([t,x,'h']);a.vis.push([t,0,'h'],[t+d,1,'b'])}a.face.push([t+d+.01,x>560?-1:1]);break}
  case'exit':{const a=A(w,t),k=e.to||(last(a.x)<540?'left':'right');if(k==='poof'){a.vis.push([t,1,'h'],[t+.2,0,'i']);S.fx.push({f:'poof',on:w,t})}else if(k==='down'){tw(a.y,t,d,-1000,'i');a.vis.push([t+d,0,'h'])}else{tw(a.x,t,d,k==='left'?-360:1440,'l');a.face.push([t,k==='left'?-1:1]);a.mv.push({k:'walk',t,d});a.vis.push([t+d,0,'h'])}break}
  case'move':{const a=A(w,t),x=SLOT[e.at],f=x>last(a.x)?1:-1;a.face.push([t,f]);tw(a.x,t,d,x,'s');a.mv.push({k:'walk',t,d});a.face.push([t+d,x>700?-1:x<380?1:f]);break}
  case'screen':(S.scr[e.id]=S.scr[e.id]||[]).push([t,e.who?{who:e.who}:e.p?{p:e.p}:null]);break;
  case'into':if(w){const a=A(w,t);warp(a,t,d,e.into,1);a.vis.push([t+d,0,'h'])}else{const q=S.pr[e.id];if(q){warp(q,t,d,e.into,1);q.vis.push([t+d,0,'h'])}}if(e.stay)(S.scr[e.into]=S.scr[e.into]||[]).push([t+d,w?{who:w}:{p:last(S.pr[e.id].p)}]);break;
  case'outof':if(w){const a=A(w,t),x=SLOT[e.at||'C'];a.x.push([t,x,'h']);a.y.push([t,0,'h']);a.vis.push([t,1,'h']);a.face.push([t,x>560?-1:1]);warp(a,t,d,e.from,-1)}else{addP(e,t,0);const q=S.pr[e.id];q.vis=[[t-1e-3,0],[t,1,'h']];warp(q,t,d,e.from,-1)}if(S.scr[e.from]&&!e.keep)S.scr[e.from].push([t+.05,null]);break;
  case'fly':tw(A(w,t).y,t,d,e.y||0,'s');break;case'stretch':{const a=A(w,t);a.st=a.st||[[t,1]];tw(a.st,t,d,e.v||1,'e');break}
  case'flip':tw(S.tilt,t,d,e.v===false?0:Math.PI,'io');break;case'tilt':tw(S.tilt,t,d,(e.v||0)*Math.PI/180,'b');break;
  case'mood':A(w,t).mood.push([t,e.m]);break;
  case'gest':{const a=A(w,t);a.gest.push([t,e.g]);const r={wave:1.9,clap:2,shrug:1.7,point:2.6,raise:2.4}[e.g];if(r)a.gest.push([t+r,'rest',e.g]);break}
  case'look':A(w,t).look.push([t,e.at]);break;
  case'hold':A(w,t).hold.push([t,e.p||null]);break;
  case'sleep':{const a=A(w,t);tw(a.sleep,t,.4,1);break}case'wake':{const a=A(w,t);tw(a.sleep,t,.15,0);tw(a.rot,t,.3,0,'b');a.mv.push({k:'jump',t,d:.4});break}
  case'fall':case'faint':{const a=A(w,t);tw(a.rot,t,e.a==='fall'?.4:.65,(last(a.x)<541?1:-1)*1.45,'i');if(e.a==='faint')tw(a.sleep,t,.5,1);else{a.rot.push([t+1.5,last(a.rot),'h'],[t+1.95,0,'b'])}a.mv.push({k:'land',t:t+(e.a==='fall'?.4:.65),d:.3});break}
  case'grow':tw(A(w,t).s,t,d,last(A(w,t).s)*1.55,'e');break;case'shrink':tw(A(w,t).s,t,d,last(A(w,t).s)*.5,'b');break;
  case'eat':{const a=A(w,t);a.mv.push({k:'eat',t,d});a.hold.push([t+d*.96,null]);break}
  case'jump':case'shake':case'nod':case'no':case'spin':case'drink':case'rumble':case'laugh':case'cry':case'dance':case'walkinplace':A(w,t).mv.push({k:e.a,t,d:e.a==='cry'?2.2:e.a==='laugh'?1.5:e.a==='dance'?2.4:d});break;
  case'prop':addP(e,t,d);break;
  case'unprop':{const p=S.pr[e.id];if(p){p.vis.push([t,1,'h'],[t+.2,0,'i']);if(e.how==='poof')S.fx.push({f:'poof',on:e.id,t})}break}
  case'swap':{const p=S.pr[e.id];if(p){p.p.push([t+.08,e.p]);p.drop.push([t,.3,'sq'])}break}
  case'moveprop':{const p=S.pr[e.id];if(p){if(e.at||e.dx!=null)tw(p.x,t,d,(e.at?SLOT[e.at]:last(p.x))+(e.dx||0));if(e.on)p.on.push([t+d*.5,e.on]);else if(e.at)p.on.push([t+d*.5,null]);if(e.y!=null)p.air.push([t+d*.5,e.y])}break}
  case'label':S.lab.push({t,end:e.end||t+2.5,text:e.text||'',on:e.on,n:S.lab.length});break;
  case'think':S.th.push({t,end:e.end||t+2.5,p:e.p,who:w});break;
  case'cam':S.cam.push({t,on:e.on,z:e.z||'wide',slow:e.slow});break;
  case'fx':S.fx.push({f:e.f,on:e.on,t});break;case'time':S.time.push([t,e.v]);break;case'weather':S.wx.push([t,e.v]);break;case'quake':S.quake.push(t);break}}
 return{segs,end:end?end.t:D.dur,cards:D.ev.filter(e=>e.a==='card'),steps:D.ev.filter(e=>e.a==='step')}}
const at=(k,t)=>{let v=k[0];for(const q of k){if(q[0]<=t)v=q;else break}return v};
const kfv=(k,t)=>k.length===1?k[0][1]:kf(t,k);
let cur=null; // current data
const speaking=t=>{for(const l of cur.all||cur.lines)if(t>=l.s-.05&&t<l.e+.05)return l;return null};
const MO={o:0,w:.5,r:0};
function mouthAt(code,t,who){for(const l of cur.all||cur.lines)if(l.who===code&&(!l.as||!who||l.as===who)&&(l.as||!who||!who.includes('#'))&&t>=l.s&&t<l.e+.15){const n=l.m.length/3,i=(t-l.s)*20,a=Math.min(n-1,Math.floor(i)),b=Math.min(n-1,a+1),u=i-Math.floor(i);const g=o=>lerp(+l.m[o*n+a],+l.m[o*n+b],u)/9;return{o:Math.min(1,g(0)*1.15),w:g(1),r:g(2)}}return MO}
const codeOf=ID;
function propTop(S,id,t,dep=0){const p=S.pr[id];if(!p||dep>3)return 1180;const q=prop(at(p.p,t)[1]);const b=propBase(S,p,t,dep+1);return b+(q.top!=null?q.top:-q.h*.96)*p.s0}
function propBase(S,p,t,dep=0){const fl=S.floor;const on=at(p.on,t)[1];if(on&&S.pr[on])return propTop(S,on,t,dep);const a=at(p.air,t)[1];if(a==='air')return fl-560+Math.sin(t*2+p.n)*8;if(typeof a==='number')return fl-a;return fl+(p.small?34:0)}
function aim(S,id,t){const r=propState(S,id,t,1);if(r){const f=FRAME[r.n];return f?[r.x+(f[0]+f[2])/2*r.s,r.y+(f[1]+f[3])/2*r.s]:[r.x,r.y-r.q.h*.55*r.s]}if(S.act[id]){const a=actorState(S,id,t,1);return[a.x+a.face*60*a.s,a.y-a.q.h*.42*a.s]}return[540,700]}
function warped(S,o,t,x,y,s){for(const w of o.warp||[]){const u=(t-w.t)/w.d;if(u<0||u>1)continue;const k=w.dir>0?EZ.i(u):1-EZ.b(u),[ax,ay]=aim(S,w.id,t);const z=lerp(1,.04,cl(k,-.3,1));return[lerp(x,ax,k),lerp(y,ay,k)-Math.sin(u*3.14)*90,s*z,Math.sin(u*3.14)*(w.dir>0?2.2:-.9)]}return[x,y,s,0]}
function propState(S,id,t,raw){const p=S.pr[id];if(!p)return null;const n=at(p.p,t)[1],q=prop(n);let x=kfv(p.x,t);const on=at(p.on,t)[1];let y=propBase(S,p,t),sx=1,sy=1;for(const [t0,d,k] of p.drop){const u=t-t0;if(k==='sq'){if(u>=0&&u<d){const z=Math.sin(u/d*3.14)*.25;sx+=z;sy-=z}}else if(u>=0&&u<d)y-=(1-EZ.i(u/d))*1100;else if(u>=d&&u<d+.3){const z=Math.sin((u-d)/.3*3.14)*.22;sx+=z;sy-=z}}let s=p.s0*kfv(p.vis,t),rot=0;if(p.warp&&!raw)[x,y,s,rot]=warped(S,p,t,x,y,s);return{p,q,n,x,y,s,sx,sy,on,rot,id}}
function actorState(S,w,t,raw){const a=S.act[w];if(!a)return null;const q=actor(w),vis=kfv(a.vis,t);let x=kfv(a.x,t),y=S.floor-kfv(a.y,t),s=kfv(a.s,t),face=at(a.face,t)[1],rot=kfv(a.rot,t),sx=1,sy=1,wk=0,eatK=null,rum=0,tear=0,sweat=0,forceG=null,laugh=0;
 let front=null;for(const id in S.pr){const r=propState(S,id,t,raw);if(r&&r.s>.5&&!r.on&&Math.abs(r.x-x)<95){if(BEHIND.has(r.n)){y-=r.n==='table'||r.n==='stove'?6:60;front=id}else if(ONTOP.has(r.n))y-=(r.q.top?-r.q.top:200)*.62}}
 for(const m of a.mv){const u=(t-m.t)/m.d;if(u<0||u>1)continue;const b=Math.sin(u*3.1416);switch(m.k){
  case'walk':wk=Math.min(1,b*3);break;case'walkinplace':wk=Math.min(1,b*3);break;case'hop':y-=Math.abs(Math.sin(u*6.283))*120;break;case'jump':y-=b*130;sy+=b*.06-(u<.12||u>.9?.1:0);break;case'land':sy-=b*.16;sx+=b*.12;break;
  case'shake':x+=Math.sin(t*62)*11*(1-u);break;case'nod':sy-=Math.max(0,Math.sin(u*12.566))*.05;rot+=face*Math.max(0,Math.sin(u*12.566))*.05;break;case'no':rot+=Math.sin(u*18.85)*.05;x+=Math.sin(u*18.85)*9;break;
  case'spin':sx*=Math.cos(u*6.283*2);break;case'eat':forceG='eat';eatK=Math.max(0,(u-.25)/.7);break;case'drink':forceG='eat';break;case'rumble':rum=b;break;
  case'laugh':sy+=Math.sin(t*26)*.022;rot-=face*.04*b;laugh=b;break;case'cry':tear=b;x+=Math.sin(t*30)*3*b;break;case'dance':rot+=Math.sin(t*8)*.09;y-=Math.abs(Math.sin(t*8))*26;forceG='raise';break}}
 if(a.st){const k=kfv(a.st,t);sy*=k;sx*=1/Math.sqrt(k)}if(a.warp&&!raw){let r=0;[x,y,s,r]=warped(S,a,t,x,y,s);rot+=r}return{w,a,q,vis,x,y,s,face,rot,sx,sy,wk,eatK,rum,tear,forceG,laugh,front,hx:x+face*q.head[0]*s*vis,hy:y+q.head[1]*s*vis*sy}}
const mixM=(a,b,k)=>{const o={};for(const n in b)o[n]=lerp(a[n],b[n],k);return o};
function gaze(S,st,t,sp){let g=at(st.a.look,t)[1];let tx=null,ty=null;if(!g){const w=sp&&(sp.as||sp.who);if(w&&w!==st.w&&S.act[w]){const o=actorState(S,w,t);if(o.vis>.3){tx=o.hx;ty=o.hy}}else if(w===st.w||!sp){for(const o in S.act)if(o!==st.w){const q=actorState(S,o,t);if(q.vis>.3&&q.x>-100&&q.x<1180){tx=q.hx;ty=q.hy;break}}}}
 else if(g==='cam')return[0,.05];else if(g==='left')return[-.95,0];else if(g==='right')return[.95,0];else if(g==='up')return[.1,-.9];else if(g==='down')return[.1,.95];
 else if(S.act[g]){const o=actorState(S,g,t);tx=o.hx;ty=o.hy}else if(S.pr[g]){const r=propState(S,g,t);tx=r.x;ty=r.y-r.q.h*.5*r.s}
 if(tx==null)return[0,0];const dx=tx-st.hx,dy=ty-st.hy,l=Math.hypot(dx,dy)||1;return[cl(dx/l*.95,-1,1),cl(dy/l*1.1,-1,1)]}
function drawActor(S,st,t,sp){if(st.vis<=.02)return;const a=st.a,q=st.q;const mi=at(a.mood,t);let pm='neutral';for(const m of a.mood){if(m[0]<mi[0])pm=m[1]}const k=cl((t-mi[0])/.2),m=mixM(MOODS[pm]||MOODS.neutral,MOODS[mi[1]]||MOODS.neutral,EZ.o(k));if(st.tear)m.tear=Math.max(m.tear,st.tear);
 const [lx,ly]=gaze(S,st,t,sp);const hold=at(a.hold,t)[1];if(hold)prop(hold);const gi=at(a.gest,t);let g1=gi[1],g0='rest';for(const g of a.gest){if(g[0]<gi[0])g0=g[1]}const df=hold?'hold':'rest';if(g1==='rest')g1=df;if(g0==='rest')g0=df;if(st.forceG){g1=st.forceG;g0=df}
 const code=codeOf[base(st.w)];let mo=mouthAt(code,t,st.w);if(st.laugh>.1)mo={o:.5+.4*Math.abs(Math.sin(t*15)),w:.8,r:0};if(st.eatK!=null)mo={o:.15+.5*Math.abs(Math.sin(t*14)),w:.5,r:0};
 const mv=st.forceG&&a.mv.filter(v=>t>=v.t).pop();
 const p={...POSE0,m,mood:mi[1],mo,lx:lx*st.face,ly,g0,g1,gk:EZ.b(cl((t-(st.forceG&&mv?mv.t:gi[0]))/.25)),hold,eatK:st.eatK,walk:t*9.5,wk:st.wk,rumble:st.rum,sleep:kfv(a.sleep,t),face:st.face};
 G(()=>{ctx.translate(st.x,st.y);ctx.globalAlpha=1;fill(ell(0,4,q.w*.36*st.s*st.vis,13,7,.2),'rgba(27,33,56,.18)');ctx.rotate(st.rot);const z=st.s*st.vis;ctx.scale(z*st.face*st.sx,z*st.sy);q.draw(p)})}
function inFrame(S,r,t){const L=S.scr[r.id];if(!L)return;const c=at(L,t);if(c[0]>t||!c[1])return;const f=FRAME[r.n]||[-r.q.w*.3,-r.q.h*.75,r.q.w*.3,-r.q.h*.2],w=f[2]-f[0],h=f[3]-f[1],cx=(f[0]+f[2])/2;G(()=>{const P=f[4]?ell(cx,(f[1]+f[3])/2,w/2,h/2,9,.3):rr(f[0],f[1],w,h,8);ctx.clip(P);fill(P,c[1].who?C.yel:'#BFE0E6');const k=EZ.b(cl((t-c[0])/.25));
 if(c[1].p){const q=prop(c[1].p),z=Math.min(w*.86/q.w,h*.86/q.h)*k;ctx.translate(cx,f[3]-h*.07);ctx.scale(z,z);q.d({})}
 else{const q=actor(c[1].who),top=-q.head[1]+q.h*.3,z=Math.min(h*.96/(top-q.h*.42),w*1.1/(q.w*.9));ctx.translate(cx-q.head[0]*z,f[3]+q.h*.42*z+(1-k)*h);ctx.scale(z,z);const md=S.act[c[1].who]?at(S.act[c[1].who].mood,t)[1]:'happy';q.draw({...POSE0,m:MOODS[md]||MOODS.happy,mood:md,mo:mouthAt(codeOf[base(c[1].who)],t),g1:'rest',walk:0})}})}
function drawProp(r,t,S){if(!r||r.s<=.02)return;G(()=>{ctx.translate(r.x,r.y);if(r.rot)ctx.rotate(r.rot);ctx.scale(r.s*r.sx,r.s*r.sy);if(r.p.small&&!r.on){ctx.globalAlpha=1}r.q.d({moving:r.p.x.length>1&&t<r.p.x[r.p.x.length-1][0]+.05&&t>r.p.x[0][0],open:0});if(S)inFrame(S,r,t)})}
function anchor(S,id,t,top){const a=S.act[id]?actorState(S,id,t):null;if(a)return top?[a.hx,a.hy-a.q.h*.27*a.s]:[a.hx,a.hy];const r=propState(S,id,t);if(r)return[r.x,r.y-r.q.h*r.s*(top?1:.5)];return null}
/* ---- camera ---- */
function camOf(S,c,t){if(!c.on||c.z==='wide')return{x:540,y:728,z:1.1};const a=S.act[c.on]?actorState(S,c.on,t):null;if(a){const k=cl(560/(a.q.h*a.s),.55,2.5),z={mid:1.42,close:2.0,xclose:2.85}[c.z]*Math.pow(k,.8);const o={mid:.3,close:.12,xclose:.03}[c.z]*a.q.h*a.s;return{x:a.hx,y:a.hy+o,z:Math.min(5,z)}}
 const r=propState(S,c.on,t);if(r){const m=Math.max(r.q.w,r.q.h*.9)*Math.max(.3,r.p.s0),z=cl({mid:430,close:640,xclose:880}[c.z]/m,1,4.4);return{x:r.x,y:r.y-r.q.h*r.p.s0*.5,z}}return{x:540,y:728,z:1.1}}
function camera(S,t){let i=0;S.cam.forEach((c,j)=>{if(c.t<=t)i=j});const c=S.cam[i];let v=camOf(S,c,t);if(c.slow){const p=camOf(S,S.cam[Math.max(0,i-1)],t),k=EZ.s(cl((t-c.t)/1.3));v={x:lerp(p.x,v.x,k),y:lerp(p.y,v.y,k),z:lerp(p.z,v.z,k)}}else if(c.t>=0&&c.z!=='wide'){v.z*=1+.06*(1-EZ.o(cl((t-c.t)/.22)))}
 v.z*=1+.012*Math.min(4,t-Math.max(S.t0,c.t));const hw=540/v.z,hh=VH/2/v.z;v.x=cl(v.x,-400+hw,1480-hw);v.y=cl(v.y,Math.min(-240+hh,620),Math.max(1470-hh,560));v.sx=v.sy=0;for(const q of S.quake){const u=(t-q)/.5;if(u>=0&&u<1){v.sx+=Math.sin(t*71)*22*(1-u);v.sy+=Math.cos(t*83)*22*(1-u)}}return v}
/* ---- effects ---- */
function drawFx(S,f,t){const u=t-f.t;if(u<0||u>2.4)return;const p=anchor(S,f.on,t,f.f==='question'||f.f==='exclaim'||f.f==='zzz'||f.f==='stars');if(!p)return;const isA=!!S.act[f.on];G(()=>{ctx.translate(p[0],p[1]);const n=f.f;
 if(n==='hearts')for(let i=0;i<6;i++){const v=u-i*.14;if(v>0&&v<1.7){const s=Math.min(1,v*5)*(.4+hash(i,4)*.5)*cl((1.7-v)*3);heartAt(((i*2)%5-2)*70+Math.sin(v*3+i)*18,-110-v*150,s,i%2?C.pink:C.tom,Math.sin(v*3+i)*.2)}}
 else if(n==='splash'){if(u<.9)for(let i=0;i<14;i++){const vx=(hash(i,21)-.5)*620,vy=-420-hash(i,22)*460,x=vx*u,y=vy*u+1350*u*u;shape(ell(x,y,9+hash(i,23)*9,12+hash(i,23)*9,0,0),C.aqua,4,1,-1)}}
 else if(n==='stars')for(let i=0;i<5;i++){const a=t*4+i*1.257,k=cl(u*4)*cl((2-u)*3);star(Math.cos(a)*130,-30+Math.sin(a)*36,30*k,C.yel)}
 else if(n==='confetti'){if(u<2.2)for(let i=0;i<26;i++){const vx=(hash(i,31)-.5)*900,vy=-500-hash(i,32)*500,x=vx*u*.8,y=vy*u+620*u*u;G(()=>{ctx.translate(x,y);ctx.rotate(u*6+i);ctx.globalAlpha=cl((2.2-u)*2);fill(rr(-13,-7,26,14,2),[C.tom,C.yel,C.tealL,C.pink,C.cream][i%5])})}}
 else if(n==='sweat'){for(let i=0;i<3;i++){const v=(u+i*.3)%.9;if(u<1.8)G(()=>{ctx.translate((i-1)*120+(i<1?-40:40),-100+v*130);ctx.globalAlpha=cl(v*6)*cl((.9-v)*4);shape(blob([[0,-24],[-14,6],[0,18],[14,6]],38,.5),C.aqua,4)})}}
 else if(n==='anger'){const k=popIn(u,0,1.7);for(let i=0;i<4;i++)G(()=>{ctx.translate(150,-150);ctx.rotate(i*1.571+.2);ctx.scale(k,k);ink(curve([[12,34],[16,16],[34,12]],i,.8),12,C.tom)});for(const s of[-1,1])for(let i=0;i<2;i++){const v=(u*1.4+i*.5)%1;G(()=>{ctx.globalAlpha=1-v;shape(ell(s*(150+v*90),-60-v*30,16+v*26,14+v*22,i,0),C.cream,4)})}}
 else if(n==='question'||n==='exclaim'){const k=popIn(u,0,1.9);G(()=>{ctx.translate(110,-50+Math.sin(t*4)*6);ctx.rotate(.12);ctx.scale(k,k);ctx.font='400 170px Dela';ctx.textAlign='center';ctx.lineJoin='round';ctx.strokeStyle=C.ink;ctx.lineWidth=26;ctx.strokeText(n==='question'?'?':'!',0,0);ctx.fillStyle=n==='question'?C.yel:C.tom;ctx.fillText(n==='question'?'?':'!',0,0)})}
 else if(n==='zzz')for(let i=0;i<3;i++){const v=(u*.5+i/3)%1;G(()=>{ctx.globalAlpha=Math.sin(v*3.14)*cl((2.4-u)*3);ctx.translate(80+v*90,-20-v*170);ctx.rotate(.2);ctx.font=`800 ${46+v*40}px Sh`;ctx.lineWidth=10;ctx.strokeStyle=C.ink;ctx.strokeText('хр',0,0);ctx.fillStyle=C.cream;ctx.fillText('хр',0,0)})}
 else if(n==='notes')for(let i=0;i<4;i++){const v=(u*.6+i*.25)%1;G(()=>{ctx.globalAlpha=Math.sin(v*3.14);ctx.translate((i%2?1:-1)*(90+i*24),-60-v*190);ctx.rotate(Math.sin(v*6)*.2);fill(ell(0,0,18,14,i),C.ink);ink(curve([[15,0],[15,-58],[36,-46]],i,.4),8)})}
 else if(n==='poof'||n==='dust'){if(u<.55)for(let i=0;i<9;i++){const a=i/9*6.283,r=60+EZ.o(u/.55)*(n==='dust'?170:210);G(()=>{ctx.globalAlpha=1-u/.55;ctx.translate(Math.cos(a)*r,(n==='dust'?200:0)+Math.sin(a)*r*(n==='dust'?.25:.8));shape(ell(0,0,44,38,i),C.cream,5)})}}
 else if(n==='sparkle')for(let i=0;i<7;i++){const v=u*1.2-i*.12;if(v>0&&v<.7)star((hash(i,41)-.5)*330,(hash(i,42)-.5)*300,46*Math.sin(v/.7*3.14),'#FFFFFF')}
 else if(n==='snow'||n==='rain'){} })}
const heartAt=(x,y,s,c,r)=>G(()=>{ctx.translate(x,y);ctx.rotate(r);ctx.scale(s,s);shape(blob([[0,-18],[-26,-44],[-56,-24],[-46,14],[0,54],[46,14],[56,-24],[26,-44]],160),c,6)});
const star=(x,y,r,c)=>{if(r<=0)return;G(()=>{ctx.translate(x,y);ctx.scale(r/60,r/60);shape(poly([[0,-60],[13,-13],[60,0],[13,13],[0,60],[-13,13],[-60,0],[-13,-13]],1,0),c,7,2,-2)})};
const OUT=new Set([...(window.PACK&&PACK.outdoor||[]),'plaza','patio','piazza','vicolo','balcony','street_es','street_it','street','park','busstopset','station','dacha','forest','beach','market']);
function weather(w,t){if(w==='snow'){ctx.fillStyle='#fff';for(let i=0;i<60;i++){const u=(t*(.09+hash(i,1)*.1)+hash(i,2))%1,x=(hash(i,3)*1180+Math.sin(t*.9+i)*34)%1180-50;ctx.beginPath();ctx.arc(x,u*1480-40,4+hash(i,4)*7,0,7);ctx.fill()}}else if(w==='rain'){ctx.strokeStyle='rgba(225,240,245,.8)';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();for(let i=0;i<60;i++){const u=(t*(1.3+hash(i,1)*.6)+hash(i,2))%1,x=hash(i,3)*1250-40-u*60,y=u*1560-80;ctx.moveTo(x,y);ctx.lineTo(x-9,y+54)}ctx.stroke()}}
/* ---- background cache ---- */
const BG=new Map();const BX0=-460,BY0=-300,BWW=2000,BHH=1800,BZ=.8;
function bgOf(S,o){const key=S.set+'|'+o.time+'|'+o.weather+'|'+(S.color||'');let c=BG.get(key);if(c)return c;while(BG.size>2)BG.delete(BG.keys().next().value);c=document.createElement('canvas');c.width=BWW*BZ;c.height=BHH*BZ;const keep=ctx,bf=BF,tt=T;ctx=c.getContext('2d');BF=0;T=0;ctx.scale(BZ,BZ);ctx.translate(-BX0,-BY0);ctx.fillStyle=C.wall;ctx.fillRect(BX0,BY0,BWW,BHH);const q=SETS[(window.PACK&&PACK.sets||{})[S.set]||S.set];if(q)try{q.bg({...o,color:S.color})}catch(e){console.warn('set',S.set,e)}ctx=keep;BF=bf;T=tt;BG.set(key,c);return c}
/* ---- one story frame (1080×1400 area) ---- */
function drawStory(t){let S=cur.c.segs[0];for(const s of cur.c.segs)if(t>=s.t0)S=s;const q=SETS[(window.PACK&&PACK.sets||{})[S.set]||S.set]||{};S.floor=q.floor||1180;const OLD=['street','park','busstopset','station','dacha','forest','beach','market'],rn=(window.PACK&&PACK.sets||{})[S.set]||S.set,tm=at(S.time,t)[1],o={time:tm==='morning'&&OLD.includes(rn)?'day':tm,weather:at(S.wx,t)[1],color:S.color};const sp=speaking(t);
 for(const id in S.pr){const p=S.pr[id],a=prop(at(p.p,t)[1]);p.small=a.w*p.s0<260&&a.h*p.s0<270}
 const v=camera(S,t),tl=kfv(S.tilt,t);const tr=()=>{ctx.translate(W/2+v.sx,VH/2+v.sy);if(tl)ctx.rotate(tl);ctx.scale(v.z,v.z);ctx.translate(-v.x,-v.y)};const out=q.out!=null?!!q.out:OUT.has(rn);
 if(tl){ctx.fillStyle=out?'#8FC7D6':C.wall2;ctx.fillRect(-50,-50,W+100,VH+100)}G(()=>{tr();ctx.drawImage(bgOf(S,o),BX0,BY0,BWW,BHH);if(q.live)G(()=>q.live(o));
  const st=Object.keys(S.act).map(w=>actorState(S,w,t)),big=[],small=[],air=[],on={},fronts=new Set(st.filter(s=>s.front&&s.vis>.05).map(s=>s.front));
  for(const id in S.pr){const r=propState(S,id,t);if(r.on&&S.pr[r.on])(on[r.on]=on[r.on]||[]).push([id,r]);else if(at(r.p.air,t)[1]!=null&&at(r.p.air,t)[1]!=='floor')(r.n==='umbrella'?big:air).push([id,r]);else(r.p.small?small:big).push([id,r])}
  const tree=(id,r)=>{drawProp(r,t,S);for(const [i2,r2] of on[id]||[])tree(i2,r2)};
  for(const [id,r] of big)if(!fronts.has(id))tree(id,r);
  st.sort((a,b)=>(a.front?0:1)-(b.front?0:1)||a.y-b.y||(sp&&CODE[sp.who]===a.w?1:0)-(sp&&CODE[sp.who]===b.w?1:0));
  for(const s of st)if(s.front)drawActor(S,s,t,sp);for(const [id,r] of big)if(fronts.has(id))tree(id,r);for(const s of st)if(!s.front)drawActor(S,s,t,sp);
  for(const [id,r] of small)tree(id,r);if(q.front)G(()=>q.front(o));for(const [id,r] of air)tree(id,r);for(const f of S.fx)drawFx(S,f,t)});
 if(out)weather(o.weather,t);
 if(o.time==='night'&&!out&&S.set!=='paper'&&!q.lit){const L=q.lamp;ctx.globalCompositeOperation='multiply';if(L){const cone=new Path2D();cone.moveTo(L[0]-82,L[1]+20);cone.lineTo(L[0]+82,L[1]+20);cone.lineTo(L[0]+1000,L[1]+1700);cone.lineTo(L[0]-1000,L[1]+1700);cone.closePath();G(()=>{tr();const a=new Path2D();a.rect(-3000,-3000,7000,7000);a.addPath(cone);ctx.clip(a,'evenodd');ctx.fillStyle='#6674B4';ctx.fillRect(-3000,-3000,7000,7000)});G(()=>{tr();ctx.clip(cone);ctx.fillStyle='#F3D9A6';ctx.fillRect(-2000,-600,5000,3000)})}else{ctx.fillStyle='#7C89C6';ctx.fillRect(-50,-50,W+100,VH+100)}ctx.globalCompositeOperation='source-over'}
 else if(o.time==='night'&&out){ctx.globalCompositeOperation='multiply';ctx.fillStyle='#A9B2DC';ctx.fillRect(-50,-50,W+100,VH+100);ctx.globalCompositeOperation='source-over'}
 const ct=Math.cos(tl),si=Math.sin(tl),scr=(x,y)=>{const a=(x-v.x)*v.z,b=(y-v.y)*v.z;return[W/2+v.sx+a*ct-b*si,VH/2+v.sy+a*si+b*ct]};
 for(const h of S.th){if(t<h.t||t>h.end)continue;const a=actorState(S,h.who,t);if(!a||a.vis<.3)continue;const k=popIn(t,h.t,h.end-.15),n=h.p.length,bw=90+n*105,[hx,hy]=scr(a.hx,a.hy-a.q.h*a.s*.2);const right=a.x<600,cx=cl(hx+(right?1:-1)*(bw*.55+70),bw+54,W-bw-54),cy=cl(hy-190,170,900);
  for(const [u,r] of[[.35,15],[.62,24]]){G(()=>{ctx.translate(lerp(hx,cx,u),lerp(hy-20,cy+90,u));ctx.scale(k,k);shape(ell(0,0,r,r*.85,r),C.cream,5)})}
  G(()=>{ctx.translate(cx,cy);ctx.scale(k,k);const pts=[];for(let i=0;i<11;i++){const u=i/11*6.283;pts.push([Math.cos(u)*bw*(i%2?1.06:.97),Math.sin(u)*130*(i%2?1.02:.9)])}shape(blob(pts,230,1.6),C.cream,6);h.p.forEach((m,i)=>{const r=prop(m),z=Math.min(170/r.w,170/r.h);G(()=>{ctx.translate((i-(n-1)/2)*200*(n>2?.86:1),r.h*z/2);ctx.scale(z,z);r.d({})})})})}
 const used=[];for(const l of S.lab){if(t<l.t||t>l.end)continue;const p=anchor(S,l.on,t,true);if(!p)continue;let [x,y]=scr(p[0],p[1]);const px=66,wd=l.text.length*px*.3+50;x=cl(x,wd+16,W-wd-16);y=cl(y-58,90,VH-110);for(let i=0;i<6&&used.some(u=>Math.abs(u[0]-x)<u[2]+wd&&Math.abs(u[1]-y)<96);i++)y+=(y>300?-100:100);used.push([x,y,wd]);label(l.text,x,y,popIn(t,l.t,l.end-.15),l.n%2?.05:-.05,l.n%2?C.cream:C.yel,px)}
 if(S!==cur.c.segs[0]&&S.kind==='ink'&&t-S.t0<.3){const k=(t-S.t0)/.3;ctx.fillStyle=C.ink;G(()=>{ctx.translate(-W*1.2*EZ.io(k),0);ctx.fillRect(-60,-20,W+120,VH+40)})}
 for(const q of cur.c.segs){if(!q.kind||q.kind==='ink'||q.kind==='match'||q===cur.c.segs[0])continue;const u=(t-q.t0+.3)/.6;if(u<0||u>1)continue;const r=prop(q.kind),z=Math.max(2300/r.w,2500/r.h);G(()=>{ctx.translate(lerp(W+r.w*z*.5+60,-r.w*z*.5-60,EZ.s(u)),VH/2+r.h*z*.5);ctx.rotate(Math.sin(u*3.14)*.06);ctx.scale(z,z);r.d({})})}}

/* ---- a word's picture ---- */
const BURST=[['#FFD257','#F9C440'],['#BDE3DB','#A6D8CE'],['#F2A08C','#EE8F79'],['#C3CFDC','#B0C0D1'],['#D3E566','#C5DA4E']];
function drawPic(p,t,n){const c=BURST[n%5],q=prop(p),y=VH*.60;ctx.fillStyle=c[0];ctx.fillRect(-20,-20,W+40,VH+40);G(()=>{ctx.translate(540,y-120);ctx.rotate(t*.12);ctx.fillStyle=c[1];for(let i=0;i<12;i++){ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,1600,i*.5236,i*.5236+.2618);ctx.fill()}});
 const z=Math.min(600/q.w,560/q.h,3.4),k=popIn(t,.02);G(()=>{ctx.translate(540,y+190);fill(ell(0,6,q.w*z*.42*k,26,7,.2),'rgba(27,33,56,.16)');ctx.rotate(Math.sin(t*2.2)*.03);ctx.scale(z*k,z*k);q.d({})})}
/* ---- public ---- */
let cur0=null;
window.TOON={
 compile(D){D.c=compile(D);return D},
 /* o: {pic:propId, picT:seconds since the picture came, n:number for the colour} */
 draw(g,D,t,vw,vh,o){ctx=g;if(!SPK)mkSpeck();const k=g.canvas.width/W;VH=g.canvas.height/k;T=t;BF=Math.floor(t*8)+3;g.setTransform(k,0,0,k,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
  try{if(o&&o.pic){T=o.picT;drawPic(o.pic,o.picT,o.n||0)}else{cur=D;if(!D.c)D.c=compile(D);G(()=>drawStory(Math.max(0,t)))}}catch(e){if(!D.err){D.err=1;console.error('frame',D.a||'',t,e)}g.setTransform(1,0,0,1,0,0)}},
 /* small pictures for the picture check */
 icon(g,p){ctx=g;if(!SPK)mkSpeck();const s=g.canvas.width,q=prop(p),z=Math.min(s*.78/q.w,s*.78/q.h);T=1;BF=3;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,s,s);G(()=>{ctx.translate(s/2,s/2+q.h*z/2);ctx.scale(z,z);q.d({})});return !!PROPS[p]},
 face(g,a,m='happy'){ctx=g;if(!SPK)mkSpeck();const s=g.canvas.width,q=actor(a),z=s/(q.w*.86);T=1;BF=3;g.setTransform(1,0,0,1,0,0);G(()=>{ctx.translate(s/2-q.head[0]*z,s*.56-q.head[1]*z);ctx.scale(z,z);q.draw({...POSE0,m:MOODS[m],mood:m})})},
 dropBackgrounds(){BG.clear()}};
})();
