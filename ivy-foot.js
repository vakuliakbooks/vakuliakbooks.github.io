/* Плющ внизу страницы: растёт от контактов вверх до «Золоті Сторінки» и «Підтримати автора», обходит буквы, значки и подпись внизу.
   Листают вверх: плющ сворачивается, и чем дальше ушли, тем быстрее. Вернулись вниз: растёт снова. */
(function(){
var sec=document.getElementById('contact'),foot=document.querySelector('body>footer');if(!sec||!foot)return;
var ext=document.querySelector('.extra'),low=0,up=0,near=false;var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,c=document.createElement('canvas'),g=c.getContext('2d'),sp=new Image(),C=112,V=[],Lv=[],last2=0,T=0,END=34,raf=0,last=0,lp=0,vis=false,D=1,W=0,H=0,seed=11,wrap=document.createElement('div');
wrap.className='ivy-foot';wrap.setAttribute('aria-hidden','true');wrap.appendChild(c);sec.appendChild(wrap);
function R(){seed=seed*16807%2147483647;return seed/2147483647}function rr(a,b){return a+(b-a)*R()}
function S(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
// блоки при появлении сдвинуты вниз: считаем место, где они встанут
function shift(e){var p=e.closest('.rv');if(!p)return 0;var t=getComputedStyle(p).transform;return t&&t!=='none'?+t.replace(/[^\d.,-]/g,'').split(',').pop()||0:0}
function make(){var s=sec.getBoundingClientRect(),f=foot.getBoundingClientRect(),hq=ext||sec.querySelector('h2'),hd=hq.getBoundingClientRect(),av=[];W=s.width;var top=hd.top-shift(hq)-s.top;H=f.bottom-s.top-top+10;wrap.style.top=top-10+'px';wrap.style.height=H+'px';D=Math.min(devicePixelRatio||1,Q.v(1.6,1.25,1));c.width=W*D;c.height=H*D;
  // сугроб внизу не надпись: плющ растёт прямо из него
  var y0=s.top+top-10;[].concat([].slice.call(sec.querySelectorAll('h2,.lead,.soc li')),[].slice.call(foot.children).filter(function(e){return e.tagName!=='CANVAS'}),ext?[].slice.call(ext.querySelectorAll('h3,p')):[]).forEach(function(e){var r;if(/^(H2|H3|P)$/.test(e.tagName)){var q=document.createRange();q.selectNodeContents(e);r=q.getBoundingClientRect()}else r=e.getBoundingClientRect();var d=shift(e);av.push([r.left-s.left-14,r.top-d-y0-12,r.right-s.left+14,r.bottom-d-y0+12])});
  seed=11;V=[];Lv=[];var small=W<760,u=small?7:9;
  function bad(x,y,p){if(x<-14||x>W+14||y<2)return true;for(var i=0;i<av.length;i++){var a=av[i];if(x>a[0]-p&&x<a[2]+p&&y>a[1]-p&&y<a[3]+p)return true}return false}
  function grow(x,y,an,len,t0,dur,w,dep){var p=[[x,y]],a=an,n=Math.round(len/u),i;for(i=1;i<=n;i++){a+=rr(-.22,.22)+Math.sin(i*.23+t0)*.06+(an-a)*.10;var nx=x+Math.cos(a)*u,ny=y-Math.sin(a)*u,k=0;while(bad(nx,ny,6)&&k<14){k++;var sd=k%2?1:-1;var b=a+sd*k*.24;nx=x+Math.cos(b)*u;ny=y-Math.sin(b)*u}if(k>=14)break;if(k)a+=(k%2?1:-1)*k*.24;x=nx;y=ny;p.push([x,y]);var tb=t0+dur*i/n;
      if(i%2===0){var z=rr(17,34)*(small?.82:1)*(1-.35*i/n)*(dep?.88:1),q=(i/2%2?1:-1),la=a+q*rr(.7,1.4),lx=x+Math.cos(la)*z*.3,ly=y-Math.sin(la)*z*.3;if(!bad(lx,ly,z*.52))Lv.push({x:lx,y:ly,s:z*1.45,r:Math.PI/2-la+rr(-.35,.35),k:R()*9|0,t:tb+rr(.2,1),g:rr(2.4,4.2),p:rr(0,6.28)})}
      if(dep<2&&i%8===5&&R()<.62)grow(x,y,a+(R()<.5?1:-1)*rr(.6,1.2),len*rr(.22,.42),tb,dur*.5,w*.62,dep+1)}V.push({p:p,t:t0,d:dur,w:w})}
  // по краям выше, к середине ниже
  var N=Math.max(9,Math.round(W/(small?34:62)));for(var i=0;i<N;i++){var x=(i+.5)/N*W+rr(-16,16),e=Math.pow(Math.abs(x/W-.5)*2,1.7),h=H*(.16+.80*e)*rr(.78,1.05);grow(x,H+4,Math.PI/2+rr(-.28,.28)+(x<W/2?.10:-.10),h*1.12,rr(0,5),rr(18,26)*(.45+.55*h/H),rr(2,3.3)*(small?.8:1),0)}}
function paint(){g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);g.lineCap=g.lineJoin='round';V.forEach(function(v){var x=Math.max(0,Math.min(1,(T-v.t)/v.d));if(x<=0)return;x=1-Math.pow(1-x,1.35);var e=x*(v.p.length-1),m=e|0;[[1.7,'rgba(0,0,0,.45)',1.4],[1,'#43532b',0],[.35,'#7d8a56',-.5]].forEach(function(c){g.strokeStyle=c[1];for(var a=0;a<=m;a+=10){g.lineWidth=v.w*c[0]*Math.max(.3,1-a/(v.p.length+6));g.beginPath();g.moveTo(v.p[a][0]+c[2],v.p[a][1]+c[2]);for(var j=a+1;j<=Math.min(a+10,m);j++)g.lineTo(v.p[j][0]+c[2],v.p[j][1]+c[2]);if(a+10>m&&m<v.p.length-1){var u=e-m,p=v.p[m],q=v.p[m+1];g.lineTo(p[0]+(q[0]-p[0])*u+c[2],p[1]+(q[1]-p[1])*u+c[2])}g.stroke()}})});
  Lv.forEach(function(o){if(T<o.t)return;var s=o.s*S(o.t-.5,o.t+o.g,T);if(s<1)return;g.save();g.translate(o.x,o.y);g.rotate(o.r+(calm?0:Math.sin(lp*1.05+o.p)*.045));g.drawImage(sp,o.k*C,0,C,C,-s/2,-s/2,s,s);g.restore()})}
var done=false;
function step(now){raf=0;if(!vis||document.hidden)return;if(Q.min&&T>=END&&up<=24&&done){return}   // совсем слабое устройство: вырос и замер, сил не тратит
  raf=Q.raf(step,T>=END?Q.v(44,66,130):Q.v(34,60,Q.min?130:90));var dt=now-last;if(dt<20)return;last=now;dt=Math.min(dt,160)/1000;lp+=dt;if(up>24)T=Math.max(0,T-dt*(1.5+3*Math.pow(up/110,1.6)));else if(T<END&&near){if(!T)make();T+=dt}window.footIvy=T;paint();done=T>=END}
function go(){if(!sp.naturalWidth||!W)return;if(calm){T=END;paint();return}if(vis&&!raf&&!document.hidden){last=performance.now();raf=Q.raf(step)}}
sp.onload=function(){make();window.footAvoid=function(){return{V:V,L:Lv}};new IntersectionObserver(function(e){near=e[0].isIntersecting},{threshold:.3}).observe(sec);new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(!vis&&!calm){T=0;up=0;paint()}go()}).observe(wrap);low=scrollY;addEventListener("scroll",function(){var y=scrollY;if(y>last2){low=y;up=0}else up=low-y;last2=y;if(!raf)go()},{passive:true});if(calm)go();document.addEventListener('visibilitychange',go);
  var w0=W;addEventListener('resize',function(){if(Math.abs(sec.clientWidth-w0)>2){w0=sec.clientWidth;make();if(calm)paint()}});if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(T<.1)make()})};
Q.on(function(){if(!W)return;D=Math.min(devicePixelRatio||1,Q.v(1.6,1.25,1));c.width=W*D;c.height=H*D;paint();go()});Q.after(function(){sp.src='img/ivy.webp'});
})();
