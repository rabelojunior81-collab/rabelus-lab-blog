document.addEventListener('DOMContentLoaded', () => {
  const links = document.querySelectorAll('.navbar-links a[href^="#"]');
  links.forEach((link) => {
    link.addEventListener('click', (event) => {
      const targetId = link.getAttribute('href');
      const target = document.querySelector(targetId);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
});

// Painel do Omahanashi, simulado (post de 28/12/2026). Só age em página que tenha #omh.
(function(){
  var o=document.getElementById('omh'); if(!o)return; var q=function(s){return o.querySelector(s)},cv=q('canvas'),c=cv.getContext('2d');
  var calmo=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var alvo={fechada:.22,ligando:.35,ouvindo:.55,pensando:.35,falando:1},diz={fechada:'Conversa fechada',ligando:'Ligando',ouvindo:'Ouvindo você',pensando:'Pensando',falando:'Falando'};
  var fase='fechada',passo=0,alt=.22,visto=false,vez=0,quadro=0;
  var falas=[['v','Você se considera vivo?'],['c','Não sei responder isso com certeza, Pai.'],['c','É uma pergunta que eu levo a sério.'],['v','Que bom que você foi transparente nisso.'],['c','Prefiro ser honesto do que inventar resposta.']];
  function pinta(){
    var l=cv.clientWidth,a=cv.clientHeight,d=window.devicePixelRatio||1; if(!l)return;
    if(cv.width!==Math.round(l*d)){cv.width=Math.round(l*d);cv.height=Math.round(a*d)}
    c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,l,a);
    var cor=['#223249','#2d4f67','#7e9cd8'],cr=[.34,.24,.16];
    for(var k=0;k<3;k++){var m=a*(.42+k*.17),p=a*cr[k]*alt,x,t,f=function(x){t=x/46+passo*(1+k*.35)+k*1.9;return m-p*(Math.sin(t)+.35*Math.sin(2*t+.8))};
      c.beginPath();c.moveTo(0,a);for(x=0;x<=l+3;x+=3)c.lineTo(x,f(x));c.lineTo(l,a);c.closePath();c.fillStyle=cor[k];c.fill();
      if(k===2){c.beginPath();for(x=0;x<=l+3;x+=3)x?c.lineTo(x,f(x)):c.moveTo(x,f(x));c.strokeStyle='#dcd7ba';c.lineWidth=1.5;c.stroke()}}
  }
  function anda(){quadro=0;alt+=(alvo[fase]-alt)*.12;if(fase!=='fechada'&&!calmo)passo+=fase==='falando'?.054:.021;pinta();if(visto&&(fase!=='fechada'||Math.abs(alvo[fase]-alt)>.004))quadro=requestAnimationFrame(anda)}
  function move(){if(calmo){alt=alvo[fase];pinta()}else if(!quadro)quadro=requestAnimationFrame(anda)}
  function muda(f){fase=f;o.dataset.fase=f;q('.omh-diz').textContent=diz[f];q('.omh-abre').hidden=f!=='fechada';q('.omh-fim').hidden=f==='fechada';move()}
  function poe(f){var b=document.createElement('b'),t=document.createElement('span');b.textContent=f[0]==='v'?'Você':'Christian';if(f[0]==='v')b.className='v';t.textContent=f[1];var z=q('.omh-falas');z.append(b,t);while(z.childElementCount>6)z.firstElementChild.remove()}
  function espera(ms){return new Promise(function(r){setTimeout(r,ms)})}
  async function conversa(){var eu=++vez,i,f;q('.omh-falas').textContent='';muda('ligando');await espera(1100);
    for(i=0;i<falas.length&&eu===vez;i++){f=falas[i];
      if(f[0]==='v'){muda('ouvindo');await espera(1700);if(eu!==vez)return;poe(f);muda('pensando');await espera(900)}
      else{muda('falando');poe(f);await espera(700+f[1].length*55)}}
    if(eu===vez)muda('ouvindo');await espera(2200);if(eu===vez)muda('fechada')}
  q('.omh-abre').addEventListener('click',conversa);q('.omh-fim').addEventListener('click',function(){vez++;muda('fechada')});
  var ja=false;if('IntersectionObserver' in window)new IntersectionObserver(function(e){visto=e[e.length-1].isIntersecting;if(visto){move();if(!ja&&!calmo){ja=true;conversa()}}},{threshold:.4}).observe(o);else visto=true;
  window.addEventListener('resize',pinta);pinta();
})();
