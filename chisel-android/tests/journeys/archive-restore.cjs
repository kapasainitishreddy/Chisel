// Encrypted backup and restore through the real Settings dialog. Needs www on :8099.
const fs=require('fs');const puppeteer=require(process.env.PUPPETEER||'/tmp/pp/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));const out=[];const ok=(n,c,d)=>out.push([c?'PASS':'FAIL',n,d||'']);
(async()=>{const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const p=await b.newPage();await p.setViewport({width:390,height:844});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await p.setRequestInterception(true);p.on('request',r=>r.url().startsWith('http://localhost')||r.url().startsWith('data:')||r.url().startsWith('blob:')?r.continue():r.abort());
await p.evaluateOnNewDocument(()=>{if(!localStorage.getItem('__seeded')){localStorage.setItem('__seeded','1');localStorage.setItem('chisel:identity',JSON.stringify({gender:'nonbinary',label:null}));
localStorage.setItem('chisel:scans',JSON.stringify([{t:1700000000000,ts:1700000000000,shape:'oval',undertone:'warm',ita:34,skin:72,redLevel:20,oilPct:30,blemish:5,teeth:80}]));
localStorage.setItem('chisel:streak',JSON.stringify({count:7,last:'2026-12-07',freezes:1}));}
window.__blob=null;const c=URL.createObjectURL;URL.createObjectURL=function(b){if(b&&b.type&&/json/.test(b.type)){b.text().then(t=>window.__blob=t);}return c.call(URL,b);};});
await p.goto('http://localhost:8099/index.html');await sleep(3500);
const pass='correct horse battery staple';
const open=async()=>{await p.evaluate(()=>document.querySelector('#chiselPrivateToolsSettings').click());await sleep(700);};
await open();
await p.evaluate(()=>{document.querySelector('#chiselArchivePassword').value='short';document.querySelector('#chiselArchiveSave').click()});await sleep(800);
ok('backup: short passphrase is refused',/at least 12/.test(await p.evaluate(()=>document.querySelector('#chiselArchiveStatus').textContent)));
await p.evaluate(p=>{document.querySelector('#chiselArchivePassword').value=p;document.querySelector('#chiselArchiveSave').click()},pass);await sleep(2500);
const blob=await p.evaluate(()=>window.__blob);
ok('backup: encrypted file produced and does not contain plain data',!!blob&&!/oval|warm/.test(blob),blob?String(blob.length)+' bytes':'none');
if(blob)fs.writeFileSync('/tmp/backup.json',blob);
// change data, then restore
await p.evaluate(()=>{localStorage.setItem('chisel:streak',JSON.stringify({count:1,last:'2026-12-08',freezes:0}));localStorage.setItem('chisel:scans','[]');});
await p.evaluate(()=>{const f=document.querySelector('#chiselArchiveFile');f.removeAttribute('hidden');});
const input=await p.$('#chiselArchiveFile');await input.uploadFile('/tmp/backup.json');
await p.evaluate(()=>{document.querySelector('#chiselArchivePassword').value='wrong wrong wrong wrong';document.querySelector('#chiselArchiveOpen').click()});await sleep(2500);
const bad=await p.evaluate(()=>document.querySelector('#chiselArchiveStatus').textContent);
ok('restore: wrong passphrase is refused and changes nothing',!/Unlocked/.test(bad)&&JSON.parse(await p.evaluate(()=>localStorage.getItem('chisel:streak'))).count===1,bad.slice(0,80));
await p.evaluate(p=>{document.querySelector('#chiselArchivePassword').value=p;document.querySelector('#chiselArchiveOpen').click()},pass);await sleep(3000);
ok('restore: correct passphrase unlocks',/Unlocked/.test(await p.evaluate(()=>document.querySelector('#chiselArchiveStatus').textContent)));
await p.evaluate(()=>document.querySelector('#chiselArchiveRestore').click());await sleep(2500);
const st=await p.evaluate(()=>({streak:JSON.parse(localStorage.getItem('chisel:streak')),scans:JSON.parse(localStorage.getItem('chisel:scans')),status:document.querySelector('#chiselArchiveStatus').textContent}));
ok('restore: streak and scans are back',st.streak.count===7&&st.scans.length===1,JSON.stringify(st.streak)+' scans '+st.scans.length+' | '+st.status.slice(0,90));
ok('no page errors',errs.length===0,errs.join('|'));
for(const r of out)console.log(r.join(' | '));await b.close();process.exit(out.some(r=>r[0]==='FAIL')?1:0)})();
