// A tiny procedural painter: gouache, coloured pencil and screenprint looks on a 2D canvas.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hex=h=>{h=h.replace('#','');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
const rgb=a=>`rgb(${a.map(v=>clamp(Math.round(v),0,255)).join(',')})`;
const toA=c=>typeof c==='string'?(c[0]==='#'?hex(c):c.match(/[\d.]+/g).slice(0,3).map(Number)):c;
const mix=(a,b,t)=>{a=toA(a);b=toA(b);return rgb(a.map((v,i)=>v+(b[i]-v)*t))};
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
function noise(x,y){const xi=Math.floor(x),yi=Math.floor(y),f=t=>t*t*(3-2*t),u=f(x-xi),v=f(y-yi);
  const a=hash(xi,yi),b=hash(xi+1,yi),c=hash(xi,yi+1),d=hash(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}

class Painter{
  constructor(cv,seed=1){this.cv=cv;this.c=cv.getContext('2d');this.W=cv.width;this.H=cv.height;this.r=mulberry(seed);this.k=0;this.c.lineCap='round';this.c.lineJoin='round'}
  R(a=1,b){return b===undefined?this.r()*a:a+(b-a)*this.r()}
  pick(a){return a[Math.floor(this.r()*a.length)]}
  // --- shapes: every shape is a dense list of points
  dense(p,closed=true,step=9){const o=[];const n=p.length;for(let i=0;i<(closed?n:n-1);i++){const a=p[i],b=p[(i+1)%n],d=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.round(d/step));for(let j=0;j<m;j++)o.push([a[0]+(b[0]-a[0])*j/m,a[1]+(b[1]-a[1])*j/m])}if(!closed)o.push(p[n-1]);return o}
  poly(...p){return this.dense(p)}
  rect(x,y,w,h){return this.dense([[x,y],[x+w,y],[x+w,y+h],[x,y+h]])}
  ell(x,y,rx,ry=rx,rot=0,a0=0,a1=Math.PI*2){const o=[],m=Math.max(14,Math.round((rx+ry)*.5));for(let i=0;i<m;i++){const t=a0+(a1-a0)*i/(m-(a1-a0<6.2?1:0)),X=Math.cos(t)*rx,Y=Math.sin(t)*ry;o.push([x+X*Math.cos(rot)-Y*Math.sin(rot),y+X*Math.sin(rot)+Y*Math.cos(rot)])}return o}
  arch(x,y,w,h,k=.5){const r=w/2,o=[[x,y+h]];for(let i=0;i<=16;i++){const t=Math.PI+Math.PI*i/16;o.push([x+r+Math.cos(t)*r,y+r*k*2+Math.sin(t)*r*k*2])}o.push([x+w,y+h]);return this.dense(o)}
  smooth(p,closed=true,m=10){const n=p.length,o=[],g=i=>closed?p[(i+n)%n]:p[clamp(i,0,n-1)];for(let i=0;i<(closed?n:n-1);i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);for(let j=0;j<m;j++){const t=j/m,t2=t*t,t3=t2*t;o.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(3*b[k]-a[k]-3*c[k]+d[k])*t3)))}}if(!closed)o.push(p[n-1]);return o}
  wob(p,amp){if(!amp)return p;const s=++this.k*17.3;return p.map(([x,y])=>[x+(noise(x*.045+s,y*.045)-.5)*2*amp,y+(noise(x*.045,y*.045+s)-.5)*2*amp])}
  path(p,closed=true){const q=new Path2D();p.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));if(closed)q.closePath();return q}
  box(p){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const[x,y]of p){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}return{x:a,y:b,w:c-a,h:d-b}}
  jit(col,t){const a=toA(col),l=this.R(-t,t);return rgb([a[0]+l+this.R(-t,t)*.35,a[1]+l+this.R(-t,t)*.3,a[2]+l+this.R(-t,t)*.5])}
  // --- gouache
  bristle(x,y,ang,len,w,col,al){const c=this.c,n=Math.max(2,Math.ceil(w/2.4)),ca=Math.cos(ang),sa=Math.sin(ang),bend=this.R(-.07,.07)*len;c.strokeStyle=col;for(let j=0;j<n;j++){if(this.r()<.18)continue;const o=(j/(n-1)-.5)*w,s=-len/2+this.R(len*.22),e=len/2-this.R(len*.3);c.globalAlpha=al*this.R(.35,1);c.lineWidth=this.R(.8,2.7);c.beginPath();c.moveTo(x+ca*s-sa*o,y+sa*s+ca*o);c.quadraticCurveTo(x-sa*(o+bend),y+ca*(o+bend),x+ca*e-sa*o,y+sa*e+ca*o);c.stroke()}c.globalAlpha=1}
  fill(pts,col,o={}){const{a=.15,tone=9,den=1,wob=2,sh=null,side='r',amt=.42,lt=null,grad=null,edge=1,al=1,sw,len}=o;const c=this.c,p=this.wob(pts,wob),q=this.path(p),b=this.box(p);
    const at=y=>{if(!grad)return col;const t=clamp((y-b.y)/b.h,0,1);for(let i=1;i<grad.length;i++)if(t<=grad[i][0]){const g=grad[i-1],h=grad[i];return mix(g[1],h[1],(t-g[0])/(h[0]-g[0]))}return grad[grad.length-1][1]};
    c.save();c.clip(q);c.globalAlpha=al;if(grad){const g=c.createLinearGradient(0,b.y,0,b.y+b.h);grad.forEach(s=>g.addColorStop(s[0],s[1]));c.fillStyle=g}else c.fillStyle=col;c.fillRect(b.x-2,b.y-2,b.w+4,b.h+4);c.globalAlpha=1;
    const s=Math.sqrt(b.w*b.h),W=sw||clamp(s*.12,5,44),L=len||clamp(s*.55,14,330),n=Math.min(1400,Math.ceil(b.w*b.h/(W*L)*2.6*den));
    for(let i=0;i<n;i++){const y=b.y+this.R(b.h);this.bristle(b.x+this.R(b.w),y,a+this.R(-.2,.2),L*this.R(.5,1.25),W*this.R(.6,1.2),this.jit(at(y+this.R(-.05,.05)*b.h),tone),this.R(.15,.5)*al)}
    const pass=(cc,sd,m)=>{for(let i=0;i<n*m;i++){const t=Math.pow(this.r(),2.1);let x=b.x+this.R(b.w),y=b.y+this.R(b.h);if(sd==='r')x=b.x+b.w*(1-t*.55);if(sd==='l')x=b.x+b.w*t*.55;if(sd==='b')y=b.y+b.h*(1-t*.55);if(sd==='t')y=b.y+b.h*t*.55;const va=sd==='r'||sd==='l'?Math.PI/2:0;this.bristle(x,y,va+this.R(-.25,.25),L*this.R(.4,.9),W*this.R(.5,.9),this.jit(cc,6),amt*this.R(.4,1))}};
    if(sh)pass(sh,side,1.1);if(lt)pass(lt,{r:'l',l:'r',b:'t',t:'b'}[side],.6);
    c.restore();if(edge){c.save();c.strokeStyle=this.jit(at(b.y+b.h/2),6);c.globalAlpha=.5*al;c.lineWidth=1.5;c.setLineDash([this.R(20,60),this.R(3,10)]);c.stroke(q);c.restore()}return p}
  // brush line with pressure
  line(p,col,w=3,o={}){const{taper=.6,sm=true,al=1,wob=.8}=o,c=this.c;let d=sm?this.smooth(p,false,12):this.dense(p,false,6);d=this.wob(d,wob);c.strokeStyle=col;c.globalAlpha=al;const n=d.length-1,s=this.R(99);for(let i=0;i<n;i++){const t=i/n,e=1-taper+taper*Math.sin(Math.PI*clamp(t*.92+.06,0,1));c.lineWidth=Math.max(.5,w*e*(.8+.4*noise(i*.13+s,s)));c.beginPath();c.moveTo(...d[i]);c.lineTo(...d[i+1]);c.stroke()}c.globalAlpha=1}
  dab(x,y,r,col,al=1){this.c.globalAlpha=al;this.c.fillStyle=col;this.c.fill(this.path(this.wob(this.ell(x,y,r*this.R(.8,1.2),r*this.R(.7,1.1),this.R(3)),r*.22)));this.c.globalAlpha=1}
  glow(x,y,r,col,al=.5){const g=this.c.createRadialGradient(x,y,0,x,y,r),a=toA(col);g.addColorStop(0,`rgba(${a},${al})`);g.addColorStop(1,`rgba(${a},0)`);this.c.fillStyle=g;this.c.fillRect(x-r,y-r,r*2,r*2)}
  leaf(x,y,len,ang,w,col,o={}){const t=(u,v)=>[x+Math.cos(ang)*u-Math.sin(ang)*v,y+Math.sin(ang)*u+Math.cos(ang)*v],b=o.bend||0;const p=this.smooth([t(0,0),t(len*.35,-w+b*.4),t(len*.75,-w*.6+b*.8),t(len,b),t(len*.7,w*.7+b*.8),t(len*.3,w+b*.4)]);this.fill(p,col,{a:ang,tone:13,wob:1,edge:0,...o});return p}
  // --- coloured pencil: hatching on its own layer, bitten by paper tooth
  pencil(pts,col,o={}){const{a=-.9,gap=4.2,al=.62,w=2.6,wob=2,over=5,pass=1}=o,c=this.c,p=this.wob(pts,wob),b=this.box(p),cx=b.x+b.w/2,cy=b.y+b.h/2,R=Math.hypot(b.w,b.h)/2+over;c.save();c.clip(this.path(p));for(let k=0;k<pass;k++){const g=a+k*.5;for(let d=-R;d<R;d+=gap*this.R(.55,1.45)){const m=this.R(-R*.12,R*.12);let s=-R+this.R(R*.15);while(s<R){const e=s+this.R(R*.5,R*1.6);c.strokeStyle=this.jit(col,12);c.globalAlpha=al*this.R(.55,1.1);c.lineWidth=w*this.R(.6,1.3);const f=(u,v)=>[cx+Math.cos(g)*u-Math.sin(g)*v,cy+Math.sin(g)*u+Math.cos(g)*v];c.beginPath();c.moveTo(...f(s,d));c.quadraticCurveTo(...f((s+e)/2,d+m*.12+this.R(-3,3)),...f(e,d+this.R(-3,3)));c.stroke();s=e-this.R(8)}}}c.restore();return p}
  out(pts,col,w=2.4,o={}){const p=this.wob(pts,o.wob??2.4),n=p.length;for(let k=0;k<(o.n??1);k++)this.line([...p,...p.slice(0,Math.ceil(n*.05))].map(([x,y])=>[x+k*1.6,y-k]),col,w,{sm:false,taper:.25,al:o.al??.85})}
  tooth(paper,str=.75){const c=this.c,d=c.getImageData(0,0,this.W,this.H),q=d.data,pp=toA(paper);for(let y=0,i=0;y<this.H;y++)for(let x=0;x<this.W;x++,i+=4){const n=noise(x*.62,y*.62)*.55+noise(x*.27+9,y*.27)*.3+hash(x,y)*.3;const t=clamp((n-.58)*3.2,0,1)*str;for(let k=0;k<3;k++)q[i+k]+= (pp[k]-q[i+k])*t}c.putImageData(d,0,0)}
  // --- finish: paper grain + pigment mottling
  grain(s=1){const c=this.c,d=c.getImageData(0,0,this.W,this.H),q=d.data;for(let y=0,i=0;y<this.H;y++)for(let x=0;x<this.W;x++,i+=4){const n=(hash(x,y)-.5)*9+(noise(x*.35,y*.35)-.5)*11+(noise(x*.012,y*.012)-.5)*9;const v=n*s;q[i]+=v;q[i+1]+=v;q[i+2]+=v*.9}c.putImageData(d,0,0)}
}

