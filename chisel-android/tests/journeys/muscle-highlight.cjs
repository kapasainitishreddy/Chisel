// Per-exercise muscle display and camera-estimated engagement. Needs www on :8099.
const puppeteer=require(process.env.PUPPETEER||'/tmp/pp/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));const out=[];const ok=(n,c,d)=>out.push([c?'PASS':'FAIL',n,d||'']);
(async()=>{const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-video-capture=/tmp/face2.y4m','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage();await p.setViewport({width:390,height:844});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.evaluateOnNewDocument(()=>{localStorage.setItem('chisel:identity',JSON.stringify({gender:'nonbinary',label:null}));localStorage.setItem('chisel:theme','dark');});
await p.setRequestInterception(true);p.on('request',r=>r.url().startsWith('http://localhost')?r.continue():r.abort());
await p.goto('http://localhost:8099/index.html');await p.waitForSelector('#openTrain',{timeout:20000});await sleep(2500);
// every camera-tracked exercise carries muscle data
const data=await p.evaluate(()=>{const A=window.ChiselARCoach;const tracked=A.EXERCISES.filter(e=>e.tracking!=='hand-guided');
return {total:tracked.length,withMuscles:tracked.filter(e=>e.muscles&&e.muscles.length&&e.muscleRegion).length};});
ok('every camera-tracked exercise names its muscles',data.total>0&&data.total===data.withMuscles,data.withMuscles+'/'+data.total);
// start cheek-builder
await p.evaluate(()=>document.querySelector('#openTrain').click());await sleep(800);
await p.evaluate(()=>document.querySelector('[data-ar-session="cheek-builder"]').click());await sleep(1000);
await p.evaluate(()=>{const b2=document.querySelector('#cpsStartSession');if(b2)b2.click()});await sleep(1000);
await p.evaluate(()=>{const b3=document.querySelector('#ctv2StartRoutine');if(b3)b3.click()});await sleep(1500);
await p.evaluate(()=>{const b4=document.querySelector('#camConsentOk');if(b4&&getComputedStyle(document.querySelector('#camConsent')).display!=='none')b4.click()});
let seen=null;for(let i=0;i<12;i++){await sleep(2000);
const s=await p.evaluate(()=>{const h=document.querySelector('#arCoachHud');return {hud:h&&!h.hidden,m:document.querySelector('#arCoachMuscles').textContent,ex:document.querySelector('#arCoachExercise').textContent,est:window._arContraction};});
if(s.hud&&s.m){seen=s;break;}}
ok('HUD names the working muscles',!!seen&&/Working: /.test(seen.m),seen&&seen.m);
ok('muscle copy says engagement is an estimate',!!seen&&/estimated from movement/i.test(seen.m),seen&&seen.m);
ok('muscle names are anatomical',!!seen&&/Zygomaticus|Levator|Orbicularis|Risorius|Masseter|Temporalis|Sternocleidomastoid|Frontalis/.test(seen.m),seen&&seen.m);
ok('live contraction estimate is computed from landmarks',!!seen&&!!seen.est&&seen.est.kind==='muscle'&&typeof seen.est.level==='number',seen&&JSON.stringify(seen.est));
const drawn=await p.evaluate(()=>{const c=document.querySelector('#overlay');if(!c||!c.width)return false;const x=c.getContext('2d');const d=x.getImageData(0,0,c.width,c.height).data;for(let i=3;i<d.length;i+=400)if(d[i]>0)return true;return false;});
ok('overlay with muscle highlight is drawn',drawn);
await p.screenshot({path:'/downloads/muscle-highlight.png'});
// skip to next exercise, muscles line follows
await p.evaluate(()=>window.skipARCoachExercise());await sleep(1500);
const m2=await p.evaluate(()=>document.querySelector('#arCoachMuscles').textContent);
ok('muscles line follows the exercise',m2.length>0&&m2!==seen.m,m2);
await p.evaluate(()=>document.querySelector('#arCoachStop').click());await sleep(1000);
ok('camera tracks stop',await p.evaluate(()=>{const v=document.querySelector('#cam');return !v||!v.srcObject||v.srcObject.getTracks().every(t=>t.readyState==='ended')}));
ok('no page errors',errs.length===0,errs.join('|').slice(0,160));
for(const r of out)console.log(r.join(' | '));await b.close();process.exit(out.some(r=>r[0]==='FAIL')?1:0)})();
