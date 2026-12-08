// Quick scan, face structure analysis view, deep scan and posture with a fake webcam. Needs www on :8099.
// Fake-camera fixtures: /tmp/face.y4m (head+shoulders, posture) and /tmp/face2.y4m (level frontal, scans). Regenerate the frontal feed with tools/genface.py; the posture feed is the same drawing framed wider.
const puppeteer=require(process.env.PUPPETEER||'/tmp/pp/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));const out=[];const ok=(n,c,d)=>out.push([c?'PASS':'FAIL',n,d||'']);
const launch=feed=>puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-video-capture='+feed,'--autoplay-policy=no-user-gesture-required']});
(async()=>{const PART=process.env.PART||'all';
if(PART==='all'||PART==='posture'){ // posture: full head-and-shoulders feed
{const b=await launch('/tmp/face.y4m');const p=await b.newPage();await p.setViewport({width:390,height:844});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.evaluateOnNewDocument(()=>{localStorage.setItem('chisel:identity',JSON.stringify({gender:'nonbinary',label:null}));});
await p.setRequestInterception(true);p.on('request',r=>r.url().startsWith('http://localhost')?r.continue():r.abort());
await p.goto('http://localhost:8099/index.html');await sleep(3500);
// warm path: open the camera once through the normal scan entry so consent and the face model are live
await p.evaluate(()=>document.querySelector('#openAnalyze').click());await sleep(1200);
await p.evaluate(()=>{const b2=document.querySelector('#camConsentOk');if(b2&&getComputedStyle(document.querySelector('#camConsent')).display!=='none')b2.click()});await sleep(6000);
await p.evaluate(()=>stopCameraForUI&&stopCameraForUI());await sleep(1500);
await p.evaluate(()=>startPosture());await sleep(2500);
const guide=await p.evaluate(()=>document.querySelector('#scanGuide').textContent);
ok('posture mode opens with live guidance',/SIDE-ON|MEASURING|STAND BACK|HOLD/i.test(guide),guide.slice(0,60));
let posture=false;for(let i=0;i<12;i++){await sleep(2000);posture=await p.evaluate(()=>{const s=document.querySelector('#camSheet');return s&&getComputedStyle(s).display!=='none'&&/[Pp]osture/.test(s.textContent)});if(posture)break;}
if(posture){await p.screenshot({path:'/downloads/posture-result.png'});await p.evaluate(()=>closeCam());await sleep(500);}
ok('posture measurement produces a result sheet',posture);
await p.evaluate(()=>stopCameraForUI&&stopCameraForUI());await sleep(600);
ok('posture: camera tracks stopped at end',await p.evaluate(()=>{const v=document.querySelector('#cam');return !v||!v.srcObject||v.srcObject.getTracks().every(t=>t.readyState==='ended')}));
ok('posture: no page errors',errs.length===0,errs.join('|').slice(0,200));
await b.close();}}
if(PART==='all'||PART==='scan'){
// scans: level frontal feed
const b=await launch('/tmp/face2.y4m');
const p=await b.newPage();await p.setViewport({width:390,height:844});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.evaluateOnNewDocument(()=>{localStorage.setItem('chisel:identity',JSON.stringify({gender:'nonbinary',label:null}));});
await p.setRequestInterception(true);p.on('request',r=>r.url().startsWith('http://localhost')?r.continue():r.abort());
await p.goto('http://localhost:8099/index.html');await sleep(3500);
// consent then quick scan
await p.evaluate(()=>document.querySelector('#openAnalyze').click());await sleep(1200);
const consent=await p.evaluate(()=>{const b2=document.querySelector('#camConsentOk');if(b2&&getComputedStyle(document.querySelector('#camConsent')).display!=='none'){b2.click();return true}return false});
await sleep(1000);ok('camera consent gate shows before first scan',consent===true);
let captured=false;
for(let i=0;i<14;i++){await sleep(2000);captured=await p.evaluate(()=>{const s=document.querySelector('#camSheet');return s&&getComputedStyle(s).display!=='none'&&/Face analysis/.test(s.textContent)});if(captured)break;}
ok('quick scan auto-captures and shows face analysis',captured);
if(captured){const t=await p.evaluate(()=>document.querySelector('#camSheet').textContent);
ok('analysis has photographic-estimate disclaimer',/photographic estimates and cosmetic guidance/.test(t));
ok('analysis has jaw structure guide',/Jaw structure/.test(t));
const scans=await p.evaluate(()=>JSON.parse(localStorage.getItem('chisel:scans')||'[]').length);
ok('scan record saved locally',scans>=1,scans+' scans');
await p.screenshot({path:'/downloads/scan-analysis.png'});
await p.evaluate(()=>closeCam());await sleep(800);}
// deep scan
await p.evaluate(()=>document.querySelector('#openDeep').click());await sleep(1500);
let deep=false;for(let i=0;i<16;i++){await sleep(2000);deep=await p.evaluate(()=>{const s=document.querySelector('#camSheet');return s&&getComputedStyle(s).display!=='none'&&/Face analysis/.test(s.textContent)});if(deep)break;
const closed=await p.evaluate(()=>{const w=document.querySelector('#camwrap');return !w||getComputedStyle(w).display==='none'});if(closed&&!deep)break;}
ok('deep scan captures with longer hold',deep);
if(deep){ok('deep scan counted for badges',await p.evaluate(()=>JSON.parse(localStorage.getItem('chisel:deepCount')||'0'))>=1);await p.evaluate(()=>closeCam());await sleep(800);}
ok('all camera tracks stopped at end',await p.evaluate(()=>{const v=document.querySelector('#cam');return !v||!v.srcObject||v.srcObject.getTracks().every(t=>t.readyState==='ended')}));
ok('no page errors',errs.length===0,errs.join('|').slice(0,200));
await b.close();}
for(const r of out)console.log(r.join(' | '));
process.exit(out.some(r=>r[0]==='FAIL')?1:0);})();
