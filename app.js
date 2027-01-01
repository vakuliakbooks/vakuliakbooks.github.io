(function(){
var root=document.documentElement,q=new URLSearchParams(location.search);
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(q.has('shot'))root.classList.add('shot');

// появление блоков
var rv=document.querySelectorAll('.rv');
if('IntersectionObserver'in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});rv.forEach(function(e){io.observe(e)})}
else rv.forEach(function(e){e.classList.add('in')});

// шапка
var top=document.querySelector('.top'),down=document.querySelector('.down'),endH=document.querySelector('#contact h2'),btns=[].slice.call(document.querySelectorAll('main .btn,#open,.eds button'));
function onScroll(){top.classList.toggle('solid',scrollY>40);if(!down)return;
  // над кнопкой стрелка уступает место, у «Стежте за новинами» исчезает совсем
  var d=down.getBoundingClientRect(),over=scrollY>24&&btns.some(function(x){var r=x.getBoundingClientRect();return r.bottom>d.top-22&&r.top<innerHeight&&r.right>d.left-6&&r.left<d.right+6});
  // список магазинов стрелка и затемнение под ней не закрывают
  var L=document.querySelector('.pane:not([hidden]) .ed:not([hidden]),.pane:not([hidden]) .vols'),l=L&&L.getBoundingClientRect();if(l&&l.top<innerHeight&&l.bottom>innerHeight-84)over=true;
  down.classList.toggle('mid',scrollY>24);down.classList.toggle('off',over||endH.getBoundingClientRect().top<innerHeight-30)}
var sr=0;addEventListener('scroll',function(){if(!sr)sr=Q.raf(function(){sr=0;onScroll()})},{passive:true});onScroll();

// стрелка вниз: видна, пока не показалось «Стежте за новинами», нажатие ведёт к следующему блоку
if(down)down.addEventListener('click',function(e){var n=[].slice.call(document.querySelectorAll('main>section')).filter(function(x){return x.getBoundingClientRect().top>parseFloat(getComputedStyle(x).scrollMarginTop||0)+40})[0];if(n){e.preventDefault();n.scrollIntoView()}});
addEventListener('resize',onScroll);

// «Где купить»: кнопки языков показывают только выбранное издание
[].forEach.call(document.querySelectorAll('.eds'),function(box){var tabs=[].slice.call(box.querySelectorAll('button')),eds=tabs.map(function(t){return document.getElementById(t.getAttribute('aria-controls'))});
var pn=box.closest('.pane'),im=pn&&pn.querySelector(':scope>img'),now=0,want=0;
// обложка слева того же языка, что и выбранное издание. Снег сначала осыпается, потом проявляется новая обложка
function pre(t){var n=new Image();if(im.hasAttribute('srcset')&&t.dataset.s){n.sizes=im.sizes;n.srcset=t.dataset.s+' 480w, '+t.dataset.img+' 900w'}n.src=t.dataset.img;return n}
function cover(i,sw){if(!im||!tabs[i].dataset.img||i===want)return;want=i;var t=tabs[i],n=pre(t),anim=sw&&!calm&&im.offsetWidth&&im.animate,t0=performance.now();
  function put(){if(want!==i||now===i)return;now=i;var old=null;
    if(anim){old=im.cloneNode();old.className='was';old.alt='';old.setAttribute('aria-hidden','true');old.style.opacity=getComputedStyle(im).opacity;im.after(old)}
    if(n.srcset)im.srcset=n.srcset;im.src=n.src;im.height=+t.dataset.h;im.alt=t.dataset.alt;
    if(old)old.animate([{opacity:1},{opacity:0}],{duration:650,easing:'ease-in-out',fill:'forwards'}).onfinish=function(){old.remove()}}
  if(!anim){put();return}
  if(window.snowy)snowy.drop(im);
  var go=function(){setTimeout(put,Math.max(0,260-(performance.now()-t0)))};n.decode?n.decode().then(go,go):n.complete?go():n.onload=n.onerror=go}
// обложки других языков подгружаем заранее, когда блок уже рядом
if(im&&!Q.net&&'IntersectionObserver'in window){var io=new IntersectionObserver(function(e){if(!e[0].isIntersecting)return;io.disconnect();tabs.forEach(function(t,k){if(k&&t.dataset.img)pre(t)})},{rootMargin:'200px'});io.observe(box)}
box.reset=function(){pick(0)};
function pick(i,sw){cover(i,sw);tabs.forEach(function(t,k){t.setAttribute('aria-selected',k===i);t.tabIndex=k===i?0:-1;eds[k].hidden=k!==i;if(sw){eds[k].classList.add('in');eds[k].classList.toggle('sw',k===i&&!calm)}});if(sw)onScroll()}
tabs.forEach(function(t,i){eds[i].setAttribute('role','tabpanel');eds[i].setAttribute('aria-labelledby',t.id);t.addEventListener('click',function(){pick(i,true)});
  t.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;e.preventDefault();var n=(i+d+tabs.length)%tabs.length;pick(n,true);tabs[n].focus()})});
if(tabs.length)pick(0)});

