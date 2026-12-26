{
const $=i=>document.getElementById(i),W=390,{cut,put,tint,shade,mix,mk}=Paper,TAU=Math.PI*2;
const app=$('app'),cv=$('stage'),g=cv.getContext('2d'),scr=$('pages'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),fmt=n=>Math.round(n).toLocaleString('en-GB'),ease=t=>t*t*(3-2*t);

/* ---------- everything the scenes are drawn from ---------- */
const {MENU,FOOD,hm,litres}=Mind;
const SKY={
 dawn:{ink:'#3a3444',a:'#f7ecdd',b:'#f5dccb',c:'#f1cfc0',sun:['#fdeccb','#fadcb6','#f6cbab','#f2bcab'],hill:['#cbd5c0','#b5c6b2','#ead9c1']},
 noon:{ink:'#3a3444',a:'#f8f2e6',b:'#dfe9ea',c:'#c9dce3',sun:['#fff3d3','#fce6b8','#f8d8a4','#f5cba0'],hill:['#c8d3ba','#b1c5ac','#eadbbf']},
 dusk:{ink:'#3a3444',a:'#f1e4e4',b:'#e3cfdc',c:'#d0c0da',sun:['#fce3c6','#f6cdb9','#ebb9b8','#dcaec2'],hill:['#bfb4d2','#aca3ca','#ddd0df']},
 night:{ink:'#fff8ec',dark:1,a:'#50567f',b:'#5d638e',c:'#6b709c',sun:['#fbf1da','#b9b8d6','#8f92bd','#787ca9'],hill:['#5f648f','#535982','#474d74']}};
const COL={ink:'#aac4dc',teal:'#a9cdc3',gold:'#efd093',coral:'#f2b5a2',plum:'#cbb6d6'};
const SIZE={Small:.7,Usual:1,Large:1.35};
const auto=()=>{const h=new Date().getHours();return h<6||h>=21?'night':h<11?'dawn':h<17?'noon':'dusk'};
const st={view:'out',size:'Usual',tab:'Usual',q:[],acts:[],act:null,motion:still?'off':'on',shape:0,build:50,sky:'auto',place:'coast',cloth:'ink',mine:[],prot:0,kcal:0,steps:0,shown:{prot:0,kcal:0,steps:0,fill:0},band:-1,day7:-1,runT:0,big:0};
let now=Mind.feel(),sum=Diary.sum(Diary.today());                      // how he is, and today's totals: refreshed whenever the diary changes
const D=()=>now,K=()=>SKY[st.sky==='auto'?auto():st.sky],goal=()=>Diary.set;

let H=844,s=2,img={},P={},page=0,off=0,tx=0,ty=0,ptx=0,pty=0,T=0,bits=[],fade=null,ready=false;

/* ---------- pictures fetched only when they are wanted, so the phone never holds them all ---------- */
const asked={},extra=[];
function pull(n){if(img[n])return img[n];if(!asked[n]){asked[n]=1;const i=new Image;i.onload=()=>{const c=mk(i.width,i.height);c.getContext('2d').drawImage(i,0,0);img[n]=c;extra.push(n);while(extra.length>10){const o=extra.shift();if(img[o].sh)img[o].sh.width=0;img[o].width=0;delete img[o];asked[o]=0}};i.onerror=()=>setTimeout(()=>asked[n]=0,8000);i.src='p/'+n+'.webp'}return null}
// where the trunk is in each picture: middle, half width, belly height, belly amount, widest limb
// the wheels and chain are drawn live behind him, so they turn as the road goes by
function spokes(g,o,h){const w=o.w0*h/o.height,X=u=>(u-.5)*w,Y=v=>(v-1)*h,R=.166*h,a=st.runT*2.2;g.save();g.strokeStyle='#7d849b';g.lineCap='round';g.shadowColor='rgba(92,72,108,.35)';g.shadowBlur=2*s;g.shadowOffsetY=1.5*s;g.lineWidth=1.15;
 for(const [u,v] of [[.2028,.8033],[.7868,.8067]]){const cx=X(u),cy=Y(v);g.beginPath();for(let i=0;i<18;i++){const q=a+i*TAU/18,l=i%2?.16:-.16;g.moveTo(cx+Math.cos(q+l*6)*5,cy+Math.sin(q+l*6)*5);g.lineTo(cx+Math.cos(q)*R,cy+Math.sin(q)*R)}g.stroke()}
 g.lineWidth=2;g.setLineDash([2.6,1.5]);for(const [p,q,d] of [[[.236,.788],[.45,.8],-1],[[.198,.903],[.44,.892],1]]){g.lineDashOffset=d*(a*9%4.1);g.beginPath();g.moveTo(X(p[0]),Y(p[1]));g.lineTo(X(q[0]),Y(q[1]));g.stroke()}g.restore()}
const FIG={'n-stand':[.5,.31,.44,.13,.24],'n-glad':[.5,.31,.44,.13,.24],'n-cheer':[.5,.18,.45,.13,.14],'n-slump':[.5,.31,.42,.13,.24],'n-drink':[.565,.27,.44,.13,.21],'n-eat':[.35,.25,.435,.09,.2],'q-stretch':[.5,.27,.46,.21,.36],'k-lift':[.5,.18,.36,.20,.15],'n-bike':[.4,.22,.3,.09,.1],'k-swim':[.6,.2,.6,.06,.1],'k-hike':[.5,.2,.34,.16,.2],
 'n-calm':[.5,.4,1,.05,0],'n-smile':[.5,.4,1,.05,0],'n-tired':[.5,.4,1,.05,0],'n-yawn':[.5,.4,1,.05,0]},TALL={cheer:1.023,slump:.969,glad:1},POSE={cheer:'cheer',slump:'slump',stretch:'glad'},figs=new Map;
function fig(n,col=COL[st.cloth]){const f=full(),key=n+col+f.toFixed(2);if(figs.has(key)){const v=figs.get(key);figs.delete(key);figs.set(key,v);return v}
 const a=img[n]||pull(n),c=img[n+'-c']||pull(n+'-c');if(!a||!c)return null;const [mid,T0,y,am,lim]=FIG[n],o=limbs(swell(flat([[a],[tint([[c,col]])]]),v=>{const q=1+f*(.03+am*bell(v,y,.11));return[q,q]},a.width*mid,a.width*T0,60),v=>1+f*.15*bell(v,.66,.36),a.width*lim);
 o.w0=a.width;figs.set(key,o);while(figs.size>4){const [k,v]=figs.entries().next().value;figs.delete(k);if(v.sh)v.sh.width=0;v.width=0}return o}
// draws a figure standing on (x, y), h tall
function stand(g,o,x,y,h,opt){const k=h/o.height;pic(g,o,-0+x-(o.w0/2+o.m0)*k,y-h,o.width*k,opt)}

/* ---------- outlines ---------- */
const wave=(w,h,y0,amp,n,ph,skew=0)=>x=>{x.moveTo(-30,h+30);x.lineTo(-30,y0);const N=n*2;for(let i=0;i<N;i++){const a=-30+(w+60)*i/N,b=-30+(w+60)*(i+1)/N,m=(a+b)/2,f=k=>y0+skew*k/w+Math.sin(ph+k/w*n*TAU*.5)*amp*(1+.35*Math.sin(k*.021+ph*2));x.bezierCurveTo(m,f(a),m,f(b),b,f(b))}x.lineTo(w+30,h+30);x.closePath()};
const sweep=(h,l,r)=>x=>{x.moveTo(-30,h+30);x.lineTo(-30,l);x.bezierCurveTo(70,l-10,150,l+16,205,(l+r)/2);x.bezierCurveTo(250,r-14,330,r+16,W+30,r-8);x.lineTo(W+30,h+30);x.closePath()};
const blob=(cx,cy,r,n,j,ph=0)=>x=>{for(let i=0;i<=180;i++){const a=i/180*TAU,q=r*(1+j*Math.sin(a*n/2+ph)+j*.45*Math.sin(a*3+n)+j*.3*Math.sin(a*5+ph*2));x[i?'lineTo':'moveTo'](cx+Math.cos(a)*q,cy+Math.sin(a)*q)}x.closePath()};
const star=(cx,cy,r)=>x=>{for(let i=0;i<10;i++){const a=i/10*TAU-1.57,q=i%2?r*.42:r;x[i?'lineTo':'moveTo'](cx+Math.cos(a)*q,cy+Math.sin(a)*q)}x.closePath()};
const strip=(w,h,k=3)=>x=>{x.moveTo(k,0);x.lineTo(w-1,k*.6);x.lineTo(w,h-k);x.lineTo(k*.5,h);x.lineTo(0,k);x.closePath()};
const cloud=(w,h)=>x=>{x.moveTo(0,h);x.bezierCurveTo(-4,h*.6,w*.14,h*.45,w*.22,h*.55);x.bezierCurveTo(w*.25,-h*.1,w*.55,-h*.12,w*.6,h*.3);x.bezierCurveTo(w*.72,h*.1,w*.9,h*.3,w*.86,h*.6);x.bezierCurveTo(w*1.02,h*.6,w*1.02,h,w*.95,h);x.closePath()};

/* ---------- cutting the scenery (runs again whenever the look changes) ---------- */
function build(){
 const k=K(),d=D(),B={};
 // Today
 B.t0=cut(W,H,x=>x.rect(-30,-30,W+60,H+60),k.a,{lift:0});
 B.t1=cut(W,H*.62,wave(W,H*.62,38,16,2,1.1,-20),k.b);B.t2=cut(W,H*.5,wave(W,H*.5,34,6,2,3.6,0),k.c);
 B.sun=k.sun.map((c,i)=>cut(420,420,blob(210,210,[92,124,158,196][i],[30,28,26,24][i],[.007,.022,.030,.034][i]),c,{lift:.8}));
 B.h=[cut(W,H*.36,wave(W,H*.36,44,6,2,.4,0),k.hill[0]),cut(W,H*.26,wave(W,H*.26,36,6,2,2.6,0),k.hill[1]),cut(W,112,wave(W,112,24,4,2,4.4,0),k.hill[2])];
 B.heart=cut(30,30,x=>{x.moveTo(15,28);x.bezierCurveTo(2,18,0,10,3,5);x.bezierCurveTo(7,0,13,2,15,8);x.bezierCurveTo(18,1,25,1,28,6);x.bezierCurveTo(30,13,26,20,15,28);x.closePath()},'#d98a86',{lift:.5});B.go=cut(214,50,strip(214,50,4),'#fffaf0');B.tab=cut(30,6,strip(30,6,1.5),'#e2ab7d',{lift:.25});
 B.cl=[cut(150,52,cloud(150,52),mix(k.c,'#ffffff',.6)),cut(110,40,cloud(110,40),mix(k.c,'#ffffff',.45))];
 // Food
 B.f0=cut(W,H,x=>x.rect(-30,-30,W+60,H+60),'#f8f1e4',{lift:0});
 B.f1=cut(W,H*.86,sweep(H*.86,H*.44,H*.15),'#f6e3c6');B.f2=cut(W,H*.6,sweep(H*.62,H*.215,H*.03),'#f0d3ac');B.f3=cut(W,H*.3,wave(W,H*.3,40,7,2,1,-8),'#e8c39a');B.f4=cut(W,112,wave(W,112,24,4,2,3),'#f3e4cf');
 B.disc=cut(84,84,blob(42,42,40,26,.012),'#fffaf0',{lift:1.1});B.tonight=cut(158,64,strip(158,64,4),'#fffaf0');B.plus=cut(34,34,x=>{x.rect(13,0,8,34);x.rect(0,13,13,8);x.rect(21,13,13,8)},'#c98468',{lift:.25,edge:1});
 // Move
 const sea=st.place==='coast';
 B.m0=cut(W,H,x=>x.rect(-30,-30,W+60,H+60),'#f7f1e5',{lift:0});B.m1=cut(W,H*.7,wave(W,H*.7,30,16,2,.6),'#e4ecec');
 B.msun=cut(150,150,blob(75,75,62,26,.02),k===SKY.night?'#fbf1da':'#f8dcae');
 B.far=cut(780,220,loop(780,220,sea?92:120,sea?38:16,sea?[2,5]:[2,3]),sea?'#c2d0c4':'#c0d0b6',{loop:1});
 B.mid=cut(780,190,loop(780,190,70,sea?22:14,[3,4]),sea?'#efdcbf':'#b1c6a8',{loop:1});
 B.sea=[0,1,2].map(i=>cut(780,120-i*24,loop(780,120-i*24,14,4+i,[9-i,14]),['#8fb1cb','#a5c3d8','#bcd4e3'][i],{lift:1,loop:1}));
 B.near=cut(780,150,loop(780,150,46,13,[2,5]),'#b7c9ac',{loop:1});B.path=cut(W,260,x=>{x.moveTo(-30,18);x.quadraticCurveTo(W/2,2,W+30,18);x.lineTo(W+30,300);x.lineTo(-30,300);x.closePath()},'#f8ecd8');
 B.front=cut(780,130,loop(780,130,34,4,[3,4]),'#cfdac6',{loop:1});B.dash=cut(46,9,strip(46,9,2),'#e8cfa9',{lift:.2});
 B.bub=cut(74,66,bubble,'#fffaf0',{lift:1.1});B.ask=cut(150,44,strip(150,44,4),'#fffaf0');
 B.flag=[cut(12,118,strip(12,118,2),'#b89a86'),cut(58,40,x=>{x.moveTo(0,0);x.quadraticCurveTo(28,10,58,4);x.lineTo(46,21);x.lineTo(56,40);x.quadraticCurveTo(26,32,0,38);x.closePath()},'#efa793')];
 B.tree=sea?cut(80,130,palm,'#93b195',{lift:.7}):cut(80,120,oak,'#93b195',{lift:.7});B.trunk=cut(12,70,x=>{x.moveTo(3,0);x.lineTo(9,0);x.quadraticCurveTo(7,40,12,70);x.lineTo(0,70);x.quadraticCurveTo(4,40,3,0);x.closePath()},'#b89a86',{lift:.5});
 B.house=[house(sea?'#fdf7ec':'#f7ecd9',sea?'#e8ad98':'#b89c8a',sea?0:1),house(sea?'#f8e9d2':'#fdf7ec',sea?'#dd9f8f':'#a88d7e',sea?0:1)];
 B.bird=cut(26,10,x=>{x.moveTo(0,4);x.quadraticCurveTo(7,-3,13,5);x.quadraticCurveTo(19,-3,26,4);x.quadraticCurveTo(19,2,13,9);x.quadraticCurveTo(7,2,0,4);x.closePath()},'#ffffff',{lift:.4});
 B.hold=cut(104,60,strip(104,60,4),'#fbe3b4');
 // Rest
 B.r0=cut(W,H,x=>x.rect(-30,-30,W+60,H+60),'#4d5379',{lift:0});B.r1=cut(W,H*.72,wave(W,H*.72,50,20,2,.4,40),'#585e88');B.r2=cut(W,H*.5,wave(W,H*.5,40,18,2,2.4,-30),'#666b98');B.r3=cut(W,H*.4,wave(W,H*.4,34,16,2,4.6,20),'#777ba8');
 B.bed=cut(W,200,wave(W,200,34,10,1,1.2,-40),'#8482b0');B.bed2=cut(W,220,wave(W,220,20,6,1,1.2),'#a29ec6'),B.hem=cut(W,112,wave(W,112,24,4,2,2),'#5c608c');
 B.moon=[cut(110,110,blob(55,55,48,30,.01),'#fbf1da'),cut(180,180,blob(90,90,78,26,.03),'#8286b4',{lift:.6}),cut(240,240,blob(120,120,108,22,.04),'#6a6f9c',{lift:.6})];
 B.star=[cut(16,16,star(8,8,7),'#fbe7bb',{lift:.4}),cut(10,10,star(5,5,4.5),'#fdf3dc',{lift:.3})];
 // Coach
 B.c0=cut(W,H,x=>x.rect(-30,-30,W+60,H+60),'#f7f0e4',{lift:0});B.c1=[250,196,140].map((r,i)=>cut(r*2,r*2,blob(r,r,r*.94,24-i*2,.03),['#efe0e2','#e6d3df','#dac8de'][i]));
 B.c2=cut(W,H*.56,wave(W,H*.62,34,6,1,2.7,-8),'#fbf5ea');B.c3=cut(W,112,wave(W,112,24,4,2,1),'#eee2e2');
 // Week
 B.w0=cut(W,H,x=>x.rect(-30,-30,W+60,H+60),'#f8f2e6',{lift:0});B.w1=cut(W,H*.8,wave(W,H*.8,40,26,1,.5,60),'#eef0ea');B.w3=cut(W,112,wave(W,112,24,4,2,3),'#dfe7e6');B.w2=cut(W,H*.42,wave(W,H*.42,40,22,1,3,-60),'#dfe7e6');
 wk();const seen=new Set;const pts=WK.map(q=>[q.x,q.y+4]);
 B.rib=[['#d5c0cf',34],['#f3cdb8',30]].map(([c,w],i)=>{const b=cut(W,H,x=>ribbon(x,pts,w,i?-4:0),c,{lift:.7});return b});
 B.pool=cut(92,22,blobE(46,11,42,8),'#cfc6d4',{lift:0});
 B.conf=['#efa793','#f5cf8e','#fffaf0','#a5c3d8','#cbb6d6','#b1c6a8'].map(c=>cut(9,14,strip(9,14,2),c,{lift:.3}));
 dress(B);const old=P;P=B;free(old);dom();
}
const blobE=(cx,cy,a,b)=>x=>{x.ellipse(cx,cy,a,b,0,0,TAU)};
function loop(w,h,y0,amp,[a,b]){return x=>{const f=k=>y0+Math.sin(k/w*TAU*a+1)*amp+Math.sin(k/w*TAU*b+2)*amp*.45;x.moveTo(-60,h+30);for(let i=-60;i<=w+60;i+=6)x.lineTo(i,f(i));x.lineTo(w+60,h+30);x.closePath()}}
function bubble(x){x.moveTo(8,60);x.quadraticCurveTo(14,56,15,48);x.bezierCurveTo(-6,38,-2,8,26,3);x.bezierCurveTo(50,-4,76,8,73,30);x.bezierCurveTo(70,50,44,56,28,52);x.quadraticCurveTo(20,60,8,60);x.closePath()}
function palm(x){for(let i=0;i<7;i++){const a=-3.5+i*.62,X=40+Math.cos(a)*40,Y=40+Math.sin(a)*30+12;x.moveTo(40,38);x.quadraticCurveTo(40+Math.cos(a)*24-6,20+Math.sin(a)*26,X,Y);x.quadraticCurveTo(40+Math.cos(a)*20+4,36+Math.sin(a)*14,40,38);x.closePath()}}
function oak(x){blob(40,40,38,14,.07)(x)}
function house(wall,roof,beams){const c=mk(1,1);const a=cut(64,46,strip(64,46,1),wall,{lift:.6}),r=cut(78,30,x=>{x.moveTo(0,30);x.lineTo(16,0);x.lineTo(64,1);x.lineTo(78,30);x.closePath()},roof,{lift:.7}),w=cut(11,14,strip(11,14,1),beams?'#a88d7e':'#9fbfc6',{lift:.3}),b=beams&&cut(5,46,strip(5,46,1),'#b89c8a',{lift:.2});return{draw(g,x,y,k){g.save();g.translate(x,y);g.scale(k,k);put(g,a,7,26);if(b)for(const i of [8,34,64])put(g,b,i,26);put(g,w,18,38);put(g,w,47,38);put(g,r,0,0);g.restore()}}}
function ribbon(x,p,w,dy){const dy0=(p[6][1]-p[0][1])/6,r=Math.min(18,dy0*.33),o0=(r/dy0*158-r)/(1-2*r/dy0),q=[[-60,p[0][1]-14],...p.map(([a,b],i)=>[i?a+(i%2?o0:-o0-(i===6?44:0)):a,b]),[W+70,p[6][1]+22]],c=[],seg=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/5);for(let k=0;k<n;k++)c.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])};let at=q[0];
 for(let i=1;i<q.length-1;i++){const v=q[i],u=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[0]-a[0])/l,(b[1]-a[1])/l,l]},A=u(v,q[i-1]),Z=u(v,q[i+1]),th=Math.acos(Math.max(-1,Math.min(1,A[0]*Z[0]+A[1]*Z[1]))),t=Math.min(r/Math.tan(th/2),A[2]*.45,Z[2]*.45),rr=t*Math.tan(th/2),a=[v[0]+A[0]*t,v[1]+A[1]*t],b=[v[0]+Z[0]*t,v[1]+Z[1]*t],m=[A[0]+Z[0],A[1]+Z[1]],ml=Math.hypot(m[0],m[1])||1,dl=rr/Math.sin(th/2),o=[v[0]+m[0]/ml*dl,v[1]+m[1]/ml*dl];
  seg(at,a);let s0=Math.atan2(a[1]-o[1],a[0]-o[0]),s1=Math.atan2(b[1]-o[1],b[0]-o[0]);while(s1-s0>Math.PI)s1-=TAU;while(s1-s0<-Math.PI)s1+=TAU;for(let k=0;k<=18;k++){const g=s0+(s1-s0)*k/18;c.push([o[0]+Math.cos(g)*rr,o[1]+Math.sin(g)*rr])}at=b}
 seg(at,q[q.length-1]);
 const e=c.map((o,i)=>{const a=c[Math.max(0,i-1)],b=c[Math.min(c.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,z=w/2;return[-(b[1]-a[1])/l*z,(b[0]-a[0])/l*z*.6]});
 x.moveTo(c[0][0]+e[0][0],c[0][1]+e[0][1]+dy);c.forEach((o,i)=>x.lineTo(o[0]+e[i][0],o[1]+e[i][1]+dy));for(let i=c.length-1;i>=0;i--)x.lineTo(c[i][0]-e[i][0],c[i][1]-e[i][1]+dy);x.closePath()}

/* ---------- his build: st.shape 0 = where he starts, 1 = his goal ---------- */
const bell=(y,c,w)=>Math.exp(-Math.pow((y-c)/w,2)),START=1,full=()=>(.25+st.build/100*1.5)*START*(1-st.shape);   // START = how much fuller than the goal he begins
// widens a picture row by row: the middle (half width T) stretches, whatever is outside it is carried outwards
function swell(im,k,cx,T,m,ak){const c=mk(im.width+2*m,im.height),x=c.getContext('2d');for(let y=0;y<im.height;y+=2){const [l,r]=k(y/im.height),L=Math.min(T,cx),Q=Math.min(T,im.width-cx),a=cx-L,b=cx+Q,h=2,x0=m+cx-L*l,x1=m+cx+Q*r,o=ak?ak(y/im.height):1;
  if(a>0)x.drawImage(im,0,y,a,h,x0-a*o,y,a*o+.6,h);if(b<im.width)x.drawImage(im,b,y,im.width-b,h,x1-.6,y,(im.width-b)*o+.6,h);
  x.drawImage(im,a,y,L,h,x0,y,L*l+.6,h);x.drawImage(im,cx,y,Q,h,m+cx,y,Q*r,h)}c.m0=m;return c}
const bodyK=v=>1+full()*(.04*bell(v,.10,.06)+.10*bell(v,.165,.03)+.11*bell(v,.26,.08)+.26*bell(v,.43,.10)+.12*bell(v,.58,.11)+.05*bell(v,.75,.12));
// thickens narrow parts only (arms, legs), each about its own middle. lim = widest run that counts as a limb
function limbs(im,k,lim,ok){const w=im.width,h=im.height,d=im.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data,c=mk(w,h),x=c.getContext('2d');c.m0=im.m0;
 for(let y=0;y<h;y+=2){const q=k(y/h);if(q<1.004){x.drawImage(im,0,y,w,2,0,y,w,2);continue}
  for(let i=0;i<w;){while(i<w&&d[(y*w+i)*4+3]<12)i++;const a=i;while(i<w&&d[(y*w+i)*4+3]>=12)i++;const n=i-a;if(n<1)break;const l=typeof lim==='function'?lim(y/h):lim,z=ok&&!ok(a/w,y/h)?1:1+(q-1)*cl((l-n)/(l*.18)),m=a+n/2;x.drawImage(im,a,y,n,2,m-n*z/2,y,n*z,2)}}
 return c}
// pushes the paper outwards inside a circle: cheeks, jaw, neck. list = [x, y, radius, pushX, pushY]
function push(im,list,f){const w=im.width,h=im.height,c=mk(w,h),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);if(f<.01){c.m0=im.m0;return c}
 for(const [cx,cy,R,px,py] of list){const X=Math.max(0,Math.floor(cx-R)),Y=Math.max(0,Math.floor(cy-R)),ww=Math.min(w,Math.ceil(cx+R))-X,hh=Math.min(h,Math.ceil(cy+R))-Y,A=x.getImageData(X,Y,ww,hh),s=A.data,O=x.createImageData(ww,hh),o=O.data;
  for(let j=0;j<hh;j++)for(let i=0;i<ww;i++){const u=(X+i-cx)/R,v=(Y+j-cy)/R,q=1-u*u-v*v,t=(j*ww+i)*4;let a=i,b=j;if(q<=0){for(let n=0;n<4;n++)o[t+n]=s[t+n];continue}{a=cl(i-px*f*q*q,0,ww-1.01);b=cl(j-py*f*q*q,0,hh-1.01)}
   const i0=a|0,j0=Math.min(b|0,hh-2),fx=a-i0,fy=b-j0,k=(j0*ww+i0)*4,W4=ww*4,w0=(1-fx)*(1-fy)*s[k+3],w1=fx*(1-fy)*s[k+7],w2=(1-fx)*fy*s[k+W4+3],w3=fx*fy*s[k+W4+7],al=w0+w1+w2+w3;if(al<1)continue;
   for(let n=0;n<3;n++)o[t+n]=(s[k+n]*w0+s[k+4+n]*w1+s[k+W4+n]*w2+s[k+W4+4+n]*w3)/al;o[t+3]=al}
  x.putImageData(O,X,Y)}
 c.m0=im.m0;return c}
