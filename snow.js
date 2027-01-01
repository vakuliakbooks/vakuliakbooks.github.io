/* Зимний снег: падает по сайту, копится на книгах, внизу растут сугробы. Мышью или пальцем снег с книги можно смахнуть.
   Грузится только до 30 января 2027 года (проверка даты в странице, tools/build.py); открытая страница в эту дату сама убирает снег. Проверка: ?snow=1, ?snow=0 */
(function(){
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches,END=new Date(2027,0,30),force=new URLSearchParams(location.search).get('snow')==='1',caps=[],fall=[],loose=[],text=[],cv,g,D=1,W=0,H=0,raf=0,last=0,lg=0,tt=0,lc=0,ly=scrollY,T=0,age=0,gone=false;
function R(a,b){return a+Math.random()*(b-a)}function S(x,a,b){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
function can(css){var c=document.createElement('canvas');c.className='snow';c.setAttribute('aria-hidden','true');c.style.cssText='position:absolute;inset:auto;pointer-events:none;max-width:none;'+css;return c}
var dot=document.createElement('canvas');dot.width=dot.height=32;(function(){var b=dot.getContext('2d'),q=b.createRadialGradient(16,16,0,16,16,16);q.addColorStop(0,'#fff');q.addColorStop(.38,'#fffffff0');q.addColorStop(.7,'#f0f6ff66');q.addColorStop(1,'#f0f6ff00');b.fillStyle=q;b.fillRect(0,0,32,32)})();

/* ---------- снег в воздухе: один слой, клики проходят сквозь него ---------- */
function flake(){var z=Math.pow(Math.random(),1.7);return{x:R(0,W),y:R(0,H),z:z,s:1.5+z*(touch?3.1:3.9),v:17+z*34+R(0,8),p:R(0,6.3),q:R(.35,.8),w:R(7,20),a:.34+.46*z,k:1}}
function fit(){if(!cv)return;var d=Math.min(devicePixelRatio||1,Q.v(1.5,1.2,.8)),w=document.documentElement.clientWidth,h=innerHeight;if(touch&&w===W&&h<H&&H-h<160)h=H;if(w!==W||h!==H||d!==D||!cv.width){D=d;W=w;H=h;cv.width=Math.round(W*D);cv.height=Math.round(H*D);cv.style.width=W+'px';cv.style.height=H+'px'}tt=0;
  var n=Math.round(Math.max(.55,Math.min(1.5,W*H/1.1e6))*(touch?Q.v(62,42,24):Q.v(74,50,28))*(Q.min?.6:1));while(fall.length<n)fall.push(flake());fall.length=n}
// над текстом снежинки бледнее, чтобы не мешали читать
function rects(){text=[];document.querySelectorAll('main h1,main h2,main h3,main p,main li,main .btn,main button,main td,body>footer').forEach(function(e){var r=e.getBoundingClientRect();if(r.width)text.push([r.left-6,r.top+scrollY-4,r.right+6,r.bottom+scrollY+4])})}
function air(dt){g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);var sy=scrollY,ds=sy-ly,near=text.filter(function(t){return t[3]>sy&&t[1]<sy+H});ly=sy;if(Math.abs(ds)>H)ds=0;
  fall.forEach(function(o){o.y+=o.v*dt-ds*(.45+.4*o.z);o.x+=(Math.sin(T*o.q+o.p)*o.w+5)*dt;if(o.y>H+6){o.y-=H+12;o.x=R(0,W)}else if(o.y<-6)o.y+=H+12;if(o.x>W+6)o.x=-6;else if(o.x<-6)o.x=W+6;
    var oy=o.y+sy,ov=near.some(function(t){return o.x>t[0]&&o.x<t[2]&&oy>t[1]&&oy<t[3]});o.k+=((ov?.3:1)-o.k)*Math.min(1,dt*6);g.globalAlpha=o.a*o.k;g.drawImage(dot,o.x-o.s,o.y-o.s,o.s*2,o.s*2)});
  // смахнутый снег осыпается
  loose=loose.filter(function(o){o.t+=dt;o.vy=Math.min(o.m,o.vy+330*dt);o.vx*=1-Math.min(1,dt*1.6);o.x+=(o.vx+Math.sin(o.t*5+o.p)*9)*dt;o.y+=o.vy*dt;var a=1-S(o.t,o.e*.5,o.e);if(a<=0||o.y-sy>H+10)return false;g.globalAlpha=.95*a;var s=o.s*(.7+.3*a);g.drawImage(dot,o.x-s,o.y-sy-s,s*2,s*2);return true});g.globalAlpha=1}
function crumbs(x,y,px,dir){var n=Math.min(9,Math.ceil(px*Q.v(.42,.3,.18))),mx=Q.v(170,100,46);while(n-->0&&loose.length<mx)loose.push({x:x+R(-11,11),y:y+scrollY+R(-5,4),vx:dir*R(10,85)+R(-22,22),vy:R(-38,26),m:R(120,250),s:R(1.5,5.2),p:R(0,6),t:0,e:R(.9,2)})}

/* ---------- снежок на книге ---------- */
var N=49;
function cap(max,low){var a=R(0,6),b=R(0,6),c=R(0,6),o={h:[],t:[],o:[],j:[],max:max,vis:false,init:false};
  for(var i=0;i<N;i++){var x=i/(N-1),e=(low||0)+(1-(low||0))*Math.pow(Math.min(1,x/.09,(1-x)/.09),.55);o.t.push(e*(.74+.14*Math.sin(x*7+a)+.09*Math.sin(x*15+b)+.05*Math.sin(x*31+c)));o.h.push(0);o.o.push(R(.1,.5)+.5*Math.max(0,Math.sin(x*23+c)*Math.sin(x*9+a)));o.j.push(R(-.5,.5))}return o}
// снег медленно нарастает до своего предела, края смахнутого места оплывают
function moved(o){var e=Q.v(.008,.016,.035);return!o.ld||o.h.some(function(v,i){return Math.abs(v-o.ld[i])>e})}   // шапка перерисовывается, только когда заметно выросла
function grow(o,dt){var k=1-Math.exp(-dt/26),p=o.h.slice();for(var i=0;i<N;i++){var m=((p[i-1]===undefined?p[i]:p[i-1])+(p[i+1]===undefined?p[i]:p[i+1]))/2;o.h[i]+=(m-p[i])*Math.min(.3,dt*.16)*(i&&i<N-1?1:0)+(o.t[i]-o.h[i])*k}}
// рисует шапку: w ширина книги, up место над краем, f высота, ov свес на обложку, sh притенение дальних слоёв
function mound(c,w,mx,up,lo,h,f,ov,sh,max,jit,oo){var d=Math.min(devicePixelRatio||1,Q.v(2,1.5,1)),cw=w+mx*2,ch=up+lo,x=c.getContext('2d'),n=h.length,i,P=[],B=[];if(c.width!==Math.round(cw*d)||c.height!==Math.round(ch*d)){c.width=Math.round(cw*d);c.height=Math.round(ch*d)}
  x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,cw,ch);h=h.map(function(v){return Math.max(0,v-.05)*1.05});for(i=0;i<n;i++){var X=mx+(i/(n-1)*1.012-.006)*w,y=h[i]*max*f;P.push([X,up-y]);B.push([X,up+Math.min(1,h[i]*2.4)*(ov?1.2+oo[i]*max*.36:.8)])}
  function path(dy){x.beginPath();x.moveTo(P[0][0],P[0][1]+dy);for(i=1;i<n-1;i++)x.quadraticCurveTo(P[i][0],P[i][1]+dy,(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2+dy);x.lineTo(P[n-1][0],P[n-1][1]+dy);for(i=n-1;i>0;i--)x.quadraticCurveTo(B[i][0],B[i][1]+dy,(B[i][0]+B[i-1][0])/2,(B[i][1]+B[i-1][1])/2+dy);x.lineTo(B[0][0],B[0][1]+dy);x.closePath()}
  if(ov){x.fillStyle='rgba(4,8,14,.34)';path(max*.13);x.fill()}
  var q=x.createLinearGradient(0,up-max*f*.9,0,up+max*.34);q.addColorStop(0,'#ffffff');q.addColorStop(.5,'#edf3f9');q.addColorStop(1,'#b9c8d8');x.fillStyle=q;path(0);x.fill();
  // пушистый край
  for(i=1;i<n-1;i++){var s=Math.min(1,h[i]*1.6)*max*(.40+.16*jit[i]);if(s>.6)x.drawImage(dot,P[i][0]-s+jit[(i*7)%n]*5,P[i][1]-s*.62,s*2,s*2)}
  if(sh){x.globalCompositeOperation='source-atop';x.fillStyle='rgba(120,142,170,'+sh+')';x.fillRect(0,0,cw,ch);x.globalCompositeOperation='source-over'}}
function flat(host,img){ // обложка в библиотеке (host .cov) или в блоке покупки (host .pane)
  var o=cap(10),pane=host!==img.parentNode.closest('.cov'),c=can(pane?'position:sticky;opacity:0;transition:opacity .9s;grid-area:1/1;align-self:start;justify-self:start;z-index:1':'z-index:3');o.c=c;if(pane)img.style.gridArea='1/1';host.appendChild(c);
  o.img=img;o.size=function(){var w=img.offsetWidth,h=img.offsetHeight;o.w=w;if(!w)return;o.max=Math.max(6,Math.min(15,w*.052));o.up=Math.ceil(o.max*1.35);o.lo=Math.ceil(o.max*.8);o.mx=4;var s=c.style,ch=o.up+o.lo;s.width=w+8+'px';s.height=ch+'px';
    if(pane){s.marginLeft=Math.round(img.getBoundingClientRect().left-host.getBoundingClientRect().left)-4+'px';s.marginTop=-o.up+'px';s.marginBottom=h-ch+o.up+'px';var top=parseFloat(getComputedStyle(img).top);if(getComputedStyle(img).position==='sticky'){s.position='sticky';s.top=(top||0)-o.up+'px'}else{s.position='relative';s.top='0'}}else{s.left='-4px';s.top=-o.up+'px'}o.draw()};
  o.draw=function(){o.ld=o.h.slice();if(o.w)mound(c,o.w,o.mx,o.up,o.lo,o.h,1,true,0,o.max,o.j,o.o)};
  o.show=function(){if(pane)c.style.opacity=img.classList.contains('in')||!img.classList.contains('rv')?1:0};
  o.box=function(){var r=c.getBoundingClientRect();return r.width?{l:r.left+o.mx,w:o.w,y:r.top+o.up,m:o.max,f:1}:null};
  new IntersectionObserver(function(e){o.vis=e[e.length-1].isIntersecting;begin(o)},{rootMargin:'40px'}).observe(img);
  if('ResizeObserver'in window)new ResizeObserver(function(){o.size()}).observe(img);if(pane)addEventListener('resize',function(){o.size()});o.size();caps.push(o)}
function begin(o){if(!o.vis||o.init||!o.w)return;o.init=true;for(var i=0;i<N;i++)o.h[i]=o.t[i]*(calm?.8:.38);if(o.show)o.show();o.draw()}
// 3D-книга: слои снега вдоль и поперёк верхнего торца, поворачиваются вместе с ней
function book(b,stage){var o=cap(14,.5),L=[],K=[],F=[],was=false,i,n=Q.v(6,5,3),box=document.createElement('div');box.className='snow';box.style.cssText='position:absolute;inset:0;transform-style:preserve-3d;pointer-events:none';
  for(i=0;i<n;i++)L.push(box.appendChild(can('left:-4px;transition:opacity .3s')));for(i=0;i<3;i++)K.push(box.appendChild(can('')));for(i=0;i<2;i++)F.push(box.appendChild(can('left:0;width:100%')));b.appendChild(box);
  o.size=function(f){var w=b.offsetWidth,h=b.offsetHeight;if(f!==1&&w===o.w&&h===o.hh)return;o.hh=h;o.w=w;o.d=h*.088;if(!w)return;o.max=Math.max(9,Math.min(19,w*.046));o.up=Math.ceil(o.max*1.35);o.lo=Math.ceil(o.max*.8);
    L.forEach(function(c,i){var z=(i/(n-1)-.5)*(o.d+4);c.style.top=-o.up+'px';c.style.width=w+8+'px';c.style.height=o.up+o.lo+'px';c.style.transform='translateZ('+z.toFixed(1)+'px)'});
    K.forEach(function(c,i){var X=[.006,.5,.99][i]*w;c.style.cssText+=';left:'+(X-o.d/2-3)+'px;top:'+-o.up+'px;width:'+(o.d+6)+'px;height:'+(o.up+o.lo)+'px;transform:rotateY(90deg)'});
    F.forEach(function(c,i){c.style.height=o.d+'px';c.style.top=-o.d/2+'px';c.style.transform='translateY('+(-1-i*o.max*.38).toFixed(1)+'px) rotateX(90deg)';c.width=98;c.height=16});o.draw()};
  o.draw=function(){if(!o.w)return;o.ld=o.h.slice();L.forEach(function(c,i){var u=i/(n-1),out=i===0||i===n-1;mound(c,o.w,4,o.up,o.lo,o.h,.74+.26*Math.sin(Math.PI*u),out,out?0:.10+.10*(1-u),o.max,o.j,o.o)});
    K.forEach(function(c,i){var v=o.h[[1,24,47][i]],e=[];for(var k=0;k<11;k++)e.push(v*(.72+.28*Math.sin(Math.PI*k/10))*(k&&k<10?1:.8));mound(c,o.d,3,o.up,o.lo,e,1,i!==1,.10,o.max,o.j,o.o)});
    // заливка между слоями, видна сверху
    F.forEach(function(c,i){var x=c.getContext('2d');x.clearRect(0,0,98,16);for(var k=0;k<N;k++){var a=S(o.h[k],i?.42:.04,i?.6:.13);if(a>.01){x.fillStyle='rgba('+(i?'240,245,251':'214,224,235')+','+a.toFixed(2)+')';x.fillRect(k*2,i?1:0,2,i?14:16)}}})};
  // книгу раскрыли: снег с неё ссыпается, у обложки его больше нет, пока не закроют
  o.show=function(){var op=window.bookPose&&bookPose().opened;if(op===was)return;was=op;L[n-1].style.opacity=op?0:1;if(!calm){var r=o.box();if(r)for(var i=2;i<N-2;i+=2)crumbs(r.l+r.w*i/(N-1),r.y-3,o.h[i]*o.max*.55,R(-.6,.6));o.h=o.h.map(function(v){return v*.12})}o.draw()};
  o.box=function(){var r=L[n-1].getBoundingClientRect(),k=K[1].getBoundingClientRect(),y=window.bookPose?bookPose().y:0,front=Math.cos(y*Math.PI/180)>0,q=Math.max(r.width,k.width),l=Math.min(r.left,k.left);
    return r.height?{l:r.width>=k.width?r.left:l,w:q,y:(r.top+r.height*o.up/(o.up+o.lo)),m:o.max*1.2+Math.max(0,r.height-o.up-o.lo)/2,f:front?1:-1}:null};
  new IntersectionObserver(function(e){o.vis=e[e.length-1].isIntersecting;begin(o)}).observe(stage);if('ResizeObserver'in window)new ResizeObserver(function(){o.size()}).observe(b);o.size(1);caps.push(o)}
// смахнуть: мышь или палец прошли по верхнему краю. Только слушаем движение, нажатия и прокрутка работают как обычно
function wipe(x0,y0,x1,y1){var n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/7)),dir=Math.max(-1,Math.min(1,(x1-x0)/14));caps.forEach(function(o){if(!o.vis||!o.init)return;var r=o.box();if(!r)return;var ch=false;
  for(var s=1;s<=n;s++){var x=x0+(x1-x0)*s/n,y=y0+(y1-y0)*s/n;if(y<r.y-r.m*1.3-5||y>r.y+9||x<r.l-8||x>r.l+r.w+8)continue;var u=(x-r.l)/r.w,rad=Math.max(.06,15/r.w),sum=0;if(r.f<0)u=1-u;
    for(var i=0;i<N;i++){var d=Math.abs(i/(N-1)-u)/rad;if(d<1){var t=o.h[i]*(1-d*d)*.8;o.h[i]-=t;sum+=t*o.max}}if(sum>1.2){ch=true;crumbs(x,r.y-r.m*.4,sum,dir)}}
  if(ch)o.draw()})}

