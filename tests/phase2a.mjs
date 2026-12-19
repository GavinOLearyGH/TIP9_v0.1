import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFileSync,mkdirSync} from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const MIME={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.png':'image/png','.ico':'image/x-icon','.json':'application/json'};
const server=createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost').pathname;const f=u==='/'?'index.html':u.slice(1);res.setHeader('content-type',MIME[path.extname(f)]||'application/octet-stream');res.end(readFileSync(f));}catch{res.writeHead(404);res.end('Not found');}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
const STORE='tip9StateV2',LAST='tip9PracticeExperienceV1';
const errors=[];
const click=(page,selector)=>page.locator(selector).click();
const visible=async(page,selector)=>assert.ok(await page.locator(selector).isVisible(),'Expected visible: '+selector);
const hidden=async(page,selector)=>assert.equal(await page.locator(selector).isVisible(),false,selector);
const read=(page,key)=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
const check=async(page,label)=>{
 const data=await page.evaluate(()=>{
  const visible=e=>!!e.getClientRects().length;
  return {overflow:document.documentElement.scrollWidth>innerWidth,clipped:[...document.querySelectorAll('button,.tip-card')].filter(visible).filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.id||e.innerText),small:[...document.querySelectorAll('button')].filter(visible).filter(e=>{let r=e.getBoundingClientRect();return r.height<47||r.width<47||r.left< -1||r.right>innerWidth+1}).map(e=>e.id||e.innerText)};
 });
 assert.deepEqual(data,{overflow:false,clipped:[],small:[]},label);
};
async function complete(page,scores,unit='balls'){
 await click(page,'#begin');
 for(const [i,n] of scores.entries()){
  await click(page,'[data-score="'+n+'"]');
  if(i<2){assert.equal(await page.locator('#transitionProgress').innerText(),(i+1)*3+' of 9 '+unit+' complete');await click(page,'#ready');}
 }
 await visible(page,'#complete');
}
const fixture={seen:true,total:12,practice:{SK01:{level:2,best:8,last:7,feel:null},SW02:{level:1,best:6,last:4,feel:'Keep Working'}},recent:{range:'SW03'},custom:'preserve'};
const watch=page=>{page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});page.on('requestfailed',r=>errors.push(r.url()+' '+r.failure()?.errorText));};
mkdirSync('test-artifacts',{recursive:true});
try {
 for(const [width,height] of [[320,568],[375,667],[390,844],[430,932],[768,1024],[1363,936],[390,600],[667,375]]){
  const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1});
  const page=await ctx.newPage();watch(page);await page.goto(base);await visible(page,'#home');
  assert.equal(await read(page,STORE),null);assert.equal(await read(page,LAST),null);await hidden(page,'#repeatLast');
  await check(page,'fresh home '+width+'x'+height);await page.screenshot({path:'test-artifacts/phase2a-'+width+'x'+height+'-home.png'});
  await click(page,'#startPractice');await visible(page,'#choose');await check(page,'choose '+width+'x'+height);
  await page.screenshot({path:'test-artifacts/phase2a-'+width+'x'+height+'-choose.png'});
  assert.deepEqual(await page.locator('#choose .context').evaluateAll(es=>es.map(e=>e.dataset.context)),['range','bay','green','short','noball']);
  await click(page,'[data-context="green"]');await visible(page,'#recommend');await click(page,'#browseHere');await click(page,'[data-practice="SK01"]');
  await complete(page,[3,2,2]);assert.equal(await page.locator('#result').innerText(),'7/9');assert.match(await page.locator('#repeatPractice').innerText(),/Level 2/);
  await check(page,'complete '+width+'x'+height);await page.screenshot({path:'test-artifacts/phase2a-'+width+'x'+height+'-complete.png'});
  const saved=await read(page,STORE);assert.equal(saved.total,1);assert.equal(saved.practice.SK01.level,2);
  assert.deepEqual(await read(page,LAST),{version:1,id:'SK01',context:'green',level:1,total:1,score:7,feel:null});
  await click(page,'#repeatPractice');await visible(page,'#setup');assert.match(await page.locator('#setupLevel').innerText(),/Level 2/);assert.equal(await page.locator('[data-setup-context="green"]').getAttribute('aria-pressed'),'true');assert.deepEqual(await read(page,STORE),saved);
  await click(page,'#setupBack');await visible(page,'#home');await page.reload();await visible(page,'#repeatLast');assert.match(await page.locator('#lastResult').innerText(),/Putting Green · Level 1 · 7\/9/);await check(page,'returning '+width+'x'+height);await page.screenshot({path:'test-artifacts/phase2a-'+width+'x'+height+'-return.png'});
  await click(page,'#repeatLast');await complete(page,[1,1,1]);assert.equal(await page.locator('#result').innerText(),'3/9');assert.equal((await read(page,STORE)).total,2);assert.equal((await read(page,STORE)).practice.SK01.level,2);
  await click(page,'#chooseAnotherPractice');assert.equal(await page.locator('#libraryTitle').innerText(),'Putting Green practices');await click(page,'#libraryBack');await visible(page,'#home');
  await click(page,'#myPractice');await visible(page,'#myPracticeScreen');assert.equal(await page.locator('#practiceTotal').innerText(),'2');assert.match(await page.locator('#practiceProgress').innerText(),/Last 3\/9 · Best 7\/9/);await check(page,'progress '+width+'x'+height);
  await ctx.close();console.log('PASS Phase 2A '+width+'x'+height+' fresh/return home, choose, repeat, next nine, practice progress');
 }
 const ctx=await browser.newContext({viewport:{width:390,height:844}}),page=await ctx.newPage();watch(page);
 await page.goto(base);await page.evaluate(({STORE,LAST,fixture})=>{localStorage.setItem(STORE,JSON.stringify(fixture));localStorage.setItem(LAST,'corrupt');localStorage.setItem('otherProduct','unchanged');},{STORE,LAST,fixture});
 await page.reload();assert.deepEqual(await read(page,STORE),fixture);await hidden(page,'#repeatLast');
 await click(page,'#myPractice');assert.match(await page.locator('#practiceProgress').innerText(),/Last 7\/9 · Best 8\/9/);assert.match(await page.locator('#practiceProgress').innerText(),/Recorded reflection: Keep Working/);await click(page,'#myPracticeBack');
 await click(page,'#how');await visible(page,'#welcome');await click(page,'#startTip9');await visible(page,'#home');
 await page.goto(base+'#coach=SW02&context=noball');await page.reload();await visible(page,'#coach9Intro');await hidden(page,'#play');assert.deepEqual(await read(page,STORE),fixture);
 await complete(page,[0,1,3],'reps');assert.equal(await page.locator('#result').innerText(),'9 reps');await hidden(page,'#nextNineActions');await hidden(page,'#done');await visible(page,'#coach9ReturnComplete');assert.equal(await page.locator('#coach9ReturnComplete').getAttribute('href'),'https://gavinolearygh.github.io/TIPOS_V3.0/#/home');
 await click(page,'[data-feel="Felt Good"]');await visible(page,'#nextNineActions');assert.equal((await read(page,LAST)).feel,'Felt Good');assert.equal((await read(page,STORE)).practice.SW02.feel,'Felt Good');await click(page,'#repeatPractice');await visible(page,'#coach9Intro');assert.equal(await page.locator('[data-setup-context="noball"]').getAttribute('aria-pressed'),'true');
 const before=await read(page,STORE),recent=await read(page,LAST);await click(page,'#begin');page.once('dialog',d=>d.dismiss());await click(page,'#end');await visible(page,'#play');page.once('dialog',d=>d.accept());await click(page,'#end');await visible(page,'#home');assert.deepEqual(await read(page,STORE),before);assert.deepEqual(await read(page,LAST),recent);
 await click(page,'#myPractice');page.once('dialog',d=>d.dismiss());await click(page,'#reset');assert.deepEqual(await read(page,STORE),before);assert.deepEqual(await read(page,LAST),recent);
 page.once('dialog',d=>d.accept());await Promise.all([page.waitForNavigation(),click(page,'#reset')]);await visible(page,'#home');assert.equal(await read(page,STORE),null);assert.equal(await read(page,LAST),null);assert.equal(await page.evaluate(()=>localStorage.getItem('otherProduct')),'unchanged');await hidden(page,'#repeatLast');
 assert.deepEqual(errors,[]);console.log('PASS legacy progress, corrupt sidecar, help, Coach no-ball/reflection/return/repeat, abort, reset, unrelated localStorage, no browser/network errors');
 await ctx.close();
}finally{await browser.close();server.close();}
