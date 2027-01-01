/* Библиотека: птицы взлетают с крыш на обложке и улетают за край экрана; по «ПсевдоДофаміну» бегут неоновые линии */
(function(){
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,D=Math.min(devicePixelRatio||1,2);
function R(a,b){return a+Math.random()*(b-a)}
/* Палец на обложке или названии: анимация, через HOP мс плавный переход к покупке (адрес берётся из href обложки; нет адреса, остаётся только анимация) */
var HOP=2000;   // птицы сразу, через .45 с семена, они идут 1,5 с, и переход
function hop(h){if(h.charAt(0)!=='#'){location.href=h;return}var s=document.querySelector(h);if(!s)return;if(location.hash!==h)history.pushState(null,'',h);s.scrollIntoView({behavior:'smooth',block:'start'})}
function on(card,start,end){var t=0,j=0,pt='',title=card.id&&card.parentNode.querySelector('h3');
  function touch(e){return e.detail!==0&&(e.pointerType||pt||'mouse')!=='mouse'}   // старые iPhone не сообщают pointerType в click
  function tap(e){if(!touch(e))return;var h=card.getAttribute('href');
    if(h&&(calm||card.getBoundingClientRect().bottom<innerHeight*.2))return;       // обложки не видно или «уменьшить движение»: обычная ссылка, сразу
    e.preventDefault();if(j)return;card.classList.add('lit');start(true);clearTimeout(t);
    if(h){var y=scrollY;j=setTimeout(function(){j=0;stop();if(Math.abs(scrollY-y)<120)hop(h)},HOP)}else t=setTimeout(stop,5200)}
  function stop(){card.classList.remove('lit');end()}
  [card,title].forEach(function(el){if(el){el.addEventListener('pointerdown',function(e){pt=e.pointerType});el.addEventListener('click',tap)}});
  card.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')start()});card.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')end()});
  card.addEventListener('focus',function(){if(card.matches(':focus-visible'))start()});card.addEventListener('blur',end)}
