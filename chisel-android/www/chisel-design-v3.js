(function(root,factory){
  const api=factory(root);
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.ChiselDesignV3=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(root){
  'use strict';
  // Honest copy: names the real thing, makes no promise about looks.
  const COPY=Object.freeze({
    'Your Best Version':'Face and neck routines, checked by your camera',
    'See your structure. Start with the jaw.':'Scan your face, then pick a routine',
    'Say it. See it. Become it.':'Start with a mirror check-in',
    "See the man you're becoming.":'Your photos over time',
    "See who you're becoming.":'Your photos over time',
    'Routines that actually move the needle.':'Short routines for jaw, cheeks and neck',
    'Science of Grooming':'Routines',
    'Start Analysis':'Scan my face',
    'Preview future you':'Preview (an illustration, not a prediction)',
    'Go Premium':'See plans',
    'Not measured':'Looking for your face',
    'Form score':'Form',
    'A light reset for a fresher, more awake appearance.':'A short reset for the face, jaw and neck.',
    'Home':'Today','Analyze':'Scan','Affirm':'Check-in','Meditate':'Progress','Groom':'Routines',
    'Cheek activation':'Cheek work'
  });
  const KEEP=Object.freeze(['massage-morning','massage-jaw','cheek-builder','neck-mobility','massage-screen','massage-evening']);
  const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
  function rewriteElement(el){
    if(!el||el.nodeType!==1||el.dataset&&el.dataset.v3Copy==='1')return;
    if(/^(SCRIPT|STYLE|SVG|TEXTAREA|INPUT)$/i.test(el.tagName))return;
    if(el.childElementCount>3)return;
    const t=norm(el.textContent);if(!t||t.length>80)return;
    const hit=COPY[t];
    if(hit&&el.textContent!==hit){
      // keep an inline icon if the element has one, replace text only
      const textNodes=[...el.childNodes].filter(n=>n.nodeType===3&&norm(n.textContent));
      if(el.childElementCount===0||!textNodes.length)el.textContent=hit;
      else{textNodes[0].textContent=hit;textNodes.slice(1).forEach(n=>n.remove());}
    }
  }
  function sweep(scope){
    const base=scope&&scope.querySelectorAll?scope:document;
    base.querySelectorAll('h1,h2,h3,h4,button,a,span,small,b,strong,p,label,summary,.btn,.eyebrow,.tag').forEach(rewriteElement);
    if(base===document||base.id==='arCoachModal'||(base.closest&&base.closest('#arCoachModal')))trimSessions();
    ['title'].forEach(()=>{if(document.title!=='Chisel: face and neck routines')document.title='Chisel: face and neck routines';});
  }
  function trimSessions(){
    const modal=document.getElementById('arCoachModal');if(!modal)return;
    const grid=modal.querySelector('.ar-session-grid');if(!grid)return;
    let visible=0;
    grid.querySelectorAll('.ar-session').forEach(b=>{
      const id=b.dataset.ctv2Session||b.dataset.arSession;const keep=KEEP.includes(id);
      b.dataset.v3Keep=keep?'1':'0';
      if(keep){visible++;b.removeAttribute('hidden');}
    });
    modal.dataset.v3Sessions=String(visible);
  }
  function appendGuide(sessionId){
    const G=root.ChiselExerciseGuide,C=root.ChiselARCoach,D=root.ChiselTrainerDemos;
    const preview=document.getElementById('ctv2Preview');if(!G||!C||!preview)return;
    const session=C.SESSIONS[sessionId];if(!session)return;
    preview.querySelector('.v3-guide')?.remove();
    const wrap=document.createElement('section');wrap.className='v3-guide';wrap.setAttribute('aria-label','Exercise guide');
    const h=document.createElement('h5');h.textContent='How to do each movement';wrap.appendChild(h);
    session.exerciseIds.map(id=>C.exerciseById(id)).filter(Boolean).forEach((ex,i)=>{
      const d=document.createElement('details');d.className='v3-move';
      const hold=ex.hold>1?`, hold ${ex.hold}s`:'';
      const s=document.createElement('summary');s.textContent=`${i+1}. ${ex.name}  ·  ${ex.reps} ${ex.kind==='massage'?'strokes':'reps'}${ex.kind==='massage'?'':hold}`;
      d.appendChild(s);
      const body=document.createElement('div');
      let demo='';try{demo=D?D.svgMarkup(ex,{reducedMotion:root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches}):'';}catch{}
      body.innerHTML=G.guideHtml(ex,{demo});d.appendChild(body);wrap.appendChild(d);
    });
    const anchor=preview.querySelector('.ctv2-preview-footer');
    if(anchor)anchor.insertAdjacentElement('beforebegin',wrap);else preview.appendChild(wrap);
  }
  // Camera HUD: Pause, Skip, End in one row (handoff rule: camera screens get these three only).
  const IC={
    home:'<path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4v-5H9v5H5a1 1 0 0 1-1-1z"/>',
    analyze:'<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3.2"/>',
    affirm:'<circle cx="12" cy="12" r="8"/><path d="m8.5 12.2 2.4 2.4 4.6-4.9"/>',
    meditate:'<path d="M4 18V6M4 18h16"/><path d="m8 14 3.5-4 3 2.5L20 7"/>',
    groom:'<path d="M5 7h14M5 12h14M5 17h14"/>',
    tools:'<path d="M5 8h9M18 8h1M5 16h1M10 16h9"/><circle cx="16" cy="8" r="2"/><circle cx="8" cy="16" r="2"/>'
  };
  const svg=k=>`<svg class="k-ic" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
  function tuneIcons(){
    if(typeof document==='undefined')return;
    document.querySelectorAll('nav a[data-route] .ico').forEach(el=>{
      const k=el.parentElement.getAttribute('data-route');
      if(IC[k]&&el.getAttribute('data-ic')!==k){el.setAttribute('data-ic',k);el.innerHTML=svg(k);}
    });
    const t=document.getElementById('csOrbitTrigger'),old=t&&t.querySelector('svg:not(.k-ic)');
    if(t&&!t.querySelector('.k-ic')){if(old)old.remove();t.insertAdjacentHTML('afterbegin',svg('tools'));}
  }
  function tuneHud(){
    if(typeof document==='undefined')return;
    const hud=document.getElementById('arCoachHud');if(!hud)return;
    const actions=hud.querySelector('.ctv2-actions'),stop=document.getElementById('arCoachStop'),next=document.getElementById('ctv2Next');
    if(actions&&stop&&stop.parentElement!==actions)actions.appendChild(stop);
    if(stop&&stop.textContent!=='End')stop.textContent='End';
    if(next&&next.textContent!=='Skip')next.textContent='Skip';
    hud.querySelectorAll('.ctv2-voice-hud').forEach(v=>{v.hidden=true;});
  }
  let queued=false;
  function install(){
    if(typeof document==='undefined')return;
    document.documentElement.setAttribute('data-chisel-design','v3');
    sweep(document);tuneHud();tuneIcons();
    const mo=new MutationObserver(()=>{if(queued)return;queued=true;(root.requestAnimationFrame||setTimeout)(()=>{queued=false;sweep(document);tuneHud();tuneIcons();});});
    mo.observe(document.body,{childList:true,subtree:true,characterData:true});
    root.addEventListener('chisel:routine-preview',e=>appendGuide(e.detail&&e.detail.sessionId));
  }
  return{COPY,KEEP,install,sweep,appendGuide,trimSessions};
});
