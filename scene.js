/* Живой первый экран: дождь, капли стекают по книге, вода течёт, ветер шевелит листву, аномалия спокойно дышит.
   Рюкзак и книга неподвижны. На слабых устройствах и при «уменьшить движение» остаётся обычная картинка. */
(function(){
var box=document.getElementById('scene');if(!box)return;
var q=new URLSearchParams(location.search),img=box.querySelector('img'),cv,gl,U={},raf=0,seen=true,acc=0,last=0,slow=0,n=0,cur='',P,dq=1;
if(matchMedia('(prefers-reduced-motion:reduce)').matches||(navigator.connection&&navigator.connection.saveData))return;
/* В точках исходника 7760×2400: край кадра, размер, аномалия (центр и радиус), линия горизонта воды, обложка */
var FRAME={wide:{x:700,w:6300,h:2400,an:[4416,1480,450],y0:1735,wx:4700},tall:{x:1120,w:2360,h:2854,an:[3130,900,400],y0:2300,wx:2400}},COVER=[[2208,1114],[2872,1136],[2990,2102],[2320,2149]];
function small(){return matchMedia('(max-width:760px),(max-aspect-ratio:1/1)').matches}
var VS='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
var FS=`precision highp float;varying vec2 v;uniform sampler2D I,M;uniform vec4 W,B;uniform vec3 A;uniform vec2 O;uniform float T,R,Q,C;uniform mat3 H;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.28+ns(p*4.3+3.)*.17;}
float streak(vec2 s,float N,float sp,float len,float th,float sd){vec2 r=vec2(s.x+s.y*.14,s.y);float x=r.x*N,ci=floor(x),y=r.y/len-T*sp-h1(ci+sd)*37.,yi=floor(y),k=h(vec2(ci+sd*3.1,yi));
 float fx=fract(x)-.5-(h1(ci*1.3+yi)-.5)*.6,fy=fract(y);return step(th,k)*smoothstep(.055,.0,abs(fx))*smoothstep(0.,.55,fy)*smoothstep(1.,.93,fy);}
// капли на обложке: возвращает наклон поверхности воды (xy), толщину (z) и мокрый след (w)
vec4 drops(vec2 t,float N,float sd){float x=t.x*N,ci=floor(x),c1=h1(ci+sd),per=5.5+5.*c1,tt=T/per+c1*7.3,id=floor(tt),ph=fract(tt),c2=h1(ci*1.7+id*3.1+sd);if(c2<.30)return vec4(0.);
 // капля висит, срывается, задерживается и снова бежит вниз
 float go=smoothstep(.10,.38,ph)*.36+smoothstep(.46,.60,ph)*.20+smoothstep(.68,1.,ph)*.62,y0=-.04+.42*h1(ci*2.3+id*5.7+sd),y=y0+go,cx=.5+(c2-.65)*.7+.10*sin(t.y*17.+c2*20.)+.05*sin(t.y*41.+c1*9.);
 float a=1.5*N,dx=(fract(x)-cx),dy=(t.y-y)*a,rad=.16+.10*c1;vec2 e=vec2(dx,dy*(dy<0.?.55:1.));float l=length(e)/rad,m=smoothstep(1.,.55,l)*smoothstep(0.,.05,ph);vec4 o=vec4(e/rad*m,m,0.);
 float tr=smoothstep(rad*.62,rad*.25,abs(dx))*step(y0,t.y)*step(t.y,y)*smoothstep(y-.62,y,t.y)*smoothstep(1.,.9,ph);o.w=tr;
 // мелкие капельки, которые остаются на следе
 float by=t.y*a*1.6,bi=floor(by),bk=h(vec2(ci+sd,bi+id*7.));vec2 be=vec2(dx-(bk-.5)*.08,(fract(by)-.5)/1.6);float br=.05+.05*bk,bm=smoothstep(1.,.4,length(be)/br)*step(.45,bk)*tr;o.xy+=be/br*bm;o.z=max(o.z,bm);return o;}
void main(){
 vec2 u=W.xy+vec2(v.x,1.-v.y)*W.zw;vec3 m=texture2D(M,u).rgb;vec2 s=vec2(u.x*R,u.y);
 float g=.55+.45*sin(T*.37+s.x*1.7)*sin(T*.23+1.3),a=T*1.3+s.x*9.+s.y*6.;
 vec2 d=vec2(.0008*g+(sin(a)+.45*sin(a*2.3+s.y*21.))*.0024*g,.0011*g*cos(a*.9+s.x*14.))*m.r;
 // вода течёт влево, от капель расходятся круги
 float wg=0.,rg=0.;if(m.b>.02){float z=max(s.y-O.y,.012)*Q;vec2 p=vec2((s.x-O.x)*Q/z,1./z);
  float w1=fb(vec2(p.x*.85+T*.45,p.y*.55-T*.08)),w2=ns(vec2(p.x*2.1+T*.95,p.y*1.35+T*.10)),w3=ns(vec2(p.x*5.2+T*1.6,p.y*2.7));
  d+=vec2((w2-.5)*.008,(w1-.5)*.036*min(z*6.,1.)+(w3-.5)*.009*min(z*6.,1.))*m.b/Q;wg=(smoothstep(.50,.74,w1*.6+w2*.4)*.5+smoothstep(.66,.92,w2*.5+w3*.5)*.6)*m.b;
  for(int j=0;j<3;j++){float jf=float(j);vec2 gg=p*(1.05+.45*jf)+jf*3.7,i=floor(gg),f=fract(gg)-.5;float o=h(i+jf*11.),tt=T*(.6+.25*o)+o*9.,c=floor(tt),ph=fract(tt);vec2 ct=(vec2(h(i+c*1.7),h(i+c*2.9+5.))-.5)*.36;
   float r=length(f-ct),e=r-ph*.40,k=exp(-e*e*900.)-.55*exp(-(e+.055)*(e+.055)*900.);k*=(1.-ph)*(1.-ph)*smoothstep(.5,.42,max(abs(f.x),abs(f.y)))*smoothstep(26.,11.,p.y);rg+=k*m.b;}
  d.y+=rg*.010/Q;}
 // аномалия: линза, мягкая закрутка туда и обратно, дрожание воздуха
 vec2 e=s-A.xy;float pu=1.+.13*sin(T*.8)+.045*sin(T*2.1),r=length(e*vec2(1.,.86))/(A.z*pu),k=smoothstep(1.,0.,r)*smoothstep(-.02,.5,m.g+m.r*.6),an=k*(.55+.42*sin(T*.62));
 vec2 w=vec2(-e.y,e.x)*an+e*(-.44*k*(1.-r*.6));w+=vec2(sin(e.y*74.-T*2.3),cos(e.x*66.+T*1.9))*.0040*k;d+=vec2(w.x/R,w.y);
 vec2 z=clamp(u+d,.001,.999);vec3 o=texture2D(I,z).rgb;
 if(k>.01){vec2 c=vec2(.0010,0.)*k;o.r=mix(o.r,texture2D(I,z+c).r,.8);o.b=mix(o.b,texture2D(I,z-c).b,.8);}
 float th=atan(e.y,e.x),ring=smoothstep(.17,.0,abs(r-.62-.06*sin(th*3.+T*.9)))*(.55+.45*sin(th*2.-T*.75+ns(e*22.+T*.25)*4.)),core=exp(-r*r*7.);
 o+=vec3(.46,.86,.58)*(core*(.20+.04*sin(T*1.3))+ring*.095)*pu*smoothstep(0.,.35,m.g+m.r*.4);
 if(C<.5){vec2 q=e/A.z;q+=.02*vec2(sin(T*1.7),cos(T*1.3));o+=vec3(.55,1.,.62)*(exp(-dot(q,q)*620.)*.95+exp(-dot(q,q)*60.)*.30)+vec3(.12,.34,.20)*core*.8;}
 // время от времени из центра расходится еле заметный зелёный пульс
 float ph=fract(T/8.+.55+.06*sin(T*.11)),pl=smoothstep(0.,.10,ph)*smoothstep(.38,.10,ph),wv=smoothstep(.16,0.,abs(r-ph*2.4))*smoothstep(.40,.05,ph)*step(ph,.4);
 o+=vec3(.20,.80,.42)*(exp(-r*r*5.)*pl*.20+wv*.055)*smoothstep(0.,.35,m.g+m.r*.4);
 o+=vec3(.10,.24,.15)*m.b*exp(-pow((s.x-A.x)*Q/.09,2.))*C*(.25+wg);
 o+=vec3(.42,.50,.50)*wg*(.13+.30*dot(o,vec3(.33)))+vec3(.72,.80,.80)*rg*.30;
 float f=fb(vec2(s.x*2.3+T*.045,s.y*4.6+T*.012))*fb(vec2(s.x*1.4+T*.03+4.,s.y*3.-1.));o=mix(o,vec3(.60,.67,.68),smoothstep(.14,.52,f)*.27*m.g);
 // мокрая обложка
 if(u.x>B.x&&u.x<B.z&&u.y>B.y&&u.y<B.w){vec3 hp=H*vec3(u,1.);vec2 t=hp.xy/hp.z,ed=smoothstep(vec2(0.),vec2(.012),t)*smoothstep(vec2(0.),vec2(.012),1.-t);float ins=ed.x*ed.y;
  if(ins>0.){vec4 a1=drops(t,8.,1.),a2=drops(t+vec2(.031,0.),13.,9.),a3=drops(t+vec2(.013,0.),5.5,23.);vec2 nn=a1.xy+a2.xy+a3.xy;float th2=max(a1.z,max(a2.z,a3.z))*ins,tr=max(a1.w,max(a2.w,a3.w))*ins;
   vec3 rf=texture2D(I,clamp(u-nn*vec2(.0060/R,.0085)/Q*ins,.001,.999)).rgb;o=mix(o,rf*1.06,th2);o*=1.-.09*tr*(1.-th2);
   float hi=smoothstep(.24,.0,length(nn-vec2(-.34,-.42))),lo=smoothstep(.25,.85,nn.y)*th2;o*=1.-.50*smoothstep(.45,1.,length(nn))*th2;o+=vec3(.86,.93,.95)*hi*th2*.72+vec3(.30,.33,.33)*lo*.75;
   o+=vec3(.5,.55,.56)*tr*(1.-th2)*.05*smoothstep(.3,.7,ns(vec2(t.x*160.,t.y*30.)));}}
 float rn=.75+.5*ns(vec2(T*.21,3.));vec2 rs=s*Q;o+=vec3(.70,.78,.80)*(streak(rs,46.,2.8,.30,.74,1.)*.13+streak(rs,27.,2.4,.46,.80,2.)*.13+streak(rs,13.,2.,.80,.88,3.)*.09)*rn;
 gl_FragColor=vec4(o,1.);}`;
function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o}
function tex(i,el){var t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,el);
  [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(function(p){gl.texParameteri(gl.TEXTURE_2D,p[0],p[1])})}
function stop(){cancelAnimationFrame(raf);raf=0;box.classList.remove('live');if(cv)cv.remove();cv=gl=null}
function size(){if(!gl)return;var w=box.clientWidth,h=box.clientHeight,d=Math.min(devicePixelRatio||1,innerWidth<=760?1.8:1.4)*dq,iw=img.naturalWidth,ih=img.naturalHeight,pos=getComputedStyle(img).objectPosition.split(' ').map(parseFloat),k=Math.max(w/iw,h/ih),vw=w/(iw*k),vh=h/(ih*k);
  cv.width=Math.round(w*d);cv.height=Math.round(h*d);gl.viewport(0,0,cv.width,cv.height);gl.uniform4f(U.W,(1-vw)*pos[0]/100,(1-vh)*pos[1]/100,vw,vh)}
// перевод точки экрана в координаты обложки
function h4(p){var x0=p[0][0],y0=p[0][1],x1=p[1][0],y1=p[1][1],x2=p[2][0],y2=p[2][1],x3=p[3][0],y3=p[3][1],a=x1-x2,b=x3-x2,c=x0-x1+x2-x3,d=y1-y2,e=y3-y2,f=y0-y1+y2-y3,D=a*e-b*d,g=(c*e-b*f)/D,k=(a*f-c*d)/D;return[x1-x0+g*x1,x3-x0+k*x3,x0,y1-y0+g*y1,y3-y0+k*y3,y0,g,k,1]}
function inv(m){var a=m[0],b=m[1],c=m[2],d=m[3],e=m[4],f=m[5],g=m[6],h=m[7],i=m[8],A=e*i-f*h,B=f*g-d*i,C=d*h-e*g,D=a*A+b*B+c*C;return[A/D,(c*h-b*i)/D,(b*f-c*e)/D,B/D,(a*i-c*g)/D,(c*d-a*f)/D,C/D,(b*g-a*h)/D,(a*e-b*d)/D]}
function frame(){gl.uniform1f(U.T,acc/1000);gl.drawArrays(gl.TRIANGLES,0,3)}
function draw(now){raf=0;if(!gl)return;if(seen&&!document.hidden)raf=requestAnimationFrame(draw);var dt=now-last;if(dt<30)return;last=now;
  // если устройство не тянет: сначала меньше точек, потом неподвижный кадр
  if(dt<600&&++n>15){slow+=dt>58?1:-.5;if(slow<0)slow=0;if(slow>18){slow=0;n=0;if(dq>.6){dq-=.25;size()}else return stop()}}
  acc+=Math.min(dt,60);frame()}
function go(){if(gl&&!raf&&seen&&!document.hidden){last=performance.now();raf=requestAnimationFrame(draw)}}
function init(){var src=img.currentSrc||img.src;if(!img.naturalWidth||src===cur)return;cur=src;var sm=small(),m=new Image();m.onload=function(){if(cur!==src)return;try{stop();cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:!q.has('gl'),preserveDrawingBuffer:q.has('gl')});if(!gl)return stop();
    P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw gl.getProgramInfoLog(P);gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);var l=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
    ['I','M','W','B','A','O','T','R','Q','C','H'].forEach(function(k){U[k]=gl.getUniformLocation(P,k)});tex(0,img);tex(1,m);gl.uniform1i(U.I,0);gl.uniform1i(U.M,1);
    var f=sm?FRAME.tall:FRAME.wide,H=f.h,i=inv(h4(COVER.map(function(p){return[(p[0]-f.x)/f.w,p[1]/H]})));gl.uniformMatrix3fv(U.H,false,[i[0],i[3],i[6],i[1],i[4],i[7],i[2],i[5],i[8]]);
    gl.uniform1f(U.R,f.w/H);gl.uniform1f(U.Q,H/2400);gl.uniform1f(U.C,sm?0:1);gl.uniform3f(U.A,(f.an[0]-f.x)/H,f.an[1]/H,f.an[2]/H);gl.uniform2f(U.O,(f.wx-f.x)/H,f.y0/H);gl.uniform4f(U.B,(2190-f.x)/f.w,1100/H,(3010-f.x)/f.w,2165/H);
    cv.addEventListener('webglcontextlost',stop);box.insertBefore(cv,img.parentNode.nextSibling);size();frame();box.classList.add('live');n=slow=0;go()}catch(e){if(q.has('gl'))console.error(e);stop()}};m.src=sm?'img/hero5-mask-m.png':'img/hero4-mask.png'}
if(img.complete)init();img.addEventListener('load',init);
addEventListener('resize',function(){size();go()});document.addEventListener('visibilitychange',go);
new IntersectionObserver(function(e){seen=e[0].isIntersecting;go()}).observe(box);
})();
