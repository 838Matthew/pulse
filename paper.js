// The paper itself: turns any outline into a piece of lit, grained, thick card with its own shadow.
const Paper=(()=>{
 let S=2;                                   // device pixels per design unit
 const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
 const grain=(()=>{const n=384,c=mk(n,n),x=c.getContext('2d'),d=x.createImageData(n,n),v=new Float32Array(n*n);let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(const [k,a] of [[1,.5],[3,.8],[9,.5]]){const m=Math.ceil(n/k),g=Array.from({length:m*m},r);
   for(let y=0;y<n;y++)for(let i=0;i<n;i++){const fx=i/k,fy=y/k,a0=fx|0,b0=fy|0,u=fx-a0,w=fy-b0,a1=(a0+1)%m,b1=(b0+1)%m;v[y*n+i]+=a*((g[b0*m+a0]*(1-u)+g[b0*m+a1]*u)*(1-w)+(g[b1*m+a0]*(1-u)+g[b1*m+a1]*u)*w-.5)}}
  for(let y=0;y<n;y++)for(let i=0;i<n;i++){const e=v[y*n+i]-v[((y+1)%n)*n+(i+1)%n],q=128+e*70+v[y*n+i]*22,o=(y*n+i)*4;d.data[o]=d.data[o+1]=d.data[o+2]=q;d.data[o+3]=255}
  x.putImageData(d,0,0);return c})();
 const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 const mix=(a,b,t)=>{a=hex(a);b=hex(b);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
 // trace(x) draws the outline in design units inside a w by h box
 function cut(w,h,trace,color,o={}){
  const p=o.pad??26,c=mk((w+2*p)*S,(h+2*p)*S),x=c.getContext('2d'),t=mk(c.width,c.height),y=t.getContext('2d');
  const set=k=>{k.setTransform(S,0,0,S,p*S,p*S)};
  set(y);y.beginPath();trace(y);y.fillStyle=color;y.fill('evenodd');
  y.globalCompositeOperation='source-atop';
  const g=y.createLinearGradient(0,0,o.loop?0:w*.6,h);g.addColorStop(0,mix(color,'#ffffff',.22));g.addColorStop(.45,color);g.addColorStop(1,mix(color,'#8a7796',.13));y.fillStyle=g;y.fillRect(-p-60,-p,w+2*p+120,h+2*p);
  // the grain, laid only where there is paper
  const k=mk(c.width,c.height),z=k.getContext('2d');z.drawImage(t,0,0);z.globalCompositeOperation='soft-light';z.globalAlpha=o.grain??.42;z.fillStyle=z.createPattern(grain,'repeat');z.fillRect(0,0,k.width,k.height);
  z.globalAlpha=1;z.globalCompositeOperation='destination-in';z.drawImage(t,0,0);
  // the thickness of the card: a pale sliver where the cut faces the light, a dark one where it turns away
  const lip=(dx,dy,col,a)=>{const q=mk(c.width,c.height),e=q.getContext('2d');e.drawImage(t,0,0);e.globalCompositeOperation='destination-out';e.drawImage(t,dx*S,dy*S);e.globalCompositeOperation='source-in';e.fillStyle=col;e.fillRect(0,0,q.width,q.height);z.globalCompositeOperation='source-atop';z.globalAlpha=a;z.drawImage(q,0,0);z.globalAlpha=1;q.width=0};
  const r=o.edge??1;lip(1.1*r,1.5*r,mix(color,'#ffffff',.72),.9);lip(-1*r,-1.3*r,mix(color,'#5d4a6c',.55),.34);t.width=0;
  const d=o.lift??1;
  if(d){x.save();if(d>=1){x.shadowColor='rgba(92,72,108,.30)';x.shadowBlur=24*S;x.drawImage(k,0,0)}x.shadowColor=o.shade||'rgba(92,72,108,.34)';x.shadowBlur=15*d*S;x.shadowOffsetX=6*d*S;x.shadowOffsetY=9*d*S;x.drawImage(k,0,0);x.shadowColor='rgba(92,72,108,.36)';x.shadowBlur=3*S;x.shadowOffsetX=1.6*S;x.shadowOffsetY=2.2*S;x.drawImage(k,0,0);x.restore()}
  x.drawImage(k,0,0);k.width=0;if(o.loop){const q=mk(Math.round(w*S),c.height);q.getContext('2d').drawImage(c,-p*S,0);return{c:q,p,px:0,w,h}}return{c,p,w,h}}
 const put=(x,b,px,py,sx=1,sy=sx)=>x.drawImage(b.c,px-(b.px??b.p)*sx,py-b.p*sy,b.c.width/S*sx,b.c.height/S*sy);
 // grey piece x colour
 function tint(list){const a=list[0][0],c=mk(a.width,a.height),x=c.getContext('2d');
  for(const [im,col] of list){const t=mk(a.width,a.height),y=t.getContext('2d');y.drawImage(im,0,0);if(col){y.globalCompositeOperation='multiply';y.fillStyle=col;y.fillRect(0,0,t.width,t.height);y.globalCompositeOperation='destination-in';y.drawImage(im,0,0)}x.drawImage(t,0,0)}return c}
 // a soft dark copy used as a shadow for photographed pieces
 function shade(im,b=12,k=.5){const m=b*2,c=mk((im.width+2*m)*k,(im.height+2*m)*k),x=c.getContext('2d'),o=5000;x.shadowColor='rgba(84,64,100,.55)';x.shadowBlur=b*k;x.shadowOffsetX=o;x.drawImage(im,m*k-o,m*k,im.width*k,im.height*k);c.m=m;c.k=k;return c}
 return{cut,put,tint,shade,mix,mk,set S(v){S=v},get S(){return S}}})();