const limbK=v=>1+full()*(.17*bell(v,.36,.13)+.17*bell(v,.72,.13)+.10*bell(v,.86,.07));
function flat(list){const a=list[0][0],o=mk(a.width,a.height),x=o.getContext('2d');for(const [im,al] of list){x.globalAlpha=al??1;x.drawImage(im,0,0)}return o}
// out of water: the same man, paler and greyer, like card left in the sun
function wilt(a){const c=mk(a.width,a.height),x=c.getContext('2d');x.drawImage(a,0,0);x.globalCompositeOperation='saturation';x.globalAlpha=.36;x.fillStyle='#8a8378';x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='screen';x.globalAlpha=.15;x.fillStyle='#e8c9a0';x.fillRect(0,0,c.width,c.height);x.globalAlpha=1;x.globalCompositeOperation='destination-in';x.drawImage(a,0,0);c.m0=a.m0;return c}
const small4=(o,k)=>{const c=mk(o.width*k,o.height*k),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(o,0,0,c.width,c.height);c.m0=(o.m0||0)*k;c.w0=(o.w0||0)*k;return c};
function shapeUp(B){const f=full(),body=(n,col)=>{const [mid,T0,y,am,lim]=FIG[n],a=img[n];const o=limbs(swell(flat([[a],[tint([[img[n+'-c'],col]])]]),v=>{const q=1+f*(.03+am*bell(v,y,.11));return[q,q]},a.width*mid,a.width*T0,60),v=>1+f*.10*(bell(v,.36,.14)+bell(v,.76,.16)),a.width*lim);o.w0=a.width;return o};
 B.me=body('n-stand',COL[st.cloth]);B.dry=wilt(B.me);
 // the look inside: the same man in pale tracing paper
 {const c=B.body=mk(B.me.width,B.me.height),x=c.getContext('2d');x.drawImage(B.me,0,0);x.globalCompositeOperation='source-atop';x.globalAlpha=.66;x.fillStyle='#fdf6ea';x.fillRect(0,0,c.width,c.height);c.m0=B.me.m0}
 const ek=v=>{const q=1+f*(.02+.06*bell(v,1,.3));return[q,q]},a=img['n-calm'],w=a.width,bust=col=>swell(flat([[a],[tint([[img['n-calm-c'],col]])]]),ek,w*.5,w*.4,60);
 B.eat=bust('#d3e2ea');B.gold=swell(tint([[img['n-calm-c'],'#e9bf78']]),ek,w*.5,w*.4,60);
 B.sleep=flat([[img['s-man']]]);
 for(const key of new Set(WK.filter(q=>!q.go).map(q=>q.im))){const [,n,gold]=key.split('-');const o=body('n-'+({sit:'slump',stretch:'glad'}[n]||n),gold==='g'?'#efc67f':'#b4cade');B[key]=small4(o,.36);o.width=0}}

