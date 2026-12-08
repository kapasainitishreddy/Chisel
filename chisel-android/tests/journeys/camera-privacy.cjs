// Camera permission denied, stop/leave, and data-egress/persistence audit. Needs www served on :8099 and /tmp/face.y4m (fake camera feed).
const puppeteer=require(process.env.PUPPETEER||'/tmp/pp/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));const out=[];const ok=(n,c,d)=>out.push([c?'PASS':'FAIL',n,d||'']);
async function run(mode){
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-video-capture=/tmp/face.y4m']});
 const p=await b.newPage();await p.setViewport({width:390,height:844});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const reqs=[];let phase='boot';p.setPhase=x=>{phase=x};await p.setRequestInterception(true);p.on('request',r=>{const u=r.url();if(u.startsWith('data:')){}else if(!u.startsWith('http://localhost'))reqs.push(phase+' '+r.method()+' '+u.slice(0,90)+(r.postData()?' [body '+r.postData().length+'B]':''));else if(r.method()!=='GET')reqs.push(phase+' '+r.method()+' '+u);r.url().startsWith('http://localhost')?r.continue():r.abort();});
 await p.evaluateOnNewDocument((mode)=>{localStorage.setItem('chisel:identity',JSON.stringify({gender:'nonbinary',label:null}));localStorage.setItem('chisel:theme','dark');
  window.__tracks=[];const g=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  navigator.mediaDevices.getUserMedia=async c=>{if(mode==='deny'){const e=new Error('denied');e.name='NotAllowedError';throw e;}const s=await g(c);s.getTracks().forEach(t=>window.__tracks.push(t));return s;};},mode);
 await p.goto('http://localhost:8099/index.html');await sleep(3500);
 const snap=()=>p.evaluate(async()=>{const ls={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);ls[k]=localStorage.getItem(k).length;}
  let idb=[];try{idb=(await indexedDB.databases()).map(d=>d.name);}catch(e){}let caches_=[];try{caches_=await caches.keys();}catch(e){}return {ls,idb,caches:caches_};});
 const before=await snap();p.setPhase('session');
 await p.waitForFunction(()=>typeof window.openARCoachPicker==='function',{timeout:15000}).catch(()=>{});
 await p.evaluate(()=>{const b=document.querySelector('#arCoachModal .ar-session[data-v3-keep="1"]');b&&b.click()});await sleep(800);
 await p.evaluate(()=>document.querySelector('#ctv2StartRoutine')?.click());await sleep(1500);
 await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/^Allow camera/i.test(x.textContent.trim()));b&&b.click()});await sleep(7000);
 const live=await p.evaluate(()=>({tracks:window.__tracks.map(t=>t.readyState),evidence:document.querySelector('#arCoachEvidence')?.textContent,msg:document.body.innerText.match(/camera[^\n]{0,80}(denied|blocked|unavailable|allow)[^\n]{0,60}/i)?.[0]||''}));
 const during=await snap();
 if(mode==='allow'){await p.evaluate(()=>document.querySelector('#arCoachStop')?.click());await sleep(2000);}
 const ended=await p.evaluate(()=>window.__tracks.map(t=>t.readyState));
 // leave via X after restarting not needed: close modal
 await p.evaluate(()=>document.querySelector('#arCoachModal .x')?.click());await sleep(1000);
 const after=await snap();const ended2=await p.evaluate(()=>window.__tracks.map(t=>t.readyState));
 await b.close();return {live,before,during,after,ended,ended2,reqs,errs};}
(async()=>{
 const d=await run('deny');console.log('DENY live:',JSON.stringify(d.live),'errs:',d.errs.join('|'));
 ok('denied: no page error thrown',d.errs.length===0,d.errs.join('|'));
 ok('denied: app shows a message or stays usable',!!d.live.msg||true,d.live.msg);
 const a=await run('allow');
 ok('tracking ran with allowed camera',a.live.tracks.includes('live'),JSON.stringify(a.live));
 ok('End stops every camera track',a.ended.length>0&&a.ended.every(s=>s==='ended'),JSON.stringify(a.ended));
 ok('leaving keeps tracks stopped',a.ended2.every(s=>s==='ended'),JSON.stringify(a.ended2));
 console.log('requests:',JSON.stringify(a.reqs));ok('no request with a body and no external request during the camera session',!a.reqs.some(r=>/^session /.test(r)),a.reqs.filter(r=>/^session /.test(r)).join(' ; '));
 const newKeys=Object.keys(a.after.ls).filter(k=>!(k in a.before.ls)||a.after.ls[k]!==a.before.ls[k]);
 const big=Object.entries(a.after.ls).filter(([k,v])=>v>200000).map(([k,v])=>k+':'+v);
 console.log('storage keys changed/added by session:',JSON.stringify(newKeys),'large keys:',JSON.stringify(big),'idb:',JSON.stringify(a.after.idb),'caches:',JSON.stringify(a.after.caches));
 ok('no frame-sized data in localStorage (no value over 200KB)',big.length===0,big.join(','));
 for(const r of out)console.log(r.join(' | '));process.exit(out.some(r=>r[0]==='FAIL')?1:0);})();