/* ---------- птицы ---------- */
var cov=document.getElementById('birds');
if(cov&&!calm){
  // места на крышах в долях обложки: слева и справа
  var SEAT=[[.034,.3445,1],[.062,.3455,1],[.1,.351,-1],[.125,.392,1],[.166,.4,-1],[.752,.369,-1],[.826,.3715,1],[.872,.3725,-1],[.93,.372,-1],[.902,.354,1]];
  var pc=document.createElement('canvas'),pg=pc.getContext('2d'),fly=null,fg=null,flock=[],raf=0,last=0,gone=0;pc.className='perch';cov.appendChild(pc);
  function psize(){var r=cov.getBoundingClientRect();pc.width=r.width*D;pc.height=r.height*D;perch()}
  function perched(g,x,y,s,dir,look){g.save();g.translate(x,y);g.scale(s*dir,s);g.fillStyle='#15120f';
    g.beginPath();g.moveTo(-.95,.02);g.lineTo(-.30,-.40);g.lineTo(-.22,-.12);g.closePath();g.fill();                       // хвост
    g.beginPath();g.ellipse(.02,-.46,.27,.45,.42,0,7);g.fill();                                                             // тело
    g.beginPath();g.arc(.27+look*.03,-.93,.17,0,7);g.fill();g.beginPath();g.moveTo(.40+look*.03,-.99);g.lineTo(.62+look*.05,-.90);g.lineTo(.40,-.86);g.closePath();g.fill();
    g.strokeStyle='#15120f';g.lineWidth=.06;g.beginPath();g.moveTo(-.02,-.1);g.lineTo(0,.06);g.moveTo(.1,-.1);g.lineTo(.12,.06);g.stroke();
    g.fillStyle='rgba(255,196,130,.22)';g.beginPath();g.ellipse(.10,-.60,.10,.24,.42,0,7);g.fill();g.restore()}
  function perch(){pg.clearRect(0,0,pc.width,pc.height);if(gone)return;var s=pc.width*.0195;SEAT.forEach(function(a,i){perched(pg,a[0]*pc.width,a[1]*pc.height,s*(.86+.24*((i*37)%10)/10),a[2],Math.sin(performance.now()/900+i*2)>.3?1:-1)})}
  setInterval(function(){if(!gone&&vis)perch()},900);var vis=false;new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(cov);
  function overlay(){if(fly)return;fly=document.createElement('canvas');fly.className='sky';fly.setAttribute('aria-hidden','true');document.body.appendChild(fly);fg=fly.getContext('2d');fit()}
  function fit(){if(fly){fly.width=innerWidth*D;fly.height=innerHeight*D}}
  function go(){if(gone)return;gone=1;overlay();var r=cov.getBoundingClientRect(),sx=scrollX,sy=scrollY;perch();
    flock=SEAT.map(function(a,i){var left=a[0]<.5;return{x:r.left+a[0]*r.width+sx,y:r.top+a[1]*r.height+sy-4,z:0,s:r.width*.0195,t:-(left?0:.18)-i*.05-R(0,.22),vx:R(-14,14),vy:0,ph:R(0,6),f:R(4.6,5.6),k:R(.9,1.25),a:R(0,6),seat:a,left:left,up:R(.8,1.25),spd:R(.85,1.2),bank:0}});
    if(!raf){last=performance.now();raf=requestAnimationFrame(loop)}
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
  function loop(now){raf=0;var dt=Math.min(.05,(now-last)/1000);last=now;fg.setTransform(1,0,0,1,0,0);fg.clearRect(0,0,fly.width,fly.height);var T=now/1000,m=Math.max(.75,Math.min(1.5,innerWidth/1100));
    flock=flock.filter(function(o){o.t+=dt;if(o.t<0){fg.setTransform(D,0,0,D,0,0);perched(fg,o.x-scrollX,o.y+4-scrollY,o.s,o.seat[2],1);return true}
      var u=Math.min(1,o.t/1.1),want=-(210+130*o.up)*o.spd*m*(.25+.75*Math.min(1,o.t/1.7)),wy=o.t<.9?-150*o.up*(1-o.t*.45):-62*o.up+38*Math.sin(o.t*1.25+o.a);
      var pvx=o.vx;o.vx+=(want-o.vx)*Math.min(1,dt*(1.1+u));o.vy+=(wy-o.vy)*Math.min(1,dt*(o.t<.35?9:2.4));o.x+=o.vx*dt;o.y+=o.vy*dt+Math.cos(o.ph)*dt*9*(1-o.glide||0);o.z+=dt*.36*o.up*(1-.35*Math.min(1,o.t/4));
      o.glide=S(o.t>2.2?Math.sin(o.t*1.15+o.a)-.45:0,0,.4);o.ph+=dt*6.283*(o.t<.9?o.f*1.35:o.f*.78)*(1-.9*o.glide);o.bank+=(((o.vx-pvx)/dt*.0011+.16*Math.sin(o.t*.9+o.a))-o.bank)*Math.min(1,dt*3);
      var x=o.x-scrollX,y=o.y-scrollY,cr=cov.getBoundingClientRect(),ins=x>cr.left-4&&x<cr.right+4&&y>cr.top-4&&y<cr.bottom;o.li=(o.li||0)+((ins?0:1)-(o.li||0))*Math.min(1,dt*9);if(x<-90||y<-120||o.t>10)return false;fg.setTransform(D,0,0,D,x*D,y*D);bird(fg,o);return true});
    if(flock.length)raf=requestAnimationFrame(loop);else{fly.remove();fly=null}}
  function S(x,a,b){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
  // сначала птицы, за ними семена; если птицы ещё не вернулись, семена летят сразу
  on(cov,function(tap){var b=gone;go();if(window.seedsOn)seedsOn(cov,tap===true?(b?60:450):b?250:1900,tap===true)},function(){if(window.seedsOff)seedsOff()});if('ResizeObserver'in window)new ResizeObserver(psize).observe(cov);addEventListener('resize',fit);psize()}
/* ---------- неон ---------- */
var neo=document.getElementById('neon');
if(neo){var nc=document.createElement('canvas'),ng,mask=new Image(),act=0,go2=false,nr=0,nl=0,nt=0,W=360,H=576,tmp,tg,paths=[],pul=[];nc.width=W;nc.height=H;nc.className='neon-c';neo.appendChild(nc);ng=nc.getContext('2d');tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;tg=tmp.getContext('2d');mask.src=neo.dataset.mask;
  // дорожки платы: прямые отрезки со скосами 45°, заголовок обходят стороной
  var P0=[[[18,560],[18,470],[34,454],[34,250],[20,236],[20,120],[44,96],[44,60]],[[342,18],[342,150],[322,170],[322,300],[340,318],[340,470],[318,492],[318,566]],[[60,16],[180,16],[204,40],[300,40],[322,62],[322,130]],[[60,560],[150,560],[172,538],[270,538],[292,560],[342,560]],[[62,96],[62,190],[92,220],[92,330],[74,348],[74,358]],[[300,90],[300,200],[278,222],[278,350]],[[110,66],[110,130],[140,160],[140,262],[166,288],[166,352]],[[232,60],[232,112],[210,134],[210,214],[236,240],[236,330]]];
  P0.forEach(function(p,i){var l=0,s=[];for(var k=1;k<p.length;k++){var d=Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]);s.push([l,d,p[k-1],p[k]]);l+=d}paths.push({p:p,s:s,l:l,c:i%2?'#ff2fd0':'#22e4ff'});pul.push({o:i*.37,v:R(150,250)});pul.push({o:i*.71+.4,v:R(110,190)})});
  function at(q,d){for(var i=0;i<q.s.length;i++){var s=q.s[i];if(d<=s[0]+s[1]||i===q.s.length-1){var u=Math.max(0,Math.min(1,(d-s[0])/s[1]));return[s[2][0]+(s[3][0]-s[2][0])*u,s[2][1]+(s[3][1]-s[2][1])*u]}}}
  function nd(now){nr=0;var dt=Math.min(.05,(now-nl)/1000);nl=now;nt+=dt;act+=((go2?1:0)-act)*Math.min(1,dt*(go2?4.5:2.6));ng.clearRect(0,0,W,H);if(!go2&&act<.01){act=0;return}var fk=calm?1:.92+.08*Math.sin(nt*31)*Math.sin(nt*7.3);ng.globalCompositeOperation='lighter';ng.lineJoin=ng.lineCap='round';
    paths.forEach(function(q,i){ng.globalAlpha=.16*act;ng.strokeStyle=q.c;ng.lineWidth=1;ng.beginPath();q.p.forEach(function(a,k){k?ng.lineTo(a[0],a[1]):ng.moveTo(a[0],a[1])});ng.stroke();[q.p[0],q.p[q.p.length-1]].forEach(function(a){ng.globalAlpha=.55*act;ng.beginPath();ng.arc(a[0],a[1],2.4,0,7);ng.stroke()});
      for(var j=0;j<2;j++){var pu=pul[i*2+j],len=64,d=((nt*pu.v+pu.o*q.l)%(q.l+len*1.5)),k,a,b;for(k=0;k<16;k++){var d0=d-len*k/16,d1=d-len*(k+1)/16;if(d0<0||d1>q.l)continue;a=at(q,Math.min(d0,q.l));b=at(q,Math.max(0,d1));var f=Math.pow(1-k/16,1.6);ng.globalAlpha=act*fk*f*.30;ng.lineWidth=7;ng.beginPath();ng.moveTo(a[0],a[1]);ng.lineTo(b[0],b[1]);ng.stroke();ng.globalAlpha=act*fk*f;ng.lineWidth=1.7;ng.stroke();if(k<2){ng.globalAlpha=act*.9;ng.strokeStyle='#fff';ng.lineWidth=1;ng.stroke();ng.strokeStyle=q.c}}}});
    if(mask.complete&&mask.naturalWidth){tg.globalCompositeOperation='source-over';tg.clearRect(0,0,W,H);tg.drawImage(mask,0,0,W,H);tg.globalCompositeOperation='source-in';var x=((nt*.34)%1)*W*2-W,g=tg.createLinearGradient(x-W*.6,H*.5,x+W*1.6,H*.72);[[0,'#22e4ff'],[.18,'#ffffff'],[.24,'#22e4ff'],[.42,'#7a4bff'],[.6,'#ff2fd0'],[.72,'#ffffff'],[.78,'#ff2fd0'],[1,'#22e4ff']].forEach(function(s){g.addColorStop(s[0],s[1])});tg.fillStyle=g;tg.fillRect(0,0,W,H);
      ng.globalAlpha=act*fk*.95;if('filter'in ng){ng.filter='blur(9px)';ng.drawImage(tmp,0,0);ng.filter='blur(3px)';ng.drawImage(tmp,0,0);ng.filter='none'}else{ng.shadowBlur=14;ng.shadowColor='#22e4ff'}ng.drawImage(tmp,0,0);ng.shadowBlur=0}
    ng.globalCompositeOperation='source-over';ng.globalAlpha=1;nr=requestAnimationFrame(nd)}
  on(neo,function(){go2=true;if(!nr){nl=performance.now();nr=requestAnimationFrame(nd)}},function(){go2=false})}
document.querySelectorAll('.cov').forEach(function(c){if(c.id)return;on(c,function(){},function(){})});
})();
