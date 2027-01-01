/* Библиотека: птицы взлетают с крыш на обложке и улетают за край экрана; по «ПсевдоДофаміну» бегут неоновые линии; из The Book of the Last Days вылетают дроны */
(function(){
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,D;
function dpr(){D=Math.min(devicePixelRatio||1,Q.v(2,1.4,1))}dpr();Q.on(dpr);
function R(a,b){return a+Math.random()*(b-a)}
/* Палец на обложке или названии: анимация, через HOP мс плавный переход к покупке (адрес берётся из href обложки; нет адреса, остаётся только анимация) */
var HOP=2000;   // птицы и семена сразу, через 2 с переход
function hop(h){if(window.showBook&&showBook(h))return;if(h.charAt(0)!=='#'){location.href=h;return}var s=document.querySelector(h);if(!s)return;if(location.hash!==h)history.pushState(null,'',h);s.scrollIntoView({behavior:'smooth',block:'start'})}
// Палец или мышь. Браузеру на слово не верим: Safari на iPhone в click может назвать касание мышью. Смотрим, было ли касание и есть ли вообще мышь
var coarse=!matchMedia('(any-hover:hover) and (any-pointer:fine)').matches||matchMedia('(pointer:coarse)').matches,lastTouch=-1e9;
['touchstart','touchend'].forEach(function(n){addEventListener(n,function(){lastTouch=performance.now()},{capture:true,passive:true})});
function finger(){return coarse||performance.now()-lastTouch<1500}
function on(card,start,end,ms){var t=0,j=0,pt='',title=card.id&&card.parentNode.querySelector('h3');
  function touch(e){return finger()||e.detail!==0&&(pt==='touch'||pt==='pen'||e.pointerType==='touch'||e.pointerType==='pen')}
  function tap(e){if(!touch(e))return;var h=card.getAttribute('href');
    if(h&&(calm||card.getBoundingClientRect().bottom<innerHeight*.2))return;       // обложки не видно или «уменьшить движение»: обычная ссылка, сразу
    e.preventDefault();if(j)return;card.classList.add('lit');start(true);clearTimeout(t);
    if(h){var y=scrollY;j=setTimeout(function(){j=0;stop();if(Math.abs(scrollY-y)<120)hop(h)},ms||HOP)}else t=setTimeout(stop,5200)}
  function stop(){card.classList.remove('lit');end()}
  [card,title].forEach(function(el){if(el){el.addEventListener('pointerdown',function(e){pt=e.pointerType});el.addEventListener('click',tap)}});
  card.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'&&!finger())start()});card.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'&&!finger())end()});
  card.addEventListener('focus',function(){if(card.matches(':focus-visible'))start()});card.addEventListener('blur',end)}