/* ---------- the jointed man, seen from the side. Numbers are places in him's picture of the parts ---------- */
const J={head:[0,0,196,546],torso:[600,145,757,762],pelvis:[1020,255,1180,300],uarm:[145,820,318,905],farm:[890,860,957,925],thigh:[180,1460,292,1538],short:[180,1460,292,1538],shin:[845,1430,960,1495],foot:[820,1990,911,2045]};
const AX={thigh:[93.8,.20],short:[93.8,.20],uarm:[112.7,.22],farm:[71,.18],shin:[96.8,.18],foot:[0,0],head:[90,.03],torso:[0,0],pelvis:[90,.17]};
function man(cloth,short){const set=far=>{const d=far?'#d9cbd8':null,c=q=>far?mix(q,'#9a86a6',.3):q,o={
  uarm:tint([[img['m-uarm-s'],d],[img['m-uarm-c'],c(cloth)]]),farm:tint([[img['m-farm'],d]]),thigh:tint([[img['m-thigh'],d]]),short:tint([[img['m-short'],c(short)]]),shin:tint([[img['m-shin'],d]]),foot:tint([[img['m-shoe'],d]])};
  if(!far){o.head=flat([[img['m-head']]]);o.pelvis=tint([[img['m-pelvis'],short]]);
   o.torso=swell(tint([[img['m-torso'],cloth]]),v=>[1+full()*(.07+.09*bell(v,.75,.3)),1+full()*(.07+.31*bell(v,.66,.24))],85,85,90)}
  for(const k in o){const m=o[k].m0;o[k].sh=shade(o[k],9);o[k].m0=m}return o};return{n:set(0),f:set(1)}}
function dress(B){shapeUp(B);B.man=man(COL[st.cloth],'#aebad4');
 const small=m=>{for(const f of ['n','f'])for(const n in m[f]){const a=m[f][n],k=.36,o=mk(a.width*k,a.height*k),x=o.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(a,0,0,o.width,o.height);o.k=k;o.sh=a.sh;o.m0=a.m0;m[f][n]=o}return m};
 for(const m of new Set(WK.filter(q=>q.go).map(q=>q.m)))B[m]=small(man(m==='mg'?'#efc67f':'#b4cade','#aebad4'))}
const pose={
 run(p){const c=Math.cos(TAU*p),q=(1-Math.sin(TAU*p))/2,th=73-41*c,sh=th+14+92*Math.pow(q,1.6);return{th,sh,ft:sh-94-12*q}},
 walk(p){const c=Math.cos(TAU*p),q=(1-Math.sin(TAU*p))/2,th=87-22*c,sh=th+5+42*q*q;return{th,sh,ft:sh-92-6*q}}};
const rad=a=>a*Math.PI/180;
// kind: run | walk ; p = where in the stride ; (x,y) = the ground under him ; tall = his height on the page
function drawMan(g,M,kind,p,x,y,tall,lean=0){
 const L1=388,L2=403,LF=150,U1=287,k=tall/1880,f=pose[kind],a=f(p),b=f(p+.5),c=Math.cos(TAU*p),R=kind==='run';
 const ua=(R?100:93)+(R?46:20)*c,ub=(R?100:93)-(R?46:20)*c,fa=ua-(R?84:18),fb=ub-(R?84:18);
 const foot=q=>L1*Math.sin(rad(q.th))+L2*Math.sin(rad(q.sh))+LF*Math.max(.4,Math.cos(rad(q.ft)))+Math.max(0,Math.sin(rad(q.ft)))*170;
 const hip=-Math.max(foot(a),foot(b))-(R?34*Math.pow(Math.abs(Math.sin(TAU*p+.5)),2):0),tl=lean+(R?.10:.01)+(R?.02*Math.sin(TAU*2*p):0);
 g.save();g.translate(x,y);g.scale(k,k);
 {g.save();g.translate(40,6);g.scale(1,.12);const q=g.createRadialGradient(0,0,40,0,0,370);q.addColorStop(0,'rgba(96,78,110,.38)');q.addColorStop(1,'rgba(96,78,110,0)');g.fillStyle=q;g.fillRect(-370,-370,740,740);g.restore()}
 g.translate(0,hip);
 const part=(im,n,px,py,rot)=>{const j=J[n],ox=j[2]-j[0]+(im.m0||0)*2,oy=j[3]-j[1],sh=im.sh,[ax,q]=AX[n],fat=1+q*full(),fw=()=>{g.rotate(rad(ax));g.scale(1,fat);g.rotate(-rad(ax))},z=2/(im.k||1);
   g.save();g.translate(px+15,py+22);g.rotate(rot);fw();g.drawImage(sh,-ox-sh.m*2,-oy-sh.m*2,sh.width/sh.k*2,sh.height/sh.k*2);g.restore();
   g.save();g.translate(px,py);g.rotate(rot);fw();g.drawImage(im,-ox,-oy,im.width*z,im.height*z);g.restore()};
 const rot=(x,y)=>[x*Math.cos(tl)-y*Math.sin(tl),x*Math.sin(tl)+y*Math.cos(tl)];
 const leg=(S,q)=>{const kx=L1*Math.cos(rad(q.th)),ky=L1*Math.sin(rad(q.th)),ax=kx+L2*Math.cos(rad(q.sh)),ay=ky+L2*Math.sin(rad(q.sh));part(S.foot,'foot',ax,ay,rad(q.ft));part(S.shin,'shin',kx,ky,rad(q.sh-96.8));part(S.thigh,'thigh',0,0,rad(q.th-93.8));g.save();g.scale(1.07,1.02);part(S.short,'short',0,0,rad(q.th-93.8));g.restore()};
 const arm=(S,u,f,dx)=>{const [sx,sy]=rot(-42+dx,-558),ex=sx+U1*Math.cos(rad(u)),ey=sy+U1*Math.sin(rad(u));part(S.farm,'farm',ex,ey,rad(f-71));part(S.uarm,'uarm',sx,sy,rad(u-112.7))};
 arm(M.f,ub,fb,46);leg(M.f,b);
 const [hx,hy]=rot(26,-585);part(M.n.head,'head',hx,hy,tl*.5);const [wx,wy]=rot(0,-115);part(M.n.pelvis,'pelvis',wx,wy,tl*.5);leg(M.n,a);const [bx,by]=rot(5,-85);part(M.n.torso,'torso',bx,by,tl);arm(M.n,ua,fa,0);
 g.restore()}
function pic(g,im,x,y,w,o={}){const h=w*im.height/im.width,sh=im.sh||(im.sh=shade(im,o.b||16)),f=w/im.width,l=o.lift??1;g.drawImage(sh,x-sh.m*f+5*l,y-sh.m*f+8*l,sh.width/sh.k*f,sh.height/sh.k*f);g.drawImage(im,x,y,w,h);return h}

/* ---------- the six scenes. d = distance from centre, in screens ---------- */
const par=(d,z)=>-d*z*110+tx*z*9;                  // nearer pieces slide further
function paperBtn(g,id,b,w){const a=app.getBoundingClientRect(),u=W/a.width,r=$(id).getBoundingClientRect(),q=$(id).closest('section').getBoundingClientRect(),k=r.width*u/w;put(g,b,(r.left-q.left)*u,(r.top-a.top)*u,k,r.height*u/b.h)}
const SKYMAP=[[.07,.36,1],[.19,.41,0],[.33,.365,0],[.45,.42,1],[.27,.47,1],[.11,.50,0],[.40,.505,0],[.53,.35,0],[.96,.315,0],[.55,.49,0],[.03,.44,0]];
// he eats or drinks exactly what was tapped. Places are in him's picture: 460 wide for the stool, 430 for the glass
const INK={'ic-drop':'#6fa9cc','ic-moon':'#7f84b8','ic-talk':'#c98468'};
function inked(n){const a=pull(n);if(!a||!INK[n])return a;return a.ink||(a.ink=tint([[a,INK[n]]]))}
function meal(g,B,dx,hide){const a=st.act||st.last;if(!a)return;const eat=a.kind==='eat',o=fig(eat?'n-eat':'n-drink');if(!o)return;
 const h=Math.min(H*.64,540),k=h/o.height,w=o.w0*k,c=Math.max(0,a.t-.4),bite=eat?Math.max(0,Math.sin(c*TAU/1.05)):Math.sin(Math.min(1,c/2.1)*Math.PI);
 g.save();g.translate(W-w*.5-(eat?6:22)+dx,H-(eat?68:112)+hide*h*1.1);g.rotate(eat?-.012*bite:-.05*bite);g.scale(1,1+(eat?.008:.004)*bite);stand(g,o,0,0,h,{lift:1.1});
 const at=(px,py)=>[(px-o.w0/2)*k,-h+py*k];
 if(eat){const n=Math.min(a.list.length-1,Math.floor(c/1.05)),e=DISH[a.list[n]];if(e){const z=170*k*(1+.05*bite)*(1-.12*(c/1.05%1)),[x,y]=at(296,372);g.save();g.translate(x,y);g.shadowColor='rgba(80,60,90,.4)';g.shadowBlur=10*s;g.shadowOffsetY=4*s;g.drawImage(e,-z/2,-z/2,z,z);g.restore()}
  for(let i=0;i<4;i++){const t=(c*1.1+i*.27)%1;if(c>.2){const [x,y]=at(236,230);g.globalAlpha=1-t;put(g,B.conf[2],x+Math.sin(i*9)*14*t,y+t*90,.35);g.globalAlpha=1}}}
 else{const id=a.list[0],sip=FOOD[id]&&FOOD[id].sip,im=pull('n-sip');if(im&&sip&&id!=='r0'&&id!=='r7'){const L=B['liq'+id]||(B['liq'+id]=tint([[im,mix(sip,'#ffffff',.18)]])),[x,y]=at(0,0);g.drawImage(L,x,y,im.width*k,im.height*k)}}
 g.restore()}
