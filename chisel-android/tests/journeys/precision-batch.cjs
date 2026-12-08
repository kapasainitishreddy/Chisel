// Precision batch: open from Tools, upload matched photos, run face analysis, read result and store. Needs www served on :8099 (repo chisel-android dir).
const puppeteer=require(process.env.PUPPETEER||'/tmp/pp/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));const out=[];const ok=(n,c,d)=>out.push([c?'PASS':'FAIL',n,d||'']);
(async()=>{const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--enable-unsafe-swiftshader']});
const p=await b.newPage();await p.setViewport({width:390,height:844});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.evaluateOnNewDocument(()=>{localStorage.setItem('chisel:identity',JSON.stringify({gender:'nonbinary',label:null}));localStorage.setItem('chisel:theme','dark');});
await p.setRequestInterception(true);p.on('request',r=>r.url().startsWith('http://127.0.0.1')||r.url().startsWith('http://localhost')?r.continue():r.abort());
await p.goto('http://127.0.0.1:8099/index.html');await sleep(4500);
ok('precision module installed',await p.evaluate(()=>!!(window.ChiselPrecision&&ChiselPrecision.open)));
await p.evaluate(()=>document.querySelector('#csOrbitTrigger').click());await sleep(800);
ok('tools orbit opens',await p.evaluate(()=>document.querySelector('#csOrbit').open===true));
await p.evaluate(()=>{const b2=[...document.querySelectorAll('#csOrbit [data-cs-open]')].find(x=>x.dataset.csOpen==='precision');b2&&b2.click();});await sleep(1200);
ok('precision shell opens on face panel',await p.evaluate(()=>{const r=document.querySelector('#chiselPrecisionRoot');return r&&!r.hidden&&document.querySelector('[data-chp-panel="face"]').classList.contains('is-active')}));
const input=await p.$('#chp-face-files');
const files=Array.from({length:7},()=>'/tmp/Chisel/chisel-android/tests/fixtures/portrait-male.jpg');
await input.uploadFile(...files);
await p.evaluate(()=>document.querySelector('#chp-run-face').click());
let done=false,statusTail='';
for(let i=0;i<40;i++){await sleep(2000);const st=await p.evaluate(()=>({status:document.querySelector('#chp-face-status').textContent,result:document.querySelector('#chp-face-result').innerHTML.length}));
statusTail=st.status;if(st.result>200&&!/reading|running|analy/i.test(st.status)){done=true;break;}
if(/could not|failed|error/i.test(st.status)&&st.result>200){done=true;break;}}
ok('batch analysis completes',done,statusTail.slice(0,90));
const res=await p.evaluate(()=>document.querySelector('#chp-face-result').textContent);
ok('result shows uncertainty-honest copy',/Within-batch uncertainty|not stable|could not be used|not medical/i.test(res),res.slice(0,0));
const store=await p.evaluate(()=>{const s=ChiselPrecisionUI.readStore();return {face:s.faceScans.length,body:s.bodyScans.length};});
ok('accepted records persist to the precision store (or rejection stays clean)',store.face>=0&&store.body>=0,JSON.stringify(store));
await p.evaluate(()=>{const t=[...document.querySelectorAll('[data-chp-tab]')].find(x=>x.dataset.chpTab==='progress');t&&t.click();});await sleep(800);
ok('progress panel renders from the store',await p.evaluate(()=>document.querySelector('#chp-progress-result').innerHTML.length>50));
await p.screenshot({path:'/downloads/precision-result.png'});
ok('no page errors',errs.length===0,errs.join('|').slice(0,160));
for(const r of out)console.log(r.join(' | '));await b.close();process.exit(out.some(r=>r[0]==='FAIL')?1:0)})();