/* ---------- птицы ---------- */
var cov=document.getElementById('birds');
if(cov&&!calm){
  // места на крышах в долях обложки: слева и справа
  var SEAT=[[.034,.3445,1],[.062,.3455,1],[.1,.351,-1],[.125,.392,1],[.166,.4,-1],[.752,.369,-1],[.826,.3715,1],[.872,.3725,-1],[.93,.372,-1],[.902,.354,1]];
  SEAT.forEach(function(a,i){a.n=[0,6,2,8,4,1,7,3,9,5][i]});function seats(){var n=Q.v(10,8,6);return SEAT.filter(function(a){return a.n<n})}   // на слабых птиц меньше, поровну слева и справа
  var pc=document.createElement('canvas'),pg=pc.getContext('2d'),fly=null,fg=null,flock=[],raf=0,last=0,gone=0;pc.className='perch';cov.appendChild(pc);
  function psize(){var r=cov.getBoundingClientRect();pc.width=r.width*D;pc.height=r.height*D;perch()}
  function perched(g,x,y,s,dir,look){g.save();g.translate(x,y);g.scale(s*dir,s);g.fillStyle='#15120f';
    g.beginPath();g.moveTo(-.95,.02);g.lineTo(-.30,-.40);g.lineTo(-.22,-.12);g.closePath();g.fill();                       // хвост
    g.beginPath();g.ellipse(.02,-.46,.27,.45,.42,0,7);g.fill();                                                             // тело
    g.beginPath();g.arc(.27+look*.03,-.93,.17,0,7);g.fill();g.beginPath();g.moveTo(.40+look*.03,-.99);g.lineTo(.62+look*.05,-.90);g.lineTo(.40,-.86);g.closePath();g.fill();
    g.strokeStyle='#15120f';g.lineWidth=.06;g.beginPath();g.moveTo(-.02,-.1);g.lineTo(0,.06);g.moveTo(.1,-.1);g.lineTo(.12,.06);g.stroke();
    g.fillStyle='rgba(255,196,130,.22)';g.beginPath();g.ellipse(.10,-.60,.10,.24,.42,0,7);g.fill();g.restore()}
  function perch(){pg.clearRect(0,0,pc.width,pc.height);if(gone)return;var s=pc.width*.0195;seats().forEach(function(a){var i=SEAT.indexOf(a);perched(pg,a[0]*pc.width,a[1]*pc.height,s*(.86+.24*((i*37)%10)/10),a[2],Math.sin(performance.now()/900+i*2)>.3?1:-1)})}
  setInterval(function(){if(!gone&&vis)perch()},900);var vis=false;new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(cov);
  function overlay(){if(fly)return;fly=document.createElement('canvas');fly.className='sky';fly.setAttribute('aria-hidden','true');document.body.appendChild(fly);fg=fly.getContext('2d');fit()}
  function fit(){if(fly){fly.width=innerWidth*D;fly.height=innerHeight*D;fly.style.height=innerHeight+'px'}}
  function go(){if(gone)return;gone=1;overlay();var r=cov.getBoundingClientRect(),sx=scrollX,sy=scrollY;perch();
    flock=seats().map(function(a,i){var left=a[0]<.5;return{x:r.left+a[0]*r.width+sx,y:r.top+a[1]*r.height+sy-4,z:0,s:r.width*.0195,t:-(left?0:.18)-i*.05-R(0,.22),vx:R(-14,14),vy:0,ph:R(0,6),f:R(4.6,5.6),k:R(.9,1.25),a:R(0,6),seat:a,left:left,up:R(.8,1.25),spd:R(.85,1.2),bank:0}});
    if(!raf){last=performance.now();raf=Q.raf(loop)}
    setTimeout(function(){gone=0;pc.style.opacity=0;perch();requestAnimationFrame(function(){pc.style.transition='opacity 1.6s';pc.style.opacity=1})},11000)}
  // птица в объёме: корпус, хвост, крыло из двух частей с маховыми перьями
  function bird(g,o){var li=o.li||0,K=function(l){return'rgb('+Math.round(l+3+li*104)+','+Math.round(l+1+li*110)+','+Math.round(l+li*118)+')'};var S=o.s*(1+o.z*1.55)*o.k,yaw=Math.atan2(o.vz||.0,o.vx),pit=Math.max(-.7,Math.min(.7,Math.atan2(-o.vy,Math.abs(o.vx)+30))),dir=o.vx<0?-1:1,bk=o.bank,gl=o.glide,fl=Math.sin(o.ph),fl2=Math.sin(o.ph-1.05);
    var A1=(.18+.86*fl)*(1-gl)+gl*.16,A2=(.05+.95*fl2)*(1-gl)-gl*.05,view=.52;                                       // смотрим чуть сбоку и снизу
    function P(x,y,z){ // x вперёд, y вбок, z вверх
      var cb=Math.cos(bk),sb=Math.sin(bk),y1=y*cb-z*sb,z1=y*sb+z*cb,cp=Math.cos(pit),sp=Math.sin(pit),x2=x*cp-z1*sp,z2=x*sp+z1*cp;return[(x2*.94+y1*.30)*dir*S,(-z2*.86+y1*view*.62+x2*.05)*S]}
    function poly(p,c){g.fillStyle=c;g.beginPath();p.forEach(function(q,i){i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath();g.fill()}
    function wing(sd){var c1=Math.cos(A1),s1=Math.sin(A1),a=A1+A2*.8,c2=Math.cos(a),s2=Math.sin(a),fold=1-.30*Math.max(0,-Math.cos(o.ph))*(1-gl),L1=.92,L2=1.42*fold,sw=.10+.34*(1-fold);
      var y1=.16*sd,ey=(.16+L1*c1)*sd,ez=.10+L1*s1,ty=ey+L2*c2*sd,tz=ez+L2*s2,sh=sd>0?1:.72,l=Math.round((s1>0?34:22)*sh),col=K(l*(1+li*.9)),col2=K(l*(1+li*.4)-8);
      poly([P(.36,y1,.10),P(.50,ey,ez),P(-.30,ey,ez),P(-.36,y1,.06)],col);
      poly([P(.50,ey,ez),P(.40-sw*.5,ey+L2*.62*c2*sd,ez+L2*.62*s2),P(-.34-sw*.4,ey+L2*.50*c2*sd,ez+L2*.50*s2),P(-.30,ey,ez)],col2);
      for(var i=0;i<5;i++){var u=.56+i*.012,v=1-.09*i,fx=.34-i*.24-sw*.9,by=ey+L2*u*c2*sd,bz=ez+L2*u*s2,tx=ey+L2*v*c2*sd,tzz=ez+L2*v*s2+.05*(1-gl)*Math.abs(fl);poly([P(.40-i*.15-sw*.5,by,bz),P(fx+.02,tx,tzz),P(fx-.07,tx-.02*sd,tzz),P(.40-(i+1)*.15-sw*.5,by,bz)],col2)}}
    wing(-1);poly([P(-.50,-.08,.02),P(-1.22,-.27,.03),P(-1.30,0,.03),P(-1.22,.27,.03),P(-.50,.08,.02)],K(18));
    var b=[],i;for(i=0;i<14;i++){var u=i/13,w=Math.sin(Math.PI*Math.pow(u,.72))*.20+.02;b.push(P(.92-u*1.55,0,.03+w))}for(i=13;i>=0;i--){u=i/13;w=Math.sin(Math.PI*Math.pow(u,.72))*.22+.02;b.push(P(.92-u*1.55,0,.03-w))}poly(b,K(24));
    poly([P(.88,.03,.10),P(1.16,0,.02),P(.88,-.03,-.03)],K(38));wing(1)}
  function loop(now){raf=0;var dt=Math.min(.09,(now-last)/1000);last=now;fg.setTransform(1,0,0,1,0,0);fg.clearRect(0,0,fly.width,fly.height);var T=now/1000,m=Math.max(.75,Math.min(1.5,innerWidth/1100));
    flock=flock.filter(function(o){o.t+=dt;if(o.t<0){fg.setTransform(D,0,0,D,0,0);perched(fg,o.x-scrollX,o.y+4-scrollY,o.s,o.seat[2],1);return true}
      var u=Math.min(1,o.t/1.1),want=-(210+130*o.up)*o.spd*m*(.25+.75*Math.min(1,o.t/1.7)),wy=o.t<.9?-150*o.up*(1-o.t*.45):-62*o.up+38*Math.sin(o.t*1.25+o.a);
      var pvx=o.vx;o.vx+=(want-o.vx)*Math.min(1,dt*(1.1+u));o.vy+=(wy-o.vy)*Math.min(1,dt*(o.t<.35?9:2.4));o.x+=o.vx*dt;o.y+=o.vy*dt+Math.cos(o.ph)*dt*9*(1-o.glide||0);o.z+=dt*.36*o.up*(1-.35*Math.min(1,o.t/4));
      o.glide=S(o.t>2.2?Math.sin(o.t*1.15+o.a)-.45:0,0,.4);o.ph+=dt*6.283*(o.t<.9?o.f*1.35:o.f*.78)*(1-.9*o.glide);o.bank+=(((o.vx-pvx)/dt*.0011+.16*Math.sin(o.t*.9+o.a))-o.bank)*Math.min(1,dt*3);
      var x=o.x-scrollX,y=o.y-scrollY,cr=cov.getBoundingClientRect(),ins=x>cr.left-4&&x<cr.right+4&&y>cr.top-4&&y<cr.bottom;o.li=(o.li||0)+((ins?0:1)-(o.li||0))*Math.min(1,dt*9);if(x<-90||y<-120||o.t>10)return false;fg.setTransform(D,0,0,D,x*D,y*D);bird(fg,o);return true});
    if(flock.length)raf=Q.raf(loop);else{fly.remove();fly=null}}
  function S(x,a,b){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
  // семена идут из-под книги в тот же миг, когда взлетают птицы
  on(cov,function(tap){go();if(window.seedsOn)seedsOn(cov,0,tap===true)},function(){if(window.seedsOff)seedsOff()});if('ResizeObserver'in window)new ResizeObserver(psize).observe(cov);addEventListener('resize',fit);Q.on(function(){fit();psize()});psize()}
/* ---------- неон ---------- */
var neo=document.getElementById('neon');
if(neo){var nc=document.createElement('canvas'),ng,mask=new Image(),act=0,go2=false,nr=0,nl=0,nt=0,W=360,H=576,tmp,tg,paths=[],pul=[];nc.width=W;nc.height=H;nc.className='neon-c';neo.appendChild(nc);ng=nc.getContext('2d');tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;tg=tmp.getContext('2d');Q.after(function(){mask.src=neo.dataset.mask});
  // дорожки платы: прямые отрезки со скосами 45°, заголовок обходят стороной
  var P0=[[[18,560],[18,470],[34,454],[34,250],[20,236],[20,120],[44,96],[44,60]],[[342,18],[342,150],[322,170],[322,300],[340,318],[340,470],[318,492],[318,566]],[[60,16],[180,16],[204,40],[300,40],[322,62],[322,130]],[[60,560],[150,560],[172,538],[270,538],[292,560],[342,560]],[[62,96],[62,190],[92,220],[92,330],[74,348],[74,358]],[[300,90],[300,200],[278,222],[278,350]],[[110,66],[110,130],[140,160],[140,262],[166,288],[166,352]],[[232,60],[232,112],[210,134],[210,214],[236,240],[236,330]]];
  P0.forEach(function(p,i){var l=0,s=[];for(var k=1;k<p.length;k++){var d=Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]);s.push([l,d,p[k-1],p[k]]);l+=d}paths.push({p:p,s:s,l:l,c:i%2?'#ff2fd0':'#22e4ff'});pul.push({o:i*.37,v:R(150,250)});pul.push({o:i*.71+.4,v:R(110,190)})});
  function at(q,d){for(var i=0;i<q.s.length;i++){var s=q.s[i];if(d<=s[0]+s[1]||i===q.s.length-1){var u=Math.max(0,Math.min(1,(d-s[0])/s[1]));return[s[2][0]+(s[3][0]-s[2][0])*u,s[2][1]+(s[3][1]-s[2][1])*u]}}}
  var lo=document.createElement('canvas'),lg=lo.getContext('2d');lo.width=45;lo.height=72;
  function nd(now){nr=0;var sg=Q.v(16,10,6),dt=Math.min(.09,(now-nl)/1000);nl=now;nt+=dt;act+=((go2?1:0)-act)*Math.min(1,dt*(go2?4.5:2.6));ng.clearRect(0,0,W,H);if(!go2&&act<.01){act=0;return}var fk=calm?1:.92+.08*Math.sin(nt*31)*Math.sin(nt*7.3);ng.globalCompositeOperation='lighter';ng.lineJoin=ng.lineCap='round';
    paths.forEach(function(q,i){ng.globalAlpha=.16*act;ng.strokeStyle=q.c;ng.lineWidth=1;ng.beginPath();q.p.forEach(function(a,k){k?ng.lineTo(a[0],a[1]):ng.moveTo(a[0],a[1])});ng.stroke();[q.p[0],q.p[q.p.length-1]].forEach(function(a){ng.globalAlpha=.55*act;ng.beginPath();ng.arc(a[0],a[1],2.4,0,7);ng.stroke()});
      for(var j=0;j<2;j++){var pu=pul[i*2+j],len=64,d=((nt*pu.v+pu.o*q.l)%(q.l+len*1.5)),k,a,b;for(k=0;k<sg;k++){var d0=d-len*k/sg,d1=d-len*(k+1)/sg;if(d0<0||d1>q.l)continue;a=at(q,Math.min(d0,q.l));b=at(q,Math.max(0,d1));var f=Math.pow(1-k/sg,1.6);ng.globalAlpha=act*fk*f*.30;ng.lineWidth=7;ng.beginPath();ng.moveTo(a[0],a[1]);ng.lineTo(b[0],b[1]);ng.stroke();ng.globalAlpha=act*fk*f;ng.lineWidth=1.7;ng.stroke();if(k<2){ng.globalAlpha=act*.9;ng.strokeStyle='#fff';ng.lineWidth=1;ng.stroke();ng.strokeStyle=q.c}}}});
    if(mask.complete&&mask.naturalWidth){tg.globalCompositeOperation='source-over';tg.clearRect(0,0,W,H);tg.drawImage(mask,0,0,W,H);tg.globalCompositeOperation='source-in';var x=((nt*.34)%1)*W*2-W,g=tg.createLinearGradient(x-W*.6,H*.5,x+W*1.6,H*.72);[[0,'#22e4ff'],[.18,'#ffffff'],[.24,'#22e4ff'],[.42,'#7a4bff'],[.6,'#ff2fd0'],[.72,'#ffffff'],[.78,'#ff2fd0'],[1,'#22e4ff']].forEach(function(s){g.addColorStop(s[0],s[1])});tg.fillStyle=g;tg.fillRect(0,0,W,H);
      ng.globalAlpha=act*fk*.95;if('filter'in ng&&Q.lv===2){ng.filter='blur(9px)';ng.drawImage(tmp,0,0);ng.filter='blur(3px)';ng.drawImage(tmp,0,0);ng.filter='none'}else{lg.clearRect(0,0,45,72);lg.drawImage(tmp,0,0,45,72);ng.drawImage(lo,0,0,W,H);ng.drawImage(lo,0,0,W,H)}ng.drawImage(tmp,0,0)}   // лёгкое свечение: уменьшить и растянуть
    ng.globalCompositeOperation='source-over';ng.globalAlpha=1;nr=Q.raf(nd)}
  on(neo,function(){go2=true;if(!nr){nl=performance.now();nr=Q.raf(nd)}},function(){go2=false})}
/* ---------- The Book of the Last Days: три дрона улетают с обложки, ленты колышутся на ветру слева направо ---------- */
var days=document.getElementById('days');
if(days&&!calm){
  // атлас img/days-fx.webp (tools/make_days.py): x,y,w,h в атласе и место на обложке 900×1440; p… чистый фон, t… ленты, dr/dl дрон тёмный и светлый
  var A={"pR":[0,0,321,231,579,0],"pB":[325,0,225,202,675,1238],"dr":[0,235,224,189,728,152],"dl":[228,235,224,189,728,152],"pL":[456,235,225,175,0,73],"tR":[0,428,295,155,605,0],"tB":[299,428,202,155,698,1269],"p1":[505,428,169,140,388,62],"tL":[0,587,156,109,29,106],"tH":[160,587,62,107,748,104],"p2":[226,587,101,76,200,186],"p3":[331,587,88,65,622,287]};
  var pic=days.querySelector('img'),fx=new Image(),ec=document.createElement('canvas'),eg=ec.getContext('2d'),tc=document.createElement('canvas'),ug=tc.getContext('2d'),air=null,ag=null,dr=[],wind=false,amp=0,away=0,back=0,er=0,el=0,et=0,want=false,odd=false;
  tc.width=390;tc.height=250;var at2=document.createElement('canvas');days.appendChild(ec);
  var near=new IntersectionObserver(function(e){if(e[0].isIntersecting){near.disconnect();fx.src='img/days-fx.webp'}},{rootMargin:'900px'});near.observe(days);fx.onload=function(){at2.width=fx.naturalWidth;at2.height=fx.naturalHeight;at2.getContext('2d').drawImage(fx,0,0);if(want)fly3()};
  function esize(){var b=days.getBoundingClientRect();ec.width=Math.min(900,b.width*D);ec.height=ec.width*1.6}
  function afit(){if(air){air.width=innerWidth*D;air.height=innerHeight*D;air.style.height=innerHeight+'px'}}
  function put(g,n){var a=A[n];g.drawImage(at2,a[0],a[1],a[2],a[3],a[4],a[5],a[2],a[3])}
  // сдвиг ленты в точке u (0 крепление, 1 свободный край); волна бежит слева направо
  function wave(x,u,a){var e=Math.pow(u,1.25),q=x*.030-et*7.4;return amp*a*e*(Math.sin(q)+.38*Math.sin(q*1.9+1.3+et*1.1))*(.78+.22*Math.sin(et*1.7+x*.004))}
  // лента режется на узкие полоски, каждая сдвигается волной; свет и тень по складкам
  function cloth(n,o){var a=A[n],st=Q.v(3,5,11),w=a[2],h=a[3],M=44,i,L=o.v?h:w,sh=[];ug.globalCompositeOperation='source-over';ug.clearRect(0,0,tc.width,tc.height);
    for(i=0;i<L;i+=st){var p=i/L,u=Math.max(0,o.r?(o.at-p)/o.at:(p-o.at)/(1-o.at)),c=o.v?a[5]+i:a[4]+i,d=wave(c,u,o.a),k=Math.min(st+1,L-i),sx=amp*u*u*(o.s||0),y,x;
      if(o.v){x=M+d+amp*u*u*9;y=M+i;ug.drawImage(at2,a[0],a[1]+i,w,k,x,y,w,k)}else{x=M+i+sx;y=M+d-amp*u*(o.up||0);ug.drawImage(at2,a[0]+i,a[1],k,h,x,y,k,h)}
      sh.push(x,y,wave(c+9,u,o.a)-d)}
    ug.globalCompositeOperation='source-atop';for(i=0;i<sh.length;i+=3){var l=sh[i+2];if(Math.abs(l)<.5)continue;ug.fillStyle=l<0?'rgba(255,255,255,'+Math.min(.28,-l*.045)+')':'rgba(0,0,0,'+Math.min(.34,l*.055)+')';o.v?ug.fillRect(sh[i],sh[i+1],w,st):ug.fillRect(sh[i],sh[i+1],st,h)}
    eg.drawImage(tc,0,0,w+M*2,h+M*2,a[4]-M,a[5]-M+(o.dy||0),w+M*2,h+M*2)}
  function cover(){var q=ec.width/900;eg.setTransform(1,0,0,1,0,0);eg.clearRect(0,0,ec.width,ec.height);if(!pic.naturalWidth)return;eg.setTransform(q,0,0,q,0,0);
    if(away>.003){eg.globalAlpha=Math.min(1,away);put(eg,'p1');put(eg,'p2');put(eg,'p3');eg.globalAlpha=1}
    if(amp>.004){put(eg,'pL');put(eg,'pR');put(eg,'pB');cloth('tL',{at:.04,a:15,s:10,up:7});var j=wave(790,.37,19);cloth('tH',{v:1,at:.04,a:12,dy:j});cloth('tR',{r:1,at:.99,a:19,up:4});cloth('tB',{r:1,at:.92,a:9})}}
  // маршрут: точки [время, x, y], плавная кривая через них
  function at(P,t){var n=P.length-1,i=0;while(i<n-1&&t>P[i+1][0])i++;var a=P[i],b=P[i+1],z=P[i-1]||a,y=P[i+2]||b,h=b[0]-a[0],u=Math.max(0,(t-a[0])/h);function q(k){var m0=i?(b[k]-z[k])/(b[0]-z[0])*h:0,m1=P[i+2]?(y[k]-a[k])/(y[0]-a[0])*h:(b[k]-a[k])*1.5,u2=u*u,u3=u2*u;return u>1?b[k]+m1*(u-1):(2*u3-3*u2+1)*a[k]+(u3-2*u2+u)*m0+(3*u2-2*u3)*b[k]+(u3-u2)*m1}return[q(1),q(2)]}
  function fly3(){want=false;if(dr.length||away>0)return;var b=days.getBoundingClientRect(),W=b.width,H=b.height,l=b.left,t=b.top,vw=innerWidth,vh=innerHeight,big=Math.max(74,Math.min(124,W*.36));
    function X(v){return Math.max(big*.55,Math.min(vw-big*.55,v))}function Y(v){return Math.max(big*.9,Math.min(vh-big*.6,v))}
    air=document.createElement('canvas');air.className='sky';air.setAttribute('aria-hidden','true');document.body.appendChild(air);ag=air.getContext('2d');afit();
    var c=function(x,y){return[l+x*W,t+y*H]},a1=c(.525,.092),a2=c(.277,.155),a3=c(.739,.222);
    dr=[{d:0,s0:W*.140,s1:big,P:[[0,a1[0],a1[1]],[.35,a1[0],a1[1]-H*.03],[1.05,X(l+W*.80),Y(t-H*.10)],[1.95,X(l+W*1.28),Y(t+H*.30)],[2.95,vw+big*1.3,Y(t-H*.20)]]},
      {d:.10,s0:W*.088,s1:big*.82,f:1,P:[[0,a2[0],a2[1]],[.35,a2[0]-W*.02,a2[1]-H*.03],[1.05,X(l-W*.30),Y(t+H*.16)],[1.95,X(l-W*.04),Y(t+H*.62)],[2.90,-big*1.3,Y(t+H*.10)]]},
      {d:.20,s0:W*.074,s1:big*.92,P:[[0,a3[0],a3[1]],[.35,a3[0]+W*.01,a3[1]-H*.03],[1.0,X(l+W*.62),Y(t+H*.34)],[1.85,X(l+W*.34),Y(t+H*.06)],[2.75,Math.min(vw-big,l+W*.9),-big*1.6]]}];
    dr.forEach(function(o,i){o.t=-o.d;o.r=i*2.1;o.li=0;o.k=0;o.sx=scrollX;o.sy=scrollY});away=1;back=0;run()}
  function rotor(g,x,y,a,rx,li){var c=li>.5?'196,206,214':'22,24,28';g.save();g.translate(x,y);g.fillStyle='rgba('+c+',.15)';g.beginPath();g.ellipse(0,0,rx,rx*.24,-.06,0,7);g.fill();g.lineCap='round';for(var i=Q.v(0,1,2);i<3;i++){var q=a+i*1.05-.5,z=Math.cos(q),w=Math.sin(q);g.strokeStyle='rgba('+c+','+(.12+.20*i/2)+')';g.lineWidth=3.2;g.beginPath();g.moveTo(-z*rx,-w*rx*.22);g.lineTo(z*rx,w*rx*.22);g.stroke()}g.restore()}
  function drone(o){var p=at(o.P,o.t),p2=at(o.P,o.t+.03),vx=(p2[0]-p[0])/.03,vy=(p2[1]-p[1])/.03,z=S3(o.t,.1,1.25),sz=o.s0+(o.s1-o.s0)*z,x=p[0]+o.sx-scrollX+Math.sin(o.t*5.1+o.r)*1.6*z,y=p[1]+o.sy-scrollY+Math.sin(o.t*3.7+o.r)*3*z;
    o.k+=(Math.max(-.42,Math.min(.42,vx*.00095))-o.k)*.16;var b=days.getBoundingClientRect(),ins=x>b.left&&x<b.right&&y>b.top&&y<b.bottom;o.li+=((ins?0:1)-o.li)*.14;
    ag.setTransform(D,0,0,D,x*D,y*D);ag.rotate(o.k);var q=sz/224;ag.scale(o.f?-q:q,q*(1-Math.min(.14,Math.abs(vy)*.0002)));ag.translate(-112,-92);
    var a=A.dr;ag.globalAlpha=1;ag.drawImage(at2,a[0],a[1],a[2],a[3],0,0,a[2],a[3]);if(o.li>.02){a=A.dl;ag.globalAlpha=o.li;ag.drawImage(at2,a[0],a[1],a[2],a[3],0,0,a[2],a[3]);ag.globalAlpha=1}
    var w=o.t*58+o.r;rotor(ag,51,1,w,34,o.li);rotor(ag,188,13,w*1.07+1,31,o.li);rotor(ag,11,48,w*.95+2,33,o.li);rotor(ag,212,70,w*1.03+3,29,o.li);
    var on=Math.sin(o.t*9+o.r)>.2?1:.12;ag.fillStyle='rgba(255,52,44,'+.16*on+')';ag.beginPath();ag.arc(112,100,10,0,7);ag.fill();ag.fillStyle='rgba(255,96,84,'+.95*on+')';ag.beginPath();ag.arc(112,100,3,0,7);ag.fill()}
  function S3(x,a,b){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
  function run(){if(!er){el=performance.now();er=Q.raf(step)}}
  function step(now){er=0;var dt=Math.min(.12,(now-el)/1000);el=now;et+=dt;amp+=((wind?1:0)-amp)*Math.min(1,dt*(wind?3.2:2.2));if(!wind&&amp<.02)amp=0;
    if(dr.length){ag.setTransform(1,0,0,1,0,0);ag.clearRect(0,0,air.width,air.height);dr=dr.filter(function(o){o.t+=dt;drone(o);return o.t<o.P[o.P.length-1][0]+.25});if(!dr.length){air.remove();air=null;back=4}}
    else if(away>0){back-=dt;if(back<0)away=Math.max(0,1+back/1.4)}                    // дроны проступают на обложке снова
    odd=!odd;if(!Q.min||odd||!amp)cover();if(amp||away>0||dr.length)er=Q.raf(step)}
  on(days,function(){wind=true;if(!ec.width||ec.width===300)esize();run();if(fx.naturalWidth)fly3();else want=true},function(){wind=false;want=false},3000);
  if('ResizeObserver'in window)new ResizeObserver(function(){esize();if(fx.naturalWidth)cover()}).observe(days);addEventListener('resize',afit);Q.on(function(){afit();esize()});esize();
  window.lastDays=function(){return{drones:dr.length,t:dr[0]?dr[0].t:-1,amp:amp,away:away}}}
document.querySelectorAll('.cov').forEach(function(c){if(c.id)return;on(c,function(){},function(){})});
})();