const SCENE=[
 function today(g,d){const B=P,q=D(),k=K();put(g,B.t0,0,0);
  const sy=H*lerp(.60,.475,st.sunA??q.sun);for(let i=3;i>=0;i--){g.save();g.translate(W/2+par(d,.15+.05*(4-i)),sy+ty*2);g.rotate(T*(i%2?.05:-.035)*(i+1)*.5);const p=H*.170/196+.010*Math.sin(T*1.1+i);put(g,B.sun[i],-210*p,-210*p,p);g.restore()}
  if(k===SKY.night)for(let i=0;i<14;i++){const a=.6+.4*Math.sin(T*1.5+i*2);g.globalAlpha=a;put(g,B.star[i%2],(i*71)%W+par(d,.2),70+(i*97)%(H*.4));g.globalAlpha=1}
  put(g,B.t1,par(d,.3),H*.45);
  if(q.sky){const a=pull(q.sky==='dark'?'cl-6':'cl-0'),b=pull(q.sky==='dark'?'cl-7':'cl-1');if(a)pic(g,a,((T*5)%(W+260))-220+par(d,.35),H*.325,190,{lift:.6});if(b)pic(g,b,W-((T*3.4+90)%(W+240))+30+par(d,.45),H*.37,150,{lift:.6})}
  else{put(g,B.cl[0],((T*5)%(W+220))-170+par(d,.35),H*.33);put(g,B.cl[1],W-((T*3.4+90)%(W+200))+30+par(d,.45),H*.31)}
  put(g,B.t2,par(d,.45),H*.578-34);put(g,B.h[0],par(d,.6),H*.712-44);
  const top=H*.302,bh=H-top-144,x=W/2+par(d,1),y=H-144,w=bh*375/1072,f=bh/2010;st.in=lerp(st.in||0,st.view==='in'?1:0,.09);
  const hr=q.key==='win'?96:62,bt=(T*hr/60)%1,beat=Math.exp(-bt*7)*.07+Math.exp(-Math.pow((bt-.28)*16,2))*.04;
  put(g,B.h[1],par(d,.8),H*.838-36);{g.save();g.translate(x,y-3);g.scale(1,.13);const q=g.createRadialGradient(0,0,10,0,0,95);q.addColorStop(0,'rgba(96,78,110,.42)');q.addColorStop(1,'rgba(96,78,110,0)');g.fillStyle=q;g.fillRect(-95,-95,190,190);g.restore()}
  g.save();g.translate(x,y);g.rotate(tx*.008+Math.sin(T*.7)*.004);g.scale(1,1+Math.sin(T*1.5)*.003);
  const pn=q.pose&&POSE[q.pose],want=pn&&fig('n-'+pn);{const go=want?1:0,v=(st.dt||0)*2.4,z=st.pz||0;if(want&&st.lastPose!==pn&&z<.5)st.lastPose=pn;st.pz=want&&st.lastPose!==pn?Math.max(0,z-v):z<go?Math.min(go,z+v):Math.max(go,z-v)}const turn=Math.max(.02,Math.abs(Math.cos(Math.PI*ease(st.pz))));g.scale(turn,1);
  if(st.in<.99){const o=1-st.in,ww=w*B.me.width/(B.me.width-2*B.me.m0),rum=q.rumble&&T%5<.7?Math.sin(T*46)*1.1:0;
   if(st.pz<.5){g.globalAlpha=o;pic(g,q.dry?B.dry:B.me,-ww/2+rum,-bh,ww);g.save();g.translate(118*f,-bh+560*f);const z=(1+beat*2.8)*f*2.5;g.rotate(.1);g.scale(z,z);put(g,B.heart,-15,-15);g.restore()}
   if(st.pz>=.5&&st.lastPose){const c=fig('n-'+st.lastPose);if(c){const n=st.lastPose,hop=n==='cheer'?Math.abs(Math.sin(T*3.2))*7*Math.exp(-Math.max(0,T-(st.wonAt||-9))*.35):0;g.globalAlpha=o;g.save();g.translate(0,-hop);if(n==='slump')g.rotate(Math.sin(T*.8)*.012);stand(g,c,0,0,bh*TALL[n]);g.restore()}}
   g.globalAlpha=o}
  if(st.in>.01){g.globalAlpha=st.in;const im=B.body,n=bh/im.height;pic(g,im,-im.width/2*n,-bh,im.width*n);
   // his heart beats and his lungs fill: each is its own piece of paper
   const organ=(k,cx,cy,w,z,rot=0)=>{const o=pull(k);if(!o)return;const W1=w*n*z;g.save();g.translate(cx*n,-bh+cy*n);g.rotate(rot);pic(g,o,-W1/2,-W1*o.height/o.width/2,W1,{lift:.5,b:8});g.restore()};
   organ('og-stomach',12,436,104,1+.01*Math.sin(T*.8));organ('og-lungs',0,292,164,1+.03*Math.sin(T*1.5));organ('og-heart',22,322,62,1+beat*2.4,.12)}
  g.globalAlpha=1;
  g.restore();
  put(g,B.h[2],par(d,1.6),H-98);paperBtn(g,'plan',B.go,214);
  // what he wants, in a paper thought beside his head
  st.bb=lerp(st.bb||0,q.bubble&&st.in<.5?1:0,.12);if(q.bubble)st.bi=q.bubble;if(st.bb>.02&&st.bi){const im=inked(st.bi),z=st.bb*(1+.03*Math.sin(T*2.2)),X=W*.71+par(d,1.3),Y=H*.335+Math.sin(T*1.3)*3;g.save();g.translate(X+10,Y+60);g.scale(z,z);g.translate(-8,-60);put(g,B.bub,0,0);if(im){const k=(st.bi.startsWith('fd')?52:34)/Math.max(im.width,im.height);g.translate(37,28);g.rotate(Math.sin(T*1.9)*.07);g.drawImage(im,-im.width*k/2,-im.height*k/2,im.width*k,im.height*k)}g.restore()}
  // and what he has won
  if(q.prize&&st.in<.5){const im=pull(q.prize);if(im){const age=T-(st.wonAt??-9),t=ease(cl(age/.9)),k=78/Math.max(im.width,im.height),b=Math.exp(-Math.max(0,age-.9)*3)*Math.sin((age-.9)*14)*8;g.save();g.translate(W*.845+par(d,1.3),lerp(-80,H*.545,t)-Math.abs(age>.9?b:0));g.rotate(Math.sin(T*1.1)*.06);pic(g,im,-im.width*k/2,-im.height*k/2,im.width*k,{lift:1});g.restore()}}
  if(q.dry&&st.motion==='on')for(let i=0;i<3;i++){const im=inked('ic-drop'),t=(T*.32+i*.37)%1;if(im){g.globalAlpha=(1-t)*.9*(1-st.in);const k=13/im.height;g.drawImage(im,x+[-46,34,-40][i]+[-12,12,-6][i]*t,top+[30,24,44][i]+t*44,im.width*k,13);g.globalAlpha=1}}},
 function food(g,d){const B=P;put(g,B.f0,0,0);put(g,B.f1,par(d,.25)+Math.sin(T*.3)*5,H*.10);put(g,B.f2,par(d,.5)-Math.sin(T*.37)*6,H*.42);
  const im=B.eat,bh=Math.min(H*.70,620),m=im.m0*bh/im.height,ew=bh*814/1082,bw=ew+2*m,away=ease(st.away||0),x=W*.36-m+par(d,1)+away*W*.85,y=H-bh-52;
  if(away<.99){g.save();g.translate(x+bw/2,y+bh);g.rotate(Math.sin(T*.8)*.006+away*.08+(st.gulp||0)*.012*Math.sin(T*18));g.scale(1+.005*Math.sin(T*1.5),1);g.translate(-bw/2,-bh);pic(g,im,0,0,bw,{lift:1.6});
   // gold rises through the jumper as protein is eaten
   const qw=B.gold.width,qh=B.gold.height,k=.62,o=B.o||(B.o=mk(qw*k,qh*k)),z=o.getContext('2d'),w=o.width,h=o.height,lv=lerp(h*.89,h*.60,st.shown.fill);
   if(st.shown.fill>.004)for(const [dy,al,sp] of [[-11,.45,1],[0,1,-1.25]]){z.globalCompositeOperation='source-over';z.clearRect(0,0,w,h);z.drawImage(B.gold,0,0,w,h);z.globalCompositeOperation='destination-in';z.beginPath();z.moveTo(0,h);for(let i=0;i<=w+8;i+=8)z.lineTo(i,lv+dy+Math.sin(i*.021+T*sp)*7+Math.sin(i*.05-T*.8*sp)*3);z.lineTo(w+8,h);z.fill();g.globalAlpha=al;g.drawImage(o,0,0,bw,bh);g.globalAlpha=1}
   g.restore()}
  if(away>.01)meal(g,B,par(d,1),1-away);
  put(g,B.f3,par(d,1.2),H-142);put(g,B.f4,par(d,1.5),H-98);
  const r=$('add').getBoundingClientRect(),a=app.getBoundingClientRect(),u=W/a.width,X=22+par(d,.6),Y=(r.top-a.top)*u,pr=st.press||0;g.save();g.translate(X+42,Y+42);g.rotate(Math.sin(T*.9)*.03);g.scale(1-pr*.08,1-pr*.08);put(g,B.disc,-42,-42);g.rotate(pr*.6);put(g,B.plus,-17,-17);g.restore();
  if($('tonight').style.visibility!=='hidden')paperBtn(g,'tonight',B.tonight,158)},
 function move(g,d){const B=P,v=st.runT,L=W*2,gy=H*.735;put(g,B.m0,0,0);
  const tile=(b,sp,y,z)=>{let o=-((v*sp)%L)+par(d,z);while(o>0)o-=L;o=Math.round(o*s)/s;for(;o<W;o+=L)put(g,b,o,y)};
  put(g,B.msun,W*.66+par(d,.1),H*.30+ty*2);put(g,B.m1,par(d,.2),H*.40);
  put(g,B.cl[0],W-((v*4+T*4)%(W+200))+20,H*.34);put(g,B.cl[1],W-((v*6+T*5+260)%(W+200))+20,H*.42);
  for(let i=0;i<3;i++){const a=T*.5+i*2.1;put(g,B.bird,W-((T*(16+i*3)+i*140)%(W+80)),H*(.36+.025*i)+Math.sin(a*2)*5,.8,.8*(.55+.45*Math.sin(T*6+i)))}
  tile(B.far,9,H*.45,.35);
  if(st.place==='coast')B.sea.forEach((b,i)=>tile(b,12+i*5,H*.565+i*13+Math.sin(T*1.1+i*1.7)*3,.45+i*.05));
  tile(B.mid,26,H*.565+(st.place==='coast'?46:0),.6);
  for(let i=0;i<4;i++){const X=((i*195-v*52)%780+780)%780-90,w=X+30-par(d,.8)+v*52;B.house[i%2].draw(g,X+par(d,.8),H*.645+46+Math.sin(((X+30+v*52)%780)/780*TAU*2+1)*13+Math.sin(((X+30+v*52)%780)/780*TAU*5+2)*5.8-46,.62+.12*(i%2))}
  tile(B.near,52,H*.645,.8);
  if(!(sum.moves.length&&sum.moves[sum.moves.length-1].art==='swim'))for(let i=0;i<3;i++){const X=((i*300+60-v*64)%(900)+900)%900-120+par(d,.85),sw=Math.sin(T*1.3+i)*.05;g.save();g.translate(X,H*.70);put(g,B.trunk,-6,-66);g.translate(0,-62);g.rotate(sw);put(g,B.tree,-40,st.place==='coast'?-40:-62);g.restore()}
  put(g,B.path,par(d,.9),H*.70);
  for(let i=0;i<6;i++){const X=((i*86-v*150)%516+516)%516-60;put(g,B.dash,X,H*.70+Math.min(66,H*.3-172))}
  const G=goal().steps,left=G?cl((G-(sum.steps||0))/(G*.7)):9,fx=W*.66+left*W*1.5;if(fx<W+40){const X=fx+par(d,.95);put(g,B.flag[0],X,H*.70-104);g.save();g.translate(X+10,H*.70-100);g.transform(1,Math.sin(T*4)*.09,0,1+.05*Math.sin(T*5),0,0);put(g,B.flag[1],0,0);g.restore()}
  const m=sum.moves[sum.moves.length-1],k=m&&st.boost<.2&&{bike:'n-bike',swim:'k-swim',hike:'k-hike',lift:'k-lift'}[m.art],o=k&&fig(k),mh=Math.min(H*.45,400);
  if(o){if(k==='k-swim'){g.save();g.translate(W*.47+par(d,1.05),H*.60+Math.sin(T*1.6)*7);g.rotate(Math.sin(T*1.6+1)*.035);stand(g,o,0,40,130);g.restore();if(st.place==='coast')tile(B.sea[2],26,H*.60+Math.sin(T*1.1)*3,.9)}
   else{const lift=k==='k-lift',by=lift?Math.max(0,Math.sin(T*2.4))*5:Math.abs(Math.sin(T*(k==='n-bike'?7:4.4)))*3;g.save();g.translate(W*.5+par(d,1.05),gy+18-by*.5);g.rotate(k==='n-bike'?Math.sin(T*3.5)*.006:Math.sin(T*2.2)*.008);const fh=mh*(k==='n-bike'?.9:.97);if(k==='n-bike')spokes(g,o,fh);stand(g,o,0,0,fh);g.restore()}}
  else drawMan(g,B.man,pace()==='walk'&&st.boost<.2?'walk':'run',st.phase,W*.45+par(d,1.05)+st.boost*22,gy+18,Math.min(H*.45,400),D().lean+st.boost*.1+full()*.03);
  tile(B.front,230,H-110,1.5);paperBtn(g,'sprint',B.ask,150)},
 function rest(g,d){const B=P,br=Math.sin(T*.95),b2=Math.sin(T*.95-.5);put(g,B.r0,0,0);
  const mx=W*.80+par(d,.12),tip=st.tipB||H*.3,mz=.8,my=Math.max(H*.40,tip+94)+ty*3;put(g,B.moon[2],mx-120*mz,my-120*mz,mz);put(g,B.moon[1],mx-90*mz,my-90*mz,mz);put(g,B.moon[0],mx-55*mz,my-55*mz,mz);
  SKYMAP.forEach(([a,b,m],i)=>{if(H*b<tip+12)return;const q=(m?1.05:.75)*(1+.28*Math.sin(T*(.8+.13*i)+i*2));put(g,B.star[m?0:1],a*W+par(d,.12+(i%3)*.08)-(m?8:5)*q,H*b-(m?8:5)*q,q)});
  put(g,B.r1,par(d,.3)+Math.sin(T*.25)*6,H*.47);put(g,B.r2,par(d,.45)-Math.sin(T*.3)*6,H*.53);put(g,B.r3,par(d,.6),H*.59+br*2);
  const f=W/1189,y0=H-(2576-1610)*f-26,X=par(d,1);put(g,B.bed,X+110,y0+34);
  {const w=418,h=w*955/1940;g.save();g.translate(X-34,y0+204);g.scale(1,1+br*.009);pic(g,B.sleep,0,-h,w,{lift:1.3});g.restore()}put(g,B.bed2,X,y0+158);
  if($('addsleep').style.visibility!=='hidden')0;[[2,525,1732],[1,310,1688],[0,120,1658]].forEach(([i,ix,iy])=>{const im=img['band'+(i+1)+'-r'],w=im.width*f,h=im.height*f+30,sel=st.band===i?1:0;st.bl[i]=lerp(st.bl[i],sel,.12);
   g.save();g.translate(ix*f+X+42+par(d,.15*(3-i)),y0+4+(iy-1610)*f-b2*(3.2-i*.6)-full()*(9-i*2)-st.bl[i]*12);g.transform(1,0,.012*br,1,0,0);const sh=im.sh||(im.sh=shade(im,16));g.globalAlpha=.9;g.drawImage(sh,-sh.m*f+6,-sh.m*f+8+st.bl[i]*6,sh.width/sh.k*f,sh.height/sh.k*f+30);g.globalAlpha=1;g.drawImage(im,0,0,w,h);if(st.bl[i]>.02){g.globalAlpha=st.bl[i]*.25;g.globalCompositeOperation='lighter';g.drawImage(im,0,0,w,h)}g.restore()});put(g,B.hem,par(d,1.5),H-98);if($('addsleep').style.visibility!=='hidden')paperBtn(g,'addsleep',B.go,214)},
 function coach(g,d){const B=P;put(g,B.c0,0,0);B.c1.forEach((b,i)=>{const r=b.w/2;g.save();g.translate(W*.46+par(d,.15+i*.12),H*.28+ty*2);g.rotate(T*(i%2?.03:-.024));const p=1+(st.talk||0)*.02*Math.sin(T*7+i)+.01*Math.sin(T*.9+i);put(g,b,-r*p,-r*p,p);g.restore()});
  // his face changes with his day. The four portraits line up, so one melts into the next
  const face=({'h-laugh':'n-smile','h-smile':'n-smile','h-worn':'n-tired','h-yawn':'n-yawn'})[st.face||'h-smile']||'n-calm',now_=fig(face);if(now_&&st.pf!==face){st.pg=st.pf;st.pf=face;st.pt=st.pg?0:1}st.pt=Math.min(1,(st.pt??1)+(st.dt||0)*2.6);
  const h=H*.505,show=(o,al)=>{if(!o)return;const k=h/o.height;g.globalAlpha=al;pic(g,o,-o.width*k/2,-h,o.width*k,{lift:1.5});g.globalAlpha=1};
  g.save();g.translate(W-h*814/1082/2+12+par(d,1),H*.575);g.rotate(Math.sin(T*.75)*.008+(st.talk||0)*Math.sin(T*3.1)*.012+tx*.01);{const z=1+.004*Math.sin(T*1.5)+(st.talk||0)*.006*Math.sin(T*6);g.scale(z,z)}
  if(st.pf){if(st.pt<1&&st.pg)show(fig(st.pg),1);show(fig(st.pf),ease(st.pt))}g.restore();
  const cy=(st.wordsT||H*.55)-20;put(g,B.c2,par(d,1.2),cy-34);put(g,B.c3,par(d,1.5),H-98);
  const a=app.getBoundingClientRect(),u=W/a.width;for(const b of document.querySelectorAll('.strip')){const r=b.getBoundingClientRect(),wd=Math.round(r.width*u),ht=Math.round(r.height*u),key=wd+b.className+ht;const im=B[key]||(B[key]=cut(wd,ht,strip(wd,ht,4),b.classList.contains('b')?'#e7d6e2':'#f6d9b4'));if(b.dataset.on)put(g,im,(r.left-a.left)*u-d*W,(r.top-a.top)*u)}},
 function week(g,d){const B=P;put(g,B.w0,0,0);put(g,B.w1,par(d,.25),H*.2);put(g,B.w2,par(d,.4),H*.6);
  for(let i=0;i<9;i++)put(g,B.star[1],(i*37)%84+153+par(d,.2),H*.22+(i*131)%(H*.6),.8+.3*Math.sin(T+i));
  put(g,B.rib[0],par(d,.8),3);put(g,B.rib[1],par(d,.9),0);
  WK.forEach((q,i)=>{if(!q.n&&i<6)return;q.k=lerp(q.k||0,st.day7===i?1:0,.12);const z=1+q.k*.16,X=q.x+par(d,1+.1*(i%2)),Y=q.y-q.k*5;
   if(!q.go){const im=B[q.im],h=WH*q.h*z,w=h*im.width/im.height;g.save();g.translate(X,Y);g.rotate(Math.sin(T*(q.pose==='slump'?.6:.9)+i)*.014);pic(g,im,-w/2,-h,w,{lift:.8,b:20});g.restore()}
   else drawMan(g,B[q.m],q.go,(T*(q.go==='run'?1.25:.8)+i*.3)%1,X,Y,WH*z);g.globalAlpha=1});
  put(g,B.w3,par(d,1.4),H-98)}];
