// Headless journeys for Partial features. Run: node tests/journeys/partial-features.cjs (serves www on :8099 first).
const path=require('path');const pp=process.env.PUPPETEER||'/tmp/pp/node_modules/puppeteer-core';const puppeteer=require(pp);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const res=[];const ok=(n,c,d)=>{res.push([c?'PASS':'FAIL',n,d||'']);};
(async()=>{const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
async function page(pre){const p=await b.newPage();await p.setViewport({width:390,height:844});p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
await p.evaluateOnNewDocument(pre||(()=>{}));await p.evaluateOnNewDocument(()=>localStorage.setItem('chisel:identity',JSON.stringify({gender:'nonbinary',label:null})));
await p.setRequestInterception(true);p.on('request',r=>r.url().startsWith('http://localhost')?r.continue():r.abort());
await p.goto('http://localhost:8099/index.html');await sleep(3500);return p;}
const tab=async(p,t)=>{await p.evaluate(t=>{const a=document.querySelector('nav.tabs a[href="#'+t+'"]');a&&a.click()},t);await sleep(600);};
// 1 reminders with mocked Capacitor plugin
{const p=await page(()=>{window.__ln=[];window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',Plugins:{LocalNotifications:{requestPermissions:async()=>({display:'granted'}),cancel:async x=>{window.__ln.push(['cancel',x])},schedule:async x=>{window.__ln.push(['schedule',x])}}}};});
await tab(p,'groom');
await p.evaluate(()=>{document.querySelector('#remTime').value='07:30';document.querySelector('#remTime').dispatchEvent(new Event('change'));});await sleep(300);
await p.evaluate(()=>document.querySelector('#remDaily').click());await sleep(500);
await p.evaluate(()=>document.querySelector('#remWeekly').click());await sleep(500);
const ln=await p.evaluate(()=>window.__ln);const sched=ln.filter(x=>x[0]==='schedule').pop();
const items=sched?sched[1].notifications:[];
ok('reminders: daily + weekly scheduled at chosen time',items.length===2&&items.every(i=>i.schedule.on.hour===7&&i.schedule.on.minute===30),JSON.stringify(items.map(i=>[i.id,i.schedule.on])));
ok('reminders: weekly fires on a weekday and repeats',!!items.find(i=>i.id===102&&i.schedule.repeats&&i.schedule.on.weekday===1));
await p.evaluate(()=>document.querySelector('#remDaily').click());await sleep(500);
const s2=(await p.evaluate(()=>window.__ln)).filter(x=>x[0]==='schedule').pop()[1].notifications;
ok('reminders: turning daily off leaves only weekly',s2.length===1&&s2[0].id===102);
ok('reminders: note text',/Reminders on/.test(await p.evaluate(()=>document.querySelector('#remNote').textContent)));
ok('reminders: no page errors',p.errs.length===0,p.errs.join('|'));await p.close();}
// 2 meditation
{const p=await page();await tab(p,'meditate');
const before=await p.evaluate(()=>document.querySelector('#timer').textContent);
await p.evaluate(()=>document.querySelector('[data-dur="180"]').click());await sleep(300);
const t3=await p.evaluate(()=>document.querySelector('#timer').textContent);
ok('meditation: duration chip sets timer',before==='10:00'&&t3==='3:00',before+'->'+t3);
await p.evaluate(()=>document.querySelector('#medStart').click());await sleep(2600);
const run=await p.evaluate(()=>document.querySelector('#timer').textContent);
ok('meditation: timer counts down',run!=='3:00',run);
await p.evaluate(()=>document.querySelector('#medStop').click());await sleep(500);
const stopped=await p.evaluate(()=>document.querySelector('#timer').textContent);await sleep(1500);
const after=await p.evaluate(()=>document.querySelector('#timer').textContent);
ok('meditation: stop halts the timer',stopped===after,stopped+'/'+after);
ok('meditation: no page errors',p.errs.length===0,p.errs.join('|'));await p.close();}
// 3 affirmations filter chips
{const p=await page();await tab(p,'affirm');
const info=await p.evaluate(()=>{const chips=[...document.querySelectorAll('[data-screen="affirm"] .chip')].map(c=>c.textContent.trim());return chips});
ok('affirmations: category chips present',info.length>=5,info.join(','));
await p.evaluate(()=>{const c=[...document.querySelectorAll('[data-screen="affirm"] .chip')].find(x=>/Skin/.test(x.textContent));c&&c.click()});await sleep(300);
const on=await p.evaluate(()=>[...document.querySelectorAll('[data-screen="affirm"] .chip.on')].map(c=>c.textContent.trim()));
ok('affirmations: selecting a chip marks only it on',on.length===1&&/Skin/.test(on[0]),on.join(','));
ok('affirmations: no page errors',p.errs.length===0,p.errs.join('|'));await p.close();}
// 4 routine programs
{const p=await page();await tab(p,'groom');
const n=await p.evaluate(()=>document.querySelectorAll('#programs > *').length);
ok('programs: 30/60/90 day cards render',n>=1,String(n));
ok('programs: no page errors',p.errs.length===0,p.errs.join('|'));await p.close();}
for(const r of res)console.log(r.join(' | '));await b.close();process.exit(res.some(r=>r[0]==='FAIL')?1:0)})();