// --- screenprint: one flat ink per layer, slightly off register, multiplied onto the paper
Painter.prototype.ink=function(col,dx,dy,fn){const cv=document.createElement('canvas');cv.width=this.W;cv.height=this.H;const L=new Painter(cv,(this.k+3)*31),c=L.c;L.k=this.k+50;c.fillStyle=c.strokeStyle=col;L.flat=(p,w=2)=>{c.fillStyle=col;c.globalAlpha=1;c.fill(L.path(L.wob(p,w)))};L.cut=(p,w=1.6)=>{c.save();c.globalCompositeOperation='destination-out';c.fill(L.path(L.wob(p,w)));c.restore()};L.cutLine=(p,w,o)=>{c.save();c.globalCompositeOperation='destination-out';L.line(p,'#000',w,o);c.restore()};fn(L);const d=c.getImageData(0,0,this.W,this.H),q=d.data;for(let y=0,i=3;y<this.H;y++)for(let x=0;x<this.W;x++,i+=4)if(q[i]){const n=noise(x*.5,y*.5)*.5+hash(x+dx*9,y)*.35+noise(x*.02+dx,y*.02)*.35;q[i]*=n>.86?.25:n>.78?.7:.96}c.putImageData(d,0,0);this.c.save();this.c.globalCompositeOperation='multiply';this.c.drawImage(cv,dx,dy);this.c.restore()};
// --- cast and props, shared between scenes
const INK='#3b2340';
Painter.prototype.person=function(x,y,h,o={}){const u=h/100,d=o.d||1,g=this,X=v=>x+v*u*d,Y=v=>y-v*u,sk=o.skin||'#d99a72',rb=o.robe||'#e7a1a6',dk=mix(rb,INK,.28),S=p=>g.smooth(p.map(([a,b])=>[X(a),Y(b)]));
  g.fill(S([[-9,3],[-9,0],[2,-1],[3,3]]),o.shoe||'#eebd55',{wob:.6});g.fill(S([[3,3],[3,0],[14,-1],[14,2.5]]),o.shoe||'#eebd55',{wob:.6});
  if(o.back)o.back(X,Y,u);
  g.fill(S([[-5,83],[-12,77],[-14,55],[-18,28],[-20,4],[0,2],[18,4],[15,30],[12,56],[11,77],[5,83]]),rb,{a:1.5,sh:dk,side:d>0?'l':'r',amt:.4,wob:1.4});
  if(o.stripes)for(let i=-3;i<4;i++)g.line([[X(i*3),Y(76)],[X(i*4),Y(40)],[X(i*5.2),Y(5)]],o.stripes,u*1.1,{al:.75});
  g.line([[X(1),Y(80)],[X(1),Y(45)],[X(2),Y(6)]],dk,u*.7,{al:.5});
  g.fill(S([[-3.5,87],[-4,81],[4,80],[4,88]]),mix(sk,INK,.12),{wob:.4});
  if(o.hair!=='scarf')g.fill(S([[-13,82],[-9,86],[-3,82],[-3,76],[-9,73]]),mix(rb,INK,.1),{wob:.6});
  g.fill(g.ell(X(1.5),Y(94),8*u,9.4*u,.08*d),sk,{a:1.2,sh:mix(sk,'#a14a4a',.35),side:d>0?'l':'r',amt:.3,wob:.7});
  g.fill(S([[8.6,95.5],[11,92.4],[8.6,91.6]]),sk,{wob:.2,edge:0});
  g.dab(X(5),Y(90.6),2.3*u,'#e2696b',.42);
  g.line([[X(4),Y(95)],[X(5.6),Y(94.1)],[X(7.4),Y(95)]],INK,u*.75);g.line([[X(6.4),Y(88.2)],[X(7.6),Y(87.8)],[X(8.4),Y(88.6)]],'#a8434a',u*.7);
  const hc=o.hairCol||'#43283b';
  if(o.hair==='scarf'){g.fill(S([[7.5,100],[3,106],[-6,105],[-11,97],[-10,86],[-14,76],[-6,74],[2,81],[-3,88],[-2,97],[3,101]]),o.scarf||'#8fb7dc',{a:1.1,sh:mix(o.scarf||'#8fb7dc',INK,.3),side:d>0?'l':'r',amt:.35,wob:.8})}
  else{g.fill(S([[8.6,99],[5,105.5],[-4,105.5],[-9,99],[-9.4,90],[-5,86],[-4,94],[0,99]]),hc,{a:1.1,wob:.8});if(o.hair==='bun')g.fill(g.ell(X(-8),Y(106),5*u,4.6*u),hc,{wob:.6})}
  const arm=(p,w)=>{g.line(p.slice(0,-1).map(([a,b])=>[X(a),Y(b)]),mix(rb,INK,.1),u*(w||8.5),{taper:.12});const[a,b]=p[p.length-2],[c,e]=p[p.length-1];g.line([[X(a),Y(b)],[X((a+c)/2),Y((b+e)/2)],[X(c),Y(e)]],sk,u*3.6,{taper:.1});g.dab(X(c),Y(e),2.5*u,sk)};
  (o.arms||[[[2,75],[8,60],[11,50],[13,45]]]).forEach(a=>arm(a))};