let WK=[],WH=120;
function wk(){const top=H*.285,bot=H-118;WH=Math.min(122,H*.130);const old=WK;WK=Mind.week().map((q,i)=>({...q,im:'w-'+q.pose+'-'+(q.gold?'g':'b'),m:q.gold?'mg':'mb',h:{stand:1,sit:.5,slump:.95,stretch:1.02,cheer:1.03}[q.pose],k:old[i]?.k,x:i%2?274:116,y:lerp(top+WH*.62,bot,i/6)}))}
const pace=()=>{const m=sum.moves[sum.moves.length-1];return m?(m.art==='run'?'run':'walk'):now.key==='win'?'run':'walk'};

/* ---------- words and controls ---------- */
const NAMES=['Today','Food','Move','Rest','Coach','Week'];
$('nav').innerHTML=NAMES.map((n,i)=>`<button data-go="${i}">${n}</button>`).join('');
let to=0,vel=0,drag=null,swiped=0;const go=i=>{to=Math.max(0,Math.min(5,i));if(still){off=to;vel=0}};
app.addEventListener('pointerdown',e=>{swiped=0;if(!e.isPrimary||e.target.closest('.sheet'))return;drag={x:e.clientX,y:e.clientY,o:off,on:0,lx:e.clientX,lt:e.timeStamp,v:0}});
app.addEventListener('pointermove',e=>{if(!drag||!e.isPrimary)return;const dx=e.clientX-drag.x,w=app.clientWidth;if(!drag.on){if(Math.abs(e.clientY-drag.y)>14&&Math.abs(e.clientY-drag.y)>Math.abs(dx)){drag=null;return}if(Math.abs(dx)<9)return;drag.on=1;drag.x=e.clientX;drag.o=off;swiped=1;app.setPointerCapture(e.pointerId);return}
 let o=drag.o-dx/w;if(o<0)o*=.3;if(o>5)o=5+(o-5)*.3;off=o;const dt=Math.max(1,e.timeStamp-drag.lt);drag.v=drag.v*.6-(e.clientX-drag.lx)/w/dt*1000*.4;drag.lx=e.clientX;drag.lt=e.timeStamp});
const drop=e=>{if(!drag)return;if(drag.on){const v=e.timeStamp-drag.lt>90?0:drag.v,b=Math.round(drag.o);vel=v;go(Math.max(b-1,Math.min(b+1,Math.abs(v)>.45?(v>0?Math.floor(off)+1:Math.ceil(off)-1):Math.round(off))))}drag=null};app.addEventListener('pointerup',drop);app.addEventListener('pointercancel',drop);
app.addEventListener('click',e=>{if(swiped){swiped=0;e.stopPropagation();e.preventDefault()}},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)go(+b.dataset.go)});
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName)){if(e.key==='Escape')shut();return}if(e.key==='ArrowRight')go(Math.min(5,page+1));if(e.key==='ArrowLeft')go(Math.max(0,page-1));if(e.key==='Escape')shut()});
let lookY=160,cap=840,fr=0,ft=0;const free=o=>{for(const v of Object.values(o||{}))if(v instanceof HTMLCanvasElement)v.width=0;else if(Array.isArray(v))v.forEach(q=>free({q}));else if(v&&typeof v==='object')free(v)};function fit(){setTimeout(()=>{const u=W/app.clientWidth,t=app.getBoundingClientRect().top,b=document.querySelector('.tip').getBoundingClientRect(),w=document.querySelector('#coach .words').getBoundingClientRect();st.tipB=(b.bottom-t)*u;st.wordsT=(w.top-t)*u;const h=$('today').querySelector('h1');lookY=h.offsetTop+h.offsetHeight+2;$('look').style.top=lookY+'px'});for(const h of document.querySelectorAll('[data-fit]')){const was=h.textContent;if(h.dataset.full)h.textContent=h.dataset.full;h.style.fontSize='100px';const r=document.createRange();r.selectNodeContents(h);const w=r.getBoundingClientRect().width,full=app.clientWidth-(h.closest('#move,#rest,#today')?52:78);if(h.dataset.full)h.textContent=was;h.style.fontSize=Math.min(H*.19*app.clientWidth/W,100*full/w)+'px'}}
/* ---------- putting the diary on the pages ---------- */
const add0=(id,v,w,ask)=>{const b=$(id);b.dataset.ask=v?'':ask;b.innerHTML='<b></b>';b.firstChild.textContent=v||'Add';b.append(w)};
function dom(){const q=now,g=goal(),s=sum,G=g.protein,C=g.calories;app.style.setProperty('--ink',K().ink);$('mood').textContent=q.mood;$('moodline').textContent=q.line;
 add0('s1',s.sleep!=null&&hm(s.sleep),s.sleep!=null?'asleep':'last night’s sleep','sleep');const w=Diary.weights().pop();add0('s2',s.kg?+s.kg.toFixed(1)+' kg':'',s.kg?'weight':w?'weight, was '+ +w.kg.toFixed(1):'your weight','weight');
 $('s3').innerHTML='<b></b>';$('s3').firstChild.textContent=fmt(C?Math.abs(C-s.k):s.k);$('s3').append(C?s.k>C?'calories over':'calories left':'calories so far');add0('s4',s.steps&&fmt(s.steps),s.steps?'steps':'your steps','steps');
 const bb=$('bubble');bb.hidden=!q.bubble;bb.setAttribute('aria-label',q.say||'');
 st.prot=G?Math.max(0,G-s.p):s.p;st.kcal=C?Math.abs(C-s.k):s.k;st.steps=s.steps||0;
 $('protline').textContent=!G?'protein so far':s.p>=G?`to go. ${s.p}g eaten, target reached`:'protein to go';$('kl').textContent=C?s.k>C?'calories over':'calories left':'calories so far';$('drunk').textContent=s.ml?litres(s.ml)+' drunk':'';
 meals();const i=Mind.idea(),h=new Date().getHours(),t=$('tonight');t.style.visibility=!G||i?'visible':'hidden';t.dataset.to=G?'idea':'goals';t.querySelector('img').src=src(i?i.id:'d0');t.querySelector('b').textContent=!G?'Your targets':(h<11?'Breakfast':h<16?'Lunch':h<21?'Dinner':'Snack')+' idea';$('tn').textContent=!G?'Tap to set them':!i?'':i.n.length>12?i.n:`${i.n}, ${i.p}g`;st.idea=i;
 const m=s.moves[s.moves.length-1],big=s.steps?fmt(st.shown.steps):m?(m.km?+m.km.toFixed(1)+' km':m.min?m.min+' min':Mind.DO[m.art][0]):'Ready';$('steps').textContent=big;$('steps').dataset.full=s.steps?fmt(s.steps):'';
 $('stepline').textContent=s.steps?g.steps?s.steps>=g.steps?'steps today. Goal reached':fmt(g.steps-s.steps)+' steps to go today':'steps today':m?Mind.move(m,1)+' today':'Nothing logged yet today';
 const past=Diary.all().filter(e=>e.kind==='move'&&e!==m).slice(-2).reverse(),low=$('moves');low.innerHTML='';for(const e of past){const li=document.createElement('li');li.textContent=Mind.dayName(e.day)+', '+Mind.move({...e,min:e.km?0:e.min});low.append(li)}if(s.steps&&m){const li=document.createElement('li');li.textContent='Today, '+Mind.move({...m,min:m.km?0:m.min});low.prepend(li);if(low.children.length>2)low.lastChild.remove()}if(!low.children.length)low.innerHTML='<li>Hold the page to make him run</li>';
 // sleep
 const nights=[];for(let n=0;n<14;n++){const d=Diary.sum(Diary.back(n));if(d.sleep!=null)nights.push(d)}st.nights=nights.slice(0,3);const z=s.sleep!=null?s:null;$('slept').textContent=z?hm(z.sleep):nights[0]?hm(nights[0].sleep):'Sleep';$('sleptline').textContent=z?'asleep last night':nights[0]?'asleep, '+Mind.dayName(nights[0].day):'No nights logged yet';
 const wk7=nights.filter(d=>d.day>=Diary.back(6)),note=Mind.patterns().find(p=>/sleep/.test(p));$('stage-say').textContent=wk7.length>2?`You average ${hm(Diary.mean(wk7.map(d=>d.sleep)))} this week`:nights.length?'Each blanket is one night. Touch one':'';$('tip').textContent=note||(nights.length?'A few more nights and I’ll start to see what helps you sleep.':'Tell me how long you slept each morning. Your watch or phone has the number.');
 $('addsleep').style.visibility=z?'hidden':'visible';
 // week
 const ww=Mind.weekWords(WK);$('wktitle').textContent=ww[0];st.wk=ww[1];if(st.day7<0)$('wk').textContent=ww[1];
 $('days').innerHTML=WK.map((w,i)=>`<button class="day" data-d="${i}" style="${i%2?'right':'left'}:24px;top:${(w.y-WH*.42)/H*100}%;text-align:${i%2?'right':'left'}" aria-label="${w.say}">${i===6?'Today':w.label}</button>`).join('');flag();fit()}
