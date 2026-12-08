(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.ChiselFaceStructure=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  /*
   * Face structure layer for the Face & Neck Trainer.
   * - Landmark index groups follow the public MediaPipe Face Mesh topology
   *   (468-point canonical mesh, Apache-2.0 tooling by Google).
   * - Region highlights, neck guide and head-pose angles are derived from
   *   those landmarks on-device. Angles are approximate guidance, not
   *   clinical range-of-motion measurements.
   */
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number(v)||0));
  const GROUPS=Object.freeze({
    oval:[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109],
    jawLeft:[234,93,132,58,172,136,150,149,176,148,152],
    jawRight:[454,323,361,288,397,365,379,378,400,377,152],
    forehead:[109,10,338,67,103,54,21,297,332,284,251,151,9,8],
    browLeft:[70,63,105,66,107],browRight:[300,293,334,296,336],
    eyeLeft:[33,246,161,160,159,158,157,173,133,155,154,153,145,144,163,7],
    eyeRight:[263,466,388,387,386,385,384,398,362,382,381,380,374,373,390,249],
    underEyeLeft:[111,117,118,119,120,121],underEyeRight:[340,346,347,348,349,350],
    templeLeft:[21,54,103,127,162,234],templeRight:[251,284,332,356,389,454],
    cheekLeft:[50,101,118,117,116,123,187,205,36,142],cheekRight:[280,330,347,346,345,352,411,425,266,371],
    masseterLeft:[172,215,213,147,123,132],masseterRight:[397,435,433,376,352,361],
    lips:[61,146,91,181,84,17,314,405,321,375,291,409,270,269,267,0,37,39,40,185],
    chin:[148,176,149,150,152,377,400,378,379],
    noseBridge:[168,6,197,195,5,4,1]
  });
  // Exercise faceRegion -> highlighted landmark groups (mesh dots + glow).
  const REGION_GROUPS=Object.freeze({
    forehead:['forehead'],brow:['browLeft','browRight'],temple:['templeLeft','templeRight'],
    'eye-area':['eyeLeft','eyeRight','browLeft','browRight'],'under-eye':['underEyeLeft','underEyeRight'],
    'brow-temple':['browLeft','browRight','templeLeft','templeRight'],
    cheek:['cheekLeft','cheekRight'],'mouth-side':['lips','cheekLeft','cheekRight'],
    masseter:['masseterLeft','masseterRight'],jawline:['jawLeft','jawRight'],jaw:['jawLeft','jawRight','masseterLeft','masseterRight'],
    'chin-jaw':['chin','jawLeft','jawRight'],chin:['chin'],neck:[],'jaw-neck':['jawLeft','jawRight','chin'],
    face:['oval']
  });
  const REGION_LABEL=Object.freeze({
    forehead:'Frontalis (forehead)',brow:'Brow area',temple:'Temple (temporalis)','eye-area':'Orbicularis oculi (eye ring)','under-eye':'Under-eye area',
    'brow-temple':'Brow to temple',cheek:'Cheeks (zygomatic area)','mouth-side':'Smile line',masseter:'Masseter (jaw muscle)',jawline:'Jawline',jaw:'Jaw',
    'chin-jaw':'Chin to jaw',chin:'Chin (mentalis)',neck:'Neck (sternocleidomastoid)','jaw-neck':'Jaw and neck','side-neck':'Side of neck',face:'Whole face'
  });
  function regionKey(exercise){
    if(!exercise)return'face';
    if(exercise.kind==='neck'&&!exercise.faceRegion)return'neck';
    const r=exercise.faceRegion||'face';
    return r==='side-neck'?'neck':r;
  }
  function groupsFor(exercise){
    const key=regionKey(exercise);
    const names=REGION_GROUPS[key]||REGION_GROUPS.face;
    return names.map(n=>GROUPS[n]).filter(Boolean);
  }
  const has=(pts,i)=>pts&&pts[i]&&Number.isFinite(pts[i].x)&&Number.isFinite(pts[i].y);
  function loadedCount(pts){return Array.isArray(pts)?pts.filter(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)).length:0;}

  /* Approximate neck guide from jaw landmarks, in normalized image units. */
  function neckGeometry(pts){
    const need=[234,454,152,172,397,10];
    if(!need.every(i=>has(pts,i)))return null;
    const chin=pts[152],l=pts[234],r=pts[454],jl=pts[172],jr=pts[397];
    const faceH=Math.hypot(pts[10].x-chin.x,pts[10].y-chin.y)||.3;
    const faceW=Math.hypot(r.x-l.x,r.y-l.y)||.3;
    const baseY=Math.min(1.2,chin.y+faceH*.62);
    const half=faceW*.30;
    return{
      leftTop:{x:jl.x+faceW*.04,y:jl.y+faceH*.03},rightTop:{x:jr.x-faceW*.04,y:jr.y+faceH*.03},
      leftBase:{x:chin.x-half*1.15,y:baseY},rightBase:{x:chin.x+half*1.15,y:baseY},
      // sternocleidomastoid guide lines: behind-ear area down toward the notch above the collarbones.
      scmLeft:[{x:l.x+faceW*.06,y:l.y+faceH*.12},{x:chin.x-half*.25,y:baseY}],
      scmRight:[{x:r.x-faceW*.06,y:r.y+faceH*.12},{x:chin.x+half*.25,y:baseY}],
      center:[{x:chin.x,y:chin.y+faceH*.02},{x:chin.x,y:baseY}]
    };
  }

  /*
   * Head pose from landmarks. Display frame: positive yaw = head turned toward
   * the right side of the screen the user sees, positive roll = head tilted
   * toward the right side of the screen. `mirrored` is true for a front camera
   * shown as a mirror. Pitch: positive = chin lifted. All values in degrees,
   * approximate (heuristic from landmark geometry, no solvePnP).
   */
  function headPose(pts,options={}){
    const need=[1,33,263,152,234,454,10];
    if(!need.every(i=>has(pts,i)))return null;
    const aspect=Number.isFinite(options.aspect)&&options.aspect>0?options.aspect:1; // height/width
    const mirrored=options.mirrored!==false;
    const P=i=>({x:pts[i].x,y:pts[i].y*aspect});
    const eL=P(33),eR=P(263),nose=P(1),chin=P(152),fL=P(234),fR=P(454),top=P(10);
    const faceW=Math.hypot(fR.x-fL.x,fR.y-fL.y);
    if(!(faceW>.01))return null;
    // Image frame: roll from eye line; image-clockwise positive (right-side down in the unmirrored image).
    let roll=Math.atan2(eR.y-eL.y,eR.x-eL.x)*180/Math.PI;
    // Yaw from landmark depth across the cheeks (z has the same scale as x). Checked on a real clip against the
    // MediaPipe facial transformation matrix: correlation 0.998, mean error 3.5 degrees up to about 40 degrees of turn.
    // The older nose-offset estimate saturated at +-76 degrees on real turns, so it is only a fallback.
    // Raw sign: positive = nose toward the image right.
    const zL=pts[234].z,zR=pts[454].z;
    let yaw;
    if(Number.isFinite(zL)&&Number.isFinite(zR)&&(zL!==0||zR!==0)){
      yaw=Math.atan2(zR-zL,fR.x-fL.x)*180/Math.PI;
    }else{
      const midX=(fL.x+fR.x)/2;
      yaw=Math.asin(clamp((nose.x-midX)/(faceW*.5),-1,1))*180/Math.PI*.85;
    }
    // Pitch: chin lifted positive, from depth of chin versus eyes. The resting value depends on how the phone is
    // held, so callers pass pitchBaseline (median of the first neutral frames) and it is subtracted.
    const eyeMidY=(eL.y+eR.y)/2,eyeMidZ=((pts[33].z||0)+(pts[263].z||0))/2;
    let pitch=0;
    if(Number.isFinite(pts[152].z)&&pts[152].z!==0)pitch=-Math.atan2(pts[152].z-eyeMidZ,chin.y-eyeMidY)*180/Math.PI;
    else{const span=chin.y-eyeMidY;pitch=span>.01?-((nose.y-eyeMidY)/span-.5)*110:0;}
    pitch-=Number.isFinite(options.pitchBaseline)?options.pitchBaseline:0;
    if(mirrored){roll=-roll;yaw=-yaw;}
    // In the unmirrored frame the subject's own right eye (landmark 33) is on the image left.
    // Landmark x increases to image right in both cases, so the sign conventions above hold per frame.
    return{yaw:Math.round(yaw*10)/10,roll:Math.round(roll*10)/10,pitch:Math.round(pitch*10)/10};
  }

  /* Pure form check for neck exercises. exercise.pose = {yaw:[min,max], roll:[min,max], pitchAbs, other axes' tolerance}. */
  function evaluateNeck(exercise,pose){
    const t=exercise&&exercise.pose;
    const result=(accepted,correction,score,released)=>({accepted,correction,score,released:!!released,tone:accepted?'hold':'find',tracking:'form'});
    if(!t||!pose)return result(false,'Center your face in the guide',0,false);
    const yawOk=pose.yaw>=t.yaw[0]&&pose.yaw<=t.yaw[1];
    const rollOk=pose.roll>=t.roll[0]&&pose.roll<=t.roll[1];
    const pitchOk=Math.abs(pose.pitch)<=(t.pitchAbs||22);
    const neutral=Math.abs(pose.yaw)<=8&&Math.abs(pose.roll)<=6&&Math.abs(pose.pitch)<=12;
    // distance from the target window, used for a smooth score
    const miss=(v,[a,b])=>v<a?a-v:v>b?v-b:0;
    const penalty=miss(pose.yaw,t.yaw)*2.2+miss(pose.roll,t.roll)*2.2+Math.max(0,Math.abs(pose.pitch)-(t.pitchAbs||22))*1.5;
    const score=Math.round(clamp(100-penalty,0,100));
    if(!yawOk){
      if(t.yaw[0]>0)return result(false,pose.yaw<t.yaw[0]?'Turn a little further to the right, slowly':'Ease back, keep the turn small',score,neutral);
      if(t.yaw[1]<0)return result(false,pose.yaw>t.yaw[1]?'Turn a little further to the left, slowly':'Ease back, keep the turn small',score,neutral);
      return result(false,'Keep your face pointing forward',score,neutral);
    }
    if(!rollOk){
      if(t.roll[0]>0)return result(false,pose.roll<t.roll[0]?'Tilt your ear gently toward your right shoulder':'Ease back, keep the tilt small',score,neutral);
      if(t.roll[1]<0)return result(false,pose.roll>t.roll[1]?'Tilt your ear gently toward your left shoulder':'Ease back, keep the tilt small',score,neutral);
      return result(false,'Keep your head level, do not tilt',score,neutral);
    }
    if(!pitchOk)return result(false,pose.pitch>0?'Lower your chin slightly, eyes level':'Lift your chin slightly, eyes level',score,neutral);
    return result(true,'Position reached. Hold it, breathe, shoulders down',score,neutral);
  }

  /*
   * Cue shown when the face is lost. Tracking drops at deep turns (about 45 degrees and beyond) and with a
   * very wide open mouth, so tell the user how to recover instead of leaving a silent dropout.
   * lastPose is the last good pose in the display frame; null when unknown.
   */
  function trackingLostCue(lastPose){
    const p=lastPose;
    if(p&&Math.abs(p.yaw)>=28)return{big:'TURN BACK A LITTLE',sub:`Ease your head back toward the ${p.yaw>0?'left':'right'} until your face is visible`,reason:'turn'};
    if(p&&Math.abs(p.roll)>=22)return{big:'TILT BACK A LITTLE',sub:'Bring your head a little more upright so your face is visible',reason:'tilt'};
    if(p&&Math.abs(p.pitch)>=22)return{big:p.pitch>0?'LOWER YOUR CHIN':'LIFT YOUR CHIN',sub:'Keep your face in view of the camera',reason:'pitch'};
    return{big:'FACE NOT FOUND',sub:'Face the camera, close your mouth a little and keep your face in the guide',reason:'lost'};
  }

  /* ---------- Live canvas overlay ---------- */
  function drawStructure(ctx,pts,w,h,opts={}){
    if(!ctx||!Array.isArray(pts)||!pts.length)return false;
    const s=opts.scale||1,t=(opts.time||0)/1000,reduced=!!opts.reducedMotion;
    const exercise=opts.exercise,locked=!!opts.locked;
    const P=i=>pts[i]&&Number.isFinite(pts[i].x)?{x:pts[i].x*w,y:pts[i].y*h}:null;
    const pulse=reduced?.7:.55+.45*Math.sin(t*3.2);
    const hue=locked?'124,199,154':'226,197,138';
    ctx.save();
    // 1. faint full mesh dots: shows the face marks are loaded.
    if(opts.showMesh!==false){
      ctx.fillStyle=`rgba(${hue},.22)`;
      const step=opts.meshStep||3;
      for(let i=0;i<pts.length;i+=step){const p=P(i);if(!p)continue;ctx.beginPath();ctx.arc(p.x,p.y,1.1/s,0,Math.PI*2);ctx.fill();}
    }
    // 2. highlighted region: glowing dots plus soft outline.
    const groups=groupsFor(exercise);
    ctx.shadowColor=`rgba(${hue},.8)`;ctx.shadowBlur=(8+8*pulse)/s;
    groups.forEach(g=>{
      ctx.fillStyle=`rgba(${hue},${.55+.4*pulse})`;
      g.forEach(i=>{const p=P(i);if(!p)return;ctx.beginPath();ctx.arc(p.x,p.y,2.6/s,0,Math.PI*2);ctx.fill();});
      ctx.strokeStyle=`rgba(${hue},${.25+.25*pulse})`;ctx.lineWidth=2/s;ctx.lineJoin='round';ctx.beginPath();
      let started=false;g.forEach(i=>{const p=P(i);if(!p)return;if(!started){ctx.moveTo(p.x,p.y);started=true;}else ctx.lineTo(p.x,p.y);});ctx.stroke();
    });
    ctx.shadowBlur=0;
    // 3. neck guide
    const wantsNeck=regionKey(exercise)==='neck'||regionKey(exercise)==='jaw-neck'||(exercise&&exercise.kind==='neck');
    const neck=neckGeometry(pts);
    if(neck&&(wantsNeck||opts.showNeck)){
      const q=p=>({x:p.x*w,y:p.y*h});
      const lt=q(neck.leftTop),rt=q(neck.rightTop),lb=q(neck.leftBase),rb=q(neck.rightBase);
      ctx.fillStyle=`rgba(${hue},${.06+.08*pulse})`;ctx.strokeStyle=`rgba(${hue},.6)`;ctx.lineWidth=2/s;
      ctx.beginPath();ctx.moveTo(lt.x,lt.y);ctx.lineTo(lb.x,lb.y);ctx.lineTo(rb.x,rb.y);ctx.lineTo(rt.x,rt.y);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.setLineDash([6/s,6/s]);ctx.strokeStyle=`rgba(${hue},${.4+.4*pulse})`;
      [neck.scmLeft,neck.scmRight].forEach(line=>{const a=q(line[0]),b=q(line[1]);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();});
      ctx.setLineDash([]);
      const c0=q(neck.center[0]),c1=q(neck.center[1]);ctx.strokeStyle=`rgba(${hue},.35)`;ctx.beginPath();ctx.moveTo(c0.x,c0.y);ctx.lineTo(c1.x,c1.y);ctx.stroke();
    }
    // 4. traveling cue dot along the region outline (what to follow).
    if(!reduced&&groups.length){
      const g=groups[Math.floor(t/2)%groups.length];
      const poly=g.map(P).filter(Boolean);
      if(poly.length>1){
        const u=(t*.45)%1,f=u*(poly.length-1),k=Math.floor(f),a=poly[k],b=poly[Math.min(poly.length-1,k+1)],m=f-k;
        const x=a.x+(b.x-a.x)*m,y=a.y+(b.y-a.y)*m;
        ctx.fillStyle='rgba(225,213,187,.98)';ctx.shadowColor='rgba(225,213,187,.9)';ctx.shadowBlur=10/s;
        ctx.beginPath();ctx.arc(x,y,5/s,0,Math.PI*2);ctx.fill();
      }
    }
    ctx.restore();
    return true;
  }

  /* ---------- Animated structure demo (SVG, no camera) ---------- */
  const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // viewBox 240x210, head centered on x=120. Clean silhouette, soft filled muscle regions.
  const HEAD='M120 20 C152 20 176 44 176 80 C176 104 172 124 162 142 C154 158 140 176 120 178 C100 176 86 158 78 142 C68 124 64 104 64 80 C64 44 88 20 120 20 Z';
  const NECK='M97 150 L97 190 C97 197 91 200 82 204 L158 204 C149 200 143 197 143 190 L143 150 Z';
  const SHOULDERS='M8 210 C28 204 56 204 82 204 L158 204 C184 204 212 204 232 210 Z';
  const SCM_L='M86 150 C92 166 104 186 117 202 L123 200 C112 180 102 162 97 146 Z';
  const SCM_R='M154 150 C148 166 136 186 123 202 L117 200 C128 180 138 162 143 146 Z';
  const R={
    forehead:['M84 54 C96 38 144 38 156 54 C160 64 157 72 149 73 C136 67 104 67 91 73 C83 72 80 64 84 54 Z'],
    brow:['M80 87 C90 78 104 77 115 84 L113 91 C103 86 92 86 84 93 Z','M160 87 C150 78 136 77 125 84 L127 91 C137 86 148 86 156 93 Z'],
    temple:['M66 78 C66 66 74 64 77 72 C80 82 78 92 72 94 C67 92 66 86 66 78 Z','M174 78 C174 66 166 64 163 72 C160 82 162 92 168 94 C173 92 174 86 174 78 Z'],
    'eye-area':['M76 100 C80 88 108 86 116 100 C108 112 84 112 76 100 Z','M164 100 C160 88 132 86 124 100 C132 112 156 112 164 100 Z'],
    'under-eye':['M80 108 C90 114 106 114 114 108 C106 118 88 118 80 108 Z','M160 108 C150 114 134 114 126 108 C134 118 152 118 160 108 Z'],
    'brow-temple':['M70 90 C80 76 96 72 112 78 L110 84 C96 80 84 84 76 98 Z','M170 90 C160 76 144 72 128 78 L130 84 C144 80 156 84 164 98 Z'],
    cheek:['M66 124 C66 112 80 108 94 114 C102 122 98 138 84 142 C74 140 66 134 66 124 Z','M174 124 C174 112 160 108 146 114 C138 122 142 138 156 142 C166 140 174 134 174 124 Z'],
    'mouth-side':['M96 120 C101 126 102 134 98 144 C94 136 93 128 96 120 Z','M144 120 C139 126 138 134 142 144 C146 136 147 128 144 120 Z'],
    masseter:['M68 134 C72 130 82 134 86 146 C88 156 82 162 76 158 C68 152 66 142 68 134 Z','M172 134 C168 130 158 134 154 146 C152 156 158 162 164 158 C172 152 174 142 172 134 Z'],
    jawline:['M67 126 C71 152 94 176 120 178 C146 176 169 152 173 126 L165 128 C161 148 144 167 120 169 C96 167 79 148 75 128 Z'],
    chin:['M102 164 C108 158 132 158 138 164 C134 174 106 174 102 164 Z'],
    'chin-jaw':['M67 126 C71 152 94 176 120 178 C146 176 169 152 173 126 L165 128 C161 148 144 167 120 169 C96 167 79 148 75 128 Z','M102 164 C108 158 132 158 138 164 C134 174 106 174 102 164 Z'],
    neck:[SCM_L,SCM_R],
    'jaw-neck':['M67 126 C71 152 94 176 120 178 C146 176 169 152 173 126 L165 128 C161 148 144 167 120 169 C96 167 79 148 75 128 Z',SCM_L,SCM_R],
    face:['M84 54 C96 38 144 38 156 54 C160 64 157 72 149 73 C136 67 104 67 91 73 C83 72 80 64 84 54 Z','M66 124 C66 112 80 108 94 114 C102 122 98 138 84 142 C74 140 66 134 66 124 Z','M174 124 C174 112 160 108 146 114 C138 122 142 138 156 142 C166 140 174 134 174 124 Z']
  };
  R.jaw=R.jawline;
  const NECK_KEYS=['neck','jaw-neck'];
  // Landmark constellation on the contours (mirrors where MediaPipe puts points).
  const CONTOURS=[
    [[120,20],[142,24],[162,38],[173,60],[176,82],[173,106],[166,128],[156,148],[142,166],[120,178],[98,166],[84,148],[74,128],[67,106],[64,82],[67,60],[78,38],[98,24]],
    [[82,86],[92,80],[104,79],[115,85]],[[125,85],[136,79],[148,80],[158,86]],
    [[86,100],[95,95],[106,98],[113,102],[104,106],[94,106]],[[154,100],[145,95],[134,98],[127,102],[136,106],[146,106]],
    [[120,98],[119,112],[116,124],[124,124],[121,112]],
    [[102,142],[111,138],[120,140],[129,138],[138,142],[129,149],[120,151],[111,149]]
  ];
  const poly=pts=>pts.map(p=>p.join(',')).join(' ');
  const POSE_ANIM={
    'neck-turn-left':{kind:'turn',dx:-9},'neck-turn-right':{kind:'turn',dx:9},
    'neck-tilt-left':{kind:'tilt',deg:-10},'neck-tilt-right':{kind:'tilt',deg:10},
    'chin-tuck':{kind:'tuck'},'deep-neck-nod':{kind:'tuck'}
  };
  function animTag(type,values,dur,extra=''){
    return `<animateTransform attributeName="transform" type="${type}" values="${values}" keyTimes="0;.3;.7;1" dur="${dur}" repeatCount="indefinite" calcMode="spline" keySplines=".4 0 .2 1;.4 0 .2 1;.4 0 .2 1"${extra}/>`;
  }
  function demoLayers(exercise,options={}){
    const reduced=!!options.reducedMotion;
    const key=regionKey(exercise);
    const label=esc(REGION_LABEL[exercise&&exercise.faceRegion]||REGION_LABEL[key]||'Face structure');
    const pose=exercise&&(POSE_ANIM[exercise.animation]||POSE_ANIM[exercise.id]);
    let headAnim='',featAnim='';
    if(pose&&!reduced){
      if(pose.kind==='tilt')headAnim=animTag('rotate',`0 120 170;${pose.deg} 120 170;${pose.deg} 120 170;0 120 170`,'4.2s');
      if(pose.kind==='tuck')headAnim=animTag('translate','0 0;0 4;0 4;0 0','3.6s');
      if(pose.kind==='turn')featAnim=animTag('translate',`0 0;${pose.dx} 0;${pose.dx} 0;0 0`,'4.2s');
    }
    const pulse=reduced?'':'<animate attributeName="opacity" values=".45;1;.45" dur="2.4s" repeatCount="indefinite"/>';
    const shapes=(R[key]||R.face).map(d=>`<path d="${d}"/>`).join('');
    const regionMarkup=`<g class="fs-region">${pulse}${shapes}</g>`;
    const meshOf=cs=>cs.map((c)=>`<polyline class="fs-line" pathLength="1" points="${poly(c)}"/>`).join('');
    const oval=`<polyline class="fs-line" pathLength="1" points="${poly(CONTOURS[0].concat([CONTOURS[0][0]]))}"/>`;
    const mesh=meshOf(CONTOURS.slice(1));
    const dots=CONTOURS.slice(1).flat().map(([x,y],i)=>`<circle class="fs-dot" cx="${x}" cy="${y}" r="1.4">${reduced?'':`<animate attributeName="opacity" values=".35;1;.35" dur="3.2s" begin="${(i%10)*.2}s" repeatCount="indefinite"/>`}</circle>`).join('');
    const isNeck=NECK_KEYS.includes(key)||key==='neck';
    const neckLayer=`<g class="fs-body"><path class="fs-shoulders" d="${SHOULDERS}"/><path class="fs-neck-fill" d="${NECK}"/></g>`;
    const innerFace=`<g class="fs-features">${featAnim}${isNeck?'':regionMarkup}<g class="fs-mesh">${mesh}${dots}</g></g>`;
    const ovalDots=CONTOURS[0].map(([x,y])=>`<circle class="fs-dot" cx="${x}" cy="${y}" r="1.4"/>`).join('');
    const head=`<g class="fs-head">${headAnim}<ellipse class="fs-ear" cx="63" cy="104" rx="5" ry="11"/><ellipse class="fs-ear" cx="177" cy="104" rx="5" ry="11"/><path class="fs-skull" d="${HEAD}"/>${oval}${ovalDots}${innerFace}</g>`;
    const neckRegion=isNeck?regionMarkup:'';
    return{key,label,headAnim,regionMarkup,dots,reduced,scene:`${neckLayer}${neckRegion}${head}`};
  }
  function demoSvg(exercise,options={}){
    const L=demoLayers(exercise,options),name=esc(exercise&&exercise.name||'Face structure demonstration');
    return `<svg class="fs-demo" viewBox="0 0 240 210" role="img" aria-label="${name} face structure demonstration" data-region="${esc(L.key)}" data-reduced-motion="${L.reduced?'true':'false'}">${L.scene}<text class="fs-label" x="120" y="207" text-anchor="middle">${L.label}</text></svg>`;
  }
  return{GROUPS,REGION_GROUPS,REGION_LABEL,regionKey,groupsFor,neckGeometry,headPose,evaluateNeck,drawStructure,demoSvg,demoLayers,loadedCount,trackingLostCue};
});