/* ---------- сугробы в самом низу ---------- */
var ft=document.querySelector('body>footer'),dc,dv=false,hw=0,dl=0,hill;
function drift(f){if(!dc||!dv)return;var w=ft.clientWidth,hm=w<760?46:60,d=Math.min(devicePixelRatio||1,Q.v(1.6,1.25,1)),h=hm+14,l=calm?.8:1-Math.exp(-(age+16)/62),x=dc.getContext('2d');if(f!==1&&hw===w&&dl&&Math.abs(l-dl)*hm<Q.v(.25,.4,.8))return;dl=l;if(dc.width!==Math.round(w*d)){dc.width=Math.round(w*d);dc.height=Math.round(h*d);dc.style.height=h+'px'}
  x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);var u=w<760?170:330;
  // каждый сугроб: пологий купол, соседние мягко сливаются
  function layer(k,a,c0,c1){var q=x.createLinearGradient(0,h-hm*l*a,0,h);q.addColorStop(0,c0);q.addColorStop(1,c1);x.fillStyle=q;x.beginPath();x.moveTo(-9,h);for(var X=-9;X<=w+9;X+=6){var v=0;hill[k].forEach(function(o){var z=(X/w-o[0])*w/(u*o[1]);if(Math.abs(z)<1){var e=o[2]*Math.pow(1-z*z,1.35);v=Math.pow(Math.pow(v,3)+Math.pow(e,3),1/3)}});x.lineTo(X,h-3-hm*l*a*(.12+v*.76))}x.lineTo(w+9,h);x.closePath();x.fill()}
  if(hw!==w){hw=w;hill=[0,1].map(function(k){var n=Math.max(3,Math.round(w/(u*.95))),r=[];for(var i=0;i<n;i++)r.push([(i+(k?.0:.5)+R(-.2,.2))/n,R(.72,1.15),R(.5,.98)*(k?1:.84)]);return r})}
  if(Q.lv)layer(1,1,'#b4c3d3','#74879b');layer(0,.84,'#f8fbfe','#a9bacb')}