// the diary changed: work out how he is, and only cut new paper when his shape, clothes or week did
let last_='',due=0;const looks=()=>[WK.map(q=>q.im+q.go+q.m).join(),full().toFixed(2),st.cloth,K()===SKY.night,st.sky,st.place,auto()].join('|');
function soon(){if(!due)due=requestAnimationFrame(()=>{due=0;refresh()})}
function refresh(){const g=goal(),was=now;for(const k of ['cloth','sky','place','motion'])if(g[k])st[k]=g[k];if(still)st.motion='off';if(g.build!=null&&!st.sliding)st.build=g.build;if(!st.peekGoal&&!st.sliding)st.shape=Diary.shape();
 sum=Diary.sum(Diary.today());now=Mind.feel();if(now.win&&now.win!==was.win){st.wonAt=T+.3;if(ready&&(page===0||page===2))setTimeout(()=>party(W*.6,H*.42),700)}if(now.key!==was.key||!st.face)st.face=now.head;
 if(!ready)return;const keep=WK.map(q=>q.k);wk();WK.forEach((q,i)=>q.k=keep[i]);const l=looks();if(l!==last_){last_=l;build()}else dom();
 if(page===4&&!st.busy&&st.opened&&st.opened!==openKey())hello()}
setInterval(()=>{if(ready&&!document.hidden&&!typing())refresh()},60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden){refresh();Diary.retry()}});
function flag(){const f=$('flag'),n=Diary.unsaved,s=Diary.state;const t=window.POCKET&&s==='off'?'This phone won’t let Pulse keep a diary. Turn off private browsing.':s==='off'?'You’re not signed in to Claude, so nothing here is being kept.':s==='lost'?'The diary has closed. Reload to carry on.':n&&s!=='opening'?`${n} ${n===1?'thing':'things'} not saved yet. Tap to try again.`:'';f.hidden=!t;f.textContent=t+(t&&Diary.note?' '+Diary.note:'')}
$('flag').onclick=()=>Diary.state==='lost'?location.reload():Diary.retry();

const pop=n=>{const e=$(n);for(const o of document.querySelectorAll('.sheet.on'))if(o!==e)hide(o);e.hidden=false;e.offsetHeight;e.classList.add('on');e.scrollTop=0},hide=e=>{e.classList.remove('on');setTimeout(()=>{if(!e.classList.contains('on'))e.hidden=true},560)};
const shut=()=>{if(typing())document.activeElement.blur();const a=document.querySelectorAll('.sheet.on');if(a.length)st.peekGoal=0;a.forEach(hide);serve()};
app.addEventListener('pointerdown',e=>{if(!e.target.closest('.sheet,#look,#add,#bubble,.stat,.slip,#meals,.strip'))shut()});
const DISH={},src=id=>`p/fd-${id}.webp`,artOf=e=>e.kind==='move'?({lift:'ob-weights'}[e.art]||'ob-shoes'):e.kind==='sleep'?'ob-lamp':e.kind==='weight'?'ob-scales':e.kind==='steps'?'ob-watch':e.kind==='note'?'ic-pencil':FOOD[e.art]?'fd-'+e.art:e.kind==='drink'?'fd-r0':'';
function face(e){const s=document.createElement('span');s.className='pic';const a=artOf(e);if(a){const i=new Image;i.alt='';i.src='p/'+a+'.webp';s.append(i)}return s}
function meals(){const l=Diary.of(Diary.today()).filter(e=>e.kind==='food'||e.kind==='drink').slice(-4),u=$('meals');u.innerHTML='';for(const e of l){const li=document.createElement('li'),t=document.createElement('span'),b=document.createElement('b');b.textContent=e.p||e.kind==='food'?e.p+'g':litres(e.ml);t.append(b,e.name);li.append(face(e),t);if(e.id===st.new&&Date.now()-e.made<900){li.classList.add('new');requestAnimationFrame(()=>requestAnimationFrame(()=>li.classList.remove('new')))}u.append(li)}u.setAttribute('aria-label','Today’s food and drink. Tap to change')}

/* ---------- the shelf: one tap is one thing eaten ---------- */
const like=()=>{const t=new Date;return Diary.of(Diary.back(1)).filter(e=>(e.kind==='food'||e.kind==='drink')&&Math.abs(new Date(e.at).getHours()+new Date(e.at).getMinutes()/60-t.getHours()-t.getMinutes()/60)<2)};
function shelf(){const h=new Date().getHours(),ids=st.tab==='Usual'?Mind.usual(h):MENU[st.tab].slice(1).map((_,i)=>MENU[st.tab][0]+i),n=id=>st.mine.filter(e=>e.art===id).length;
 $('tabs').innerHTML=['Usual',...Object.keys(MENU)].map(k=>`<button data-tab="${k}" aria-pressed="${k===st.tab}">${k}</button>`).join('');$('sizes').innerHTML=Object.keys(SIZE).map(k=>`<button data-size="${k}" aria-pressed="${k===st.size}">${k}</button>`).join('');
 $('foods').innerHTML=ids.map(id=>`<button data-food="${id}" aria-label="${FOOD[id].n}, ${FOOD[id].p} grams of protein"><img src="${src(id)}" alt=""><span>${FOOD[id].n}</span>${n(id)?`<i>${n(id)}</i>`:''}</button>`).join('');$('same').style.visibility=like().length&&!st.mine.length?'visible':'hidden';tally()}
function tally(){const n=st.mine.length;$('done').textContent=n?`Done, ${n} added`:'Done';$('undo').style.visibility=n?'visible':'hidden'}
const put1=o=>{const e=Diary.add({made:Date.now(),...o});st.new=e.id;st.mine.push(e);if((e.kind==='food'||e.kind==='drink')&&e.day===Diary.today()&&e.art)st.q.push(e);navigator.vibrate?.(8);return e};
function log(id,m=SIZE[st.size]){return put1(Mind.entry(id,m))}
$('add').onclick=()=>{st.press=1;st.mine=[];st.tab='Usual';shelf();pop('shelf')};
$('foods').onclick=e=>{const b=e.target.closest('[data-food]');if(!b)return;const id=b.dataset.food;log(id);let i=b.querySelector('i');if(!i){i=document.createElement('i');b.append(i)}i.textContent=st.mine.filter(x=>x.art===id).length;b.querySelector('img').animate([{transform:'none'},{transform:'translateY(-16px) rotate(-7deg) scale(1.14)'},{transform:'none'}],{duration:420,easing:'cubic-bezier(.2,1.2,.4,1)'});$('same').style.visibility='hidden';tally()};
$('tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(b){const x=$('tabs').scrollLeft;st.tab=b.dataset.tab;shelf();$('tabs').scrollLeft=x}};
$('sizes').onclick=e=>{const b=e.target.closest('[data-size]');if(b){st.size=b.dataset.size;shelf()}};
$('same').onclick=()=>{for(const e of like()){const {id,day,at,made,...o}=e;put1({...o,src:'tap'})}shelf()};
$('undo').onclick=()=>{const e=st.mine.pop();if(e){Diary.remove(e.id);st.q=st.q.filter(x=>x.id!==e.id)}shelf()};
$('done').onclick=shut;$('say1').onclick=()=>tell();
$('peek').onclick=()=>{st.view=st.view==='in'?'out':'in';$('peek').setAttribute('aria-pressed',st.view==='in')};
$('tonight').onclick=()=>{if($('tonight').dataset.to==='goals'){tune();pop('tune');return}const i=st.idea;st.mine=[];st.tab=Object.keys(MENU).find(k=>MENU[k][0]===i.id[0]);shelf();pop('shelf');const b=$('foods').querySelector(`[data-food="${i.id}"] img`);b&&b.animate([{transform:'none'},{transform:'scale(1.18) rotate(-4deg)'},{transform:'none'}],{duration:700,delay:450})};
$('meals').onclick=()=>day(Diary.today());
// what was logged is eaten first, then drunk, then the gold rises
function serve(){if(!st.q.length)return;const f=st.q.filter(e=>e.kind==='food').map(e=>e.art),s=st.q.filter(e=>e.kind==='drink').map(e=>e.art);st.q=[];const act=(kind,list,dur)=>list.length&&st.acts.push({kind,list,t:0,dur});act('eat',f.slice(-3),.45+1.05*Math.max(2,Math.min(3,f.length))+.2);act('drink',s.slice(-1),2.7);for(const n of [...(f.length?['n-eat','n-eat-c']:[]),...(s.length?['n-drink','n-drink-c','n-sip']:[])])pull(n);for(const id of [...f,...s]){if(!DISH[id]){const i=new Image;i.onload=()=>DISH[id]=i;i.src=src(id)}}if(st.motion!=='on')st.acts=[]}

/* ---------- say it or type it ---------- */
const HERE=!!window.POCKET; // the phone copy: no Claude, so nothing that needs it is offered
const ASK={'':['What have you had, or done?','Two eggs on toast and a flat white, then a 5k run in 28 minutes'],sleep:['How long did you sleep?','7 hours 20'],weight:['What do you weigh today?','82.4 kg, or 13 stone 2'],steps:['How many steps so far?','8,400'],move:['What did you do?','Ran 5k in 28 minutes'],coach:['Ask me anything','What should I have for dinner?'],goal:['What are you aiming for?','150g of protein a day and get to 78 kg'],about:['What should I know about you?','I don’t eat mushrooms, and I run on Sundays']};
let ctx='',reading=0,photos=[];
// a phone photo is made smaller before Claude sees it; it is never kept
async function shrinkShot(file){const u=URL.createObjectURL(file);try{const i=new Image;await new Promise((y,n)=>{i.onload=y;i.onerror=n;i.src=u});const k=Math.min(1,1400/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.86));c.width=0;if(!b)throw 0;return b}finally{URL.revokeObjectURL(u)}}
function shots(){const s=$('shots');for(const b of s.children)URL.revokeObjectURL(b.dataset.u);s.innerHTML='';s.hidden=!photos.length;photos.forEach((p,n)=>{const b=document.createElement('button'),x=document.createElement('i'),u=URL.createObjectURL(p);b.dataset.u=u;b.style.backgroundImage=`url(${u})`;b.setAttribute('aria-label','Remove photo '+(n+1));x.textContent='×';b.append(x);b.onclick=()=>{if(reading)return;photos.splice(n,1);shots()};s.append(b)});$('tx').placeholder=photos.length?'Anything to add? Half of it, or two scoops':ASK[ctx][1];$('snap').hidden=HERE||ctx==='coach'||ctx==='goal'||ctx==='about'||photos.length>2}
$('snap').onclick=()=>{if(!reading&&!$('tgo').disabled)$('file').click()};
$('file').onchange=async()=>{const l=[...$('file').files].slice(0,3-photos.length);$('file').value='';let bad=0;const into=photos;if(l.length){$('th').textContent='Getting your photo ready.';$('tgo').disabled=true}for(const f of l)try{into.push(await shrinkShot(f))}catch(e){bad=1}$('tgo').disabled=false;if(into!==photos)return;shots();$('th').textContent=bad?'I couldn’t open that photo. Try taking it again.':photos.length?'Add a word about the amount if it helps, then tap Add.':'To speak, tap the microphone on your keyboard.'};
function tell(c=''){ctx=c;const [a,b]=ASK[c];$('tt').textContent=a;$('tx').placeholder=b;if(!reading){$('tx').value='';photos=[]}shots();$('th').textContent='To speak, tap the microphone on your keyboard.';$('tgo').textContent=c==='coach'?'Ask':'Add';$('tnote').hidden=true;pop('tell');$('tx').focus({preventScroll:true})}
$('tclose').onclick=shut;$('tx').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('tgo').click()}};
$('tgo').onclick=async()=>{const t=$('tx').value.trim();if(!t&&!photos.length||reading)return;if(ctx==='coach'&&!HERE){$('tx').value='';shut();go(4);ask(t);return}
 let items=photos.length?null:Mind.plain(t,ctx);if(!items&&ctx==='about'){items=[{kind:'fact',text:t}]}
 if(!items){reading=1;$('tgo').textContent='Reading';$('tell').classList.add('busy');$('th').textContent=photos.length?'Looking at your photo. This takes a little longer.':'Working out what that was. This takes a few seconds.';try{if(photos.length&&!await Mind.sees())throw{code:'blind'};items=await Mind.read(t,ctx,photos);if(!items.length)throw{code:'empty',say:items.say}}catch(e){if(HERE&&t){$('tx').value='';rows([put1({kind:'note',name:t.slice(0,240),src:'said',wait:true})],'Kept for Claude',['I could only read simple things here. Claude will turn this into an entry when you move your diary across.']);return}console.warn('reading failed',e&&e.code);$('th').textContent=(e&&e.code==='empty'?e.say||'I couldn’t find anything to log in that.':e&&e.code==='blind'?'Claude can’t look at photos here. Describe it instead.':Mind.why(e))+(t?' Your words are still here.':photos.length&&!(e&&(e.say||e.code==='blind'))?' Your photo is still here.':'');$('tnote').hidden=!t;return}finally{reading=0;$('tgo').textContent='Add';$('tell').classList.remove('busy')}}
 $('tx').value='';photos=[];shots();take(items)};
$('tnote').onclick=()=>{const t=$('tx').value.trim();if(t){$('tx').value='';rows([put1({kind:'note',name:t.slice(0,240),src:'said'})],'Kept as a note')}};
function take(items){st.mine=[];const kept=[],said=[];let q='';for(const i of items){if(i.kind==='goal'){Diary.saveSet(i.goal);const n={protein:v=>v+'g of protein a day',calories:v=>fmt(v)+' calories a day',steps:v=>fmt(v)+' steps a day',goalKg:v=>'goal weight '+v+' kg'};for(const k in i.goal)said.push('Target set: '+n[k](i.goal[k])+'.')}else if(i.kind==='fact'){Diary.learn(i.text,'you');said.push('Remembered: '+i.text.replace(/\.$/,'')+'.')}else if(i.kind==='question')q=HERE?'':i.text;else{delete i.text;kept.push(put1(i))}}
 if(kept.length||said.length)rows(kept,kept.length?'Added':'Got it',said);else shut();if(q){if(!kept.length&&!said.length)go(4);else st.next=q;if(!st.next)ask(q)}}

