import {chromium,webkit} from 'playwright';
import {createServer} from 'node:http';
import {readFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import assert from 'node:assert/strict';
// Strip only the audited 0.1.5 and 0.4.0 registry and import-query changes when comparing older release snapshots.
const beforeBrand=(f,s)=>f==='tipcore-entry.mjs'?s.replace('./tipcore-panel.mjs?v=core040','./tipcore-panel.mjs?v=brand015').replace('./tipcore-panel.mjs?v=brand015','./tipcore-panel.mjs'):f==='tipcore-panel.mjs'?s.replace('TIPCore 0.4.0 / Registry 2.0.0','TIPCore 0.1.5 / Registry 1.2.0').replaceAll('vendor/tipcore-0.4.0/registry/','vendor/tipcore-0.1.5/registry/').replace('vendor/tipcore-clubhouse-0.2.0/menu.mjs','vendor/tipcore-clubhouse-0.1.0/menu.mjs').replace('panel.dataset.tipcore="0.4.0"','panel.dataset.tipcore="0.1.5"').replace('TIPCore 0.1.5 / Registry 1.2.0','TIPCore 0.1.3 / Registry 1.1.0').replaceAll('vendor/tipcore-0.1.5/registry/','vendor/tipcore-0.1.3/registry/').replace('panel.dataset.tipcore="0.1.5"','panel.dataset.tipcore="0.1.3"'):s;
const baseline='40338368ddc4b193b900f40e94eb314cb3899ccd';
const original=f=>execFileSync('git',['show',baseline+':'+f],{encoding:'utf8'});
const html=readFileSync('index.html','utf8');
const engine=s=>[...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
assert.equal(engine(html),engine(original('index.html')),'Engine unchanged from Phase 2A');
for(const f of ['tip9_data.js','coach-handoff.js','vendor/tipcore-0.1.4/design/focus.css','tipcore-panel.mjs'])assert.equal(beforeBrand(f,readFileSync(f,'utf8')),original(f),f+' unchanged except exact brand registry pin');
const MIME={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.png':'image/png','.ico':'image/x-icon','.json':'application/json'};
const server=createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost').pathname;const f=u==='/'?'index.html':u.slice(1);res.setHeader('content-type',MIME[path.extname(f)]||'application/octet-stream');res.end(readFileSync(f));}catch{res.writeHead(404);res.end('Not found');}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port+'/';
const STORE='tip9StateV2',LAST='tip9PracticeExperienceV1';
const click=(p,s)=>p.locator(s).click();
const text=(p,s)=>p.locator(s).innerText();
const read=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k);
const visible=async(p,s)=>assert.ok(await p.locator(s).isVisible(),s);
const errors=[];
const watch=p=>{p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});p.on('requestfailed',r=>errors.push(r.url()+' '+r.failure()?.errorText));};
const fit=async(p,label)=>{
 const result=await p.evaluate(()=>{
  const visible=e=>!!e.getClientRects().length;
  return {overflow:document.documentElement.scrollWidth>innerWidth,clipped:[...document.querySelectorAll('button,.tip-card')].filter(visible).filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.id||e.innerText),small:[...document.querySelectorAll('button')].filter(visible).filter(e=>{let r=e.getBoundingClientRect();return r.height<47||r.width<47||r.left< -1||r.right>innerWidth+1}).map(e=>e.id||e.innerText)};
 });
 assert.deepEqual(result,{overflow:false,clipped:[],small:[]},label);
};
const viewports=[[320,568],[375,667],[390,844],[430,932],[768,1024],[1363,936],[390,600],[667,375]];
const expected={range:'Driving Range',bay:'Indoor Bay / Simulator',green:'Putting Green',short:'Short Game Area',noball:'No Ball Practice'};
mkdirSync('test-artifacts',{recursive:true});
let browser;
try{
 browser=await chromium.launch({headless:true});
 for(const [width,height] of viewports){
  const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1});
  const page=await ctx.newPage();watch(page);await page.goto(base);
  await visible(page,'#home');await visible(page,'#firstNine');assert.equal(await read(page,STORE),null);assert.equal(await read(page,LAST),null);
  assert.equal(await text(page,'#total'),'Track your progress');await fit(page,'home');
  const name='test-artifacts/phase2a1-'+width+'x'+height;
  await page.screenshot({path:name+'-home.png'});
  await click(page,'#startPractice');await visible(page,'#choose');await fit(page,'setting');
  for(const [key,label] of Object.entries(expected))assert.match(await text(page,'[data-context="'+key+'"]'),new RegExp(label));
  await page.screenshot({path:name+'-setting.png'});
  await click(page,'[data-context="green"]');await visible(page,'#recommend');await fit(page,'focus');
  const suggested=await text(page,'#recName');const matches=await page.evaluate(()=>TIP9_PRACTICES.filter(p=>p.contexts.includes('green')).map(p=>({id:p.id,name:p.name})));
  const expectedRows=matches.filter(p=>p.name!==suggested).map(p=>p.id);
  assert.deepEqual(await page.locator('[data-focus-practice]').evaluateAll(es=>es.map(e=>e.dataset.focusPractice)),expectedRows);
  await page.screenshot({path:name+'-focus.png'});
  const selected=matches.find(p=>p.id===expectedRows[0]);
  const before=await read(page,STORE);
  await click(page,'[data-focus-practice="'+selected.id+'"]');await visible(page,'#setup');assert.equal(await text(page,'#setupName'),selected.name);assert.equal(await text(page,'#setupStageFirst'),'Learn');assert.match(await text(page,'#setupGuidance'),/Hit three balls at a time/);
  assert.deepEqual(await read(page,STORE),before);await fit(page,'preparation');await page.screenshot({path:name+'-preparation.png'});
  await click(page,'#setupBack');assert.equal(await text(page,'#recName'),suggested);assert.deepEqual(await read(page,STORE),before);
  await click(page,'#recStart');assert.equal(await text(page,'#setupName'),suggested);
  assert.equal(await read(page,LAST),null);await click(page,'#begin');await visible(page,'#play');
  for(const n of [3,2,2]){await click(page,'[data-score="'+n+'"]');if(await page.locator('#transition').isVisible())await click(page,'#ready');}
  assert.equal(await text(page,'#result'),'7/9');assert.equal(await text(page,'#done'),'Finish practice');await click(page,'#done');await visible(page,'#repeatLast');assert.equal(await page.locator('#firstNine').isVisible(),false);assert.equal(await text(page,'#total'),'1 TIP9 completed');await page.reload();await visible(page,'#repeatLast');await fit(page,'returning');
  await page.screenshot({path:name+'-returning.png'});
  await ctx.close();
  console.log('PASS '+width+'x'+height+' first-use, setting, direct choice/back, suggestion, no setup progress writes, full completion, returning home and layout');
 }
 const ctx=await browser.newContext({viewport:{width:390,height:844}});const page=await ctx.newPage();watch(page);await page.goto(base);
 for(const [key,label] of Object.entries(expected)){
  await click(page,'#startPractice');await click(page,'[data-context="'+key+'"]');assert.equal(await text(page,'#recContext'),label);
  const originalName=await text(page,'#recName');
  const pool=await page.evaluate(key=>TIP9_PRACTICES.filter(p=>p.contexts.includes(key)).map(p=>({id:p.id,name:p.name,type:p.type})),key);
  const rows=await page.locator('[data-focus-practice]').evaluateAll(es=>es.map(e=>e.dataset.focusPractice));
  assert.deepEqual(rows,pool.filter(p=>p.name!==originalName).map(p=>p.id),key+' all compatible options');
  await click(page,'#another');const newName=await text(page,'#recName');assert.notEqual(newName,originalName,'existing avoid-last semantics');
  const pick=pool.find(p=>p.name!==newName);
  const snapshot=await read(page,STORE);
  await click(page,'[data-focus-practice="'+pick.id+'"]');assert.equal(await text(page,'#setupName'),pick.name);
  assert.equal(await page.locator('[data-setup-context="'+key+'"]').getAttribute('aria-pressed'),'true');assert.deepEqual(await read(page,STORE),snapshot);
  assert.equal(await text(page,'#setupStageFirst'),pick.type==='SWING'?'Find':'Learn');
  assert.match(await text(page,'#setupGuidance'),key==='noball'?/three rehearsals at a time/:/Hit three balls at a time/);
  const alternative=page.locator('#setupContexts button[aria-pressed="false"]').first();
  if(await alternative.count())await alternative.click();
  await click(page,'#setupBack');assert.equal(await text(page,'#recName'),newName);assert.equal(await text(page,'#recContext'),label);assert.deepEqual(await read(page,STORE),snapshot);
  await click(page,'#changeContext');await visible(page,'#choose');await click(page,'#chooseBack');
 }
 assert.equal((await read(page,STORE)).total,0);assert.deepEqual((await read(page,STORE)).practice,{});assert.equal(await read(page,LAST),null);
 await page.evaluate(()=>document.documentElement.style.fontSize='200%');await fit(page,'200% home');
 await click(page,'#startPractice');await fit(page,'200% settings');await click(page,'[data-context="range"]');await fit(page,'200% focus');await click(page,'#recStart');await fit(page,'200% prep');await ctx.close();
 console.log('PASS all five setting pools, reroll, compatible context change/back, no completions during browsing, 200% enlarged text');
 await browser.close();browser=null;
 // Cross-engine mobile preview, without requiring a physical Safari device.
 browser=await webkit.launch({headless:true});
 const webkitCtx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const w=await webkitCtx.newPage();watch(w);await w.goto(base);await fit(w,'WebKit first home');await click(w,'#startPractice');await click(w,'[data-context="noball"]');await fit(w,'WebKit focus');await click(w,'#recStart');await visible(w,'#setup');await fit(w,'WebKit prep');assert.equal(await w.locator('#setupName').evaluate(e=>getComputedStyle(e).outlineStyle),'none');assert.match(await text(w,'#setupGuidance'),/three rehearsals/);await w.screenshot({path:'test-artifacts/phase2a1-webkit-preparation.png'});await webkitCtx.close();
 assert.deepEqual(errors,[]);console.log('PASS WebKit mobile preparation, no heading outline, no unexpected page or network errors');
} finally {await browser?.close();server.close();}