Painter.prototype.cat=function(x,y,s,o={}){const g=this,d=o.d||1,u=s/100,col=o.col||'#f0b27a',dk=mix(col,INK,.3),S=p=>g.smooth(p.map(([a,b])=>[x+a*u*d,y-b*u])),K=o.k||{};const head=(hx,hy)=>{for(const e of[-1,1])g.fill(g.poly([x+(hx+e*17)*u*d,y-(hy+6)*u],[x+(hx+e*14)*u*d,y-(hy+28)*u],[x+(hx+e*3)*u*d,y-(hy+15)*u]),col,{wob:.5});g.fill(g.ell(x+hx*u*d,y-hy*u,19*u,16*u),col,{wob:.7,sh:dk,side:'b',amt:.18});for(const e of[-1,1]){const E=x+hx*u*d+e*8*u;g.line([[E-3.5*u,y-(hy+2)*u],[E,y-(hy-1)*u],[E+3.5*u,y-(hy+2)*u]],o.eye||INK,2.8*u)};g.dab(x+hx*u*d,y-(hy-5)*u,2.2*u,'#d9646f');if(o.str)for(const k of[-6,0,6])g.line([[x+(hx*d+k)*u,y-(hy+15)*u],[x+(hx*d+k*.8)*u,y-(hy+8)*u]],dk,2.6*u)};
  if(o.pose==='loaf'){g.line([[x-46*u*d,y-8*u],[x-66*u*d,y-6*u],[x-74*u*d,y-20*u]],col,9*u,{taper:.3});g.fill(S([[-50,2],[-52,26],[-30,42],[10,40],[40,30],[46,2]]),col,{a:.1,sh:dk,side:'b',amt:.3,wob:1});if(o.str)for(const k of[-36,-22,-8,6])g.line([[x+k*u*d,y-40*u],[x+(k-2)*u*d,y-22*u]],dk,4*u);head(36,40)}
  else{g.line([[x-20*u*d,y-6*u],[x-48*u*d,y-4*u],[x-56*u*d,y-26*u],[x-46*u*d,y-38*u]],col,9*u,{taper:.3});g.fill(S([[-28,0],[-32,28],[-16,62],[2,80],[16,70],[20,36],[22,0]]),col,{a:1.4,sh:dk,side:d>0?'l':'r',amt:.3,wob:1});if(o.str)for(const k of[20,34,48])g.line([[x-26*u*d,y-k*u],[x-8*u*d,y-(k+4)*u]],dk,4*u);head(6,88)}};