/* ---------- rows he can change ---------- */
const FIELD={food:[['p','g protein'],['k','kcal']],drink:[['ml','ml'],['k','kcal']],move:[['km','km'],['min','min']],weight:[['kg','kg']],sleep:[['h','hours'],['m','min']],steps:[['steps','steps']],note:[]};
function row(e){const r=document.createElement('div');r.className='r';const t=document.createElement('div'),n=document.createElement(e.kind==='sleep'||e.kind==='weight'||e.kind==='steps'?'b':'input');t.className='t';if(n.tagName==='INPUT'){n.value=e.name||'';n.maxLength=80;n.setAttribute('aria-label','Name');n.onchange=()=>{const v=n.value.trim();if(v)Diary.change(id,{name:v});else n.value=e.name}}else n.textContent=e.name;
 const f=document.createElement('div');f.className='f';let id=e.id;for(const [k,u] of FIELD[e.kind]){const l=document.createElement('label'),i=document.createElement('input');i.type='text';i.inputMode='decimal';i.value=e.kind==='sleep'?k==='h'?Math.floor(e.h):Math.round((e.h%1)*60):e[k]??'';i.setAttribute('aria-label',(e.name||'')+' '+u);i.onfocus=()=>i.select();i.onchange=()=>{const v=parseFloat(i.value.replace(/,/g,k==='steps'?'':'.'));if(!(v>=0)||v>1e5){i.value=e[k]??'';return}if(e.kind==='sleep'){const [a,b]=[...f.querySelectorAll('input')].map(x=>parseFloat(x.value)||0);if(a+b/60>0&&a<24)Diary.change(id,{h:+(a+b/60).toFixed(2)})}else Diary.change(id,{[k]:v,est:false})};l.append(i,u);f.append(l)}
 const w=document.createElement('small');w.textContent=(e.day!==Diary.today()?Mind.dayName(e.day)+', ':'')+(['sleep','weight','steps'].includes(e.kind)?'':Mind.clock(e.at))+(e.est?', estimate':e.src==='label'?', from the label':'')+(e.about?'. Counted as '+e.about:'');t.append(n,f,w);const x=document.createElement('button');x.className='x';x.setAttribute('aria-label','Remove '+(e.name||''));x.textContent='Remove';let gone=0;x.onclick=()=>{if(!gone){gone=Diary.remove(id)||e;st.q=st.q.filter(q=>q.id!==id);r.classList.add('gone');x.textContent='Put back'}else{const {id:_,...o}=gone;id=Diary.add(o).id;gone=0;r.classList.remove('gone');x.textContent='Remove'}};r.append(face(e),t,x);return r}
const foot=(...b)=>{const f=document.createElement('div');f.className='foot';for(const [t,fn,c] of b){const e=document.createElement('button');e.textContent=t;e.className=c||'txt';e.onclick=fn;f.append(e)}return f},head=t=>{const h=document.createElement('h2');h.textContent=t;return h},para=(t,c='note')=>{const p=document.createElement('p');p.className=c;p.textContent=t;return p};
const finish=()=>{const q=st.next;st.next='';shut();if(q){go(4);ask(q)}else if(st.acts.length&&page!==1)go(1)};
function rows(l,title,said=[]){const b=$('rows');b.innerHTML='';b.append(head(title));for(const t of said)b.append(para(t));for(const e of l)b.append(row(e));if(l.some(e=>e.est))b.append(para('Protein and calories are estimates. Change any that look wrong.'));b.append(foot(['Add more',()=>tell()],['Done',finish,'go']));pop('rows')}
function day(d){const b=$('rows'),l=Diary.of(d);b.innerHTML='';b.append(head(Mind.dayName(d,1)));const s=Diary.sum(d);b.append(para(l.length?[s.k?fmt(s.k)+' calories':'',s.p?s.p+'g protein':'',s.ml?litres(s.ml)+' drunk':''].filter(Boolean).join(', ')||'Logged that day:':'Nothing logged.'));for(const e of l)b.append(row(e));
 const f=foot(['Day before',()=>day(Diary.back(1,d))],...(d<Diary.today()?[['Day after',()=>day(Diary.back(-1,d))]]:[]),['Done',shut,'go']);b.append(f);pop('rows')}
function about(){const b=$('rows');b.innerHTML='';b.append(head('What I know about you'));const l=Diary.about;if(!l.length)b.append(para('Nothing yet. Tell me things as you go, or add one now. I use these in every answer.'));
 for(const a of l){const r=document.createElement('div');r.className='r k';const i=document.createElement('textarea');i.rows=2;i.value=a.text;i.setAttribute('aria-label','Something I know');i.onchange=()=>{if(i.value.trim())Diary.fix(a.id,i.value)};const x=document.createElement('button');x.className='x';x.textContent='Forget';x.onclick=()=>{Diary.forget(a.id);r.remove()};r.append(i,x);b.append(r)}
 const p=Mind.patterns();if(p.length){const h=document.createElement('h3');h.textContent='What your diary shows';b.append(h);for(const t of p)b.append(para(t))}
 const ad=Diary.advice.slice(-6).reverse();if(ad.length){const h=document.createElement('h3');h.textContent='What I’ve suggested';b.append(h);for(const a of ad)b.append(para(a.text.replace(/\.$/,'')+'. '+({yes:'You did it.',partly:'You partly did it.',no:'You didn’t.'}[a.result]||'')))}
 b.append(foot(['Add something',()=>tell('about')],['Done',shut,'go']));pop('rows')}

/* ---------- buttons on the pages ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('[data-ask]');if(b&&b.dataset.ask)tell(b.dataset.ask);else if(b&&b.dataset.to2)go(+b.dataset.to2)});
$('s2').onclick=()=>{if(!$('s2').dataset.ask)day(Diary.today())};$('plan').onclick=()=>tell();$('sprint').onclick=()=>tell('move');$('know').onclick=about;$('addsleep').onclick=()=>tell('sleep');
$('bubble').onclick=()=>{const a=now.act;if(a==='water'){log('r0',1);go(1);setTimeout(serve,250)}else if(a==='food'){go(1);$('add').click()}else if(a==='rest')go(3);else if(a==='coach')go(4);else tell()};
{const m=$('move');m.addEventListener('pointerdown',e=>{if(!e.target.closest('button'))st.hold=1});for(const k of ['pointerup','pointercancel'])addEventListener(k,()=>st.hold=0);m.oncontextmenu=e=>e.preventDefault()}
$('rest').onclick=e=>{if(e.target.closest('button'))return;const a=app.getBoundingClientRect(),x=(e.clientX-a.left)/a.width*1189,f=W/1189,y=((e.clientY-a.top)*W/a.width-(H-(2576-1610)*f-26))/f+1610;if(y<1690)return;const c=x+(y-1690)*.62;if(x<300&&y<2150)return;const i=c<980?0:c<1190?1:2,n=st.nights[i];st.band=i;$('stage-say').textContent=n?`${Mind.dayName(n.day)}, ${hm(n.sleep)}`:'This blanket is waiting for another night'};
$('days').onclick=e=>{const b=e.target.closest('.day');if(b)pickDay(+b.dataset.d)};
$('week').onclick=e=>{if(e.target.closest('button'))return;const a=app.getBoundingClientRect(),u=W/a.width,x=(e.clientX-a.left)*u,y=(e.clientY-a.top)*u;let m=1e9,n=-1;WK.forEach((w,i)=>{const q=Math.hypot(w.x-x,w.y-WH/2-y);if(q<m){m=q;n=i}});if(m<75)pickDay(n)};
function pickDay(i){if(st.day7===i){if(WK[i].n)day(WK[i].day);return}st.day7=i;$('wk').textContent=WK[i].say+(WK[i].n?' Tap again to open.':'')}

/* ---------- the coach ---------- */
let tk=0;function say(a,b,btn,after){const me=++tk,sp=(id,t)=>{const h=$(id);h.innerHTML='';t.split(' ').forEach((w,i)=>{if(i)h.append(' ');const s=document.createElement('span');s.className='w';s.textContent=w;h.append(s)})};sp('cq',a);sp('ct',b);$('ca').innerHTML='';$('cnew').textContent=after||'';shrink();const w=[...document.querySelectorAll('#coach .w')],each=Math.min(70,2600/w.length);st.talkT=1;w.forEach((e,i)=>setTimeout(()=>me===tk&&e.classList.add('on'),still?0:150+i*each));
 setTimeout(()=>{if(me!==tk)return;st.talkT=0;btn.forEach(([t,fn],i)=>{const e=document.createElement('button');e.className='strip'+(i?' b':'');e.textContent=t;e.dataset.on=1;e.onclick=fn;$('ca').append(e)});shrink()},still?0:300+w.length*each)}
// long answers get smaller type before they are ever allowed to run into the menu
function shrink(){const w=document.querySelector('#coach .words');for(let z=0;z<5;z++){w.dataset.z=z;const a=app.getBoundingClientRect(),n=$('nav').getBoundingClientRect().top-a.top;if(w.offsetTop+w.offsetHeight+($('ca').children.length?0:62)<=n-6)break}}
const anything=['Ask anything',()=>tell('coach')],openKey=()=>{const o=Mind.opener();return o.h+o.a};
function hello(){const o=Mind.opener();st.opened=openKey();st.face='h-'+(o.mood||'smile');if(o.score){const f=r=>()=>{st.opened='';Diary.score(o.score,r);if(r==='yes'){st.face='h-laugh';party(W*.5,H*.4)}st.opened='';say(r==='yes'?'Good. That’s how it’s done.':r==='no'?'No problem.':'Partway counts.',r==='yes'?'I’ll remember that this one suits you.':'I’ll remember, and suggest something that fits you better.',HERE?[['Food idea',()=>go(1)]]:[['What next?',()=>ask('What should I focus on today?')],anything])};say(o.h,o.a,[['Yes',f('yes')],['Partly',f('partly')],['No',f('no')]]);return}
 say(o.h,o.a,HERE?[['Food idea',()=>go(1)],['Log something',()=>tell()]]:[...o.ask.map(t=>[t,()=>ask(t)]),anything])}
async function ask(q){if(st.busy)return;st.busy=1;st.said=1;st.opened='';st.face='h-curious';say('Let me look.','Reading your diary.',[]);
 try{const a=await Mind.coach(q);const new_=a.learn.filter(t=>Diary.learn(t,'coach'));if(a.advice)Diary.advise(a.advice);st.face='h-'+a.mood;say(a.headline||'Here’s what I think.',a.answer,[...a.follow.slice(0,1).map(t=>[t,()=>ask(t)]),anything],new_.length?'Remembered: '+new_[0]:'')}
 catch(e){console.warn('coach failed',e&&e.code);st.face='h-worn';say('I couldn’t answer that.',Mind.why(e),[...(e&&['not_granted','sampling_disabled','none'].includes(e.code)?[]:[['Try again',()=>ask(q)]]),anything])}finally{st.busy=0}}

/* ---------- targets, his build and the scene ---------- */
function tune(){const g=goal(),set=(k,n,u,ph)=>`<label class="g">${n}<span><input type="text" inputmode="decimal" data-g="${k}" value="${g[k]??''}" placeholder="${ph}">${u}</span></label>`,row=(t,k,o)=>`<h3>${t}</h3><div class="row">${o.map(([v,n,c])=>`<button data-k="${k}" data-val="${v}" aria-pressed="${st[k]===v}" ${c?`class="sw" style="background:${c}" aria-label="${n}"`:''}>${c?'':n}</button>`).join('')}</div>`,kg=g.goalKg||Diary.weights().pop()?.kg;
 $('tune').innerHTML=`<h2>Your targets</h2><div class="gs">${set('protein','Protein','g a day','Not set')+set('calories','Calories','a day','Not set')+set('steps','Steps','a day','Not set')+set('goalKg','Goal weight','kg','Not set')}</div>${!g.protein&&kg?`<button class="txt" id="sug">Use ${Math.round(kg*1.6/5)*5}g of protein (1.6g for each kg)</button>`:''}
 <h3 id="shl">How he looks today</h3><input id="shape" type="range" min="0" max="100" value="${st.build}" aria-labelledby="shl"><div class="ends"><span>Leaner</span><span>Fuller</span></div><button class="txt" id="pk" aria-pressed="${!!st.peekGoal}">${st.peekGoal?'Back to today':'Show me at my goal'}</button>
 `+row('What he wears','cloth',Object.entries(COL).map(([k,c])=>[k,k,c]))+row('Light','sky',[['auto','Follow the clock'],['dawn','Dawn'],['noon','Noon'],['dusk','Dusk'],['night','Night']])+row('Place','place',[['coast','Island coast'],['river','English village']])+row('Movement','motion',[['on','On'],['off','Off']])+`<p class="note">${HERE?'Your diary is kept only on this phone. Pulse never sends it anywhere. Photos and the coach are in the Claude version.':'Your diary is private to you. Pulse never sends it to anyone else. When you ask a question, Claude reads it to answer you.'}</p>`+'<div class="foot"><button class="txt" id="mv">Move my diary</button><button class="txt" id="kn">What I know</button><button class="go" id="td">Done</button></div>'}
