/* Одуванчики на первом экране и летящие семена (они же вылетают из книги в библиотеке).
   Проводишь мышью или пальцем по головке: семена сдуваются, потом очень медленно отрастают. */
(function(){
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches,D;
function dpr(){D=Math.min(devicePixelRatio||1,Q.v(1.75,1.3,1))}dpr();
function R(a,b){return a+Math.random()*(b-a)}function S(x,a,b){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
function pic(n){var i=new Image();if(/seed/.test(n))i.src=n;else Q.after(function(){i.src=n});return i}
var IM={h1:pic('img/dn-h1.webp'),h2:pic('img/dn-h2.webp'),bare:pic('img/dn-bare.webp'),yel:pic('img/dn-yel.webp'),leaf:pic('img/dn-leaf.webp'),seed:pic('img/dn-seed.webp')};

/* ---------- семена в полёте: один слой поверх сайта, клики проходят сквозь него ---------- */
function many(){MAX=touch?Q.v(34,24,15):Q.v(64,40,24)}var sky,sg,fl=[],raf=0,last=0,MAX,text=[],M={x:-1e4,y:-1e4,vx:0,vy:0,t:0};
many();
function rects(){text=[].slice.call(document.querySelectorAll('main h1,main h2,main h3,main p,main .btn,main button,footer')).map(function(e){var r=e.getBoundingClientRect();return[r.left+scrollX-14,r.top+scrollY-10,r.right+scrollX+14,r.bottom+scrollY+10]})}
function fit(){if(sky){sky.width=innerWidth*D;sky.height=innerHeight*D}}
// w: размер, dir: куда сносит ветер, far: долетит до края или погаснет по дороге
function add(x,y,vx,vy,w,dir,far,un){   // un: обложка, из-под которой вылетает семя
  if(calm||fl.length>=MAX||!IM.seed.naturalWidth)return false;
  if(!sky){sky=document.createElement('canvas');sky.className='seeds';sky.setAttribute('aria-hidden','true');document.body.appendChild(sky);sg=sky.getContext('2d');fit()}if(!fl.length)rects();
  fl.push({x:x,y:y,vx:vx,vy:vy,w:w,d:dir,v:Math.random()*3|0,t:0,wx:dir*R(62,128),wy:R(34,66),p:R(0,6),q:R(.7,1.3),r:R(-.5,.5),a:0,al:R(.72,.95),k:1,un:un,end:far?1e9:R(3.2,6.2)});
  if(!raf){last=performance.now();raf=requestAnimationFrame(loop)}return true}
function loop(now){raf=0;Q.tick(now);if(Q.cap(now,last)){raf=requestAnimationFrame(loop);return}var dt=Math.min(.09,(now-last)/1000);last=now;sg.setTransform(1,0,0,1,0,0);sg.clearRect(0,0,sky.width,sky.height);var sx=scrollX,sy=scrollY,mv=now-M.t<140;
  fl=fl.filter(function(o){o.t+=dt;var gust=1+.35*Math.sin(now/1900+o.p*.3),tx=o.wx*gust+16*Math.sin(o.t*1.3*o.q+o.p),ty=o.wy+13*Math.sin(o.t*1.9*o.q+o.p*2);
    o.vx+=(tx-o.vx)*Math.min(1,dt*1.5);o.vy+=(ty-o.vy)*Math.min(1,dt*1.5);
    // мышь слегка отодвигает
    var dx=o.x-sx-M.x,dy=o.y-sy-M.y,r=Math.hypot(dx,dy)||1;if(r<95){var f=(1-r/95)*(mv?620:260)*dt;o.vx+=dx/r*f;o.vy+=dy/r*f}
    o.x+=o.vx*dt;o.y+=o.vy*dt;o.r+=((-o.vx*.0042+.20*Math.sin(o.t*1.5*o.q+o.p))-o.r)*Math.min(1,dt*2.2);
    var x=o.x-sx,y=o.y-sy;if(x<-90||x>innerWidth+90||y>innerHeight+90||y<-innerHeight*.6||o.t>o.end+2.6)return false;
    var over=text.some(function(q){return o.x>q[0]&&o.x<q[2]&&o.y>q[1]&&o.y<q[3]});o.k+=((over?.24:1)-o.k)*Math.min(1,dt*5);
    o.a=S(o.t,0,.25)*(1-S(o.t,o.end,o.end+2.6))*o.al*o.k;var h=o.w*1.5,tw=.80+.20*Math.cos(o.t*.9*o.q+o.p);
    sg.globalAlpha=o.a;
    // пока семя не вышло из-под книги, его часть под обложкой не видна
    var c=o.un&&o.un.getBoundingClientRect();if(c&&(x+o.w*.7<c.left||x-o.w*.7>c.right||y+h*.75<c.top||y-h*.55>c.bottom))o.un=c=null;
    if(c){sg.save();sg.setTransform(D,0,0,D,0,0);sg.beginPath();sg.rect(0,0,innerWidth,innerHeight);sg.rect(c.left,c.top,c.width,c.height);sg.clip('evenodd')}
    sg.setTransform(D,0,0,D,x*D,y*D);sg.rotate(o.r);sg.scale(tw,1);sg.drawImage(IM.seed,o.v*100,0,100,150,-o.w/2,-h*.40,o.w,h);if(c)sg.restore();return true});
  if(fl.length)raf=requestAnimationFrame(loop);else{sky.remove();sky=null}}
function mouse(x,y){var n=performance.now(),d=Math.max(8,n-M.t);if(n-M.t<200){M.vx=(x-M.x)/d*1000;M.vy=(y-M.y)/d*1000}else M.vx=M.vy=0;M.x=x;M.y=y;M.t=n}
if(!calm){addEventListener('pointermove',function(e){if(e.pointerType==='mouse')mouse(e.clientX,e.clientY)},{passive:true});addEventListener('resize',function(){fit();if(fl.length)rects()})}
// из книги в библиотеке: слева, справа и снизу обложки. Летят, пока мышь на книге, и ещё 3 секунды после
var src=null,st=0,off=0,cnt=0,thick=false;   // thick: нажали пальцем, семена идут гуще
function emit(){st=0;if(!src)return;var r=src.getBoundingClientRect(),i=cnt++,w=thick?R(26,38):R(22,touch?30:38),e=w*.35,x,y,d,vx,vy;if(!document.hidden&&r.bottom>0&&r.top<innerHeight){
  // стороны по очереди: 0 слева, 1 справа, 2 снизу, 3 сверху
  var q=[1,0,3,1,2,1,0,1,3,2][i%10],f=thick?1.7:1.25;
  if(q<2){d=q?1:-1;x=q?r.right-e:r.left+e;y=r.top+r.height*R(.2,.92);vx=d*R(50,95)*f;vy=R(-46,10)}
  else{d=Math.random()<.35?-1:1;x=r.left+r.width*R(.1,.9);y=q===2?r.bottom-e:r.top+e;vx=d*R(8,40);vy=q===2?R(45,80)*f:-R(85,140)*f}
  add(x+scrollX,y+scrollY,vx,vy,w,d,Math.random()<.55,src)}
  // первые семена сразу, вместе с птицами
  st=setTimeout(emit,(cnt<5?40:thick?R(55,95):(cnt<12?R(120,260):R(230,430))*(touch?1.5:1))*(cnt<5?1:Q.v(1,1.4,2)))}
window.seedsOn=function(el,wait,tap){if(calm)return;thick=!!tap;clearTimeout(off);off=0;if(src)return;src=el;cnt=0;clearTimeout(st);st=setTimeout(emit,wait)};
window.seedsOff=function(){if(!src||off)return;off=setTimeout(function(){src=null;off=0;clearTimeout(st);st=0},3000)};

/* ---------- растения ---------- */
var box=document.getElementById('scene');if(!box)return;var img=box.querySelector('img'),hero=box.closest('.hero'),cv=document.createElement('canvas'),g=cv.getContext('2d'),pl=[],seen=true,hr=0,hl=0,T=0,B={},bru;
cv.className='dan';cv.setAttribute('aria-hidden','true');box.appendChild(cv);
/* Точки исходника (как в scene.js). Головка: x,y,d; основание стебля: bx,by; в конце изгиб стебля. kind: puff сухой, yel жёлтые (последняя 1: только один цветок), leaf листья */
var WIDE={x:700,w:6300,h:2400,L:[['puff',905,1050,430,1060,2330,'h2',0,.035],['puff',1300,868,510,1075,2340,'h1',0,-.03],['puff',1130,1530,360,1255,2350,'h2',1,-.04],['yel',1330,2010,430,-1],['yel',830,2070,400,1],['leaf',1180,2400,760],['leaf',800,2420,620]],
  R:[['puff',6190,1370,500,6310,2150,'h2',1,.03],['puff',6470,1600,400,6345,2150,'h1',1,-.03],['yel',6350,2050,300,1,1],['leaf',6210,2185,430]]},
  TALL={x:1120,w:2360,h:2854,L:[['puff',1335,905,440,1195,2330,'h1',0,-.03],['puff',1235,1430,340,1335,2340,'h2',0,.035],['yel',1420,2130,360,-1],['leaf',1290,2400,560]],R:[['puff',3235,1690,360,3130,2330,'h2',0,-.035],['leaf',3230,2370,400],['yel',3300,2220,280,1,1]]};
function brush(){var c=document.createElement('canvas');c.width=c.height=160;var b=c.getContext('2d');b.translate(80,80);b.lineCap='round';for(var i=0;i<150;i++){var a=R(0,6.283),l=R(44,79);b.globalAlpha=R(.35,.9);b.lineWidth=R(1,3.4);b.beginPath();b.moveTo(0,0);b.lineTo(Math.cos(a)*l,Math.sin(a)*l);b.stroke()}b.globalAlpha=1;var q=b.createRadialGradient(0,0,0,0,0,56);q.addColorStop(0,'#000');q.addColorStop(.6,'#000000d0');q.addColorStop(1,'#0000');b.fillStyle=q;b.fillRect(-80,-80,160,160);return c}
var soft=(function(){var c=document.createElement('canvas');c.width=c.height=128;var b=c.getContext('2d'),q=b.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#000');q.addColorStop(.55,'#000');q.addColorStop(1,'#0000');b.fillStyle=q;b.fillRect(0,0,128,128);return c})();
function can(w,h){var c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c}
function paint(p){ // головка: снимок минус сдутые места
  var c=p.c,S0=c.width,x=c.getContext('2d'),gone=0;p.b.forEach(function(b){gone+=1-b.g});gone/=p.b.length;p.gone=gone;x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,S0,S0);x.save();x.translate(S0/2,S0/2);x.rotate(p.tw);if(p.flip)x.scale(-1,1);x.drawImage(IM[p.im],-S0/2,-S0/2,S0,S0);x.restore();
  if(gone>0){ // снимок остаётся только там, где семена ещё сидят, вместе с их ножками: ни контура, ни обрывков
    var m1=p.m1=p.m1||can(S0,S0),m2=p.m2=p.m2||can(S0,S0),y=m1.getContext('2d'),z=m2.getContext('2d'),rr=S0*.24,c0=S0/2;
    function legs(q){q.lineCap='round';q.strokeStyle='#000';p.b.forEach(function(b){var a=S(b.g,0,1);if(a<.01)return;q.globalAlpha=a;for(var i=0;i<3;i++){q.globalAlpha=a*[.35,.55,1][i];q.lineWidth=S0*[.085,.055,.030][i];q.beginPath();q.moveTo(c0+b.x*S0*.10,c0+b.y*S0*.10);q.lineTo(c0+b.x*S0*.44,c0+b.y*S0*.44);q.stroke()}})}
    y.setTransform(1,0,0,1,0,0);y.globalCompositeOperation='source-over';y.globalAlpha=1;y.fillStyle='#000';y.fillRect(0,0,S0,S0);y.globalCompositeOperation='destination-out';
    p.b.forEach(function(b){if(b.g>=1)return;y.save();y.globalAlpha=1-S(b.g,0,1);y.translate(c0+b.x*c0,c0+b.y*c0);y.rotate(b.a);y.scale(b.sx,b.sy);y.drawImage(bru,-S0*.25,-S0*.25,S0*.5,S0*.5);y.restore()});
    var k=S(gone,.55,.92);if(k>0){y.globalAlpha=k;y.drawImage(bru,S0*.12,S0*.12,S0*.76,S0*.76);y.drawImage(soft,S0*.2,S0*.2,S0*.6,S0*.6)}y.globalCompositeOperation='source-over';legs(y);
    z.globalCompositeOperation='source-over';z.globalAlpha=1;z.clearRect(0,0,S0,S0);z.globalAlpha=1-S(gone,0,.14);z.fillStyle='#000';z.fillRect(0,0,S0,S0);
    p.b.forEach(function(b){var a=S(b.g,0,1);if(a<.01)return;z.globalAlpha=a;z.drawImage(soft,c0+b.x*S0*.52-rr,c0+b.y*S0*.52-rr,rr*2,rr*2)});legs(z);z.globalAlpha=1-S(gone,.55,.92);z.drawImage(soft,S0*.22,S0*.22,S0*.56,S0*.56);
    x.globalAlpha=1;x.globalCompositeOperation='destination-in';x.drawImage(m1,0,0);x.drawImage(m2,0,0);
    x.globalCompositeOperation='destination-over';x.globalAlpha=.42*(1-S(gone,.10,.45));if(x.globalAlpha>.01){x.save();x.translate(S0/2,S0/2);x.rotate(2.4);x.drawImage(IM[p.im],-S0*.40,-S0*.40,S0*.80,S0*.80);x.restore()}}
  p.dirty=0}
function stem(p){ // цветоложе и стебель: от земли почти прямо, к головке плавно клонится
  var k=.18*p.d/87,q=k*B.k*D,h=(p.by-p.y)*B.k*D,up=125*q,w=256*q,off=(p.bx-p.x)*B.k*D,m=Math.abs(off)+Math.abs(p.c0)*h*1.3+w*.7,c=can(m*2,h+up+4),x=c.getContext('2d'),n=Math.ceil(h/2),px=0,py=0,i,t,X,Y,a;
  function at(t){return off*(1-Math.pow(1-t,1.9))+p.c0*h*Math.sin(Math.PI*t)*(1-.35*t)}
  var a0=Math.atan2(at(.02),.02*h);
  function strip(X,Y,a,sy,len,sh){x.setTransform(Math.cos(a),-Math.sin(a),Math.sin(a),Math.cos(a),X+m,Y+up);x.drawImage(IM.bare,0,Math.max(0,Math.min(764,sy)),256,sh,-w/2,0,w,len)}
  for(i=n-1;i>=0;i--){t=i/n;X=at(t);Y=t*h;px=at((i+1)/n);py=(i+1)/n*h;a=Math.atan2(px-X,py-Y);if(Y<130*q)continue;strip(X,Y,a,250+t*510,Math.hypot(px-X,py-Y)+1.2,2)}
  strip(-Math.sin(a0)*117*q,-Math.cos(a0)*117*q,a0,0,252*q,252);
  p.s=c;p.sm=m;p.su=up;p.a0=a0}
function build(){if(!img.naturalWidth)return;var sm=matchMedia('(max-width:760px),(max-aspect-ratio:1/1)').matches,F=sm?TALL:WIDE,w=box.clientWidth,h=box.clientHeight,pos=getComputedStyle(img).objectPosition.split(' ').map(parseFloat),k=Math.max(w/F.w,h/F.h),old=pl;
  cv.width=Math.round(w*D);cv.height=Math.round(h*D);B={k:k,x:F.x+(F.w-w/k)*pos[0]/100,y:(F.h-h/k)*pos[1]/100,w:w/k};
  // на нешироком экране крайние растения сдвигаются внутрь кадра
  var xl=B.x,xr=B.x+B.w,sl=Math.max(0,Math.min(230,xl+80-905+215)),sr=sm?0:Math.max(-600,Math.min(0,xr-6700));if(sm)sl=0;pl=[];
  function put(a,sh,side){var o={kind:a[0],side:side,ph:R(0,6),f:R(.8,1.15),an:0,va:0};if(a[0]==='puff'){o.x=a[1]+sh;o.y=a[2];o.d=a[3];o.bx=a[4]+sh;o.by=a[5];o.im=a[6];o.flip=a[7];o.c0=a[8]||0;o.tw=[-.35,.12,.5,-.2,.3][pl.length%5];o.c=can(o.d*k*D,o.d*k*D);o.b=[];
      for(var i=0;i<58;i++){var z=1-(i+.5)/58,rr=Math.sqrt(1-z*z)*.80,t=i*2.39996;if(rr<.30)continue;o.b.push({x:Math.cos(t)*rr,y:Math.sin(t)*rr,a:t,g:1,w:0,sx:.62+.12*Math.sin(i*7),sy:.52+.1*Math.cos(i*5)})}
      stem(o);var q=old.filter(function(v){return v.kind==='puff'})[pl.filter(function(v){return v.kind==='puff'}).length];if(q&&q.b.length===o.b.length)o.b.forEach(function(b,i){b.g=q.b[i].out?0:q.b[i].g;b.w=q.b[i].w});paint(o)}
    else{o.x=a[1]+sh;o.y=a[2];o.d=a[3];o.flip=a[4];o.one=a[5]}pl.push(o)}
  F.L.forEach(function(a){put(a,sl*(a[1]<1000?1:.35),-1)});F.R.forEach(function(a){put(a,sr,1)});draw();fsize(sm)}
// вдалеке над куполом, в просвете неба, кружит стая; здание справа и деревья слева не задевает. Точки исходника.
// Отдельный маленький слой: рисуется с запасом по чёткости и 60 раз в секунду
var DOME={x:4654,y:380},Z={x:4380,y:215,w:480,h:425},far=[],fc=document.createElement('canvas'),fx=fc.getContext('2d'),fr=0,fl0=0,FT=0,FK=1,FA=0;fc.className='fara';fc.setAttribute('aria-hidden','true');
var ROOF=[4433,640,4433,560,4440,530,4455,500,4475,478,4500,455,4530,437,4556,428,4566,416,4566,408,4583,400,4582,380,4577,362,4580,350,4590,342,4597,337,4593,330,4597,322,4594,312,4598,303,4601,295,4602,215,4605,215,4606,295,4609,303,4613,312,4609,322,4613,330,4609,337,4618,342,4627,350,4630,362,4625,380,4625,400,4642,408,4640,418,4648,428,4675,437,4705,455,4735,478,4755,500,4770,525,4780,550,4780,640];
for(var fi=0;fi<9;fi++)far.push({r:[98,114,88,110,94,116,86,108,102][fi]+R(-3,3),h:[-20,22,46,2,36,-12,44,12,30][fi]+R(-4,4),a:fi/9*6.283+R(-.13,.13),w:.29,s:R(14.5,17.5),f:R(2.7,3.3),p:R(0,6.28),q:R(.45,.75),e:R(.27,.33),ph:R(0,6.28),gl:0,t:0,u:0,st:0,c:0,v0:R(4.6,6.4),bk:0});
// спугнули мышью: стая рассыпается, уходит вдаль и тает в тумане, потом понемногу возвращается. st: 0 кружит, 1 улетает, 2 далеко, 3 возвращается
function scare(cx,cy){var r=box.getBoundingClientRect(),X=(cx-r.left)/B.k+B.x,Y=(cy-r.top)/B.k+B.y;if(Math.abs(X-DOME.x)>320||Y<150||Y>720)return;
  far.forEach(function(b){if(b.st===0&&!b.c||b.st===3){b.c=R(.02,.75);b.dx=R(-135,150);b.dy=R(-14,44)}})}
function flock(dt){FA+=dt*.29;far.forEach(function(b){var er=FA-b.t+.12*Math.sin(FT*.23+b.p);er-=6.2832*Math.round(er/6.2832);b.t+=dt*(b.w+Math.max(-.07,Math.min(.12,er*.5)))*(1-.85*S(b.u,0,.4)); // держит своё место в круге, чтобы птицы не слипались
 
  // несколько взмахов, потом парит; спугнутая машет чаще и без пауз
  var want=b.st===1?0:S(Math.sin(FT*b.q+b.p)+.25*Math.sin(FT*b.q*2.7+b.p*3),.22,.5);b.gl+=(want-b.gl)*Math.min(1,dt*3.2);b.ph+=dt*6.283*b.f*(b.st===1?1.22:1)*(1-.93*b.gl);
  if(b.c>0){b.c-=dt;if(b.c<=0){b.c=0;if(b.st===2){b.st=3;b.dx=R(-135,150);b.dy=R(-14,44)}else b.st=1}}
  if(b.st===1){b.u+=dt/b.v0;if(b.u>=1){b.u=1;b.st=2;b.c=R(7,15)}}else if(b.st===3){b.u-=dt/9;if(b.u<=0){b.u=0;b.st=0}}})}
// ворона в объёме. Оси: F вперёд, V вбок, U вверх; смотрим снизу, купол на холме
var CE=.80,SE=.60;
function crow(x,y,sc,hx,hz,bk,ph,gl,al,fog){var ln=Math.hypot(hx,hz)||1;hx/=ln;hz/=ln;var sx=hz,sz=-hx,cb=Math.cos(bk),sb=Math.sin(bk),pt=.10*(1-gl);
  function P(f,v,u){var X=hx*f*Math.cos(pt)+sx*cb*v-sx*sb*u,Yy=f*Math.sin(pt)+sb*v+cb*u,Zz=hz*f*Math.cos(pt)+sz*cb*v-sz*sb*u;return[x+X*sc,y-(Yy*CE+Zz*SE)*sc]}
  function area(q){var a=0;for(var i=0;i<q.length;i++){var m=q[i],n=q[(i+1)%q.length];a+=m[0]*n[1]-n[0]*m[1]}return a}
  function path(q){if(area(q)<0)q.reverse();fx.moveTo(q[0][0],q[0][1]);for(var i=1;i<q.length;i++)fx.lineTo(q[i][0],q[i][1]);fx.closePath()}
  function col(l){var a=[l,l*1.10+2,l*1.14+4],b=[150,167,171];return'rgb('+a.map(function(v,i){return Math.round(v+(b[i]-v)*fog)})+')'}
  // взмах: вниз крыло раскрыто и кончик отстаёт, вверх локоть сложен и кисть повёрнута назад
  var sn=Math.sin(ph),cs=Math.cos(ph),A=(.20+.62*cs)*(1-gl)+.17*gl,up=S(-sn,.05,.95)*(1-gl),H=(sn>0?.34*sn:.80*sn)*(1-gl)+.13*gl,Fo=.10+.78*up,y0=y;y-=cs*-.10*(1-gl)*sc;
  function wing(q){var a1=.20+.40*Fo,L1=.80,e=[.30+L1*Math.sin(a1),(.13+L1*Math.cos(a1)*Math.cos(A))*q,.08+L1*Math.cos(a1)*Math.sin(A)],a2=A+H,L2=1.42*(1-.16*up),tw=-.10*sn*(1-gl);
    function h(an,l){var g0=.10+1.0*Fo+an;return P(e[0]-Math.sin(g0)*l*L2,e[1]+Math.cos(g0)*l*L2*Math.cos(a2)*q,e[2]+Math.cos(g0)*l*L2*Math.sin(a2)+tw*an)}
    var sh=[.34,.11*q,.08],o=[P(sh[0],sh[1],sh[2]),P((sh[0]+e[0])/2+.07,(sh[1]+e[1])/2,(sh[2]+e[2])/2+.01),P(e[0]+.02,e[1],e[2])],sp=.62+.38*gl;
    // пять маховых перьев пальцами
    var fa=[0,.15,.31,.49,.70].map(function(v){return v*(.80+.35*gl)}),fl1=[.97,1,.97,.88,.76];o.push(h(-.05,.5));
    for(var i=0;i<5;i++){o.push(h(fa[i]-.018,fl1[i]*.95));o.push(h(fa[i]+.02,fl1[i]));if(i<4)o.push(h((fa[i]+fa[i+1])/2+.03,fl1[i+1]*(.88-.12*sp)))}
    // второстепенные перья до корпуса
    o.push(h(1.02,.60));o.push(P(e[0]-.74,e[1]*.96,e[2]+tw));o.push(P(e[0]-.82-.05*Fo,e[1]*.62,e[2]*.62+tw*.8));o.push(P(-.42,.30*q,.06));o.push(P(-.36,.10*q,.05));
    var top=area(o)*q>0;fx.fillStyle=col(top?30+10*Math.max(0,cs):18);fx.globalAlpha=al;fx.beginPath();path(o);fx.fill()}
  // дальнее крыло, корпус, ближнее
  var nearQ=sz>=0?1:-1;wing(-nearQ);
  fx.fillStyle=col(15);fx.globalAlpha=al;fx.beginPath();var tf=.15+.15*gl+.10*Math.abs(bk);path([P(-.48,-.10,.03),P(-1.12,-tf-.03,.02),P(-1.22,-tf*.45,.02),P(-1.25,0,.02),P(-1.22,tf*.45,.02),P(-1.12,tf+.03,.02),P(-.48,.10,.03)]);
  var ax=[[1.02,.012,-.01],[.90,.045,.01],[.80,.105,.04],[.66,.128,.05],[.50,.135,.03],[.28,.185,.0],[.02,.195,-.02],[-.24,.155,.0],[-.50,.09,.02],[-.70,.05,.02]].map(function(a){var c=P(a[0],0,a[2]);c.push(a[1]*sc);return c});
  for(var i=0;i<ax.length;i++){var c=ax[i];fx.moveTo(c[0]+c[2],c[1]);fx.arc(c[0],c[1],c[2],0,6.2832);if(i){var d=ax[i-1],dx=c[0]-d[0],dy=c[1]-d[1],l=Math.hypot(dx,dy);if(l>.01){var nx=-dy/l,ny=dx/l;path([[d[0]+nx*d[2],d[1]+ny*d[2]],[c[0]+nx*c[2],c[1]+ny*c[2]],[c[0]-nx*c[2],c[1]-ny*c[2]],[d[0]-nx*d[2],d[1]-ny*d[2]]])}}}
  fx.fill();wing(nearQ);y=y0;fx.globalAlpha=1}
function birds(){if(!fc.width)return;fx.setTransform(1,0,0,1,0,0);fx.globalCompositeOperation='source-over';fx.clearRect(0,0,fc.width,fc.height);var L=[];
  far.forEach(function(b){if(b.st===2||b.al===0)return;var u=b.u,go=u*u*(1.6-.6*u),mix=S(u,0,.14),sg=b.st===3?-1:1;
    function pos(t){var c=Math.cos(t),z=Math.sin(t),rr=b.r*(1+.1*Math.sin(t*.61+b.p));return[DOME.x+rr*c,DOME.y-b.h*(.65+.35*Math.sin(t*.8+b.p*2))-z*rr*b.e,z,rr*z]}
    var t=b.a+b.t,m=pos(t),n=pos(t+.03),X=m[0],Y=m[1],hx=n[0]-m[0],hz=n[3]-m[3],l=Math.hypot(hx,hz)||1;hx/=l;hz/=l;
    if(u>0){X+=(DOME.x+b.dx-X)*go;Y+=(DOME.y-30-b.dy-Y)*go+4*Math.sin(u*9+b.p)*u;hx+=((b.dx<0?-1:1)*.42*sg-hx)*mix;hz+=(-.9*sg-hz)*mix}
    L.push({z:m[2]-u*3,b:b,X:X,Y:Y,hx:hx,hz:hz,bk:(.30+.12*Math.sin(FT*.7+b.p))*(1-mix)+.10*Math.sin(FT*1.9+b.p)*mix,u:u})});
  L.sort(function(a,b){return a.z-b.z});var cut=0;
  function roof(){cut=1;fx.globalCompositeOperation='destination-out';fx.beginPath();for(var i=0;i<ROOF.length;i+=2)fx[i?'lineTo':'moveTo']((ROOF[i]-Z.x)*FK,(ROOF[i+1]-Z.y)*FK);fx.closePath();fx.fill();fx.globalCompositeOperation='source-over'}
  L.forEach(function(o){if(o.z>=0&&!cut)roof();var d=S(-o.z,-1,1);crow((o.X-Z.x)*FK,(o.Y-Z.y)*FK,o.b.s*FK*(1-.12*d)*(1-.86*S(o.u,0,1)),o.hx,o.hz,o.bk,o.b.ph,o.b.gl,(1-S(o.u,.66,1))*(o.b.al===undefined?1:o.b.al),Math.min(.85,.05+.16*d+.6*S(o.u,.1,.9)))});if(!cut)roof()}
function ftick(now){fr=0;if(!seen||document.hidden||!fc.width)return;fr=requestAnimationFrame(ftick);Q.tick(now);if(Q.cap(now,fl0))return;var dt=Math.min(.05,(now-fl0)/1000);fl0=now;FT+=dt;var fn=Q.v(9,7,5);far.forEach(function(b,i){b.al=Math.max(0,Math.min(1,(b.al===undefined?i<fn?1:0:b.al)+(i<fn?dt:-dt)))});flock(dt);birds()}
function fsize(sm){var vis=!sm&&B.x<Z.x&&B.x+B.w>Z.x+Z.w;if(!vis){fc.width=0;return}if(!fc.parentNode)box.insertBefore(fc,cv);var q=Q.v(Math.max(2,Math.min(3,devicePixelRatio||1)),2,1.5);FK=B.k*q;fc.width=Math.ceil(Z.w*FK);fc.height=Math.ceil(Z.h*FK);fc.style.cssText='left:'+(Z.x-B.x)*B.k+'px;top:'+(Z.y-B.y)*B.k+'px;width:'+fc.width/q+'px;height:'+fc.height/q+'px';birds()}
function draw(){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);var k=B.k*D;
  pl.forEach(function(p){var bx=((p.bx||p.x)-B.x)*k,by=((p.by||p.y)-B.y)*k,sw=calm?0:.0032*p.f*(Math.sin(T*.62*p.f+p.ph)+.4*Math.sin(T*1.37+p.ph*2));
    if(p.kind==='puff'){g.setTransform(1,0,0,1,bx,by);g.rotate(sw+p.an);var hy=-(p.by-p.y)*k,hx=(p.x-p.bx)*k;g.drawImage(p.s,hx-p.sm,hy-p.su);g.translate(hx,hy);g.rotate(-(sw+p.an)*.5);g.drawImage(p.c,-p.c.width/2,-p.c.height/2)}
    else if(p.kind==='yel'){var s=p.d*k;g.setTransform(p.flip<0?-1:1,0,0,1,bx,by+s*.55);g.rotate(sw*1.4+.07);var hw=p.one?.508:1;g.drawImage(IM.yel,0,0,IM.yel.naturalWidth*hw,IM.yel.naturalHeight,-s/2,-s,s*hw,s)}
    else{var lw=p.d*k,lh=lw*.75;g.setTransform(1,0,0,1,bx,by);g.drawImage(IM.leaf,-lw/2,-lh,lw,lh)}})}
function tick(now){hr=0;if(!seen||document.hidden)return;hr=requestAnimationFrame(tick);Q.tick(now);var dt=now-hl;if(dt<Q.v(30,30,40))return;hl=now;dt=Math.min(.06,dt/1000);T+=dt;
  pl.forEach(function(p){if(p.kind!=='puff')return;p.va+=(-p.an*26-p.va*2.6)*dt;p.an+=p.va*dt;
    if(p.act){p.ft+=dt*p.sp;p.nx-=dt*p.sp;if(p.nx<=0){var al=p.b.filter(function(b){return b.g>.25&&!b.out}).sort(function(a,b){return a.o-b.o});if(al.length){puff(p,al[0],al[0].v);p.nx=R(.07,.17)*(1.9-Math.min(1,p.ft/2.2))}else if(!p.b.some(function(b){return b.out}))p.act=0}
      // место семени пустеет плавно
      p.b.forEach(function(b){if(b.out){b.g=Math.max(0,b.g-dt/.8);p.dirty=1;if(!b.g)b.out=0}})}
    if(p.gone>0||p.dirty){p.rt=(p.rt||0)+dt;var ch=p.dirty;p.b.forEach(function(b){if(b.g<1&&!b.out){if(b.w>0)b.w-=dt;else b.g=Math.min(1,b.g+dt/48)}});if(ch&&p.rt>=Q.v(0,.06,.11)||p.rt>.25){p.rt=0;paint(p)}}});
  draw()}
function wake(){if(!calm&&!fr&&seen&&!document.hidden&&fc.width){fl0=performance.now();fr=requestAnimationFrame(ftick)}if(!calm&&!hr&&seen&&!document.hidden){hl=performance.now();hr=requestAnimationFrame(tick)}}
// одно семя срывается с головки
function puff(p,b,v){var s=B.k,dir=-p.side,r=box.getBoundingClientRect(),R0=p.d/2;b.out=1;b.w=R(10,20);p.dirty=1;if(fl.length<MAX*.55||Math.random()<.4)add(r.left+scrollX+(p.x+b.x*R0*.9-B.x)*s,r.top+scrollY+(p.y+b.y*R0*.9-B.y)*s,b.x*v+dir*30+Math.max(-140,Math.min(140,M.vx*.12)),b.y*v*.7-12+Math.max(-90,Math.min(90,M.vy*.10)),Math.max(p.d*s*R(.21,.27),R(19,24)),dir,Math.random()<.8)}
function go(p,wait){p.act=1;p.ft=0;p.nx=wait;p.sp=1;p.va+=(p.side<0?1:-1)*.012;p.b.forEach(function(b){b.o=Math.hypot(b.x,b.y)+R(0,.22);b.v=R(16,46)})}
// сайт открылся: через 2 секунды самый правый одуванчик сам выпускает семена, один раз за открытие страницы
var hello=0;function greet(){if(calm||hello)return;hello=1;var n=2000,t=performance.now();(function w(){var q=performance.now();if(!document.hidden&&seen)n-=Math.min(200,q-t);t=q;if(n>0||!IM.seed.naturalWidth){setTimeout(w,Math.max(30,Math.min(100,n)));return}
  var p=pl.filter(function(o){return o.kind==='puff'&&o.x+o.d*.25<B.x+B.w&&o.x-o.d*.25>B.x}).sort(function(a,b){return b.x-a.x})[0];if(p&&p.side>0&&!p.act&&!(p.gone>.3))go(p,0)})()}
// дуновение: коснулись головки, и она облетает от середины к краям, семя за семенем
function blow(cx,cy,tap){var r=box.getBoundingClientRect(),X=(cx-r.left)/B.k+B.x,Y=(cy-r.top)/B.k+B.y,hit=false;
  pl.forEach(function(p){if(p.kind!=='puff')return;var R0=p.d/2,ux=(X-p.x)/R0,uy=(Y-p.y)/R0;if(ux*ux+uy*uy>1)return;hit=true;
    if(!p.act){if(p.gone>.9)return;go(p,.35)}
    p.sp=Math.min(1.7,p.sp+(tap?.35:.03))});return hit}
if(!calm){var bl=0;hero.addEventListener('pointermove',function(e){if(e.pointerType==='mouse')scare(e.clientX,e.clientY);if(e.pointerType==='mouse'&&performance.now()-bl>90&&blow(e.clientX,e.clientY))bl=performance.now()},{passive:true});hero.addEventListener('click',function(e){if(!e.target.closest('a,button')){scare(e.clientX,e.clientY);M.vx=M.vy=0;blow(e.clientX,e.clientY,1)}});
  hero.addEventListener('touchmove',function(e){var t=e.touches[0];scare(t.clientX,t.clientY);mouse(t.clientX,t.clientY);if(performance.now()-bl>70&&blow(t.clientX,t.clientY))bl=performance.now()},{passive:true});hero.addEventListener('touchend',function(){M.x=M.y=-1e4},{passive:true});document.addEventListener('visibilitychange',wake);
  new IntersectionObserver(function(e){seen=e[0].isIntersecting;wake()}).observe(box)}
var need=[IM.h1,IM.h2,IM.bare,IM.yel,IM.leaf];function ready(){if(need.every(function(i){return i.complete&&i.naturalWidth})&&img.complete&&img.naturalWidth){bru=bru||brush();build();cv.classList.add('on');fc.classList.add('on');wake();greet()}}
need.forEach(function(i){i.addEventListener('load',ready)});img.addEventListener('load',ready);ready();
Q.on(function(){dpr();many();fit();if(bru){build();wake()}});
if('ResizeObserver'in window)new ResizeObserver(function(){if(bru){build();wake()}}).observe(box);
window.dan={plants:function(){return pl.map(function(p){var r=box.getBoundingClientRect();return{k:p.kind,x:r.left+(p.x-B.x)*B.k,y:r.top+(p.y-B.y)*B.k,d:p.d*B.k,gone:p.gone||0}})},seeds:function(){return fl},far:function(){return far.map(function(b){return b.st+':'+b.u.toFixed(2)})}};
})();