Painter.prototype.pot=function(x,y,s,o={}){const g=this,u=s/100,c=o.col||'#e39a7c',k=o.kind||'geranium';const gr=o.gr||['#7fae86','#94bd8b','#6b9c7f'];
  if(k==='geranium'){for(let i=0;i<9;i++){const a=-Math.PI/2+g.R(-1.15,1.15),l=g.R(45,85)*u;g.line([[x,y-50*u],[x+Math.cos(a)*l*.5,y-50*u+Math.sin(a)*l*.6],[x+Math.cos(a)*l,y-50*u+Math.sin(a)*l]],gr[2],3*u)}for(let i=0;i<34;i++){const a=-Math.PI/2+g.R(-1.35,1.35),l=g.R(12,78)*u;g.dab(x+Math.cos(a)*l,y-54*u+Math.sin(a)*l,g.R(7,12)*u,g.jit(g.pick(gr),8),.95)}for(let i=0;i<(o.n||8);i++){const a=-Math.PI/2+g.R(-1.1,1.1),l=g.R(45,92)*u,X=x+Math.cos(a)*l,Y=y-54*u+Math.sin(a)*l;for(let j=0;j<7;j++)g.dab(X+g.R(-8,8)*u,Y+g.R(-7,7)*u,g.R(4,6.5)*u,g.jit(o.fl||'#e8707a',12))}}
  if(k==='sans')for(let i=0;i<9;i++){const a=-Math.PI/2+(i-4)*.13+g.R(-.05,.05),l=g.R(85,135)*u;g.leaf(x+(i-4)*5*u,y-48*u,l,a,9*u,g.jit(g.pick(gr),8),{lt:'#dfe6a8',side:'r',amt:.5})}
  if(k==='aloe')for(let i=0;i<13;i++){const a=-Math.PI/2+(i-6)*.24,l=(105-Math.abs(i-6)*7)*u;g.leaf(x,y-48*u,l,a,8*u,g.jit(g.pick(['#8fc0a9','#a5cfb4','#7fb39d']),7),{bend:(i-6)*2.6*u})}
  if(k==='olive'){g.line([[x,y-45*u],[x-5*u,y-100*u],[x+4*u,y-165*u]],'#9b7464',8*u,{taper:.3});for(let i=0;i<110;i++){const a=g.R(6.3),l=Math.sqrt(g.r())*62*u;g.leaf(x+Math.cos(a)*l,y-195*u+Math.sin(a)*l*.85,g.R(16,26)*u,g.R(6.3),4*u,g.jit(g.pick(['#8fae8e','#a9c2a0','#7d9f86']),8),{den:.5})}}
  g.fill(g.poly([x-27*u,y-50*u],[x+27*u,y-50*u],[x+20*u,y],[x-20*u,y]),c,{a:1.5,sh:mix(c,INK,.32),amt:.42,wob:1});g.fill(g.rect(x-31*u,y-60*u,62*u,14*u),mix(c,'#ffffff',.12),{sh:mix(c,INK,.28),amt:.4,wob:1})};
