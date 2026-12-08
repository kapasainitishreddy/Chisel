// Makeup try-on and coach with a fake webcam. Needs www on :8099.
const puppeteer=require(process.env.PUPPETEER||'/tmp/pp/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));const out=[];const ok=(n,c,d)=>out.push([c?'PASS':'FAIL',n,d||'']);
(async()=>{const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-video-capture=/tmp/face2.y4m','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage();await p.setViewport({width:390,height:844});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.evaluateOnNewDocument(()=>{localStorage.setItem('chisel:identity',JSON.stringify({gender:'nonbinary',label:null}));localStorage.setItem('chisel:theme','dark');});
await p.setRequestInterception(true);p.on('request',r=>r.url().startsWith('http://localhost')?r.continue():r.abort());
await p.goto('http://localhost:8099/index.html');await sleep(3500);
// makeup try-on
await p.evaluate(()=>document.querySelector('#openMakeupTry').click());await sleep(1500);
await p.evaluate(()=>{const b2=document.querySelector('#camConsentOk');if(b2&&getComputedStyle(document.querySelector('#camConsent')).display!=='none')b2.click()});await sleep(3000);
const bar=await p.evaluate(()=>{const s=document.querySelector('#styleBar');return {shown:s&&getComputedStyle(s).display!=='none',chips:[...document.querySelectorAll('#makeupChips .chip, #makeupChips button')].map(c=>c.textContent.trim()).slice(0,8)};});
ok('makeup try-on opens the style bar with looks',bar.shown&&bar.chips.length>=3,bar.chips.join(','));
ok('a makeup look is preselected',await p.evaluate(()=>{const on=document.querySelector('#makeupChips .on, #makeupChips [aria-pressed="true"]');return !!on;}));
await p.screenshot({path:'/downloads/makeup-tryon.png'});
await p.evaluate(()=>stopCameraForUI&&stopCameraForUI());await sleep(1200);
// makeup coach
await p.evaluate(()=>startCoach());await sleep(2500);
ok('coach opens with live guidance',await p.evaluate(()=>/CHECKING YOUR LOOK|LOADING|HOLD/i.test(document.querySelector('#scanGuide').textContent)));
let coached=false;for(let i=0;i<14;i++){await sleep(2000);coached=await p.evaluate(()=>{const s=document.querySelector('#camSheet');return s&&getComputedStyle(s).display!=='none'&&/look|makeup/i.test(s.textContent)});if(coached)break;}
ok('coach produces a look read sheet',coached);
if(coached){const t=await p.evaluate(()=>document.querySelector('#camSheet').textContent);
ok('coach copy stays cosmetic, not clinical',!/diagnos|treat|cure/i.test(t));
await p.screenshot({path:'/downloads/makeup-coach.png'});
await p.evaluate(()=>closeCam());await sleep(600);}
await p.evaluate(()=>stopCameraForUI&&stopCameraForUI());await sleep(600);
ok('camera tracks stopped at end',await p.evaluate(()=>{const v=document.querySelector('#cam');return !v||!v.srcObject||v.srcObject.getTracks().every(t=>t.readyState==='ended')}));
ok('no page errors',errs.length===0,errs.join('|').slice(0,160));
for(const r of out)console.log(r.join(' | '));await b.close();process.exit(out.some(r=>r[0]==='FAIL')?1:0)})();
