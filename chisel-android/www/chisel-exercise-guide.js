(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.ChiselExerciseGuide=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const STOP='Pain, dizziness, tingling, numbness, or the jaw clicks or locks.';
  const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const EVIDENCE_TAG={Moderate:'Moderate evidence',Limited:'Limited evidence',Guided:'Guided practice, no outcome claim'};
  // Copy is a proposal for comfort and routine, not medical advice. Reps, holds and tags come from the exercise catalog.
  const GUIDES={
    'chin-tuck':{
      does:'Trains the deep neck muscles that hold your head over your shoulders.',
      setup:'Sit or stand tall. Hold the phone at eye level, about an arm away.',
      steps:['Sit or stand tall with your eyes level.','Slide your chin straight back, as if making a double chin. Do not nod down.','Hold for 4 seconds.','Release slowly. Repeat 5 times.'],
      feel:'A light stretch at the base of the skull and work at the front of the neck. No pain.',
      range:'Small and comfortable. Stop short of any strain.',
      mistakes:['Tilting the head down.','Pushing the jaw forward.','Clenching the teeth.'],
      camera:'Checks that your head is level and moves back a little. Head angle is approximate, so cues stay gentle.',
      evidence:'Exercise changed head posture angle in forward head posture (meta-analysis of 7 trials). No study found that it changes how the face looks.'
    },
    'cheek-raise':{
      does:'Practises lifting both cheeks evenly while the jaw stays loose.',
      setup:'Face the camera with even light. Rest your shoulders.',
      steps:['Open your mouth into a soft O and rest your upper lip over your teeth.','Smile to lift both cheeks toward your eyes.','Rest two fingertips on the top of the cheeks. Do not press.','Hold 3 seconds, release, lift again.'],
      feel:'A gentle burn in the cheeks. The jaw stays loose.',
      range:'A soft lift, not a squeeze.',
      mistakes:['Squeezing the jaw.','Lifting one side more than the other.','Pulling the skin with your fingers.'],
      camera:'Checks that both cheeks lift evenly inside the target range.',
      evidence:'One of the exercises in a 2018 pilot (16 women, 20 weeks, no control group). The result is not proof.'
    },
    'jaw-release':{
      does:'Lets the jaw muscles relax. This is relaxation, not strengthening.',
      setup:'Sit with your shoulders down and your face toward the camera.',
      steps:['Close your lips, then let your teeth part. Rest your tongue softly on the roof of your mouth.','Let the jaw hang a little looser than feels natural.','Breathe slowly for 5 seconds.','Repeat 3 times.'],
      feel:'Heavy, relaxed jaw muscles.',
      range:'Mouth only slightly open.',
      mistakes:['Opening wide.','Pushing through clicking.'],
      camera:'Checks that the mouth stays only slightly open.',
      evidence:'No claim about jawline shape.'
    },
    'neck-turn-left':{
      does:'Moves the neck through a small, comfortable turn.',
      setup:'Sit tall with shoulders down. Keep the phone straight ahead at eye level.',
      steps:['Sit tall with shoulders down.','Turn your head slowly to the left until you feel a light stretch. Keep your chin level.','Hold 4 seconds, then return to center.','Repeat 3 times, then do the right side.'],
      feel:'A light stretch along the side of the neck.',
      range:'About 15 to 35 degrees of turn. Never past comfort.',
      mistakes:['Hunching a shoulder.','Turning past comfort.','Tilting the chin up.'],
      camera:'Counts a turn when your angle is inside the target window. At a deep turn or wide-open mouth the face can drop out of view, and the app says to turn back a little.',
      evidence:'Mobility work. Evidence for neck exercise overall is low to moderate quality.'
    },
    'neck-turn-right':null,
    'masseter-circles':{
      does:'Relaxes the muscle at the side of the jaw with light circles.',
      setup:'Wash your hands. Sit with your teeth apart.',
      steps:['Let your teeth part.','Place two fingertips on the muscle just below the cheekbone, in front of the ear.','Make 3 slow, small circles with light pressure.','Move the skin with your fingers. Do not slide over it.'],
      feel:'Soft warmth. Never tender or sharp.',
      range:'Light pressure only. Skip the jaw joint.',
      mistakes:['Pressing hard.','Pressing on the jaw joint.'],
      camera:'Hand tracking follows your fingers and counts the circles.',
      evidence:'A small trial found massage changed facial measures by about 2 to 3 mm over 8 weeks. Treat it as relaxation.'
    },
    'forehead-sweep':{
      does:'Light strokes across the forehead for relaxation.',
      setup:'Wash your hands. A thin layer of moisturiser helps if your fingers drag.',
      steps:['Rest two or three fingers at the brow.','Glide up toward the hairline with a light touch.','Lift off, return to the brow, repeat 3 times.','Add a thin layer of moisturiser if your fingers drag.'],
      feel:'Light skin movement, not pulling.',
      range:'Light touch only.',
      mistakes:['Dragging the skin.','Pressing hard on the eyes or brow bone.'],
      camera:'Hand tracking counts the upward strokes.',
      evidence:'Relaxation and routine. No claim about wrinkles.'
    }
  };
  GUIDES['neck-turn-right']=Object.assign({},GUIDES['neck-turn-left'],{steps:['Sit tall with shoulders down.','Turn your head slowly to the right until you feel a light stretch. Keep your chin level.','Hold 4 seconds, then return to center.','Repeat 3 times.']});
  GUIDES['neck-tilt-left']={
    does:'Stretches the side of the neck with a small ear-to-shoulder tilt.',
    setup:'Sit tall. Keep the phone straight ahead at eye level.',
    steps:['Sit tall with both shoulders down.','Lower your left ear toward your left shoulder. Keep the face forward.','Hold 6 seconds.','Come back to center. Repeat 3 times, then do the right side.'],
    feel:'A light stretch along the right side of the neck. No pain, no pinch.',
    range:'About 10 to 30 degrees of tilt. Do not lift the shoulder to meet the ear.',
    mistakes:['Raising the shoulder.','Turning the face while tilting.','Pulling the head down with a hand.'],
    camera:'Counts the tilt when your head angle is inside the target window and your face stays forward.',
    evidence:'Mobility work. Evidence for neck exercise overall is low to moderate quality.'
  };
  GUIDES['neck-tilt-right']=Object.assign({},GUIDES['neck-tilt-left'],{steps:['Sit tall with both shoulders down.','Lower your right ear toward your right shoulder. Keep the face forward.','Hold 6 seconds.','Come back to center. Repeat 3 times.'],feel:'A light stretch along the left side of the neck. No pain, no pinch.'});

  function sentence(t){return /[.!?]$/.test(t)?t:t+'.';}
  function guideFor(exercise){
    if(!exercise)return null;
    const g=GUIDES[exercise.id];
    const tag=EVIDENCE_TAG[exercise.evidence]||'Guided practice';
    if(g)return Object.assign({id:exercise.id,name:exercise.name,reps:exercise.reps,hold:exercise.hold,tag,stop:STOP},g);
    return{id:exercise.id,name:exercise.name,reps:exercise.reps,hold:exercise.hold,tag,stop:STOP,
      does:sentence(exercise.cue||'A gentle face and neck movement.'),
      setup:'Face the camera in even light. Keep your shoulders relaxed.',
      steps:[sentence(exercise.cue||'Follow the movement on screen.'),`Hold ${exercise.hold||1} second${exercise.hold===1?'':'s'}, then release slowly.`,`Repeat ${exercise.reps||1} time${exercise.reps===1?'':'s'}.`],
      feel:'Gentle effort. No pain.',range:'Small and comfortable.',
      mistakes:['Forcing the movement.','Holding your breath.'],
      camera:exercise.tracking==='hand-guided'?'Hand tracking follows your fingers and counts strokes.':exercise.tracking==='form'?'Checks that your face is centered and the movement stays inside its range.':'Checks your setup. You follow the cue at your own pace.',
      evidence:exercise.safety||'No claim about changing how your face looks.'};
  }
  function guideHtml(exercise,options={}){
    const g=guideFor(exercise);if(!g)return'';
    const demo=options.demo||'';
    const list=a=>`<ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
    return `<div class="v3-guide-body" data-exercise="${esc(g.id)}">${demo?`<div class="v3-guide-demo">${demo}</div>`:''}
      <p class="v3-guide-does">${esc(g.does)}</p>
      <dl>
        <dt>Setup</dt><dd>${esc(g.setup)}</dd>
        <dt>Steps</dt><dd><ol>${g.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></dd>
        <dt>You should feel</dt><dd>${esc(g.feel)}</dd>
        <dt>Pressure or range</dt><dd>${esc(g.range)}</dd>
        <dt>Common mistakes</dt><dd>${list(g.mistakes)}</dd>
        <dt>Stop if</dt><dd>${esc(g.stop)}</dd>
        <dt>What the camera checks</dt><dd>${esc(g.camera)}</dd>
        <dt>Evidence</dt><dd><b>${esc(g.tag)}.</b> ${esc(g.evidence)}</dd>
      </dl></div>`;
  }
  return{GUIDES,STOP,guideFor,guideHtml};
});
