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
    // Yaw from nose offset against the cheek midpoint (nose moves toward the turned side).
    const midX=(fL.x+fR.x)/2;
    let yaw=Math.asin(clamp((nose.x-midX)/(faceW*.5),-1,1))*180/Math.PI*.85;
    const eyeMidY=(eL.y+eR.y)/2,span=chin.y-eyeMidY;
    const pitch=span>.01?-((nose.y-eyeMidY)/span-.5)*110:0;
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
  // viewBox 240x210; face ellipse cx120 cy102 rx58 ry73.
  const DEMO_REGION={
    forehead:'<ellipse cx="120" cy="52" rx="38" ry="16"/>',
    brow:'<path d="M80 88 Q98 78 114 86 M126 86 Q142 78 160 88" class="fs-stroke"/>',
    temple:'<ellipse cx="70" cy="80" rx="9" ry="14"/><ellipse cx="170" cy="80" rx="9" ry="14"/>',
    'eye-area':'<ellipse cx="98" cy="99" rx="17" ry="9"/><ellipse cx="142" cy="99" rx="17" ry="9"/>',
    'under-eye':'<ellipse cx="98" cy="109" rx="15" ry="5"/><ellipse cx="142" cy="109" rx="15" ry="5"/>',
    'brow-temple':'<path d="M78 86 Q120 70 166 80" class="fs-stroke"/>',
    cheek:'<ellipse cx="86" cy="127" rx="19" ry="14"/><ellipse cx="154" cy="127" rx="19" ry="14"/>',
    'mouth-side':'<path d="M92 118 Q96 132 104 140 M148 118 Q144 132 136 140" class="fs-stroke"/>',
    masseter:'<ellipse cx="72" cy="140" rx="10" ry="17" transform="rotate(-18 72 140)"/><ellipse cx="168" cy="140" rx="10" ry="17" transform="rotate(18 168 140)"/>',
    jawline:'<path d="M66 128 C72 156 96 172 120 174 C144 172 168 156 174 128" class="fs-stroke"/>',
    jaw:'<path d="M66 128 C72 156 96 172 120 174 C144 172 168 156 174 128" class="fs-stroke"/>',
    chin:'<ellipse cx="120" cy="162" rx="17" ry="9"/>',
    'chin-jaw':'<path d="M70 138 C84 166 104 174 120 174 C136 174 156 166 170 138" class="fs-stroke"/>',
    neck:'<path d="M90 150 L110 204 M150 150 L130 204" class="fs-stroke"/><path d="M92 168 L148 168" class="fs-stroke fs-soft"/>',
    'jaw-neck':'<path d="M70 138 C84 166 104 174 120 174 C136 174 156 166 170 138" class="fs-stroke"/><path d="M92 176 L108 204 M148 176 L132 204" class="fs-stroke"/>',
    face:'<ellipse cx="120" cy="102" rx="52" ry="66"/>'
  };
  // Dots: stylized landmark constellation (not the real mesh, a recognizable preview).
  const DOTS=[[120,30],[96,36],[144,36],[74,56],[166,56],[63,86],[177,86],[62,112],[178,112],[68,140],[172,140],[84,160],[156,160],[104,172],[136,172],[120,176],
    [86,86],[98,82],[110,86],[130,86],[142,82],[154,86],[88,99],[98,103],[108,99],[132,99],[142,103],[152,99],[120,92],[120,112],[114,122],[126,122],[120,128],
    [104,140],[120,144],[136,140],[112,148],[128,148],[120,156],[96,122],[144,122]];
  const POSE_ANIM={
    'neck-turn-left':'rotate(0 120 168);rotate(-22 120 168);rotate(-22 120 168);rotate(0 120 168)',
    'neck-turn-right':'rotate(0 120 168);rotate(22 120 168);rotate(22 120 168);rotate(0 120 168)',
    'neck-tilt-left':'rotate(0 120 168);rotate(-18 120 168);rotate(-18 120 168);rotate(0 120 168)',
    'neck-tilt-right':'rotate(0 120 168);rotate(18 120 168);rotate(18 120 168);rotate(0 120 168)',
    'chin-tuck':'translate(0 0);translate(0 3);translate(0 3);translate(0 0)',
    'neck-nod':'rotate(0 120 168);rotate(10 120 168);rotate(10 120 168);rotate(0 120 168)'
  };
  function demoLayers(exercise,options={}){
    const reduced=!!options.reducedMotion;
    const key=regionKey(exercise);
    const region=DEMO_REGION[key]||DEMO_REGION.face;
    const name=esc(exercise&&exercise.name||'Face structure demonstration');
    const anim=exercise&&(exercise.poseAnimation||POSE_ANIM[exercise.animation]||POSE_ANIM[exercise.id]);
    const headAnim=anim&&!reduced?`<animateTransform attributeName="transform" type="${anim.split(';')[0].startsWith('translate')?'translate':'rotate'}" values="${anim.split(';').map(v=>v.replace(/^(rotate|translate)\(|\)$/g,'')).join(';')}" keyTimes="0;.3;.7;1" dur="4.2s" repeatCount="indefinite" calcMode="spline" keySplines=".4 0 .2 1;.4 0 .2 1;.4 0 .2 1"/>`:'';
    const dots=DOTS.map(([x,y],i)=>`<circle class="fs-dot" cx="${x}" cy="${y}" r="1.5">${reduced?'':`<animate attributeName="opacity" values=".3;1;.3" dur="3s" begin="${(i%9)*.18}s" repeatCount="indefinite"/>`}</circle>`).join('');
    const pulse=reduced?'':'<animate attributeName="opacity" values=".35;.95;.35" dur="2.4s" repeatCount="indefinite"/>';
    const travel=exercise&&exercise.motionPath&&!reduced?`<circle class="fs-travel" r="4"><animateMotion dur="2.4s" repeatCount="indefinite" path="${esc(exercise.motionPath)}"/></circle>`:'';
    const label=esc(REGION_LABEL[exercise&&exercise.faceRegion]||REGION_LABEL[key]||'Face structure');
    return{key,label,headAnim,regionMarkup:`<g class="fs-region">${pulse}${region}</g>`,dots,travel,reduced};
  }
  function demoSvg(exercise,options={}){
    const L=demoLayers(exercise,options),{key,label,headAnim,dots,travel,reduced}=L,name=esc(exercise&&exercise.name||'Face structure demonstration'),region=L.regionMarkup;
    return `<svg class="fs-demo" viewBox="0 0 240 210" role="img" aria-label="${name} face structure demonstration" data-region="${esc(key)}" data-reduced-motion="${reduced?'true':'false'}">
      <defs><radialGradient id="fsSkin" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#e7d8be" stop-opacity=".22"/><stop offset="1" stop-color="#a4c6b4" stop-opacity=".05"/></radialGradient></defs>
      <g class="fs-neck"><path class="fs-neck-fill" d="M88 150 C92 176 90 192 82 204 L158 204 C150 192 148 176 152 150 Z"/><path class="fs-neck-line" d="M90 152 L110 204 M150 152 L130 204 M120 172 L120 204"/></g>
      <g class="fs-head">${headAnim}
        <ellipse class="fs-skull" cx="120" cy="102" rx="58" ry="73" fill="url(#fsSkin)"/>
        <path class="fs-bone" d="M72 104 C74 120 80 128 92 132 M168 104 C166 120 160 128 148 132"/>
        <path class="fs-jaw" d="M64 118 C70 156 96 176 120 178 C144 176 170 156 176 118"/>
        <path class="fs-feat" d="M83 88 Q98 80 110 87 M130 87 Q143 80 157 88 M86 99 Q98 105 109 99 M131 99 Q142 105 154 99 M105 137 Q120 145 135 137 M120 100 L116 124 Q120 127 124 124"/>
        ${region}
        ${dots}
        ${travel}
      </g>
      <text class="fs-label" x="120" y="207" text-anchor="middle">${label}</text>
    </svg>`;
  }
  return{GROUPS,REGION_GROUPS,REGION_LABEL,regionKey,groupsFor,neckGeometry,headPose,evaluateNeck,drawStructure,demoSvg,demoLayers,loadedCount};
});
