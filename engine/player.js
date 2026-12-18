/* Live episode player: plays eps/<id>.json + .mp3 by drawing every frame on the canvas. */
(()=>{
const SLOT={LL:90,L:250,CL:400,C:540,CR:680,R:830,RR:990,OFFL:-330,OFFR:1410};
const CODE={B:'boris',F:'ryba',M:'mysh',S:'sharik',G:'gosha',K:'misha',A:'anya',D:'dima',V:'mama',P:'papa',Z:'baba',E:'ded',R:'vrach',Q:'prodavets'};
const NAMES={B:['Бори́с','#8299B8'],F:['Ры́ба','#F0664C'],M:['Мышь','#D9C3A5'],S:['Ша́рик','#D9A066'],G:['Го́ша','#7CC18A'],K:['Ми́ша','#C08A5A'],A:['А́ня','#F2A08C'],D:['Ди́ма','#EFB23C'],V:['Ма́ма','#F2A08C'],P:['Па́па','#A9CDB4'],Z:['Ба́бушка','#F2A08C'],E:['Де́душка','#C3CFDC'],R:['Врач','#E9EEF0'],Q:['Продаве́ц','#A9CDB4']};
const COL={red:'#E8492F',blue:'#4F79B8',green:'#2F8F62',yellow:'#FFD257',black:'#1B2138',white:'#FBF0D9',orange:'#EF8A2C',pink:'#F2A08C',brown:'#9C4F2A',grey:'#9AA3AE'};
const BEHIND=new Set(['table','bathtub','bed','box','stove','car','taxi','boat','basket']),ONTOP=new Set(['sofa','chair','bench']);
/* ---- special props: num: clock: color: word: ---- */
function prop(n){if(!n)return null;if(PROPS[n])return PROPS[n];const [k,v]=[n.slice(0,n.indexOf(':')),n.slice(n.indexOf(':')+1)];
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
   if(h==='walk'||h==='hop'||h==='slide'){a.x.push([t,L?-330:1410,'h'],[t+d,x,h==='slide'?'o':'l']);a.vis.push([t,1,'h']);a.face.push([t,L?1:-1]);if(h!=='slide')a.mv.push({k:h,t,d})}
   else if(h==='drop'){a.x.push([t,x,'h']);a.y.push([t,1300,'h'],[t+d*.8,0,'i']);a.vis.push([t,1,'h']);a.mv.push({k:'land',t:t+d*.8,d:.35})}
   else{a.x.push([t,x,'h']);a.vis.push([t,0,'h'],[t+d,1,'b'])}a.face.push([t+d+.01,x>560?-1:1]);break}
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
const speaking=t=>{for(const l of cur.lines)if(t>=l.s-.05&&t<l.e+.05)return l;return null};
const MO={o:0,w:.5,r:0};
function mouthAt(code,t,who){for(const l of cur.lines)if(l.sp===code&&(!l.as||!who||l.as===who)&&(l.as||!who||!who.includes('#'))&&t>=l.t0&&t<l.e+.15){const n=l.m.length/3,i=(t-l.t0)*20,a=Math.min(n-1,Math.floor(i)),b=Math.min(n-1,a+1),u=i-Math.floor(i);const g=o=>lerp(+l.m[o*n+a],+l.m[o*n+b],u)/9;return{o:Math.min(1,g(0)*1.15),w:g(1),r:g(2)}}return MO}
const codeOf={};for(const c in CODE)codeOf[CODE[c]]=c;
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
function gaze(S,st,t,sp){let g=at(st.a.look,t)[1];let tx=null,ty=null;if(!g){const w=sp&&(sp.as||CODE[sp.sp]);if(w&&w!==st.w&&S.act[w]){const o=actorState(S,w,t);if(o.vis>.3){tx=o.hx;ty=o.hy}}else if(w===st.w||!sp){for(const o in S.act)if(o!==st.w){const q=actorState(S,o,t);if(q.vis>.3&&q.x>-100&&q.x<1180){tx=q.hx;ty=q.hy;break}}}}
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
 v.z*=1+.012*Math.min(4,t-Math.max(S.t0,c.t));const hw=540/v.z,hh=700/v.z;v.x=cl(v.x,-400+hw,1480-hw);v.y=cl(v.y,-240+hh,1470-hh);v.sx=v.sy=0;for(const q of S.quake){const u=(t-q)/.5;if(u>=0&&u<1){v.sx+=Math.sin(t*71)*22*(1-u);v.sy+=Math.cos(t*83)*22*(1-u)}}return v}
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
const OUT=new Set(['street','park','busstopset','station','dacha','forest','beach','market']);
function weather(w,t){if(w==='snow'){ctx.fillStyle='#fff';for(let i=0;i<60;i++){const u=(t*(.09+hash(i,1)*.1)+hash(i,2))%1,x=(hash(i,3)*1180+Math.sin(t*.9+i)*34)%1180-50;ctx.beginPath();ctx.arc(x,u*1480-40,4+hash(i,4)*7,0,7);ctx.fill()}}else if(w==='rain'){ctx.strokeStyle='rgba(225,240,245,.8)';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();for(let i=0;i<60;i++){const u=(t*(1.3+hash(i,1)*.6)+hash(i,2))%1,x=hash(i,3)*1250-40-u*60,y=u*1560-80;ctx.moveTo(x,y);ctx.lineTo(x-9,y+54)}ctx.stroke()}}
/* ---- background cache ---- */
const BG=new Map();const BX0=-460,BY0=-300,BWW=2000,BHH=1800,BZ=.8;
function bgOf(S,o){const key=S.set+'|'+o.time+'|'+o.weather+'|'+(S.color||'');let c=BG.get(key);if(c)return c;while(BG.size>2)BG.delete(BG.keys().next().value);c=document.createElement('canvas');c.width=BWW*BZ;c.height=BHH*BZ;const keep=ctx,bf=BF,tt=T;ctx=c.getContext('2d');BF=0;T=0;ctx.scale(BZ,BZ);ctx.translate(-BX0,-BY0);ctx.fillStyle=C.wall;ctx.fillRect(BX0,BY0,BWW,BHH);const q=SETS[S.set];if(q)try{q.bg({...o,color:S.color})}catch(e){console.warn('set',S.set,e)}ctx=keep;BF=bf;T=tt;BG.set(key,c);return c}
/* ---- one story frame (1080×1400 area) ---- */
function drawStory(t){let S=cur.c.segs[0];for(const s of cur.c.segs)if(t>=s.t0)S=s;const q=SETS[S.set]||{};S.floor=q.floor||1180;const o={time:at(S.time,t)[1],weather:at(S.wx,t)[1],color:S.color};const sp=speaking(t);
 for(const id in S.pr){const p=S.pr[id],a=prop(at(p.p,t)[1]);p.small=a.w*p.s0<260&&a.h*p.s0<270}
 const v=camera(S,t),tl=kfv(S.tilt,t);const tr=()=>{ctx.translate(W/2+v.sx,SH/2+v.sy);if(tl)ctx.rotate(tl);ctx.scale(v.z,v.z);ctx.translate(-v.x,-v.y)};const out=OUT.has(S.set);
 if(tl){ctx.fillStyle=out?'#8FC7D6':C.wall2;ctx.fillRect(-50,-50,W+100,SH+100)}G(()=>{tr();ctx.drawImage(bgOf(S,o),BX0,BY0,BWW,BHH);if(q.live)G(()=>q.live(o));
  const st=Object.keys(S.act).map(w=>actorState(S,w,t)),big=[],small=[],air=[],on={},fronts=new Set(st.filter(s=>s.front&&s.vis>.05).map(s=>s.front));
  for(const id in S.pr){const r=propState(S,id,t);if(r.on&&S.pr[r.on])(on[r.on]=on[r.on]||[]).push([id,r]);else if(at(r.p.air,t)[1]!=null&&at(r.p.air,t)[1]!=='floor')(r.n==='umbrella'?big:air).push([id,r]);else(r.p.small?small:big).push([id,r])}
  const tree=(id,r)=>{drawProp(r,t,S);for(const [i2,r2] of on[id]||[])tree(i2,r2)};
  for(const [id,r] of big)if(!fronts.has(id))tree(id,r);
  st.sort((a,b)=>(a.front?0:1)-(b.front?0:1)||a.y-b.y||(sp&&CODE[sp.sp]===a.w?1:0)-(sp&&CODE[sp.sp]===b.w?1:0));
  for(const s of st)if(s.front)drawActor(S,s,t,sp);for(const [id,r] of big)if(fronts.has(id))tree(id,r);for(const s of st)if(!s.front)drawActor(S,s,t,sp);
  for(const [id,r] of small)tree(id,r);for(const [id,r] of air)tree(id,r);for(const f of S.fx)drawFx(S,f,t)});
 if(out)weather(o.weather,t);
 if(o.time==='night'&&!out&&S.set!=='paper'&&!q.lit){const L=q.lamp;ctx.globalCompositeOperation='multiply';if(L){const cone=new Path2D();cone.moveTo(L[0]-82,L[1]+20);cone.lineTo(L[0]+82,L[1]+20);cone.lineTo(L[0]+1000,L[1]+1700);cone.lineTo(L[0]-1000,L[1]+1700);cone.closePath();G(()=>{tr();const a=new Path2D();a.rect(-3000,-3000,7000,7000);a.addPath(cone);ctx.clip(a,'evenodd');ctx.fillStyle='#6674B4';ctx.fillRect(-3000,-3000,7000,7000)});G(()=>{tr();ctx.clip(cone);ctx.fillStyle='#F3D9A6';ctx.fillRect(-2000,-600,5000,3000)})}else{ctx.fillStyle='#7C89C6';ctx.fillRect(-50,-50,W+100,SH+100)}ctx.globalCompositeOperation='source-over'}
 else if(o.time==='night'&&out){ctx.globalCompositeOperation='multiply';ctx.fillStyle='#A9B2DC';ctx.fillRect(-50,-50,W+100,SH+100);ctx.globalCompositeOperation='source-over'}
 const ct=Math.cos(tl),si=Math.sin(tl),scr=(x,y)=>{const a=(x-v.x)*v.z,b=(y-v.y)*v.z;return[W/2+v.sx+a*ct-b*si,SH/2+v.sy+a*si+b*ct]};
 for(const h of S.th){if(t<h.t||t>h.end)continue;const a=actorState(S,h.who,t);if(!a||a.vis<.3)continue;const k=popIn(t,h.t,h.end-.15),n=h.p.length,bw=90+n*105,[hx,hy]=scr(a.hx,a.hy-a.q.h*a.s*.2);const right=a.x<600,cx=cl(hx+(right?1:-1)*(bw*.55+70),bw+54,W-bw-54),cy=cl(hy-190,170,900);
  for(const [u,r] of[[.35,15],[.62,24]]){G(()=>{ctx.translate(lerp(hx,cx,u),lerp(hy-20,cy+90,u));ctx.scale(k,k);shape(ell(0,0,r,r*.85,r),C.cream,5)})}
  G(()=>{ctx.translate(cx,cy);ctx.scale(k,k);const pts=[];for(let i=0;i<11;i++){const u=i/11*6.283;pts.push([Math.cos(u)*bw*(i%2?1.06:.97),Math.sin(u)*130*(i%2?1.02:.9)])}shape(blob(pts,230,1.6),C.cream,6);h.p.forEach((m,i)=>{const r=prop(m),z=Math.min(170/r.w,170/r.h);G(()=>{ctx.translate((i-(n-1)/2)*200*(n>2?.86:1),r.h*z/2);ctx.scale(z,z);r.d({})})})})}
 const used=[];for(const l of S.lab){if(t<l.t||t>l.end)continue;const p=anchor(S,l.on,t,true);if(!p)continue;let [x,y]=scr(p[0],p[1]);const px=66,wd=l.text.length*px*.3+50;x=cl(x,wd+16,W-wd-16);y=cl(y-58,90,SH-110);for(let i=0;i<6&&used.some(u=>Math.abs(u[0]-x)<u[2]+wd&&Math.abs(u[1]-y)<96);i++)y+=(y>300?-100:100);used.push([x,y,wd]);label(l.text,x,y,popIn(t,l.t,l.end-.15),l.n%2?.05:-.05,l.n%2?C.cream:C.yel,px)}
 if(S!==cur.c.segs[0]&&S.kind==='ink'&&t-S.t0<.3){const k=(t-S.t0)/.3;ctx.fillStyle=C.ink;G(()=>{ctx.translate(-W*1.2*EZ.io(k),0);ctx.fillRect(-60,-20,W+120,SH+40)})}
 for(const q of cur.c.segs){if(!q.kind||q.kind==='ink'||q.kind==='match'||q===cur.c.segs[0])continue;const u=(t-q.t0+.3)/.6;if(u<0||u>1)continue;const r=prop(q.kind),z=Math.max(2300/r.w,2500/r.h);G(()=>{ctx.translate(lerp(W+r.w*z*.5+60,-r.w*z*.5-60,EZ.s(u)),SH/2+r.h*z*.5);ctx.rotate(Math.sin(u*3.14)*.06);ctx.scale(z,z);r.d({})})}}
/* ---- recap cards ---- */
const CB=[C.tom,C.yel,'#A9CDB4',C.pink,C.blue];
function fitText(s,px,max,font='Dela'){ctx.font=`400 ${px}px ${font}`;const w=ctx.measureText(s).width;return w>max?px*max/w:px}
function drawCard(c,t){const i=c.i,bg=CB[(i+cur.hue)%5];ctx.fillStyle=bg;ctx.fillRect(-20,-20,W+40,SH+60);ctx.globalAlpha=.1;for(let r=0;r<13;r++)for(let q=0;q<11;q++){const x=q*110+(r%2)*55,y=r*112+30;fill(poly([[x,y-20],[x+16,y],[x,y+20],[x-16,y]],r*q,0),C.ink)}ctx.globalAlpha=1;
 if(!c.p&&!c.who)c.who=['boris','ryba'][(i+cur.hue)%2];const k=popIn(t,c.t+.32),has=c.p||c.who,y=has?300:560;const ws=c.ru.split(' ');let L=[c.ru];if(c.ru.length>13&&ws.length>1){const m=Math.ceil(ws.length/2);L=[ws.slice(0,m).join(' '),ws.slice(m).join(' ')]}let px=250;for(const l of L)px=Math.min(px,fitText(l,250,880));
 G(()=>{ctx.translate(540,y);ctx.rotate(-.03);ctx.scale(k,k);ctx.textAlign='center';ctx.lineJoin='round';L.forEach((l,j)=>{const yy=(j-(L.length-1)/2)*px*1.12+px*.33;ctx.font=`400 ${px}px Dela`;ctx.strokeStyle=C.ink;ctx.lineWidth=40;ctx.strokeText(l,7,yy+9);ctx.strokeStyle=C.cream;ctx.lineWidth=28;ctx.strokeText(l,0,yy);ctx.fillStyle=C.ink;ctx.fillText(l,0,yy)})});
 label(c.en,540,y+px*(L.length>1?1.25:.7)+70,popIn(t,c.t+.5),.03,C.cream,Math.min(62,fitText(c.en,62,860,'Sh')));
 if(c.p){const q=prop(c.p),z=Math.min(560/q.w,560/q.h,2.6),kk=popIn(t,c.t+.45);G(()=>{ctx.translate(540,1290+Math.sin(t*3)*6);ctx.rotate(Math.sin(t*2.2)*.04);ctx.scale(z*kk,z*kk);q.d({})})}
 else if(c.who){const q=actor(c.who),z=Math.min(2.3,720/q.h),kk=popIn(t,c.t+.45);G(()=>{ctx.translate(540,1400);ctx.scale(z*kk,z*kk);q.draw({...POSE0,m:MOODS.happy,mood:'happy',g1:'wave',walk:0})})}}
/* ---- subtitle panel ---- */
const CONJ=new Set('и а но или потому что поэтому чтобы если когда пока хотя который которая которое которые которую которого зато тоже даже уже ещё только вдруг наконец оказывается кажется наверное сначала потом'.split(' '));const bare=s=>s.replace(/\u0301/g,'').toLowerCase().replace(/[^а-яё-]/g,'');
function panel(t,en){ctx.fillStyle=C.tealD;ctx.fillRect(0,SH,W,H-SH);ctx.drawImage(border(),0,SH-8,W,70);const LS=cur.lines;let i=-1;for(let j=0;j<LS.length;j++)if(t>=LS[j].s-.12)i=j;if(i<0)return;const l=LS[i],n=LS[i+1],off=Math.min(l.e+1.7,n?n.s-.12:99999);if(t>off||l.ru==='')return;
 const y0=SH+62,hh=H-y0,k=since(t,l.s-.12,.2,'o');G(()=>{ctx.globalAlpha=k;ctx.translate(0,(1-k)*24);ctx.textAlign='left';ctx.textBaseline='alphabetic';const nm=NAMES[l.sp];
  if(!l._l||l._en!==en){let best=null;for(const px of[112,98,88,80,72,64,58]){ctx.font=`700 ${px}px Ru`;const sp=px*.34,ws=l.w.map(w=>[w[0],ctx.measureText(w[0]).width,w[1],w[2]]);const max=px>90?2:px>70?2:3;const f=a=>a.reduce((s,w)=>s+w[1]+sp,-sp);let L=null;for(let c=1;c<=max&&!L;c++){const tot=f(ws)/c;let lim=tot;for(let z=0;z<14;z++){const o=[[]];for(const w of ws){const c0=o[o.length-1];if(c0.length&&f([...c0,w])>lim&&w[0]!=='—'){if(bare(w[0])==='что'&&bare(c0[c0.length-1][0])==='потому'&&c0.length>1){const q=c0.pop();o.push([q,w])}else o.push([w])}else c0.push(w)}if(o.length<=c&&o.every(a=>f(a)<=980)){L=o;break}lim*=1.06}}if(L&&L.length*px*1.22+(nm?66:0)+(en&&l.en?70:0)<=hh-24){best={px,L};break}}l._l=best||{px:54,L:[l.w.map(w=>[w[0],ctx.measureText(w[0]).width*.5,w[1],w[2]])]};l._en=en}
  const {px,L}=l._l,sp=px*.34,lh=px*1.22,showE=en&&l.en;const tot=(nm?66:0)+L.length*lh+(showE?70:0);let y=y0+(hh-tot)/2-4;
  if(nm){ctx.font='800 42px Sh';const s=l.off?nm[0]+' (по телефону)':nm[0],w=ctx.measureText(nm[0]).width;fill(poly([[540-w/2-24,y-2],[540+w/2+24,y-6],[540+w/2+20,y+52],[540-w/2-28,y+54]],300,1),nm[1]);ctx.fillStyle=C.ink;ctx.fillText(nm[0],540-w/2,y+39);y+=66}
  for(const ln of L){let w=ln.reduce((s,q)=>s+q[1]+sp,-sp),x=540-w/2;const by=y+px*.96;for(let a=0;a<ln.length;a++){const [s,wd,ta,tb]=ln[a];ctx.font=`700 ${px}px Ru`;const on=t>=ta-.04,act=on&&t<tb+.1&&s!=='—',b=bare(s),pot=b==='потому'&&ln[a+1]&&bare(ln[a+1][0])==='что',sk=b==='что'&&a>0&&bare(ln[a-1][0])==='потому';const cj=s!=='—'&&CONJ.has(b)&&(b!=='что'||sk||(a>0&&/,$/.test(ln[a-1][0])))&&l.w.length>1&&!(b==='пока'&&/[,.!?…]$/.test(s))||l.card;
    if(cj&&on&&!sk&&!l.card){const pw=pot?wd+sp+ln[a+1][1]:wd;fill(poly([[x-11,by-px*.8],[x+pw+11,by-px*.84],[x+pw+9,by+px*.25],[x-13,by+px*.28]],310+Math.round(x),1),C.yel)}
    ctx.fillStyle=cj&&!l.card&&(on||(sk&&t>=ln[a-1][2]-.04))?C.ink:act?C.yel:on?C.cream:'rgba(251,240,217,.42)';ctx.fillText(s,x,by-(act?3:0));x+=wd+sp}y+=lh}
  if(showE){const q=fitText(l.en,50,1000,'Sh');ctx.font=`600 ${Math.min(50,q)}px Sh`;ctx.textAlign='center';ctx.fillStyle='#A8DAD0';ctx.fillText(l.en,540,y+54)}})}
let BORD=null;function border(){if(BORD)return BORD;BORD=document.createElement('canvas');BORD.width=W;BORD.height=70;const g=BORD.getContext('2d');g.fillStyle=C.ink;g.fillRect(0,0,W,70);g.fillStyle=C.cream;g.fillRect(0,6,W,59);for(let x=-8;x<W+40;x+=54){const p=6,X=x,Y=35;g.fillStyle=C.tom;for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const m=Math.abs(i)+Math.abs(j);if(m===3||m===0||m===1)g.fillRect(X+i*p-p/2,Y+j*p-p/2,p-.8,p-.8)}g.fillStyle=C.tealL;for(const j of[-2,-1,0,1,2])g.fillRect(X+27-p/2,Y+j*p-p/2,p-.8,p-.8);for(const i of[-1,1])g.fillRect(X+27+i*p-p/2,Y-p/2,p-.8,p-.8)}return BORD}
/* ---- whole frame ---- */
function cardAt(t){let c=null;for(const q of cur.c.cards)if(t>=q.t)c=q;return c}
function body(t){const c=cardAt(t);if(c)return()=>drawCard(c,t);if(cur.type==='asmr'){const s=cur.c.steps;let i=0;for(let j=0;j<s.length;j++)if(t>=s[j].t)i=j;cur.ep.mo=w=>{const c=codeOf[base(w)];return cur.lines.some(l=>l.sp===c&&t>=l.s-.05&&t<l.e+.08)?mouthAt(c,t,w):null};return()=>ASMR.draw(cur.ep,i,t-s[i].t,s[i].d)}return()=>drawStory(t)}
function frame(t,en){T=t;BF=Math.floor(t*8)+3;G(()=>{const P=new Path2D();P.rect(0,0,W,SH+4);ctx.clip(P);const c=cardAt(t);if(c&&t-c.t<.34){const b=body(c.t-.002);const tt=T;T=c.t;G(b);T=tt;const e=EZ.io((t-c.t)/.34);ctx.translate((1-e)*1130,0);ctx.rotate((1-e)*.05);ctx.fillStyle='rgba(20,20,40,.3)';ctx.fillRect(-46,0,40,SH);G(()=>drawCard(c,t))}else G(body(t))});panel(t,en)}
/* ---- public class ---- */
class RUPlayer{
 constructor(canvas,opt={}){this.c=canvas;canvas.width=opt.w||720;canvas.height=Math.round(canvas.width*16/9);this.h={};this.base=opt.base||'';this.rate_=1;this._en=true;this._m=false;this.a=document.createElement('video');this.a.playsInline=true;this.a.setAttribute('playsinline','');this.a.preload='auto';this.a.crossOrigin=null;this.last=0;this.tok=0;
  const a=this.a;a.addEventListener('play',()=>this.e('play'));a.addEventListener('pause',()=>{if(!a.ended)this.e('pause')});a.addEventListener('ended',()=>{this.e('end');if(this.loop!==false&&this.D){a.currentTime=0;this.last=0;const p=a.play();p&&p.catch(()=>{})}});a.addEventListener('error',()=>{if(this.D&&a.src)this.e('error',a.error)});
  this.fps=opt.fps||30;let pt=0;const loop=n=>{requestAnimationFrame(loop);if(!this.D)return;if(a.paused&&!this.dirty)return;if(n-pt<1000/this.fps-4)return;const dt=Math.min(.1,(n-pt)/1000);pt=n;let t;if(a.paused)t=a.currentTime||this.last;else{const r=a.currentTime;t=this.last+dt*a.playbackRate;if(Math.abs(t-r)>.09||r<.05)t=r;else t+= (r-t)*.08}this.last=t;this.dirty=false;this.render(t);if(!a.paused)this.e('time',t)};requestAnimationFrame(loop)}
 on(n,f){(this.h[n]=this.h[n]||[]).push(f);return this}e(n,x){for(const f of this.h[n]||[])try{f(x)}catch(e){console.error(e)}}
 static async prepare(){if(!RUPlayer._f)RUPlayer._f=Promise.all(['400 100px Dela','700 80px Ru','800 60px Sh','600 46px Sh'].flatMap(f=>[document.fonts.load(f,'Кот ры́ба'),document.fonts.load(f,'Cat!?,.—')])).catch(()=>{});return RUPlayer._f}
 async load(item){const k=++this.tok;this.a.pause();this.D=null;if(typeof REEL!=='undefined')REEL.playing=false;this.item=item;await RUPlayer.prepare();
  if(item.type==='video'){this.a.src=this.base+(item.src||`eps/${item.id}.mp4`);this.a.load();if(k!==this.tok)return;this.D={type:'video',dur:item.dur}}
  else{const r=await fetch(this.base+`eps/${item.file||item.id}.json`);if(!r.ok)throw new Error('episode '+r.status);const D=await r.json();if(k!==this.tok)return;if(D.type==='reel'){REEL.preload(D)}else D.c=compile(D);D.hue=[...D.id].reduce((s,c)=>s+c.charCodeAt(0),0)%5;this.a.src=this.base+`eps/${item.file||item.id}.mp3`;this.a.load();this.D=D}
  this.a.playbackRate=this.rate_;this.a.muted=this._m;this.last=0;this.render(0);this.dirty=true}
 async play(){const p=this.a.play();this.a.playbackRate=this.rate_;return p}
 pause(){this.a.pause()}seek(t){this.a.currentTime=t;this.last=t;this.dirty=true}
 get time(){return this.last}get dur(){return this.D?this.D.dur:0}get paused(){return this.a.paused}
 get rate(){return this.rate_}set rate(v){this.rate_=v;this.a.preservesPitch=true;this.a.playbackRate=v}
 get showEn(){return this._en}set showEn(v){this._en=v;this.dirty=true}get muted(){return this._m}set muted(v){this._m=v;this.a.muted=v}
 render(t){const g=this.c.getContext('2d',{alpha:false});if(!this.D)return;if(this.D.type==='video'){g.setTransform(1,0,0,1,0,0);if(this.a.readyState>=2)g.drawImage(this.a,0,0,this.c.width,this.c.height);else{g.fillStyle=C.wall;g.fillRect(0,0,this.c.width,this.c.height);this.dirty=true}return}
  ctx=g;if(!SPK)mkSpeck();if(this.D.type!=='reel')cur=this.D;else{REEL.playing=!!this.a&&!this.a.paused;REEL.dirty=()=>{this.dirty=true}}g.setTransform(this.c.width/W,0,0,this.c.width/W,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';try{if(this.D.type==='reel')REEL.draw(this.D,Math.min(t,this.D.dur-.01),this._en);else frame(Math.min(t,cur.dur-.01),this._en)}catch(e){if(!this.err){this.err=1;console.error('frame',t,e)}g.setTransform(1,0,0,1,0,0)}}
 /* for tools: draw one moment without sound */
 static still(canvas,D,t,en=true){const p=RUPlayer._s||(RUPlayer._s={c:canvas,D:null,_en:en,err:0});p.c=canvas;if(p.D!==D){p.D=D;if(!D.c&&D.type!=='reel')D.c=compile(D);D.hue=D.hue||0}p.err=0;RUPlayer.prototype.render.call(p,t);return p.err}
}
window.RUPlayer=RUPlayer;
})();