Painter.prototype.shutter=function(x,y,w,h,col,o={}){const g=this;g.fill(g.arch(x-w*.09,y-w*.09,w*1.18,h+w*.09,.32),mix(col,'#fff8ec',.72),{wob:1.2});g.fill(g.arch(x,y,w,h,.32),'#6d5a80',{wob:1,sh:'#4a3a5e',side:'t'});const lw=w*.42;for(const s of[0,1]){const X=x+(s?w+w*.05:-lw-w*.05);g.fill(g.rect(X,y+w*.12,lw,h-w*.12),col,{a:1.57,wob:1,sh:mix(col,INK,.25),side:s?'r':'l',amt:.35});for(let i=1;i<h/(w*.13);i++){const Y=y+w*.12+i*w*.13;if(Y<y+h-w*.06)g.line([[X+lw*.16,Y],[X+lw*.84,Y]],mix(col,INK,.28),w*.03,{sm:false,al:.7})}}g.fill(g.rect(x-w*.12,y+h,w*1.24,w*.09),mix(col,'#fff8ec',.72),{wob:1});if(o.plant)g.pot(x+w*.5,y+h,w*.62,o.plant)};
Painter.prototype.dish=function(x,y,s){const g=this;g.line([[x,y],[x,y-s*.7]],'#8d86a0',s*.09,{taper:.1});g.fill(g.ell(x,y-s,s*.5,s*.34,-.7),'#f3eee9',{sh:'#b9b3cb',amt:.5,wob:1});g.line([[x,y-s],[x+s*.36,y-s*1.36]],'#8d86a0',s*.06)};
Painter.prototype.cloth=function(x0,x1,sag,y,items){const g=this,at=t=>y+Math.sin(Math.PI*t)*sag;g.line([[x0,y],[(x0+x1)/2,y+sag],[x1,y]],'#6f5a78',2.6,{taper:0});for(const[t,w,h,col,o={}]of items){const X=x0+(x1-x0)*t,Y=at(t),Y2=at(t+w/(x1-x0)),k=g.R(-10,14);const p=o.shirt?g.smooth([[X+w*.3,Y],[X+w*.7,Y2],[X+w*1.02,Y2+h*.3],[X+w*.86,Y2+h*.42],[X+w*.78,Y2+h*.34],[X+w*.8+k*.4,Y2+h],[X+w*.2+k*.4,Y+h],[X+w*.22,Y+h*.34],[X+w*.12,Y+h*.42],[X-w*.04,Y+h*.3]]):g.smooth([[X,Y],[X+w*.5,(Y+Y2)/2+3],[X+w,Y2],[X+w+k*.6,Y2+h*.5],[X+w+k,Y2+h],[X+w*.5+k,Y+h+8],[X+k,Y+h-2],[X+k*.5,Y+h*.5]],true,8);const q=g.fill(p,col,{a:1.5,sh:mix(col,INK,.2),amt:.32,wob:1.5});if(o.str){g.c.save();g.c.clip(g.path(q));for(let i=.12;i<1;i+=.17)g.line([[X-12,Y+h*i],[X+w*.5,Y+h*i+5],[X+w+22,Y2+h*i]],o.str,h*.045,{taper:.1,al:.9});g.c.restore()}if(o.dot){g.c.save();g.c.clip(g.path(q));for(let a=0;a<w;a+=20)for(let b=14;b<h;b+=22)g.dab(X+a+(b%44?10:0)+k*b/h,Y+b,4,o.dot);g.c.restore()}for(const e of[.12,.88])g.line([[X+w*e,Y-5],[X+w*e,Y+9]],'#c98f5e',4,{sm:false,taper:0})}};
