/* Chisel cinematic motion: title-card intro, word reveal, parallax, light sweep. CSS-driven; skipped with reduced motion. */
(function(){
  if(window.__chiselMotion)return;window.__chiselMotion=true;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce)return;
  var root=document.documentElement;
  root.classList.add('cps-motion');
  function splitWords(el){
    if(!el||el.dataset.cpsSplit)return;
    var t=el.textContent.trim();if(!t)return;
    el.dataset.cpsSplit='1';el.setAttribute('aria-label',t);
    el.textContent='';
    t.split(/\s+/).forEach(function(w,i){
      var s=document.createElement('span');s.className='cps-w';s.setAttribute('aria-hidden','true');
      s.style.setProperty('--i',i);s.textContent=w;el.appendChild(s);el.appendChild(document.createTextNode(' '));
    });
  }
  function init(){
    var h=document.querySelector('#cpsHomeHero h1');splitWords(h);
    var home=document.querySelector('[data-screen="home"]');
    if(home&&!home.querySelector('.cps-sweep')){var s=document.createElement('div');s.className='cps-sweep';s.setAttribute('aria-hidden','true');home.insertBefore(s,home.firstChild);}
    
  }
  (function go(){var b=document.getElementById('boot');if(!b||b.classList.contains('gone')||getComputedStyle(b).opacity==='0'){root.classList.add('cps-go');}else setTimeout(go,100);})();
  var ticking=false;
  window.addEventListener('scroll',function(){
    if(ticking)return;ticking=true;
    requestAnimationFrame(function(){root.style.setProperty('--cps-scroll',Math.min(window.scrollY,600)+'px');ticking=false;});
  },{passive:true});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  setTimeout(init,1200);
})();
