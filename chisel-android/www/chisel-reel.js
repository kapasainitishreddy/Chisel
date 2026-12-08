/* Session reel: horizontal portrait cards built from the real session list. */
(function(){
  if(window.__chiselReel)return;window.__chiselReel=true;
  var shots=['img/hero-ember.webp','img/shot-1.webp','img/shot-4.webp','img/shot-3.webp'];
  function build(){
    var C=window.ChiselARCoach;if(!C||!C.SESSIONS)return null;
    var list=Object.values(C.SESSIONS).filter(function(s){return s&&s.title&&s.duration}).slice(0,8);
    if(!list.length)return null;
    var wrap=document.createElement('section');wrap.className='cps-reel';wrap.setAttribute('aria-label','Sessions');
    var h=document.createElement('h2');h.textContent='Sessions';wrap.appendChild(h);
    var row=document.createElement('div');row.className='cps-reel-row';
    list.forEach(function(s,i){
      var b=document.createElement('button');b.type='button';b.className='cps-card';
      b.style.setProperty('--img','url('+shots[i%shots.length]+')');b.style.setProperty('--d',(i*.08)+'s');
      var n=(s.exerciseIds||[]).length;
      b.innerHTML='<span class="cps-card-meta"></span><strong></strong><em></em>';
      b.querySelector('.cps-card-meta').textContent=s.duration;
      b.querySelector('strong').textContent=s.title;
      b.querySelector('em').textContent=(n?n+' movements':'')+(s.difficulty?(n?' \u00b7 ':'')+s.difficulty:'');
      b.addEventListener('click',function(){if(typeof window.openARCoachPicker==='function')window.openARCoachPicker();});
      row.appendChild(b);
    });
    wrap.appendChild(row);return wrap;
  }
  function mount(){
    [['home','#cpsHomeHero'],['groom','h1']].forEach(function(p){
      var scr=document.querySelector('[data-screen="'+p[0]+'"]');if(!scr||scr.querySelector('.cps-reel'))return;
      var r=build();if(!r)return;
      if(p[0]==='home'){
        var hd=scr.querySelector('.hero'),tgt=null;
        if(hd){var hs=[].slice.call(hd.querySelectorAll('*')).filter(function(e){return /^Start today$/i.test((e.textContent||'').trim())}).pop();
          if(hs){var up=hs;while(up&&up.parentNode!==hd)up=up.parentNode;tgt=up;}}
        if(tgt)hd.insertBefore(r,tgt);else scr.insertBefore(r,hd?hd.nextSibling:null);
      }else{var first=scr.querySelector('.card');scr.insertBefore(r,first);}
    });
  }
  var n=0;(function t(){mount();if(++n<12)setTimeout(t,700)})();
})();
