// Share/export sheet and streak journeys. Needs www on :8099.
const fs=require('fs');const puppeteer=require(process.env.PUPPETEER||'/tmp/pp/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));const out=[];const ok=(n,c,d)=>out.push([c?'PASS':'FAIL',n,d||'']);
(async()=>{const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const p=await b.newPage();await p.setViewport({width:390,height:844});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.setRequestInterception(true);p.on('request',r=>r.url().startsWith('http://localhost')||r.url().startsWith('data:')?r.continue():r.abort());
await p.evaluateOnNewDocument(()=>{localStorage.setItem('chisel:identity',JSON.stringify({gender:'nonbinary',label:null}));
localStorage.setItem('chisel:scans',JSON.stringify([{ts:Date.now(),shape:'oval',undertone:'warm',ita:34,skin:72,redLevel:20,oilPct:30,blemish:5,teeth:80}]));
window.__sheet=null;const tb=HTMLCanvasElement.prototype.toBlob;HTMLCanvasElement.prototype.toBlob=function(cb,t){if(this.width===1080&&this.height===1350)window.__sheet=this.toDataURL('image/png');return tb.call(this,cb,t);};});
await p.goto('http://localhost:8099/index.html');await sleep(3500);
// streak
const s0=await p.evaluate(()=>document.querySelector('#streakNum').textContent);
await p.evaluate(()=>document.querySelector('#newAffirm').click());await sleep(500);
const s1=await p.evaluate(()=>document.querySelector('#streakNum').textContent);
ok('streak: starts at 0 and a session day makes it 1',s0==='0'&&s1==='1',s0+'->'+s1);
await p.evaluate(()=>document.querySelector('#newAffirm').click());await sleep(300);
const s2=await p.evaluate(()=>document.querySelector('#streakNum').textContent);
ok('streak: second action the same day does not double count',s2==='1',s2);
// export
await p.evaluate(()=>{const a=document.querySelector('nav.tabs a[href="#analyze"]');a&&a.click()});await sleep(500);
const opened=await p.evaluate(()=>{const b=document.querySelector('#openExport');if(!b)return false;b.click();return document.querySelector('#exportModal').classList.contains('on')&&document.querySelector('#exportBody').innerText});
ok('export: sheet opens with rows from the last scan',!!opened&&/Face shape/.test(opened)&&/Undertone/.test(opened),String(opened).replace(/\n/g,' ').slice(0,100));
await p.evaluate(()=>document.querySelector('#exportShare').click());await sleep(2500);
const img=await p.evaluate(()=>window.__sheet);
ok('share card: canvas built at 1080x1350',!!img);
if(img){fs.writeFileSync('/downloads/share-card.png',Buffer.from(img.split(',')[1],'base64'));}
ok('no page errors',errs.length===0,errs.join('|'));
for(const r of out)console.log(r.join(' | '));await b.close();process.exit(out.some(r=>r[0]==='FAIL')?1:0)})();
