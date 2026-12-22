/* Learn a language by scrolling cartoons. No accounts, no server: progress lives on this phone.
   PACK (course/pack.js) = everything about the language; course/dNN.json = one day; engine/ draws. */
(()=>{'use strict';
if(window.PACK.lang==='ru'&&/^#\/./.test(location.hash)){location.replace('lenta.html'+location.hash);return}
const P=window.PACK,$=(s,r=document)=>r.querySelector(s),el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const wait=ms=>new Promise(r=>setTimeout(r,ms)),rnd=n=>Math.floor(Math.random()*n),shuf=a=>{a=a.slice();for(let i=a.length;i>1;){const j=rnd(i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const plain=s=>s.normalize('NFD').replace(/\u0301/g,P.lang==='ru'?'':'\u0301').normalize('NFC'),low=s=>plain(s).toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,'');
document.title=P.title;for(const k in P.colors)document.documentElement.style.setProperty('--'+k,P.colors[k]);document.documentElement.style.setProperty('--trim',`url("${P.trim}")`);
const I={eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>',slow:'<path d="M12 6.5V12l3.5 2.2"/><circle cx="12" cy="12" r="8.6"/>',again:'<path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5"/><path d="M4.2 3.6v4h4"/>',x:'<path d="m6 6 12 12M18 6 6 18"/>',play:'<path d="M8 5v14l11-7z"/>',up:'<path d="m5 15 7-7 7 7"/>',ear:'<path d="M4 10v4h3.5L12 18V6L7.5 10zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'};
const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;

/* ---------- memory ---------- */
const KEY='scroll.'+P.lang+'.1',today=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
const ST=(()=>{let s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch{}return Object.assign({day:1,w:{},done:{},q:{},set:{},clock:0,time:0},s||{})})();
ST.set=Object.assign({en:true,tr:!!P.translit,auto:false,slow:false},ST.set);
let saveT=0;const save=()=>{clearTimeout(saveT);saveT=setTimeout(saveNow,250)},saveNow=()=>{try{localStorage.setItem(KEY,JSON.stringify(ST))}catch{}};
addEventListener('pagehide',saveNow);document.addEventListener('visibilitychange',()=>{if(document.hidden){saveNow();stopAll()}else wake()});
/* a word: s = step, d = course day it is due, t = calendar day it is due, x = times missed.
   Steps after the first day: 1, 3, 7, 14, 30 days. A miss takes it back to tomorrow. */
const GAP=[1,3,7,14,30],W={};for(const d of P.days)for(const w of d.words)W[w[0]]={id:w[0],show:w[1],en:w[2],pos:w[3],pic:w[4],note:w[5],day:d.n};
const meet=id=>{if(!ST.w[id]&&W[id]){ST.w[id]={s:0,d:ST.clock+1,t:today()+1,x:0};save();count()}};
const grade=(id,ok)=>{const w=ST.w[id];if(!w)return;const due=w.d<=ST.clock||w.t<=today();
  if(!ok){w.x++;w.s=0;w.d=ST.clock+1;w.t=today()+1}else if(due){w.s=Math.min(w.s+1,GAP.length-1);w.d=ST.clock+GAP[w.s];w.t=today()+GAP[w.s]}save()};
const dueList=skip=>Object.keys(ST.w).filter(i=>W[i]&&!skip.has(i)&&(ST.w[i].d<=ST.clock||ST.w[i].t<=today())).sort((a,b)=>ST.w[a].s-ST.w[b].s||ST.w[b].x-ST.w[a].x||ST.w[a].d-ST.w[b].d);

/* ---------- days ---------- */
const DAYS={};const dayInfo=n=>P.days.find(d=>d.n===n),pad=n=>String(n).padStart(2,'0');
function getDay(n){return DAYS[n]||(DAYS[n]=fetch(`course/d${pad(n)}.json?v=${P.v}`).then(r=>{if(!r.ok)throw Error('day '+n);return r.json()}).then(D=>{
  D.by={};D.blocks.forEach((b,i)=>{b.words.forEach(w=>{w.kind='word';w.n=n;w.b=i;D.by['w:'+w.id]=w;w.all=[...w.lines,...w.more]});if(b.ep){b.ep.kind='ep';b.ep.n=n;b.ep.b=i;b.ep.all=b.ep.lines;D.by['e:'+i]=b.ep}(b.extra||[]).forEach((x,j)=>{x.kind='extra';x.n=n;x.b=i;x.all=x.lines;D.by['x:'+i+':'+j]=x})});return D}).catch(e=>{delete DAYS[n];throw e}))}
/* what to scroll through on day n. Items: ['w',id] word clip, ['e',block] episode, ['a',block] question about it, ['r',id,type] recall, ['end'] */
function makeQueue(D){const q=[],n=D.n,mine=new Set(D.blocks.flatMap(b=>b.words.map(w=>w.id))),due=dueList(mine).slice(0,n>25?130:96),perBlock=Math.ceil(due.length/D.blocks.length);
  /* mostly videos you just watch or answer out loud; about one in four recalls asks for a tap */
  const R=(id,s)=>q.push(['r',id,s]);if(D.letters)D.letters.forEach((_,i)=>q.push(['l',i]));
  D.blocks.forEach((b,i)=>{const w=b.words.map(x=>x.id),r=due.slice(i*perBlock,(i+1)*perBlock),take=k=>r.splice(0,k).forEach(x=>R(x,'due'));
    take(i?1:4);w.forEach((id,j)=>{q.push(['w',id]);if(j)R(w[j-1],['','listen',i%2?'mean':'hear','say','listen'][j]);if(j===2||j===4)take(2)});
    if(w.length)R(w[0],'say');take(2);const xs=(b.extra||[]).map((x,j)=>['x',i+':'+j,x.id]);xs.splice(0,Math.ceil(xs.length/2)).forEach(x=>q.push(x));q.push(['e',i]);if(b.ep.ask)q.push(['a',i]);
    if(w.length){R(w[4],'say');R(w[2],'say')}if(i){const p=D.blocks[i-1].words.map(x=>x.id);if(p.length){R(p[1],'say');R(p[3],'say')}}xs.forEach(x=>{q.push(x);take(3)});take(99)});
  const z=D.blocks[D.blocks.length-1].words.map(x=>x.id);if(z.length)[1,3].forEach(j=>R(z[j],'say'));q.push(['end']);return q.filter(x=>x[0]!=='r'||x[1])}

/* ---------- one audio element, unlocked by the first tap, so it also plays with the phone on silent ---------- */
const au=new Audio();au.preload='auto';au.playsInline=true;let unlocked=false;
const SIL='data:audio/mpeg;base64,'+(P.silence||'');
const blobs=new Map();function getAudio(f){let b=blobs.get(f);if(b){blobs.delete(f);blobs.set(f,b);return b}
  b=fetch('course/'+f+'?v='+P.v).then(r=>{if(!r.ok)throw Error(f);return r.blob()}).then(x=>URL.createObjectURL(x.type?x:new Blob([x],{type:'audio/mpeg'})));blobs.set(f,b);b.catch(()=>blobs.delete(f));
  while(blobs.size>14){const[k,v]=blobs.entries().next().value;blobs.delete(k);v.then(u=>{if(au.src!==u)setTimeout(()=>URL.revokeObjectURL(u),2e3)}).catch(()=>{})}return b}
const clock={f:null,t:0,at:0,on:false};
async function playAt(f,t,rate=1){const u=await getAudio(f);if(au.src!==u){au.src=u;au.load()}au.playbackRate=rate;au.preservesPitch=true;if(Math.abs(au.currentTime-t)>.03){try{au.currentTime=t}catch{}if(au.readyState<1)await new Promise(r=>{const k=()=>{au.removeEventListener('loadedmetadata',k);au.currentTime=t;r()};au.addEventListener('loadedmetadata',k);setTimeout(r,1500)})}
  clock.f=f;clock.t=t;clock.at=performance.now();clock.on=true;try{await au.play();/* some phones only know the length once it plays: put the needle right then */if(clock.f===f&&clock.on&&Math.abs(au.currentTime-t)>.35&&au.currentTime<t)au.currentTime=t}catch(e){if(e.name==='NotAllowedError'){clock.on=false;throw e}}}
const pause=()=>{clock.on=false;au.pause()};
function now(){if(!clock.on)return clock.t;const r=au.currentTime,p=performance.now(),g=clock.t+(p-clock.at)/1e3*au.playbackRate;let t=au.paused&&!au.ended?clock.t:Math.abs(g-r)>.12?r:g+(r-g)*.08;if(!au.paused||au.ended){clock.t=t;clock.at=p}return clock.t}

/* ---------- text ---------- */
const TR={а:'a',б:'b',в:'v',г:'g',д:'d',е:'ye',ё:'yo',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'shch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya'};
function latin(s){let o='',p='';for(const c of s.normalize('NFC').replace(/ё/g,'ё')){const l=c.toLowerCase();if(c==='\u0301'){o=o.slice(0,-1)+(o.slice(-1)+'\u0301').normalize('NFC');continue}let r=TR[l];if(r===undefined)r=c;else{if(l==='е'&&p&&!'аеёиоуыэюяьъ '.includes(p)&&/[а-я]/.test(p))r='e';if(c!==l)r=r[0]?r[0].toUpperCase()+r.slice(1):r}o+=r;p=l}return o.replace(/\b([Ee])g[oó]\b/g,m=>m)}
const vis=t=>P.lang==='ru'&&!ST.set.tr?t.replace(/\u0301/g,''):t;
const spans=(l,key,gap)=>l.t.split(' ').map((w,i)=>{const mine=key&&l.i[i]&&l.i[i].split('+').includes(key);return gap===i?`<span class="w gap" data-i="${i}">${esc(vis(w))}</span>`:`<span class="w${mine?' key':''}" data-i="${i}">${esc(vis(w))}</span>`}).join(' ');
const fsize=t=>{const n=plain(t).length;return n<16?36:n<28?31:n<44?27:n<64?23:20};
const colorOf=a=>(P.cast[a]||{}).c||'#8299B8',nameOf=a=>(P.cast[a]||{}).n||'';
/* caption for a line; mode: '' normal, 'hide' no text yet */
function setCap(s,l,o={}){const id=l?l.s+'|'+(o.gap??'')+(o.hide?'h':'')+(o.en===false?'n':''):'';if(s.capId===id)return;s.capId=id;const c=s.cap;if(!l){if(!o.keep)c.innerHTML='';return}
  c.innerHTML=(nameOf(l.who)?`<div class="who" style="--wc:${l.anon?'#C9CDD6':colorOf(l.who)}">${l.anon?'?':esc(nameOf(l.who))}</div>`:'')+(o.hide?`<div class="t">${ic('ear')}</div>`:`<div class="t" lang="${P.lang}" style="--fs:${fsize(l.t)}px">${spans(l,o.key,o.gap)}</div>`+(ST.set.tr&&o.gap==null?`<div class="tr">${esc(latin(l.t))}</div>`:''))+`<div class="en${ST.set.en&&o.en!==false||o.en===true?'':' off'}">${esc(l.en)}</div>`+(o.after||'');s.ws=[...c.querySelectorAll('.w')];s.line=l}
function karaoke(s,t){const l=s.line;if(!l||!s.ws)return;for(let i=0;i<s.ws.length;i++){const w=l.w[i];if(!w)continue;const st=t>=w[2]+.05?2:t>=w[1]-.03?1:0;if(s.ws[i]._k!==st){s.ws[i]._k=st;s.ws[i].classList.toggle('now',st===1);s.ws[i].classList.toggle('said',st===2)}}}

/* ---------- sections ---------- */
const feed=$('#feed');let D=null,Q=[],base=0,SEC=[],cur=null,token=0,running=false;
const CW=()=>feed.clientWidth,PH=()=>Math.round(feed.clientHeight*(feed.clientHeight<600?.6:.645));
const size=()=>{const r=document.documentElement.style;r.setProperty('--ph',PH()+'px');r.setProperty('--cw',CW()+'px')};
let rs=0;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{size();SEC.forEach(s=>s.cv&&fit(s));if(cur){feed.scrollTop=cur.el.offsetTop;paint(cur)}},120)});
function fit(s){const d=Math.min(2,devicePixelRatio||1),w=Math.round(CW()*d),h=Math.round(PH()*d);if(s.cv.width!==w||s.cv.height!==h){s.cv.width=w;s.cv.height=h}}
function mount(s){if(s.cv)return;s.cv=el('canvas');s.g=s.cv.getContext('2d',{alpha:false});fit(s);s.pic.prepend(s.cv);paint(s)}
function unmount(s){if(!s.cv)return;s.cv.width=s.cv.height=0;s.cv.remove();s.cv=null}
const paint=s=>{if(s.cv&&s.src){TOON.draw(s.g,s.src,s.t??0,0,0,s.o)}};
function add(i){const it=Q[i],e=el('section','s'),pic=el('div','pic'),cap=el('div','cap');pic.append(el('button','tap'),el('div','wait'),el('div','paused',ic('play')));$('.tap',pic).setAttribute('aria-label','Pause or play');e.append(pic,cap);feed.append(e);
  const s={i,it,el:e,pic,cap,t:0,ready:null};e._s=s;$('.tap',pic).onclick=()=>tap(s);SEC.push(s);
  if(it[0]!=='end'&&it[0]!=='l'){const r=el('div','rail',`<button data-a="en" aria-label="English under the text" aria-pressed="${ST.set.en}">EN</button>${P.translit?`<button data-a="tr" aria-label="Latin letters under the text" aria-pressed="${ST.set.tr}">Aa</button>`:''}<span class="sp"></span><button data-a="slow" aria-label="Slower" aria-pressed="${ST.set.slow}">${ic('slow')}</button><button data-a="again" aria-label="Play again">${ic('again')}</button>`);e.append(r);r.onclick=x=>rail(s,x)}
  e.append(el('div','hint',`<svg viewBox="0 0 24 24" aria-hidden="true">${I.up}</svg>`));build(s);return s}
const grow=()=>{while(SEC.length&&SEC[SEC.length-1].i<Math.min(Q.length-1,(cur?cur.i:base)+4))add(SEC[SEC.length-1].i+1)};
const segOf=(c,l)=>({c,l});
/* a line to practise a word with: not the one just seen, if there is another */
async function lineFor(id,fresh){const w=W[id],day=await getDay(w.day),c=day.by['w:'+id],own=l=>l.i.some(x=>x&&x.split('+').includes(id));let pool=c.all.filter(own).map(l=>segOf(c,l));
  const extra=(P.occ[id]||[]).filter(o=>o[0]<ST.day||o[0]===ST.day&&ST.done[ST.day]);if(!fresh&&extra.length&&Math.random()<.65){const[n,k,j]=extra[rnd(extra.length)];try{const X=await getDay(n),cl=X.by[k];if(cl&&cl.all[j]&&own(cl.all[j]))return segOf(cl,cl.all[j])}catch{}}
  const st=ST.w[id];if(pool.length>1&&st){const k=(st.k=(st.k||0)+1)%pool.length;return pool[k]}return pool[0]||segOf(c,c.all[0])}
function build(s){s.ready=(async()=>{const it=s.it,k=it[0];
  if(k==='w'){const c=D.by['w:'+it[1]];s.src=c;s.kind='word';s.f=c.a;s.wid=it[1];if(c.pic)s.pn=rnd(5);
    s.card=el('div','card'+(c.pic?' haspic':''),`<div class="big${plain(c.show).length>16?' l':plain(c.show).length>10?' m':''}" lang="${P.lang}">${esc(c.show)}</div><div class="mean">${esc(c.en)}</div>`);s.el.append(s.card)}
  else if(k==='e'||k==='a'){const c=D.by['e:'+it[1]];s.src=c;s.f=c.a;if(k==='e'){s.kind='ep';s.epn=el('div','epn',`<b lang="${P.lang}">${esc(vis(c.title.t))}</b><br><span>${esc(c.title.en)}</span>`);s.el.append(s.epn)}else{s.kind='ask';s.t=c.end}}
  else if(k==='x'){const c=D.by['x:'+it[1]];if(!c)throw Error('no clip '+it[1]);s.src=c;s.f=c.a;s.kind='extra';s.wid=it[2]}
  else if(k==='r')await recall(s,it[1],it[2]);
  else if(k==='l')letter(s,D.letters[it[1]]);
  else if(k==='end'){s.kind='end';finish(s)}
  if(s.f)getAudio(s.f).catch(()=>{});s.ok=true;if(s.cv)paint(s)})();
  s.ready.catch(e=>{console.error(e);s.ready=null;s.bad=true;fail(s)})}
function fail(s){if(s.er)return;s.er=el('div','err','No connection. <button class="btn sec">Try again</button>');s.el.append(s.er);$('button',s.er).onclick=()=>{s.er.remove();s.er=null;s.bad=false;build(s);if(cur===s)activate(s,true)}}

/* ---------- recall: the same cartoons, with something missing ---------- */
const alike=(id,n,f)=>{const w=W[id],met=x=>ST.w[x]||W[x].day<ST.day,all=Object.values(W).filter(x=>x.id!==id&&met(x.id)&&x.en!==w.en&&(!f||f(x)));const same=shuf(all.filter(x=>x.pos===w.pos)),o=[];const spare=o.length||same.length+all.length>n*2?[]:shuf(Object.values(W).filter(x=>x.id!==id&&x.day<=ST.day+1&&x.en!==w.en&&(!f||f(x))));for(const x of[...same,...shuf(all),...spare])if(!o.some(y=>y.id===x.id||y.en===x.en)){o.push(x);if(o.length===n)break}return o};
async function recall(s,id,why){const w=W[id],st=ST.w[id]||{s:0};let ty=why;if(why==='due'){const k=rnd(20);ty=st.s===0?(k<4?'hear':k<6?'mean':k<12?'listen':'say'):(k<2?'hear':k<3?'mean':k<6?'build':k<11?'listen':'say')}
  if(ty==='hear'&&w.pic&&rnd(5)<2)ty='pics';if(ST.set.auto&&['hear','mean','pics','build'].includes(ty))ty=rnd(2)?'listen':'say';
  const L=await lineFor(id,why!=='due'),l=L.l,toks=l.t.split(' ');s.wid=id;s.src=L.c;s.f=L.c.a;s.l=l;
  if(ty==='build'&&(toks.length<3||toks.length>7))ty='say';
  if(ty==='mean'){const pool=new Set();const seen=(await Promise.all([...new Set([ST.day,w.day])].map(getDay))).flatMap(d=>d.blocks.filter(b=>d.n<ST.day||b===D.blocks[(D.by['w:'+id]||{b:7}).b]||b===D.blocks[0]).flatMap(b=>[...b.words.flatMap(x=>x.lines),...(b.ep?b.ep.lines:[])]));for(const x of shuf(seen))if(x.en!==l.en&&Math.abs(x.en.length-l.en.length)<12&&pool.size<2)pool.add(x.en);if(pool.size<2)ty='hear';else s.op=shuf([l.en,...pool])}
  if(ty==='pics'){const o=alike(id,3,x=>x.pic&&x.pic!==w.pic);if(o.length<3)ty='hear';else s.op=shuf([w,...o])}
  if(ty==='hear'){s.gap=l.i.findIndex(x=>x&&x.split('+').includes(id));if(s.gap<0)s.gap=toks.length-1;const right=low(toks[s.gap]),o=new Map();for(const x of shuf(alike(id,14))){const y=low(x.show.split(' ').pop());if(y!==right&&y.length>1&&!o.has(y)&&!l.t.toLowerCase().includes(y))o.set(y,1);if(o.size===2)break}s.right=right;s.op=shuf([right,...o.keys()])}
  s.kind=ty;if(ty==='hear'||ty==='build')s.el.classList.add('gapq');const single=ty==='say'&&(w.pic&&rnd(3)>0);
  if(ty==='pics'||single){const c=(await getDay(w.day)).by['w:'+id];s.src=c;s.f=c.a;s.seg=[c.say[1]-.05,c.say[1]+c.say[2]+.15];s.single=true;if(ty==='pics')s.o={pic:null}}else s.seg=[Math.max(0,l.s-.25),l.e+.25];
  s.pn=rnd(5);if(s.single)s.o={pic:w.pic,picT:3,n:s.pn};s.t=s.seg[0];
  if(ty==='pics'){s.o={pic:w.pic,picT:0,n:s.pn};s.cover=true}
  s.el.append(el('div','tag',ty==='say'?'Say it first':ty==='listen'?'Just listen':ty==='hear'?'What did you hear?':ty==='mean'?'What does it mean?':ty==='pics'?'Which one?':'Put it together'))}

/* ---------- playing a section ---------- */
const alive=k=>k===token;
async function until(k,s,t,fn){for(;;){if(!alive(k))throw 0;if(!s.stop){const n=now();s.t=n;fn&&fn(n);if(n>=t||au.ended)return}await raf()}}
let rafQ=[];const raf=()=>new Promise(r=>rafQ.push(r));
let lastDraw=0,cost=0;(function loop(ts){requestAnimationFrame(loop);if(cur&&cur.cv&&cur.ok&&!cur.stop&&!document.hidden&&(cost<13||ts-lastDraw>30)){const a=performance.now();if(!clock.on&&cur.idle)cur.t+=0;paint(cur);cost=cost*.9+(performance.now()-a)*.1;lastDraw=ts}const q=rafQ;rafQ=[];q.forEach(r=>r())})(0);
const rate=()=>ST.set.slow?.78:1;
async function pauseFor(k,ms){const e=performance.now()+ms;while(performance.now()<e){if(!alive(k))throw 0;await raf()}}
async function start(k,s,t){s.el.classList.add('loading');try{await s.ready;if(s.bad||!s.ok)throw Error('not loaded');if(!alive(k))throw 0;await playAt(s.f,t,rate())}catch(e){if(e===0)throw 0;if(e.name!=='NotAllowedError'){s.el.classList.remove('loading');if(alive(k))fail(s);throw 0}}finally{s.el.classList.remove('loading')}if(!alive(k)){throw 0}}
const lineAt=(L,t)=>{let r=null;for(const l of L)if(t>=l.s-.15)r=l;return r&&t<r.e+1.6?r:r&&L.indexOf(r)===L.length-1?r:r};
const hint=(s,on=true)=>$('.hint',s.el).classList.toggle('on',on);
async function run(s){const k=++token;try{await s.ready;if(!alive(k))return;if(s.bad)return;
  s.stop=false;s.el.classList.remove('stop');clearTimeout(s.nx);
  if(s.kind==='word')await runWord(k,s);else if(s.kind==='ep')await runEp(k,s);else if(s.kind==='extra')await runExtra(k,s);else if(s.kind==='ask')await runAsk(k,s);else if(s.kind==='end'){await runEnd(k,s)}else if(s.kind==='letter')await runLetter(k,s);else await runCheck(k,s)}catch(e){if(e!==0)console.error(e)}}
const next=(k,s,ms=0)=>{clearTimeout(s.nx);s.nx=setTimeout(()=>{if(cur===s&&alive(k)&&!s.stop)go(1)},ms)};
async function runWord(k,s){const c=s.src;for(let n=0;;n++){s.card.classList.remove('on');s.o=null;s.capId=null;
  await start(k,s,0);await until(k,s,c.card,t=>{const l=lineAt(c.lines,t);if(l)setCap(s,l,{key:c.id});karaoke(s,t)});meet(c.id);
  s.card.classList.add('on');{const l=c.lines.find(x=>x.i.some(y=>y&&y.split('+').includes(c.id)))||c.lines[0];s.cap.innerHTML=(ST.set.tr?`<div class="tr" style="font-size:22px;font-weight:700;margin-bottom:6px">${esc(latin(c.show))}</div>`:'')+`<div class="t all" lang="${P.lang}" style="--fs:${Math.min(28,fsize(l.t))}px">${spans(l,c.id)}</div><div class="en">${esc(l.en)}</div>`+(c.note?`<div class="note">${esc(c.note)}</div>`:'');s.capId='card';s.line=l;s.ws=null}
  await until(k,s,c.end,t=>{s.o=c.pic?{pic:c.pic,picT:t-c.card,n:s.pn}:null});s.card.classList.remove('on');s.o=null;if(n===0)seen(s);
  for(const m of c.more.slice(0,2)){await until(k,s,m.e+.35,t=>{if(t>=m.s-.3)setCap(s,m,{key:c.id});karaoke(s,t)})}
  pause();hint(s);if(ST.set.auto){next(k,s,500);return}await pauseFor(k,1100)}}
/* a second cartoon for a word met some days ago */
async function runExtra(k,s){const c=s.src;for(let n=0;;n++){s.capId=null;s.cap.innerHTML='';await start(k,s,0);await until(k,s,c.end,t=>{const l=lineAt(c.lines,t);if(l)setCap(s,l,{key:c.id});karaoke(s,t)});pause();if(n===0)seen(s);hint(s);if(ST.set.auto){next(k,s,600);return}await pauseFor(k,1000)}}
async function runEp(k,s){const c=s.src;for(let n=0;;n++){s.epn.classList.remove('off');s.capId=null;s.cap.innerHTML='';await start(k,s,0);
  await until(k,s,c.end,t=>{if(t>2.6)s.epn.classList.add('off');const l=lineAt(c.lines,t);if(l)setCap(s,l,{});karaoke(s,t)});pause();if(n===0)seen(s);hint(s);if(ST.set.auto||n===0){next(k,s,700);return}await pauseFor(k,900)}}
function options(s,list,right,cb,wrap){const b=el('div','opts');list.forEach(([t,sub])=>{const x=el('button','',esc(t)+(sub?`<small>${esc(sub)}</small>`:''));if(!wrap)x.lang=P.lang;x.onclick=()=>{if(b.classList.contains('done'))return;b.classList.add('done');const ok=t===right;x.classList.add(ok?'ok':'no');if(!ok)[...b.children].find(y=>y._t===right).classList.add('ok');cb(ok)};x._t=t;b.append(x)});return b}
/* hands-free: a question nobody answers is simply solved after a while */
const answer=p=>ST.set.auto?Promise.race([p,wait(8000).then(()=>null)]):p;
async function runAsk(k,s){const c=s.src,q=c.ask;s.t=c.end;if(s.box)s.box.remove();s.capId=null;setCap(s,q.q,{en:true});const box=s.box=el('div','ask mid');const ops=s.ops||(s.ops=shuf([q.a,...q.no]));let done;const p=new Promise(r=>done=r);
  box.append(options(s,ops.map(o=>[vis(o[0]),ST.day<6||ST.set.en&&ST.day<12?o[1]:'']),vis(q.a[0]),done));s.el.append(box);
  await start(k,s,q.q.s);await until(k,s,q.q.e+.15,t=>{karaoke(s,t);s.t=c.end});s.t=c.end;pause();hint(s,false);const ok=await answer(p);if(!alive(k))throw 0;if(ok===null)[...box.querySelectorAll('.opts button')].forEach(x=>x._t===vis(q.a[0])&&x.classList.add('ok'));seen(s);s.t=c.end;await start(k,s,q.say[0]);await until(k,s,q.say[0]+q.say[1],()=>{s.t=c.end});pause();s.t=c.end;hint(s);next(k,s,ok?500:1900)}
async function playLine(k,s,o){if(s.single){s.o=W[s.wid].pic?{pic:W[s.wid].pic,picT:0,n:s.pn}:null;await start(k,s,s.seg[0]);await until(k,s,s.seg[1],t=>{if(s.o)s.o.picT=t-s.seg[0]+.3});pause();return}
  await start(k,s,s.seg[0]);setCap(s,s.l,o);await until(k,s,s.seg[1],t=>karaoke(s,t));pause();s.ws&&!o.hide&&s.cap.querySelector('.t').classList.add('all')}
/* swiping on means "knew it"; one button says you didn't */
function misser(s,done){const two=el('div','two','<button>Didn’t know it</button>'),v={a:null};s.box=el('div','ask mid');s.box.append(two);s.el.append(s.box);$('button',two).onclick=()=>{if(v.a!==null)return;v.a=false;two.innerHTML='<div class="lab">It will come round again</div>';done(false)};return v}
async function idle(k,s,p,settle,v){hint(s);s.leave=()=>{if(v.a===null){v.a=true;grade(s.wid,true);seen(s)}};let no=false;p.then(()=>no=true);if(ST.set.auto)next(k,s,1700);
  for(;;){const e=performance.now()+1500;while(performance.now()<e&&!no){if(!alive(k))throw 0;await raf()}if(no){no=false;p=new Promise(()=>{});await settle(false);await playLine(k,s,{key:s.wid,en:true});next(k,s,1100);return}await playLine(k,s,{key:s.wid,en:true})}}
async function runCheck(k,s){const w=W[s.wid];if(s.box){s.box.remove();s.box=null}s.capId=null;s.cap.innerHTML='';hint(s,false);let done;const p=new Promise(r=>done=r);
  const settle=async ok=>{if(!alive(k))throw 0;if(ok===null)return;grade(s.wid,ok);seen(s);if(!ok&&!s.again){s.again=1;later(s)}};
  if(s.kind==='say'){const single=s.single;s.t=s.seg[0];if(single&&s.o)s.o.picT=3;const ring=`<svg class="ring" viewBox="0 0 92 92" aria-hidden="true"><circle class="a" cx="46" cy="46" r="38"/><circle class="b" cx="46" cy="46" r="38" stroke-dasharray="239" /><text x="46" y="58"></text></svg>`;
    s.cap.innerHTML=`<div class="prompt">${esc(single?w.en:s.l.en)}</div>${ring}`;const b=$('.ring .b',s.cap),x=$('text',s.cap),T=single?2600:2400+s.l.t.length*70,e=performance.now()+T;let skip=false;s.skip=()=>skip=true;
    while(performance.now()<e&&!skip){if(!alive(k))throw 0;if(!s.stop){const r=(e-performance.now())/T;b.style.strokeDashoffset=239*(1-r);x.textContent=Math.ceil(r*T/1000)}await raf()}s.skip=null;
    if(single)s.cap.innerHTML=`<div class="t all" style="--fs:40px" lang="${P.lang}">${esc(vis(w.show))}</div>${ST.set.tr?`<div class="tr">${esc(latin(w.show))}</div>`:''}<div class="en">${esc(w.en)}</div>`;
    const v=misser(s,done);
    await playLine(k,s,{key:s.wid,en:true});await idle(k,s,p,settle,v);return}
  if(s.kind==='listen'){s.t=s.seg[0];await start(k,s,s.seg[0]);setCap(s,s.l,{hide:true,en:false});await until(k,s,s.seg[1]);pause();await pauseFor(k,650);const v=misser(s,done);await playLine(k,s,{key:s.wid,en:true});await idle(k,s,p,settle,v);return}
  if(s.kind==='pics'){s.box=el('div','ask','');s.box.style.top=`calc(var(--st) + 100px)`;const g=el('div','pics');s.op.forEach(o=>{const b=el('button'),c=el('canvas');c.width=c.height=260;b.append(c);b.setAttribute('aria-label','picture');b._o=o;requestAnimationFrame(()=>TOON.icon(c.getContext('2d'),o.pic));b.onclick=()=>{if(g.classList.contains('done'))return;g.classList.add('done');const ok=o.id===s.wid;b.classList.add(ok?'ok':'no');if(!ok)[...g.children].find(y=>y._o.id===s.wid).classList.add('ok');done(ok)};g.append(b)});s.box.append(g);s.el.append(s.box);s.o={pic:'none',picT:0,n:s.pn};
    s.cap.innerHTML=`<div class="t all" style="--fs:40px" lang="${P.lang}">${esc(vis(w.show))}</div>${ST.set.tr?`<div class="tr">${esc(latin(w.show))}</div>`:''}`;await start(k,s,s.seg[0]);await until(k,s,s.seg[1]);pause();const ok=await answer(p);if(!alive(k))throw 0;await settle(ok);s.cap.insertAdjacentHTML('beforeend',`<div class="en">${esc(w.en)}</div>`);await start(k,s,s.seg[0]);await until(k,s,s.seg[1]);pause();hint(s);next(k,s,ok?350:1500);return}
  if(s.kind==='build'){const toks=s.l.t.split(' ');s.t=s.seg[0];let n=0,miss=0;const clean=x=>vis(x).replace(/^[¿¡«"“]+|[.,!?…:;»"”]+$/g,'');s.cap.innerHTML=`<div class="en" style="visibility:visible">${esc(s.l.en)}</div><div class="t all slots" style="--fs:${fsize(s.l.t)}px"></div><div class="tiles"></div>`;const tl=$('.tiles',s.cap),sl=$('.slots',s.cap);
    shuf(toks.map((x,i)=>i)).forEach(i=>{const b=el('button','',esc(clean(toks[i])));b.lang=P.lang;b.onclick=()=>{if(clean(toks[i])===clean(toks[n])){b.classList.add('used');sl.textContent=vis(toks.slice(0,++n).join(' '));if(n===toks.length)done(miss<2)}else{miss++;b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake')}};tl.append(b)});
    const ok=await answer(p);if(!alive(k))throw 0;await settle(ok);await playLine(k,s,{key:s.wid,en:true});hint(s);next(k,s,600);return}
  if(s.kind==='hear'){const mk=()=>{const b=el('div','tiles');b.style.marginTop='12px';s.op.forEach(o=>{const x=el('button','',esc(o));x.lang=P.lang;x.onclick=()=>{if(b._d)return;b._d=1;const ok=o===s.right;x.style.background=ok?'#BFE3A0':'#F7B9A8';done(ok)};b.append(x)});return b};
    await start(k,s,s.seg[0]);setCap(s,s.l,{gap:s.gap});const tl=mk();s.cap.append(tl);await until(k,s,s.seg[1],t=>karaoke(s,t));pause();$('.t',s.cap).classList.add('all');const ok=await answer(p);if(!alive(k))throw 0;await settle(ok);await pauseFor(k,ok?120:500);await playLine(k,s,{key:s.wid,en:true});hint(s);next(k,s,ok?350:1500);return}
  /* mean */
  s.box=el('div','ask mid');s.box.append(options(s,s.op.map(x=>[x]),s.l.en,done,true));s.el.append(s.box);await playLine(k,s,{key:s.wid,en:false});const ok=await answer(p);if(!alive(k))throw 0;await settle(ok);await pauseFor(k,ok?100:700);await playLine(k,s,{key:s.wid,en:true});hint(s);next(k,s,ok?300:1500)}
/* a missed word comes round again a few videos later */
function later(s){let at=Math.max(SEC[SEC.length-1].i+1,s.i+5);at=Math.min(at,Q.length-1);if(Q[Q.length-1][0]==='end')Q.splice(at,0,['r',s.wid,'hear']);keep()}
/* the letters (only languages with their own alphabet) */
function letter(s,l){s.kind='letter';s.src={a:l.a,ev:[],lines:[],c:null};s.f=l.a;s.o={pic:l.pic||'none',picT:0,n:s.i%5};s.wid=null;s.L=l;s.card=el('div','card haspic on',`<div class="big" lang="${P.lang}" style="font-size:clamp(70px,calc(var(--cw)*.27),120px)">${esc(l.up)} ${esc(l.lo)}</div>`);s.el.append(s.card)}
async function runLetter(k,s){const l=s.L;s.cap.innerHTML=`<div class="prompt">${esc(l.snd)}</div><div class="t all" lang="${P.lang}" style="--fs:36px;margin-top:8px">${esc(l.w).replace(new RegExp(l.lo,"gi"),"<span class=\"hl\">$&</span>")}</div><div class="tr">${esc(latin(l.w))}</div><div class="en">${esc(l.en)}</div>`;for(;;){await start(k,s,0);await until(k,s,l.end,t=>{if(s.o)s.o.picT=t-l.at});pause();seen(s);hint(s);if(ST.set.auto){next(k,s,500);return}await pauseFor(k,1200)}}
/* the end of a day */
function finish(s){const n=D.n,nw=dayInfo(n).words.length,tot=Object.keys(ST.w).length,nx=dayInfo(n+1),ep=D.blocks[D.blocks.length-1].ep;s.src=ep;s.t=ep.end;s.el.append(el('div','nums',(nw?`<div><b>${nw}</b>new today</div>`:'')+`<div><b class="tot2">${tot}</b>of ${P.total} words</div>`));
  s.fin=el('div','fin',`<h2>Day ${n} done</h2><p>${nx?(nw?'Sleep on it. Tomorrow these words come back inside new stories.':'Old words keep coming back.'):'That was the last day. Come back any time: the words you are about to forget show up first.'}</p>${nx?`<button class="btn">Day ${n+1} now</button>`:'<button class="btn">Keep practising</button>'}`);s.el.append(s.fin);$('button',s.fin).onclick=()=>open(nx?n+1:n,true)}
async function runEnd(k,s){const n=D.n;if(!ST.done[n]){ST.done[n]=today();ST.clock=Math.max(ST.clock,Object.keys(ST.done).length);save()}$('.tot2',s.el).textContent=Object.keys(ST.w).length;paint(s);bar()}

/* ---------- scrolling ---------- */
const keep=()=>{ST.q[ST.day]={q:Q.map(x=>x.join('|')),p:cur?cur.i:0};for(const d in ST.q)if(+d!==ST.day)delete ST.q[d];save()};
const seen=()=>{keep();bar()};
function bar(){const p=Q.length>1?Math.min(1,(cur?cur.i:0)/(Q.length-1)):0;$('#bar i').style.width=(p*100).toFixed(1)+'%';$('#bar').setAttribute('aria-valuenow',Math.round(p*100))}
const count=()=>{$('#count').textContent=Object.keys(ST.w).length+' / '+P.total};
function go(d){const s=SEC.find(x=>x.i===cur.i+d);if(s)feed.scrollTo({top:s.el.offsetTop,behavior:'smooth'})}
function stopAll(){token++;pause()}
const wake=()=>{if(running&&cur&&!cur.stop&&!$('#sheet').open)run(cur)};
function activate(s,force){if(cur===s&&!force)return;const o=cur;if(o){clearTimeout(o.nx);if(o.leave&&s.i>o.i){o.leave();o.leave=null}if(o.kind==='word'&&s.i>o.i)meet(o.wid);hint(o,false)}hidePop();token++;pause();cur=s;grow();for(const x of SEC)Math.abs(x.i-s.i)<2?x.ready&&x.ready.then(()=>{if(cur&&Math.abs(x.i-cur.i)<2)mount(x)}).catch(()=>{}):unmount(x);
  for(let j=1;j<4;j++){const x=SEC.find(y=>y.i===s.i+j);if(x&&x.f)getAudio(x.f).catch(()=>{})}if(['ep','word','extra'].includes(s.kind))s.t=0;ST.q[ST.day]?(ST.q[ST.day].p=s.i,save()):keep();bar();if(running)run(s)}
let sc=0;feed.addEventListener('scroll',()=>{const y=feed.scrollTop,h=feed.clientHeight,s=SEC.find(x=>Math.abs(x.el.offsetTop-y)<h*.42);if(s&&s!==cur&&Math.abs(s.el.offsetTop-y)<h*.3)activate(s);clearTimeout(sc)},{passive:true});
function tap(s){if(s!==cur)return;if(s.skip){s.skip();return}if(s.kind==='end')return;s.stop=!s.stop;s.el.classList.toggle('stop',s.stop);if(s.stop){clearTimeout(s.nx);clock.t=now();clock.on=false;au.pause()}else if(au.src&&clock.f===s.f&&!au.ended){clock.at=performance.now();clock.on=true;au.play().catch(()=>{})}}
function rail(s,e){const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;if(a==='again'){s.stop=false;run(s);return}if(a==='slow'){ST.set.slow=!ST.set.slow;au.playbackRate=rate();clock.t=now()}else ST.set[a]=!ST.set[a];save();sync()}
function sync(){feed.querySelectorAll('.rail [aria-pressed]').forEach(b=>b.setAttribute('aria-pressed',ST.set[b.dataset.a]));if(cur){const e=$('.cap .en',cur.el);if(e&&['word','ep','extra'].includes(cur.kind))e.classList.toggle('off',!ST.set.en);if(['word','ep','extra'].includes(cur.kind))cur.capId=null}}
addEventListener('keydown',e=>{if($('#sheet').open||!cur)return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();go(e.key==='ArrowDown'?1:-1)}else if(e.key===' '&&!e.target.closest('button:not(.tap)')){e.preventDefault();tap(cur)}});

/* ---------- a word's meaning on tap ---------- */
const pop=$('#pop');function hidePop(){pop.hidden=true;document.querySelectorAll('.w.pk').forEach(x=>x.classList.remove('pk'))}
feed.addEventListener('click',e=>{const w=e.target.closest('.w');if(!w||w.classList.contains('gap')){if(!e.target.closest('.rail'))hidePop();return}const s=cur,l=s&&s.line;if(!l)return;const ids=l.i[+w.dataset.i];if(!s.stop&&clock.on)tap(s);const parts=(ids||'').split('+').filter(x=>W[x]);
  pop.innerHTML=(parts.length?parts.map(x=>`<b lang="${P.lang}">${esc(vis(W[x].show))}</b><span>${esc(W[x].en)}</span>`+(W[x].note?`<small>${esc(W[x].note)}</small>`:'')).join(''):`<b lang="${P.lang}">${esc(w.textContent.replace(/[.,!?…¿¡]/g,''))}</b><span>${P.cast&&Object.values(P.cast).some(c=>low(w.textContent).startsWith(low(c.n).slice(0,3)))?'a name':'just a sound'}</span>`);pop.hidden=false});
pop.onclick=()=>{hidePop();if(cur&&cur.stop)tap(cur)};

/* ---------- menu ---------- */
const sheet=$('#sheet');let tab='days';sheet.addEventListener('close',()=>wake());sheet.addEventListener('click',e=>{if(e.target===sheet)sheet.close()});
function menu(t){if(t)tab=t;stopAll();if(cur)clearTimeout(cur.nx);sheet.innerHTML=`<div class="sh" role="tablist">${[['days','Days'],['words','Words'],['more','Settings']].map(([k,n])=>`<button role="tab" data-t="${k}" aria-selected="${tab===k}">${n}</button>`).join('')}<button class="x" aria-label="Close">${ic('x')}</button></div><div class="bd"></div>`;
  const b=$('.bd',sheet);sheet.querySelectorAll('[data-t]').forEach(x=>x.onclick=()=>menu(x.dataset.t));$('.x',sheet).onclick=()=>sheet.close();
  const known=Object.keys(ST.w),firm=known.filter(i=>ST.w[i].s>=2).length;
  if(tab==='days'){b.innerHTML=`<div class="tot"><div><b>${known.length}</b>words met</div><div><b>${firm}</b>sticking</div><div><b>${dueList(new Set()).length}</b>due now</div></div>`;P.days.forEach(d=>{const x=el('button','day'+(ST.done[d.n]?' done':'')+(d.n===ST.day?' cur':''),`<span class="n">${d.n}</span><span><b lang="${P.lang}">${esc(vis(d.t))}</b><small>${esc(d.en)}${d.words.length?` · ${d.words.length} words`:''}</small></span>`);if(!d.ready)x.disabled=true;x.onclick=()=>{sheet.close();open(d.n,d.n!==ST.day||!!ST.done[d.n])};b.append(x)});requestAnimationFrame(()=>{const c=$('.day.cur',b);if(c)b.scrollTop=c.offsetTop-b.clientHeight/3})}
  else if(tab==='words'){if(!known.length)b.innerHTML='<p class="about">Words you meet in the videos collect here.</p>';else{const u=el('ul','wl');known.map(i=>W[i]).filter(Boolean).reverse().forEach(w=>{const li=el('li','',`<button><b lang="${P.lang}">${esc(vis(w.show))}</b><span>${esc(w.en)}</span><i class="dots" aria-label="strength ${ST.w[w.id].s+1} of 5">${'●'.repeat(ST.w[w.id].s+1)}${'○'.repeat(4-ST.w[w.id].s)}</i></button>`);li.firstChild.onclick=async()=>{const c=(await getDay(w.day)).by['w:'+w.id];stopAll();await playAt(c.a,c.say[1]-.05);setTimeout(()=>{if(clock.f===c.a)pause()},(c.say[2]+.25)*1e3)};u.append(li)});b.append(u)}}
  else{const opt=(k,n,d)=>`<button class="opt" role="switch" data-k="${k}" aria-checked="${ST.set[k]}"><span>${n}<small>${d}</small></span><i></i></button>`;b.innerHTML=opt('en','English under the text','Turn it off when you feel brave')+(P.translit?opt('tr','Latin letters','How the words sound, and where the stress is'):'')+opt('slow','Slower voices','About 20% slower')+opt('auto','Scroll by itself','Hands-free: videos move on when they end')+`<button class="opt" data-reset="1"><span>Start over<small>Forget all progress in this language</small></span></button><div class="about">${P.about}</div>`;
    b.querySelectorAll('[data-k]').forEach(x=>x.onclick=()=>{const k=x.dataset.k;ST.set[k]=!ST.set[k];x.setAttribute('aria-checked',ST.set[k]);save();sync()});const r=$('[data-reset]',b);r.onclick=()=>{if(!r._s){r._s=1;$('small',r).textContent='Tap again to erase everything';return}localStorage.removeItem(KEY);removeEventListener('pagehide',saveNow);location.reload()}}
  if(!sheet.open)sheet.showModal()}
$('#daybtn').onclick=()=>menu('days');$('#count').onclick=()=>menu('words');

/* ---------- opening a day ---------- */
async function open(n,fresh){stopAll();running=false;ST.day=n;ST.clock=Math.max(ST.clock,Object.keys(ST.done).length);$('#dayname').textContent='Day '+n;count();try{D=await getDay(n)}catch{gate('No connection. Check it and try again.',()=>open(n,fresh));return}
  const sv=ST.q[n];if(sv&&!fresh&&sv.q.length){Q=sv.q.map(x=>{const a=x.split('|');if('eal'.includes(a[0])&&a[0]!=='end')a[1]=+a[1];return a});base=Math.max(0,Math.min(sv.p,Q.length-1)-5)}else{Q=makeQueue(D);base=0;delete ST.q[n]}
  SEC.forEach(unmount);SEC=[];feed.innerHTML='';cur=null;size();for(let i=base;i<Math.min(Q.length,base+9);i++)add(i);const at=sv&&!fresh?SEC.find(s=>s.i===sv.p)||SEC[0]:SEC[0];feed.scrollTop=at.el.offsetTop;activate(at);save();
  const nx=SEC[1];if(unlocked){$('#gate').hidden=true;running=true;run(at)}else gate()}
function gate(msg,cb){const g=$('#gate');g.hidden=false;const d=dayInfo(ST.day),back=Object.keys(ST.w).length;g.innerHTML=`<canvas aria-hidden="true"></canvas><h1 lang="${P.lang}">${esc(P.name)}</h1><p>${esc(msg||(back?`Day ${ST.day}: ${d.en}. ${back} words so far.`:P.hello))}</p><button class="btn">${msg?'Try again':back?'Go on':'Start'}</button>${P.other&&!msg?`<p style="font-size:15px;color:var(--soft)">${P.other}</p>`:''}`;
  const c=$('canvas',g);if(!msg||D){const w=Math.round(g.clientWidth*1.5);c.width=w;c.height=Math.round(g.clientHeight*.58*1.5);const t0=performance.now();TOON.compile(P.cover);(function f(){if(g.hidden||!c.isConnected)return;TOON.draw(c.getContext('2d',{alpha:false}),P.cover,(performance.now()-t0)/1e3%60);requestAnimationFrame(f)})()}
  $('button',g).onclick=()=>{if(msg){cb();return}unlocked=true;au.src=SIL;au.play().catch(()=>{});g.hidden=true;running=true;run(cur);feed.focus({preventScroll:true})}}
size();const m=/#(\d+)/.exec(location.hash);if(m&&dayInfo(+m[1]))ST.day=+m[1];if(!(dayInfo(ST.day)||{}).ready)ST.day=1;
Promise.all([document.fonts?Promise.race([Promise.all(['400 30px Dela','700 30px Ru','400 30px Sh','800 30px Sh','800 30px Ru'].map(f=>document.fonts.load(f,'Aañòя').catch(()=>{}))),wait(3000)]):0,fetch('course/occ.json?v='+P.v).then(r=>r.json()).then(o=>P.occ=o).catch(()=>P.occ={})]).then(()=>open(ST.day,false));
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
window.APP={ST,go,open,get Q(){return Q},get cur(){return cur},now,W,getDay};
})();