if(ft){ft.style.position='relative';dc=can('left:0;bottom:0;width:100%;z-index:0;height:'+(ft.clientWidth<760?60:74)+'px');ft.appendChild(dc);new IntersectionObserver(function(e){dv=e[e.length-1].isIntersecting;drift(1)}).observe(ft);addEventListener('resize',drift)}

/* ---------- запуск ---------- */
document.querySelectorAll('.shelf .cov').forEach(function(c){var i=c.querySelector('img');if(i)flat(c,i)});
document.querySelectorAll('.pane').forEach(function(p){var i=p.querySelector(':scope>img');if(i)flat(p,i)});
var b3=document.getElementById('b3d'),st=document.getElementById('stage');if(b3&&st)book(b3,st);
function end(){gone=true;Q.caf(raf);document.querySelectorAll('.snow').forEach(function(e){e.style.transition='opacity 2s';e.style.opacity=0;setTimeout(function(){e.remove()},2100)});caps=[]}
function over(){return!force&&new Date()>=END}
function loop(now){raf=0;if(gone||document.hidden)return;raf=Q.raf(loop);var dt=Math.min(.09,(now-last)/1000);last=now;T+=dt;age+=dt;if(now>tt){tt=now+2500;rects()}air(dt);
  if(now-lg>Q.v(300,450,900)){var q=Math.min(2,(now-lg)/1000);lg=now;caps.forEach(function(o){if(!o.vis)return;begin(o);if(!o.init)return;if(o.show)o.show();grow(o,q);if(moved(o))o.draw()});drift()}
  if(now-lc>20000){lc=now;if(over())end()}}
