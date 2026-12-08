/* Chisel sound cues: tiny synthesized tones (Web Audio, no audio files). Plays only when the trainer voice toggle is on. */
(function(){
  'use strict';
  var ctx=null;
  function on(){try{return localStorage.getItem('chisel:trainer:voice')==='on';}catch(e){return false;}}
  function ac(){if(!ctx){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ctx=new C();}if(ctx.state==='suspended')ctx.resume();return ctx;}
  function tone(freq,t0,dur,vol){var c=ac();if(!c)return;var o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=freq;
    var s=c.currentTime+t0;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(vol,s+.02);g.gain.exponentialRampToValueAtTime(.0001,s+dur);o.connect(g);g.connect(c.destination);o.start(s);o.stop(s+dur+.05);}
  var cues={rep:function(){tone(660,0,.18,.06);},next:function(){tone(523,0,.22,.06);tone(784,.12,.3,.06);},done:function(){tone(523,0,.25,.07);tone(659,.14,.25,.07);tone(880,.28,.5,.07);}};
  function play(n){if(on()&&cues[n]){try{cues[n]();}catch(e){}}}
  function watch(id,fn){var el=document.getElementById(id);if(!el||el.__snd)return false;el.__snd=1;var last=el.textContent;
    new MutationObserver(function(){var v=el.textContent;if(v!==last){var o=last;last=v;fn(v,o);}}).observe(el,{childList:true,characterData:true,subtree:true});return true;}
  var n=0;(function mount(){var a=watch('ctv2CleanReps',function(v,o){if(Number(v)>Number(o))play('rep');}),b=watch('arCoachRep',function(){play('next');});
    if(++n<40)setTimeout(mount,1000);})();
  var doneKey='';window.addEventListener('chisel:coach-state',function(e){var st=e&&e.detail&&e.detail.state;if(st&&st.completed){var k=st.sessionId+':'+st.startedAt;if(k!==doneKey){doneKey=k;play('done');}}});
  window.ChiselSound={play:play};
})();
