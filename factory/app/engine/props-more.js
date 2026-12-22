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
