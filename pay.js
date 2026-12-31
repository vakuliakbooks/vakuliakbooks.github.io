/* Карточки реквизитов. Данные берутся только из файла rekvizity.txt */
(function(){
var box=document.getElementById('cards'),say=document.getElementById('say'),d=box.dataset,ua=d.lang==='ua',demo=false;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
function copy(btn,v){function ok(){var old=d.copy;btn.textContent=d.copied;btn.classList.add('ok');say.textContent=d.copied;setTimeout(function(){btn.textContent=old;btn.classList.remove('ok');say.textContent=''},1800)}
  function old(){var t=el('textarea');t.value=v;t.style.position='fixed';t.style.opacity=0;document.body.appendChild(t);t.select();try{if(document.execCommand('copy'))ok()}catch(e){}t.remove()}
  if(navigator.clipboard&&isSecureContext)navigator.clipboard.writeText(v).then(ok,old);else old()}
document.querySelectorAll('button[data-copy]').forEach(function(b){b.addEventListener('click',function(){copy(b,b.dataset.copy)})});
var L=ua?{card:'Номер картки',iban:'IBAN',acc:'Рахунок',to:'Отримувач',addr:'Адреса',uah:'Гривня',tag:'Destination Tag',memo:'Memo'}:{card:'Card number',iban:'IBAN',acc:'Account',to:'Recipient',addr:'Address',uah:'Hryvnia',tag:'Destination Tag',memo:'Memo'};
function show(f){function g(k){return f[k.toLowerCase()]||''}
  function card(title,net,rows,qr){var c=el('article','card'),h=el('div');h.appendChild(el('h3','',title));if(net)h.appendChild(el('p','net',net));c.appendChild(h);var dl=el('dl');
    rows.forEach(function(r){if(!r[1])return;dl.appendChild(el('dt','',r[0]));dl.appendChild(el('dd','',r[1]));if(r[2]){var b=el('button','copy-b',d.copy);b.type='button';b.setAttribute('aria-label',d.copy+': '+title+', '+r[0]);b.addEventListener('click',function(){copy(b,r[2]===2?r[1].replace(/\s+/g,''):r[1])});var w=el('dd');w.appendChild(b);dl.appendChild(w)}});c.appendChild(dl);
    if(/^[\w.-]+$/.test(qr)){var i=el('img');i.src='img/qr/'+qr;i.alt=d.qr+' '+title;i.loading='lazy';i.onerror=function(){i.remove()};c.appendChild(i)}box.appendChild(c)}
  if(g('Монобанк, номер карты'))card('Monobank',L.uah,[[L.card,g('Монобанк, номер карты'),2],[L.to,g('Монобанк, имя получателя')]],g('Монобанк, файл QR'));
  if(g('Гривна, IBAN'))card('IBAN',L.uah,[[L.iban,g('Гривна, IBAN'),2],[L.to,g('Гривна, имя получателя')]],g('Гривна, файл QR'));
  if(g('Paysera, счёт или IBAN'))card('Paysera','',[[L.acc,g('Paysera, счёт или IBAN'),2],[L.to,g('Paysera, имя получателя')]],g('Paysera, файл QR'));
  ['BTC','XRP','XLM','USDT','USDC','SOL'].forEach(function(k){var a=g(k+', адрес'),n=g(k+', сеть');if(a&&n)card(k,d.net+': '+n,[[L.addr,a,2],[L.tag,g(k+', метка (Destination Tag), если есть'),1],[L.memo,g(k+', метка (Memo), если есть'),1]],g(k+', файл QR'))});
  document.getElementById('empty').hidden=!!box.children.length}
fetch('rekvizity.txt',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){var f={};
  t.replace(/^\uFEFF/,'').split(/\r?\n/).forEach(function(s){s=s.trim();if(!s||s[0]==='#'||s[0]==='-')return;var i=s.indexOf(':');if(i<0)return;var k=s.slice(0,i).trim().toLowerCase(),v=s.slice(i+1).trim();f[k]=v||(demo?(/qr/i.test(k)?'':'[ '+(ua?'тут буде ваш запис':'your entry')+' ]'):'')});show(f)}).catch(function(){show({})});
})();