function go(){if(!gone&&!raf&&!document.hidden&&!calm){last=lg=performance.now();ly=scrollY;raf=Q.raf(loop)}}
if(!calm){cv=can('position:fixed;left:0;top:0;z-index:14');document.body.appendChild(cv);g=cv.getContext('2d');fit();addEventListener('resize',fit);addEventListener('click',function(){tt=performance.now()+700});Q.on(function(){fit();caps.forEach(function(o){o.size(1)});drift(1)});document.addEventListener('visibilitychange',go);go();
  var mx=-1,my=0,fx=-1,fy=0;addEventListener('pointermove',function(e){if(e.pointerType!=='mouse')return;if(mx>=0)wipe(mx,my,e.clientX,e.clientY);mx=e.clientX;my=e.clientY},{passive:true});document.addEventListener('mouseleave',function(){mx=-1});
  addEventListener('touchstart',function(e){fx=e.touches[0].clientX;fy=e.touches[0].clientY},{passive:true});addEventListener('touchmove',function(e){var t=e.touches[0];if(fx>=0)wipe(fx,fy,t.clientX,t.clientY);fx=t.clientX;fy=t.clientY},{passive:true});addEventListener('touchend',function(){fx=-1},{passive:true})}
else{var iv=setInterval(function(){caps.forEach(function(o){if(o.show&&o.vis)o.show()});if(over()){clearInterval(iv);end()}},700)}
// обложка меняется: весь снег с неё осыпается, потом медленно нарастает снова
function drop(img){if(calm||gone)return;caps.forEach(function(o){if(o.img!==img||!o.init)return;var r=o.box();if(r)for(var i=1;i<N-1;i+=3)if(o.h[i]>.06)crumbs(r.l+r.w*i/(N-1),r.y-o.h[i]*r.m*.5,o.h[i]*o.max*1.6,R(-1,1)*.5);for(var k=0;k<N;k++)o.h[k]=0;o.draw()})}
window.snowy={drop:drop,caps:function(){return caps.map(function(o){return{vis:o.vis,init:o.init,box:o.init?o.box():null,h:o.h.reduce(function(a,b){return a+b},0)/N}})},air:function(){return[fall.length,loose.length]},age:function(v){age=v;drift(1);caps.forEach(function(o){if(o.init){for(var i=0;i<N;i++)o.h[i]=o.t[i];o.draw()}})}};
})();
