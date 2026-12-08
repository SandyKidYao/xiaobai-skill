// Headless check of a built rack page: script errors, every cabinet renders, panels open;
// on a diff page also the summary bar, every changed file marked in its cabinet, and the "only changes" switch.
// usage: node verify.mjs rack.html [screenshot.png]     (Node 22+, Chrome or Chromium installed; CHROME=/path overrides)
import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const page=path.resolve(process.argv[2]);const shot=process.argv[3];
const chrome=process.env.CHROME?(fs.existsSync(process.env.CHROME)?process.env.CHROME:null):['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/Applications/Chromium.app/Contents/MacOS/Chromium','/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'].find(p=>fs.existsSync(p));
if(!chrome){console.log(JSON.stringify({ok:false,skipped:process.env.CHROME?`CHROME=${process.env.CHROME} does not exist`:'no Chrome/Chromium found; set CHROME=/path',say:'未做无头自检,不要说已验证'}));process.exit(2)}
const port=9300+Math.floor(Math.random()*500),prof=fs.mkdtempSync(path.join(os.tmpdir(),'rack-verify-'));
const ch=spawn(chrome,['--headless=new','--disable-gpu',`--remote-debugging-port=${port}`,`--user-data-dir=${prof}`,'--window-size=1100,1400','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let tgt;
for(let i=0;i<75&&!tgt;i++){try{tgt=(await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(!tgt)await sleep(200)}
const ws=new WebSocket(tgt.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const pend=new Map(),errs=[];
ws.onmessage=m=>{const d=JSON.parse(m.data);if(pend.has(d.id)){pend.get(d.id)(d);pend.delete(d.id)}if(d.method==='Runtime.exceptionThrown'){const x=d.params.exceptionDetails;errs.push(`${x.exception?.description||x.text} @${x.lineNumber}:${x.columnNumber}`.slice(0,300))}};
const cmd=(method,params={})=>new Promise(r=>{const i=++id;pend.set(i,r);ws.send(JSON.stringify({id:i,method,params}))});
const ev=async e=>{const r=await cmd('Runtime.evaluate',{expression:e,returnByValue:true});if(r.result.exceptionDetails)errs.push(String(r.result.exceptionDetails.exception?.description||r.result.exceptionDetails.text).slice(0,300));return r.result.result?.value};
await cmd('Runtime.enable');await cmd('Page.navigate',{url:'file://'+page});await sleep(1500);
const o={root:await ev(`({devices:document.querySelectorAll('.dev').length,cables:document.querySelectorAll('.cb').length,reverse:document.querySelectorAll('.cb.rev').length})`)};
o.cabinets=await ev(`(()=>{const dirs=new Set();F.forEach(f=>{const p=f.p.split('/');for(let i=1;i<p.length;i++)dirs.add(p.slice(0,i).join('/'))});const bad=[];let n=0;
 for(const d of ['@world','.',...dirs]){try{nav(d);n++;if(!document.querySelectorAll('.dev').length)bad.push(d+' (empty)')}catch(e){bad.push(d+': '+e.message)}}nav('.');return {rendered:n,problems:bad.slice(0,10)}})()`);
const click=sel=>`(()=>{const el=${sel};if(!el)return 'missing';const b=el.getBoundingClientRect();el.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:b.left+3,clientY:b.top+3}));const d=document.getElementById('det');return d.style.display!=='none'&&d.innerText.trim()?'opened':'not opened'})()`;
await ev(`(()=>{const f=F.find(f=>f.st&&f.st!=='removed')||F.find(f=>f.st!=='removed')||F[0];nav(parentOf(f.p))})()`);
o.filePanel=await ev(click(`[...document.querySelectorAll('.dev')].find(d=>FSET.has(d.dataset.d))?.querySelector('.box')`));
o.portPanel=await ev(click(`document.querySelector('.dev .pt')`));
o.cablePanel=await ev(click(`document.querySelector('.hit')`));
o.sourceLink=await ev(`document.querySelector('#det a.src')?.getAttribute('href')||null`);
o.diff=await ev(`(()=>{if(!DIFF)return null;const d=document.getElementById('dsum');const r={summaryBar:d.style.display==='block'&&d.innerText.trim().length>0};
 const bad=[];const ch=F.filter(f=>f.st).slice(0,60);
 for(const f of ch){nav(parentOf(f.p));const el=document.querySelector('.dev[data-d="'+CSS.escape(f.p)+'"]');if(!el||!el.classList.contains('st-'+f.st))bad.push(f.p+' ('+f.st+')')}
 r.changedFilesMarked=ch.length-bad.length+'/'+ch.length;r.unmarked=bad.slice(0,10);
 nav('.');const on=document.querySelectorAll('.dev').length;const cb=document.getElementById('only');cb.click();const off=document.querySelectorAll('.dev').length;cb.click();
 r.onlySwitch={on,off,works:off>=on&&off===V.all};return r})()`);
if(shot){await ev(`nav('.')`);const m=await ev(`({w:document.documentElement.scrollWidth,h:Math.min(document.documentElement.scrollHeight,3000)})`);
 const s=await cmd('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:m.w,height:m.h,scale:1}});fs.writeFileSync(shot,Buffer.from(s.result.data,'base64'));o.screenshot=path.resolve(shot)}
o.errors=errs;o.ok=!errs.length&&!o.cabinets.problems.length&&o.filePanel==='opened'&&(!o.diff||(o.diff.summaryBar&&!o.diff.unmarked.length&&o.diff.onlySwitch.works));
console.log(JSON.stringify(o,null,1));ws.close();ch.kill();try{fs.rmSync(prof,{recursive:true,force:true})}catch{}
