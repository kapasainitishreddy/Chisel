// Hydration logging, milestones/badges and the progress summary dialog. No camera. Needs www on :8099.
const puppeteer=require(process.env.PUPPETEER||'/tmp/pp/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));const out=[];const ok=(n,c,d)=>out.push([c?'PASS':'FAIL',n,d||'']);
(async()=>{const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const p=await b.newPage();await p.setViewport({width:390,height:844});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.evaluateOnNewDocument(()=>{if(!localStorage.getItem('__s')){localStorage.setItem('__s','1');
localStorage.setItem('chisel:identity',JSON.stringify({gender:'nonbinary',label:null}));
localStorage.setItem('chisel:theme','dark');
localStorage.setItem('chisel:scans',JSON.stringify([{t:1700000000000,ts:1700000000000,shape:'oval',undertone:'warm',ita:34,skin:72,redLevel:20,oilPct:30,blemish:5,teeth:80},{t:1700050000000,ts:1700050000000,shape:'oval',undertone:'warm',ita:33,skin:74,redLevel:18,oilPct:28,blemish:4,teeth:81}]));
localStorage.setItem('chisel:streak',JSON.stringify({count:7,last:'2026-12-07',freezes:1}));
localStorage.setItem('chisel:photos',JSON.stringify([{t:1700000000000,url:'data:image/jpeg;base64,x'},{t:1700050000000,url:'data:image/jpeg;base64,y'}]));
localStorage.setItem('chisel:deepCount','1');}});
await p.setRequestInterception(true);p.on('request',r=>r.url().startsWith('http://localhost')?r.continue():r.abort());
await p.goto('http://localhost:8099/index.html');await sleep(3500);
const screen=await p.evaluate(()=>{const m=document.querySelector('#milestones');const s=m&&m.closest('[data-screen]');return s?s.dataset.screen:null});
ok('milestones live on a reachable screen',!!screen,screen||'none');
if(screen){await p.evaluate(sc=>go(sc),screen);await sleep(1200);}
const badges=await p.evaluate(()=>[...document.querySelectorAll('#milestones > *')].map(c=>({name:c.querySelector('div:nth-child(2)')?.textContent||'',on:/Unlocked/.test(c.textContent)})));
ok('six milestone cards render',badges.length===6,badges.map(x=>x.name).join(','));
ok('earned badges unlocked: first scan, 7-day streak, photos, deep',badges.filter(x=>x.on).length===4,badges.filter(x=>x.on).map(x=>x.name).join(','));
// hydration
await p.evaluate(()=>{const w=document.querySelector('#waterL');w.value='2.5';w.dispatchEvent(new Event('change',{bubbles:true}));});await sleep(400);
await p.evaluate(()=>{const chips=[...document.querySelectorAll('#sodiumSeg .chip')];(chips[1]||chips[0]).click();});await sleep(400);
const hyd=await p.evaluate(()=>{const m=JSON.parse(localStorage.getItem('chisel:hydration')||'{}');return m[new Date().toDateString()]||{}});
ok('water and salt persist to local storage',hyd.water===2.5&&!!hyd.salt,JSON.stringify(hyd));
await p.reload({waitUntil:'domcontentloaded'});await sleep(3500);
if(screen){await p.evaluate(sc=>go(sc),screen);await sleep(1200);}
const restored=await p.evaluate(()=>({water:document.querySelector('#waterL').value,salt:!!document.querySelector('#sodiumSeg .chip.on')}));
ok('hydration inputs restore after reload',restored.water==='2.5'&&restored.salt===true,JSON.stringify(restored));
// progress summary dialog
await p.evaluate(()=>document.querySelector('#chiselPrivateToolsSettings').click());await sleep(900);
const summary=await p.evaluate(()=>document.querySelector('#chiselProgressSummary').textContent.trim());
ok('progress summary dialog renders a report',summary.length>10,summary.slice(0,80));
await p.screenshot({path:'/downloads/progress-screen.png'});
ok('no page errors',errs.length===0,errs.join('|').slice(0,160));
for(const r of out)console.log(r.join(' | '));await b.close();process.exit(out.some(r=>r[0]==='FAIL')?1:0)})();