// his diary moves between the phone copy and Claude by copy and paste, and only when he does it
function mover(){const b=$('rows'),to=HERE?'the Claude version':'the phone version',key='pulse.sent';b.innerHTML='';b.append(head('Move my diary'));b.append(para(`Copy what you’ve logged here, open ${to}, come to this same place and paste it. Nothing is added twice.`));
 const x=document.createElement('textarea'),n=para('');x.id='mvt';x.rows=4;x.placeholder='Paste here';x.setAttribute('aria-label','Diary to paste');n.setAttribute('aria-live','polite');b.append(x,n);
 const since=()=>{try{return+localStorage[key]||0}catch(e){return 0}},copy=async all=>{const t=Diary.pack(all?0:since()),c=(t.match(/"day":/g)||[]).length;if(!c&&!all){n.textContent='Nothing new since you last copied.';return}x.value=t;let ok=0;try{await navigator.clipboard.writeText(t);ok=1}catch(e){x.focus();x.select();try{ok=document.execCommand('copy')}catch(e){}}if(ok)try{localStorage[key]=Date.now()}catch(e){}n.textContent=ok?`Copied ${c} ${c===1?'entry':'entries'}. Now paste them in ${to}.`:'Press and hold the text above, then choose Copy.'};
 b.append(foot(['Copy new',()=>copy(0)],['Copy everything',()=>copy(1)],['Add',async()=>{const r=Diary.merge(x.value);if(!r){n.textContent='That isn’t a Pulse diary. Copy it from the other version first.';return}x.value='';const w=r.added.filter(e=>e.wait);let left=0;if(!HERE&&w.length){n.textContent='Claude is reading '+(w.length===1?'one entry':w.length+' entries')+'.';for(const e of w)try{const l=(await Mind.read(e.name,'')).filter(i=>!i.goal&&!i.text);if(!l.length)throw 0;l.forEach((i,k)=>{const o={...i,id:e.id+(k?'x'+k:''),day:i.day===Diary.today()?e.day:i.day,made:Date.now()};if(o.day===e.day)o.at=e.at;Diary.add(o)})}catch(_){left++}}
  const c=r.added.length;n.textContent=(c?`Added ${c} ${c===1?'entry':'entries'}.`:'Everything there was already here.')+(left?` Claude couldn’t read ${left}, so ${left===1?'it is':'they are'} kept as notes.`:'')},'go']));pop('rows')}
$('look').onclick=()=>{tune();pop('tune')};
let sq;const reshape=()=>{if(!sq)sq=requestAnimationFrame(()=>{sq=0;last_=looks();build()})};
$('tune').oninput=e=>{if(e.target.id!=='shape')return;st.sliding=1;st.build=+e.target.value;st.peekGoal=0;st.shape=Diary.shape();reshape()};
const LIM={protein:[20,400],calories:[1000,6000],steps:[500,60000],goalKg:[40,200]};
$('tune').onchange=e=>{if(e.target.id==='shape'){st.sliding=0;Diary.saveSet({build:st.build});return}const k=e.target.dataset.g;if(!k)return;const v=parseFloat(e.target.value.replace(/,/g,k==='goalKg'?'.':''));if(!e.target.value.trim())Diary.saveSet({[k]:null});else if(v>=LIM[k][0]&&v<=LIM[k][1])Diary.saveSet({[k]:k==='goalKg'?+v.toFixed(1):Math.round(v)});else e.target.value=goal()[k]??''};
$('tune').onclick=e=>{const id=e.target.id;if(id==='td')return shut();if(id==='kn')return about();if(id==='mv')return mover();if(id==='sug'){const kg=goal().goalKg||Diary.weights().pop().kg;Diary.saveSet({protein:Math.round(kg*1.6/5)*5});return tune()}if(id==='pk'){st.peekGoal=st.peekGoal?0:1;st.shape=st.peekGoal?1:Diary.shape();fade={c:snap(),t:1};reshape();e.target.textContent=st.peekGoal?'Back to today':'Show me at my goal';return}
 const b=e.target.closest('[data-k]');if(!b)return;const y=$('tune').scrollTop;st[b.dataset.k]=b.dataset.val;fade={c:snap(),t:1};Diary.saveSet({[b.dataset.k]:b.dataset.val});tune();$('tune').scrollTop=y};
const snap=()=>{const c=mk(cv.width,cv.height);c.getContext('2d').drawImage(cv,0,0);return c};
function party(x,y){if(st.motion!=='on')return;for(let i=0;i<46;i++)bits.push({x,y,vx:(Math.random()-.5)*330,vy:-160-Math.random()*300,r:Math.random()*6,w:(Math.random()-.5)*9,c:i%6,t:0})}

/* ---------- every frame ---------- */
app.addEventListener('pointermove',e=>{const a=app.getBoundingClientRect();ptx=(e.clientX-a.left)/a.width*2-1;pty=(e.clientY-a.top)/a.height*2-1});
st.bl=[0,0,0];st.boost=0;st.phase=0;st.sunA=null;
let last=0,cur=-1,slow=0;
const S0=()=>st.shown.steps=st.steps*.8;
function frame(t){requestAnimationFrame(frame);if(!ready)return;const dt=Math.min(.1,(t-last)/1000||.016);ft+=t-last;last=t;step(dt);if(++fr===90){if(ft/90>30&&cap>700&&!document.hidden&&Math.abs(off-Math.round(off))<.005){cap=700;size()}fr=0;ft=0}}
function step(dt){st.dt=dt;const mv=st.motion==='on'?1:0;T+=dt*mv;if(!(drag&&drag.on)){for(let n=4,h=dt/4;n--;){vel+=((to-off)*210-vel*27)*h;off+=vel*h}if(Math.abs(to-off)<.0006&&Math.abs(vel)<.01){off=to;vel=0}}scr.style.transform=`translate3d(${-off*app.clientWidth}px,0,0)`;const e=1-Math.pow(.02,dt);
 tx=lerp(tx,ptx+Math.sin(T*.4)*.4,.05);ty=lerp(ty,pty,.05);
 const n=Math.max(0,Math.min(5,Math.round(off)));if(n!==cur){[...scr.children].forEach((e,i)=>e.inert=i!==n);cur=page=n;app.dataset.tone=n===3||(n===0&&K().dark)?'dark':'light';$('look').style.visibility=n?'hidden':'visible';if(n===2)S0();if(n!==4)st.said=0;[...$('nav').children].forEach((b,i)=>i===n?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));if(n===4&&!st.said){st.said=1;hello()}if(n===1)st.shown.fill=Math.min(st.shown.fill,.15)}
 st.sunA=lerp(st.sunA??0,D().sun,e*.6);st.press=lerp(st.press||0,$('shelf').classList.contains('on')?1:0,.18);st.talk=lerp(st.talk||0,st.talkT||0,.1);
 st.boost=lerp(st.boost,st.hold&&page===2&&!(drag&&drag.on)?1:0,.08);const wm=pace()==='walk',lm=sum.moves[sum.moves.length-1],sp=(lm&&{lift:0,swim:.25,bike:1.6,hike:.5}[lm.art]!==undefined&&st.boost<.2?{lift:0,swim:.25,bike:1.6,hike:.5}[lm.art]:wm?.5:1.05)*(.9+.25*st.shape)+st.boost*1.5;st.runT+=dt*sp*mv;st.phase=(st.phase+dt*(wm&&st.boost<.2?.72:1.2+st.boost*.8)*mv)%1;
 {const S=st.shown,P0=goal().protein,fill=cl(sum.p/(P0||125));S.fill=lerp(S.fill,st.act||st.acts.length||st.q.length?S.fill:fill,e*.45);for(const k of ['prot','kcal','steps'])S[k]=Math.abs(S[k]-st[k])<.5?st[k]:lerp(S[k],st[k],e*.8);
  const set=(i,v)=>{const x=$(i);if(x.textContent!==v)x.textContent=v};set('prot',String(Math.round(S.prot)));set('kcal',fmt(S.kcal));if(sum.steps)set('steps',fmt(S.steps))}
 if(!st.act&&st.acts.length&&!document.querySelector('.sheet.on')&&page===1)st.act=st.acts.shift();
 {const a=st.act;st.away=cl((st.away||0)+(a||st.acts.length&&page===1&&!$('shelf').classList.contains('on')?dt*2.6:-dt*2.2));if(a){const hf=a.kind==='eat'?'n-eat':'n-drink';a.w=(a.w||0)+dt;if(st.away>.5&&(!hf||fig(hf)||a.w>4))a.t+=dt;if(a.t>a.dur||page!==1){st.act=null;if(!st.acts.length){st.gulp=1;}}else st.last=a}else if(st.away>.01)st.act=null}st.gulp=Math.max(0,(st.gulp||0)-dt*1.6);
 g.setTransform(s,0,0,s,0,0);
 for(let i=Math.floor(off);i<=Math.ceil(off);i++){if(i<0||i>5)continue;const d=i-off;g.save();if(d){const x=d*W;if(d>0){g.shadowColor='rgba(80,62,92,.4)';g.shadowBlur=26*s;g.shadowOffsetX=-6*s;g.fillStyle='#222';g.fillRect(x+4,-20,W,H+40);g.shadowColor='transparent';g.shadowBlur=0;g.shadowOffsetX=0}g.beginPath();g.moveTo(x+W+12,0);g.lineTo(x,0);for(let y=0;y<=H;y+=12)g.lineTo(x+(d>0?Math.sin(y*.017+1)*5+Math.sin(y*.05)*2:0),y);g.lineTo(x+W+12,H);g.closePath();g.clip();g.translate(x,0)}
  SCENE[i](g,-d*-1);g.restore()}

 bits=bits.filter(b=>{b.t+=dt;b.vy+=dt*420;b.x+=b.vx*dt;b.y+=b.vy*dt;b.r+=b.w*dt;g.save();g.translate(b.x,b.y);g.rotate(b.r);g.scale(1,Math.cos(b.t*7+b.w));put(g,P.conf[b.c],-4.5,-7);g.restore();return b.y<H+30&&b.t<4});
 if(fade){fade.t-=dt*1.6;if(fade.t<=0)fade=null;else{g.globalAlpha=ease(fade.t);g.drawImage(fade.c,0,0,W,H);g.globalAlpha=1}}
 {const n=[...$('nav').children],a=app.getBoundingClientRect(),u=W/a.width,f=i=>{const r=n[Math.min(5,Math.max(0,i))].getBoundingClientRect();return[(r.left+r.width/2-a.left)*u,(r.bottom-a.top)*u]},q=Math.floor(off),A=f(q),B=f(q+1),t=ease(cl(off-q));put(g,P.tab,lerp(A[0],B[0],t)-15,A[1]-9)}
 if(off<1){g.globalAlpha=cl(1-off*2.5);lookIcon();g.globalAlpha=1}
}
function lookIcon(){const r=T*.12;const x=W-39,a=app.getBoundingClientRect(),y=($('look').getBoundingClientRect().top-a.top)*W/a.width+23;for(const [i,k] of [[2,.17],[0,.15]]){g.save();g.translate(x,y);g.rotate(i?r:-r);put(g,P.sun[i],-210*k*(i?.75:.95),-210*k*(i?.75:.95),k*(i?.75:.95));g.restore()}}
function size(){const a=app.getBoundingClientRect();H=a.height*W/a.width;s=Math.min(devicePixelRatio||1,2.6)*a.width/W;s=Math.min(s,cap/W);Paper.S=s;cv.width=Math.round(W*s);cv.height=Math.round(H*s);build();for(const n of ['shelf','tune','rows','tell']){const b=cut(W,520,x=>{x.moveTo(-30,14);for(let i=-30;i<=W+30;i+=9)x.lineTo(i,12+Math.sin(i*.07)*3+Math.sin(i*.31)*2);x.lineTo(W+30,560);x.lineTo(-30,560);x.closePath()},'#fdf6ea',{lift:0,pad:0});$(n).style.backgroundImage=`url(${b.c.toDataURL('image/webp',.8)})`};if(ready)step(0)}
let rz,late=0;const typing=()=>/INPUT|TEXTAREA/.test(document.activeElement?.tagName||'')&&document.activeElement.type!=='range';addEventListener('focusout',()=>setTimeout(()=>{if(late&&!typing()){late=0;dispatchEvent(new Event('resize'))}},350));addEventListener('resize',()=>{clearTimeout(rz);if(typing()){late=1;return}rz=setTimeout(()=>{const p=page;size();off=to=p},180)});
const need='m-head m-torso m-pelvis m-uarm-s m-uarm-c m-farm m-thigh m-short m-shin m-shoe n-stand n-stand-c n-glad n-glad-c n-cheer n-cheer-c n-slump n-slump-c n-calm n-calm-c s-man band1-r band2-r band3-r'.split(' ');
Promise.all([...need.map(n=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{const c=mk(i.width,i.height);c.getContext('2d').drawImage(i,0,0);img[n]=c;ok()};i.onerror=()=>no(n);i.src='p/'+n+'.webp'})),Promise.race([document.fonts.load('500 90px Newsreader'),new Promise(r=>setTimeout(r,3500))])]).then(()=>{size();document.fonts.ready.then(fit);ready=true;step(.016);$('wait').classList.add('off');requestAnimationFrame(frame);Diary.on(soon);Diary.open()}).catch(n=>{$('wait').textContent='A piece of paper is missing. Please reload.';console.error(n)});
window.pulse={log,serve,refresh,tell,mem:()=>{let n=0;const w=o=>{for(const v of Object.values(o||{}))if(v instanceof HTMLCanvasElement){n+=v.width*v.height*4;if(v.sh)w({q:v.sh})}else if(v&&typeof v==='object')w(v)};w(P);w(img);w({f:Object.fromEntries(figs)});return Math.round(n/1e6)},st,go,step,get now(){return now},T:()=>T};
}
