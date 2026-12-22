/* numbers (n0 … n1000000) and paint colours (c_red …) */
(()=>{
const COLS=[C.tom,C.teal,C.yel,C.blueD,C.pink,C.green];
const num=n=>{const s=n===1e6?'1000000':String(n),k=s.length,f=[0,330,270,215,170,0,0,112][k],w=[0,240,400,440,480,0,0,520][k];
 PROPS['n'+n]={w,h:k>6?250:330,d(){const y=k>6?-70:-34,c=COLS[n%6];ctx.lineJoin='round';ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.font=`400 ${f}px Dela`;
  G(()=>{ctx.translate(0,y);ctx.rotate(-.03+hash(n,2)*.05);const t=k>6?'1 000 000':s;ctx.lineWidth=26;ctx.strokeStyle=C.ink;ctx.strokeText(t,5,-2);ctx.fillStyle=c;ctx.fillText(t,0,0);
   if(k<3){/* a pair of eyes looking out of the last digit */const x=(k===1?0:f*.33),q=-f*.42,b=(T+n*.7)%3.4<.12;for(const d of[-17,17]){const e=ell(x+d,q,15,b?3:19,n+d,.3);fill(e,C.cream);ink(e,4);if(!b)fill(ell(x+d+Math.sin(T*.9+n)*4,q+3,6,8,n,.2),C.ink)}}});
  for(const d of[-1,1])if(k<3)shape(ell(d*w*.17,-12,34,12,n+d*3,.4),C.ink,0)}}};
for(let i=0;i<=20;i++)num(i);[30,40,50,60,70,80,90,100,1000,1e6].forEach(num);
const paint=(id,c,d)=>{PROPS['c_'+id]={w:330,h:330,d(){const p=[];for(let i=0;i<22;i++){const a=i/22*6.283,r=i%2?92+hash(i,d)*26:128+hash(i,d+3)*42;p.push([Math.cos(a)*r,-168+Math.sin(a)*r*.94])}
  const P=blob(p,d,1);shape(P,c,8);speck(P,.12);for(let i=0;i<4;i++){const a=hash(i,d+9)*6.28;shape(ell(Math.cos(a)*158,-168+Math.sin(a)*148,8+hash(i,d)*10,8+hash(i,d)*9,d+i,.4),c,5)}
  ink(curve([[-62,-222],[-36,-246],[0,-254]],d+1,.5),10,'rgba(255,255,255,.55)');const e=since(T%4,0,.2),b=(T+d*.37+.4)%3.1<.12;for(const s of[-24,24]){const q=ell(s+4,-170,17,b?3:21,d+s,.3);fill(q,C.cream);ink(q,4.5);if(!b)fill(ell(s+4+Math.sin(T*.8+d)*5,-167,7,9,d,.2),C.ink)}ink(curve([[-16,-128],[4,-120],[24,-128]],d+4,.4),6,id==='black'?C.cream:C.ink)}}};
[['red',C.tom],['blue','#3F78C4'],['green','#58A646'],['yellow',C.yel],['white','#FFFDF6'],['black','#2B2F3F'],['grey','#9DA3AD'],['brown','#8A5433'],['pink','#F49DB6'],['orange','#F28A2E'],['sky','#7CC4EA'],['purple','#8D5FB0']].forEach(([i,c],k)=>paint(i,c,300+k*31));
})();

/* a wig, the parrot's feather, a puddle */
(()=>{
PROPS.toupee={w:240,h:120,grip:[0,-50],d(){const P=blob([[-112,-8],[-104,-54],[-62,-96],[0,-108],[64,-98],[106,-56],[114,-8],[84,-20],[52,-4],[18,-22],[-20,-6],[-56,-22],[-88,-4]],700,.8);shape(P,'#2A3352',6);speck(P,.14);for(let i=0;i<5;i++)ink(curve([[-84+i*40,-30],[-66+i*38,-66],[-26+i*30,-92]],701+i,.4),4,'#4E5B86');ink(curve([[70,-34],[86,-22],[102,-22]],720,.3),5,'#9AA3B5')}};
PROPS.greenfeather={w:120,h:220,grip:[0,-20],d(){G(()=>{ctx.rotate(.16);const P=blob([[0,-14],[-30,-60],[-38,-120],[-18,-184],[10,-212],[30,-170],[34,-110],[22,-54]],730,.6);shape(P,'#5DB44E',6);speck(P,.12);fill(blob([[2,-150],[-16,-176],[10,-208],[26,-168]],731,.4),C.yel);ink(curve([[0,0],[2,-70],[4,-140],[8,-196]],732,.4),5);for(const y of[-70,-100,-130])for(const s of[-1,1])ink(curve([[2,y],[s*22,y-22]],733+y+s,.2),3.5)})}};
PROPS.puddle={w:300,h:60,d(){const P=blob([[-142,-16],[-96,-38],[-30,-34],[34,-48],[104,-36],[146,-18],[112,0],[40,6],[-24,-2],[-98,8]],740,.6);shape(P,'#7CC4EA',5);fill(ell(-50,-22,34,6,741,.3),'#D8F0FA');fill(ell(46,-28,18,4,742,.3),'#D8F0FA');for(const[x,y,r]of[[-168,-8,9],[172,-24,7],[156,2,5]])shape(ell(x,y,r,r*.7,743+x,.2),'#7CC4EA',4)}};
})();