// блок под библиотекой показывает выбранную книгу: #buy (первая), #buy2, #buy3
var buy=document.getElementById('buy'),panes=[].slice.call(document.querySelectorAll('.pane'));
// показали другую книгу: снова язык этой версии сайта и его обложка
function book(h){var i=h==='#buy'?0:panes.map(function(p){return'#'+p.id}).indexOf(h);if(i<0)return false;panes.forEach(function(p,k){var was=p.hidden;p.hidden=k!==i;p.classList.toggle('sw',k===i&&was&&!calm);if(k===i&&was){var bx=p.querySelector('.eds');if(bx&&bx.reset)bx.reset()}});onScroll();return true}
if(panes.length){if(!book(location.hash))book('#buy');else{   // открыли сразу по ссылке на книгу: встаём на место без плавной прокрутки, и ещё раз, когда готовы шрифты
  root.style.scrollBehavior='auto';var hand=false,at0=function(){if(!hand)buy.scrollIntoView({behavior:'instant'})};
  ['wheel','touchstart','keydown','pointerdown'].forEach(function(n){addEventListener(n,function(){hand=true},{once:true,passive:true})});
  addEventListener('load',function(){at0();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(at0);setTimeout(function(){at0();root.style.scrollBehavior=''},350)})}
  window.showBook=function(h){if(!book(h))return false;if(location.hash!==h)history.pushState(null,'',h);buy.scrollIntoView({behavior:calm?'auto':'smooth',block:'start'});return true};
  document.addEventListener('click',function(e){if(e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey)return;var a=e.target.closest&&e.target.closest('a[href^="#buy"]');if(a&&showBook(a.getAttribute('href')))e.preventDefault()});
  addEventListener('popstate',function(){book(location.hash)})}

// 3D-книга
var stage=document.getElementById('stage'),b=document.getElementById('b3d'),btn=document.getElementById('open'),sheen=b&&b.querySelector('.sheen');
if(!stage)return;
var BX=4,BY=30,x=BX,y=BY,tx=BX,ty=BY,sx=0,tsx=0,sc=1,tsc=1,drag=null,moved=0,opened=false,seen=false,raf=0,hover=matchMedia('(hover:hover) and (pointer:fine)').matches;
function small(){return innerWidth<=760}
function paint(){b.style.transform='translateX('+sx.toFixed(2)+'%) scale('+sc.toFixed(3)+') rotateX('+x.toFixed(2)+'deg) rotateY('+y.toFixed(2)+'deg)';sheen.style.setProperty('--sh',(50+y*1.1).toFixed(1)+'%')}
function tick(now){raf=0;var k=calm?1:1-Math.pow(.91,Math.min(90,Math.max(4,now-tl))/16.7);tl=now;x+=(tx-x)*k;y+=(ty-y)*k;sx+=(tsx-sx)*k;sc+=(tsc-sc)*k;paint();
  if(seen&&(Math.abs(tx-x)+Math.abs(ty-y)+Math.abs(tsx-sx)+Math.abs(tsc-sc)*50>.03))kick()}
var tl=0;function kick(){if(!raf){if(performance.now()-tl>120)tl=performance.now()-8;raf=Q.raf(tick)}}
function rest(){tx=opened?6:BX;ty=opened?-4:BY;var o=opened&&!small();tsc=o?Math.min(.92,(stage.clientWidth+innerWidth*.05)/(b.offsetWidth*2.12)):1;tsx=o?50*tsc-3:0;kick()}
function toggle(){opened=!opened;y=((y+180)%360+360)%360-180;b.classList.toggle('open',opened);btn.setAttribute('aria-pressed',opened);btn.textContent=opened?btn.dataset.close:btn.dataset.open;rest()}
btn.addEventListener('click',toggle);
stage.addEventListener('pointerdown',function(e){if(e.button)return;drag={x:e.clientX,y:e.clientY,ty:ty,tx:tx};moved=0;stage.classList.add('drag')});
addEventListener('pointermove',function(e){
  if(drag){var dx=e.clientX-drag.x;moved=Math.max(moved,Math.abs(dx),Math.abs(e.clientY-drag.y));if(!opened){ty=drag.ty+dx*.55;if(e.pointerType==='mouse')tx=Math.max(-25,Math.min(25,drag.tx-(e.clientY-drag.y)*.15))}kick();return}
  if(!hover||!seen||calm)return;var r=stage.getBoundingClientRect(),nx=(e.clientX-r.left-r.width/2)/innerWidth,ny=(e.clientY-r.top-r.height/2)/innerHeight;
  var base=opened?-4:BY+Math.round((ty-BY)/360)*360;if(!opened&&Math.abs(ty-base)>60)return;
  ty=base+nx*(opened?10:44);tx=(opened?6:BX)-ny*14;kick()},{passive:true});
function end(e){if(!drag)return;drag=null;stage.classList.remove('drag');if(e.type==='pointerup'&&moved<7&&stage.contains(e.target))toggle()}
addEventListener('pointerup',end);addEventListener('pointercancel',end);
// на телефоне книга чуть поворачивается вместе с прокруткой
if(!hover&&!calm)addEventListener('scroll',function(){if(!seen||opened||drag||Math.abs(ty-BY)>45)return;var r=stage.getBoundingClientRect(),p=(r.top+r.height/2)/innerHeight-.5;ty=BY-p*38;kick()},{passive:true});
addEventListener('resize',rest);
new IntersectionObserver(function(es){seen=es[0].isIntersecting;if(seen)kick()}).observe(stage);
if(q.has('shot')&&q.has('book')){x=5;y=30;tx=5;ty=30}
Q.after(function(){root.classList.add('pics')});   // картинки 3D-книги ждут главную
window.bookPose=function(){return{x:x,y:y,sx:sx,sc:sc,opened:opened}};
paint();
})();
