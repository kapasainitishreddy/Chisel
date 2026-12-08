// AR trainer (face + neck coach) with a fake webcam. Needs www on :8099.
const puppeteer=require(process.env.PUPPETEER||'/tmp/pp/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));const out=[];const ok=(n,c,d)=>out.push([c?'PASS':'FAIL',n,d||'']);
(async()=>{const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-video-capture=/tmp/face2.y4m','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage();await p.setViewport({width:390,height:844});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.evaluateOnNewDocument(()=>{localStorage.setItem('chisel:identity',JSON.stringify({gender:'nonbinary',label:null}));localStorage.setItem('chisel:theme','dark');});
await p.setRequestInterception(true);p.on('request',r=>r.url().startsWith('http://localhost')?r.continue():r.abort());
await p.goto('http://localhost:8099/index.html');await p.waitForSelector('#openTrain',{timeout:20000});await sleep(2500);
// session picker
await p.evaluate(()=>document.querySelector('#openTrain').click());await sleep(800);
const picker=await p.evaluate(()=>{const m=document.querySelector('#arCoachModal');return {on:m.classList.contains('on'),sessions:[...m.querySelectorAll('[data-ar-session]')].map(b=>b.dataset.arSession),safety:m.textContent.includes('does not reshape adult facial bones')};});
ok('AR coach picker opens with sessions',picker.on&&picker.sessions.length>=3,picker.sessions.join(','));
ok('safety copy is honest about limits',picker.safety);
const neck=await p.evaluate(()=>{const A=window.ChiselARCoach;return Object.values(A.SESSIONS).filter(s=>s.exerciseIds.some(id=>{const e=A.exerciseById(id);return e&&e.kind==='neck';})).length;});
const neckMoves=await p.evaluate(()=>{const A=window.ChiselARCoach;return A.SESSIONS['neck-mobility'].exerciseIds.filter(id=>A.exerciseById(id).kind==='neck').length;});
ok('dedicated neck-mobility session has camera-verified neck exercises',neck>=1&&neckMoves===4,'sessions with neck work: '+neck+', neck-verified moves in neck-mobility: '+neckMoves);
// start jaw session
await p.evaluate(()=>document.querySelector('[data-ar-session="jaw-chin"]').click());await sleep(1200);
await p.evaluate(()=>document.querySelector('#cpsStartSession').click());await sleep(1200);
await p.evaluate(()=>{const b3=document.querySelector('#ctv2StartRoutine');if(b3)b3.click()});await sleep(1500);
await p.evaluate(()=>{const b2=document.querySelector('#camConsentOk');if(b2&&getComputedStyle(document.querySelector('#camConsent')).display!=='none')b2.click()});
let hud=false,tracked=false;for(let i=0;i<12;i++){await sleep(2000);
const s=await p.evaluate(()=>{const h=document.querySelector('#arCoachHud');return {hud:h&&!h.hidden,track:window._arTrack,ex:document.querySelector('#arCoachExercise').textContent,rep:document.querySelector('#arCoachRep').textContent,video:!!(document.querySelector('#cam')&&document.querySelector('#cam').srcObject)};});
if(s.hud)hud=true;if(s.track==='ok')tracked=true;
if(hud&&tracked&&s.video){ok('HUD shows exercise and rep',s.ex.length>0&&/of/.test(s.rep),s.ex+' | '+s.rep);break;}
if(i===11)ok('HUD shows exercise and rep',false,JSON.stringify(s));}
ok('HUD becomes visible in train mode',hud);
ok('MediaPipe tracks the fake face during training',tracked);
const drawn=await p.evaluate(()=>{const c=document.querySelector('#overlay');if(!c||!c.width)return false;const x=c.getContext('2d');const d=x.getImageData(0,0,c.width,c.height).data;for(let i=3;i<d.length;i+=400)if(d[i]>0)return true;return false;});
ok('landmark overlay canvas is drawn',drawn);
await p.screenshot({path:'/downloads/trainer-ar.png'});
// skip advances
const before=await p.evaluate(()=>document.querySelector('#arCoachRep').textContent);
await p.evaluate(()=>window.skipARCoachExercise());await sleep(1500);
const after=await p.evaluate(()=>document.querySelector('#arCoachRep').textContent);
ok('skip advances the exercise',before!==after,before+' -> '+after);
// stop
await p.evaluate(()=>document.querySelector('#arCoachStop').click());await sleep(1200);
ok('stop hides HUD and ends camera tracks',await p.evaluate(()=>{const h=document.querySelector('#arCoachHud');const v=document.querySelector('#cam');return (h.hidden||getComputedStyle(h).display==='none')&&(!v||!v.srcObject||v.srcObject.getTracks().every(t=>t.readyState==='ended'))}));
ok('no page errors',errs.length===0,errs.join('|').slice(0,160));
for(const r of out)console.log(r.join(' | '));await b.close();process.exit(out.some(r=>r[0]==='FAIL')?1:0)})();
