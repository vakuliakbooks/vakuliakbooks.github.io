/* Живая книга, круг 60 секунд: 0–30 с плесень и плющ растут снизу вверх, 30–60 с листья желтеют и опадают.
   Время идёт, только пока книга на экране. */
(function(){
var stage=document.getElementById('stage'),b=document.getElementById('b3d');if(!stage||!window.bookPose||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
var q=new URLSearchParams(location.search),T=q.has('ivy')?parseFloat(q.get('ivy'))||0:parseFloat(q.get('ivyfrom'))||0,hold=q.has('ivy'),C=112,L=60,seed=7,D,sp=new Image(),faces=[],drops=[],raf=0,last=0,lastF=0,seen=false,thin=Q.lv?1:0,fx=document.createElement('canvas'),fc;
function R(){seed=(seed*16807)%2147483647;return seed/2147483647}
function rr(a,c){return a+(c-a)*R()}
function S(a,c,x){x=Math.max(0,Math.min(1,(x-a)/(c-a)));return x*x*(3-2*x)}
// плесень: мягкое зернистое пятно
function blot(k){var c=document.createElement('canvas'),s=c.width=c.height=120,g=c.getContext('2d'),i,a,r,p=[[74,92,52],[104,118,84],[52,70,42]][k];
  for(i=0;i<1500;i++){a=R()*6.283;r=Math.pow(R(),.62)*56*(.74+.26*Math.sin(a*3+k*2)*Math.cos(a*2+k));var f=1-r/60,l=rr(-20,24);g.fillStyle='rgba('+(p[0]+l|0)+','+(p[1]+l|0)+','+(p[2]+l|0)+','+(f*rr(.12,.62)).toFixed(2)+')';g.beginPath();g.arc(60+Math.cos(a)*r,60+Math.sin(a)*r,rr(.5,2.3),0,7);g.fill()}return c}
var blots=[blot(0),blot(1),blot(2)];
/* Координаты граней: ширина w и высота 1 в долях высоты книги; m — поле вокруг грани, куда листья могут выступать */
function face(el,w,m,cls,vines,avoid,vis,mat){var c=document.createElement('canvas');c.className='ivy '+(cls||'');c.style.cssText='left:'+(-m/w*100)+'%;top:'+(-m*100)+'%;width:'+(1+2*m/w)*100+'%;height:'+(1+2*m)*100+'%';el.appendChild(c);
  var f={c:c,g:c.getContext('2d'),w:w,m:m,vis:vis,mat:mat,v:[],l:[],b:[],dirty:true};
  function bad(x,y,s){return avoid.some(function(a){return x>a[0]*w-s*.5&&x<a[2]*w+s*.5&&y>a[1]-s*.5&&y<a[3]+s*.5})}
  vines.forEach(function(v){grow(v[0]*w,v[1],v[2],v[3],v[4],v[5]||1,0)});
  function grow(x,y,an,len,t0,th,dep){var pts=[[x,y]],st=.012,k=Math.round(len/st),a=an,i,dur=(dep?rr(7,10):rr(19,24))*Math.min(1,len/.8+.35);
    for(i=1;i<=k;i++){a+=rr(-.2,.2)+Math.sin(i*.21+t0)*.05+(an-a)*.12;var nx=x+Math.cos(a)*st,ny=y-Math.sin(a)*st;
      if(nx<-m*.3||nx>w+m*.3){a=Math.PI-a;nx=x+Math.cos(a)*st}
      if(bad(nx,ny,.012)){a+=(nx<w/2?.9:-.9);nx=x+Math.cos(a)*st;ny=y-Math.sin(a)*st;if(bad(nx,ny,0))break}
      if(ny<-m*.3)break;x=nx;y=ny;pts.push([x,y]);
      var tb=t0+dur*i/k;
      if(i%3===0&&i>1){var s=rr(.034,.066)*(1-.3*i/k)*(dep?.86:1),sd=(i/3%2?1:-1),la=a+sd*rr(.7,1.4),lx=x+Math.cos(la)*s*.3,ly=y-Math.sin(la)*s*.3;
        if(!bad(lx,ly,s)&&lx>-m*.45&&lx<w+m*.45){var ye=rr(30,39);f.l.push({x:lx,y:ly,s:s,r:Math.PI/2-la+rr(-.35,.35),k:R()*9|0,t:tb+rr(.2,1.2),g:rr(3,5),yt:ye,yd:rr(4,7),f:Math.min(55,ye+rr(6.5,17)),p:rr(0,6.28),gone:false})}}
      if(!dep&&i%11===7&&R()<.72&&tb<22)grow(x,y,a+(R()<.5?1:-1)*rr(.6,1.1),rr(.1,.24),tb,th*.6,1)}
    f.v.push({p:pts,t:t0,d:dur,w:.0052*th})}
  var i,nb=Math.round(46*w+10);for(i=0;i<nb;i++){var by=1-Math.pow(R(),1.5)*.8,ex=R()<.6,bx=ex?(R()<.5?rr(-.01,.09):w-rr(-.01,.09)):R()*w,bs=rr(.07,.2)*Math.min(1,.45+w);if(!bad(bx,by,bs*.7))f.b.push({x:bx,y:by,s:bs,k:R()*3|0,r:R()*6.28,t:(1-by)*20+rr(0,5),e:rr(33,47)})}
  faces.push(f);return f}
var was='';
function size(){var h=b.offsetHeight,d=Math.min(devicePixelRatio||1,Q.v(1.6,1.25,1)),key=[h,d,fx.clientWidth,fx.clientHeight,faces.length]+'';if(key===was)return;was=key;faces.forEach(function(f){f.k=h*d;f.c.width=Math.round((f.w+2*f.m)*f.k);f.c.height=Math.round((1+2*f.m)*f.k);f.dirty=true});
  D=d;fx.width=Math.round(fx.clientWidth*d);fx.height=Math.round(fx.clientHeight*d)}
function paint(f,t){var g=f.g,k=f.k,i;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,f.c.width,f.c.height);g.setTransform(k,0,0,k,f.m*k,f.m*k);
  g.save();g.beginPath();g.rect(0,0,f.w,1);g.clip();
  f.b.forEach(function(o){var a=S(o.t,o.t+9,t)*(1-S(o.e,o.e+11,t));if(a<.01)return;var s=o.s*(.35+.65*S(o.t,o.t+12,t));g.globalAlpha=a*.85;g.save();g.translate(o.x,o.y);g.rotate(o.r);g.drawImage(blots[o.k],-s/2,-s/2,s,s);g.restore()});
  g.restore();g.lineCap=g.lineJoin='round';
  var br=S(33,46,t),ga=1-S(47,57.5,t);
  f.v.forEach(function(v){var n=S(v.t,v.t+v.d*1.06,t),x=(t-v.t)/v.d;x=Math.max(0,Math.min(1,x));if(x<=0||ga<.01)return;var e=x*(v.p.length-1),m=e|0,j;
    [[1.7,'rgba(0,0,0,.34)',.0022],[1,'rgb('+(66+br*30|0)+','+(84-br*12|0)+','+(42-br*2|0)+')',0],[.35,'rgb('+(120+br*20|0)+','+(134-br*22|0)+',82)',-.0007]].forEach(function(c){
      g.globalAlpha=ga;g.strokeStyle=c[1];for(var a=0;a<=m;a+=12){g.lineWidth=v.w*c[0]*Math.max(.25,(1-a/(v.p.length+8))*Math.min(1,.4+(e-a)/26));g.beginPath();g.moveTo(v.p[a][0]+c[2],v.p[a][1]+c[2]);for(j=a+1;j<=Math.min(a+12,m);j++)g.lineTo(v.p[j][0]+c[2],v.p[j][1]+c[2]);
        if(a+12>m&&m<v.p.length-1){var u=e-m,p=v.p[m],q2=v.p[m+1];g.lineTo(p[0]+(q2[0]-p[0])*u+c[2],p[1]+(q2[1]-p[1])*u+c[2])}g.stroke()}})});
  for(i=0;i<f.l.length;i++){var o=f.l[i];if(t<o.t||t>=o.f)continue;var s2=o.s*1.5*S(o.t-.6,o.t+o.g,t)*(i%3===2?thin:1),dr=S(o.f-2.2,o.f,t);if(s2<.002)continue;
    g.save();g.translate(o.x,o.y);g.rotate(o.r+Math.sin(t*1.1+o.p)*.035+dr*.4*Math.sin(o.p*3));leaf(g,o,s2,S(o.yt,o.yt+o.yd,t),1);g.restore()}
  g.globalAlpha=1}
function leaf(g,o,s,y,a){if(y<1){g.globalAlpha=a;g.drawImage(sp,o.k*C,0,C,C,-s/2,-s/2,s,s)}if(y>0){g.globalAlpha=a*y;g.drawImage(sp,o.k*C,C,C,C,-s/2,-s/2,s,s)}}
// где лист находится на экране в момент отрыва
function proj(f,o){var p=window.bookPose(),h=b.offsetHeight,w=b.offsetWidth,per=parseFloat(getComputedStyle(stage).perspective)||1900;
  var M=new DOMMatrix().translate(w*p.sx/100,0).scale(p.sc).rotateAxisAngle(1,0,0,p.x).rotateAxisAngle(0,1,0,p.y),N=f.mat(w,h,p,M);
  var a=N.transformPoint(new DOMPoint((o.x-f.w/2)*h,(o.y-.5)*h,0)),z=per/(per-a.z);return{x:fx.clientWidth/2+a.x*z,y:stage.clientHeight/2+a.y*z,z:z*p.sc}}
function fall(t,dt){if(!drops.length&&!fall.on)return;fc.setTransform(1,0,0,1,0,0);fc.clearRect(0,0,fx.width,fx.height);fall.on=drops.length>0;var h=b.offsetHeight,fl=stage.clientHeight/2+h*.62;
  drops=drops.filter(function(d){d.a+=dt;var u=Math.min(1,d.a/.9);d.vy+=((h*.17*d.q)-d.vy)*Math.min(1,dt*1.5);d.y+=d.vy*dt;d.sw+=dt*d.fr;var x=d.x+Math.sin(d.sw)*h*.045*u*d.q+d.dr*d.a*h*.012,al=1-S(fl-h*.1,fl+h*.02,d.y);if(al<=0)return false;
    fc.setTransform(D,0,0,D,x*D,d.y*D);fc.rotate(d.o.r+Math.sin(d.sw)*.7*u+d.a*d.dr*.25);fc.scale(1,1-.62*u*(.5+.5*Math.sin(d.sw*1.7+d.o.p)));leaf(fc,d.o,d.s,1,al);return true})}
function step(now){raf=0;if(!seen||document.hidden)return;raf=Q.raf(step,drops.length||fall.on?0:Q.v(38,60,100));var dt=Math.min(.16,(now-last)/1000);last=now;if(!Q.lv&&thin>0)thin=Math.max(0,thin-dt*.7);if(!hold){T+=dt;if(T>=L){T-=L;faces.forEach(function(f){f.dirty=true;f.l.forEach(function(o){o.gone=false})})}}
  window.ivyT=T;fall(T,dt);
  var pose=window.bookPose();faces.forEach(function(f){var on=f.vis(pose);f.l.forEach(function(o){if(!o.gone&&T>=o.f&&!hold){o.gone=true;if(on&&T<o.f+1&&drops.length<Q.v(46,26,14)){var p=proj(f,o);drops.push({o:o,x:p.x,y:p.y,s:o.s*1.5*b.offsetHeight*p.z,vy:4,a:0,sw:0,fr:rr(1.5,2.4),q:rr(.8,1.2),dr:rr(-1,1)})}}});f.on=on});
  if(now-lastF>Q.v(36,56,92)){lastF=now;faces.forEach(function(f){if(f.on)paint(f,T)})}}
function go(){if(!raf&&seen&&!document.hidden&&sp.complete){last=performance.now();raf=Q.raf(step)}}
function cs(v){return Math.cos(v*Math.PI/180)}function sn(v){return Math.sin(v*Math.PI/180)}
var cover=document.getElementById('cover'),$=function(s){return b.querySelector(s)},UP=Math.PI/2,dz=.044,W=.67;
function front(w,h,p,M){return p.opened?M.translate(-w/2,0,dz*h).rotateAxisAngle(0,1,0,-168).translate(w/2,0,0):M.translate(0,0,dz*h)}
// заголовок и имя автора остаются чистыми
var hold1=[[.13,.045,.95,.27],[.3,.90,.95,.975]];
sp.onload=function(){stage.appendChild(fx);fx.className='ivy-fall';fc=fx.getContext('2d');
  var ff=function(p){return p.opened?false:cs(p.y)>-.12};
  face(cover,W,.045,'lo',[[1,.93,2.5,.5,.5,1.1],[1,.62,2.25,.42,5.5,1],[.06,1,1.5,1.02,1,1.25],[.42,1,2.0,.5,3,1],[1,.36,1.75,.44,11,.9]],hold1,ff,front);
  face(cover,W,.045,'hi',[[.985,1,1.62,.72,2,1.1],[.72,1,1.95,.36,4,.9],[.02,.98,1.45,.7,6,.9]],hold1,ff,front);
  face($('.spine'),.088,.0,'',[[.15,1,1.55,.62,1,.9],[.9,1,1.6,.86,4,.8]],[[.34,.05,.66,.62]],function(p){return sn(p.y)>-.12},function(w,h,p,M){return M.translate(-w/2,0,0).rotateAxisAngle(0,1,0,-90)});
  face($('.back'),W,.04,'',[[-.005,1,1.56,.94,1,1.15],[1.005,1,1.58,.98,2,1.2],[.5,1,2.2,.34,3,1],[0,.7,.9,.34,7,.9]],[[.085,.05,.915,.66]],function(p){return cs(p.y)<.12},function(w,h,p,M){return M.rotateAxisAngle(0,1,0,180).translate(0,0,dz*h)});
  face($('.edge-r'),.0757,.0,'',[[.5,1,1.6,.9,.5,1],[.2,.8,1.5,.6,4,.8],[.8,.95,1.5,.7,6,.8]],[],function(p){return sn(p.y)<.12},function(w,h,p,M){return M.translate(w*.482,0,0).rotateAxisAngle(0,1,0,90)});
  size();if('ResizeObserver'in window)new ResizeObserver(size).observe(stage);else addEventListener('resize',size);
  new IntersectionObserver(function(e){seen=e[0].isIntersecting;go()},{threshold:.15}).observe(stage);document.addEventListener('visibilitychange',go)};
Q.on(function(){if(faces.length)size()});Q.after(function(){sp.src='img/ivy.webp'});
})();
