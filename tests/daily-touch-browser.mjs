import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium,webkit} from 'playwright';
const clubhouse=resolve(process.argv[2]||'.verification/clubhouse');
const origin='https://gavinolearygh.github.io';
const tip=origin+'/TIP9_v0.1/',club=origin+'/TIPClubhouse/';
const vendor='/TIP9_v0.1/vendor/tipcore-0.6.0/daily-touch/1.1.0/index.mjs';
const defaultNow='2026-12-26T18:00:00.000Z';
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.ico':'image/x-icon','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const engines=process.env.BROWSER?[process.env.BROWSER]:['chromium','webkit'];
for(const name of engines){
 const engine={chromium,webkit}[name];
 const browser=await engine.launch(process.env.CHROMIUM_PATH&&name==='chromium'?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{});const errors=[];
 try{
  const context=async(options={})=>{
   const c=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',...options});
   // Exact production-like same origin, isolated profiles and no outgoing production requests.
   await c.route('**/*',async route=>{
    const u=new URL(route.request().url());
    const mapping=[[tip,resolve('.')],[club,clubhouse]].find(([prefix])=>u.href.startsWith(prefix));
    if(!mapping)return route.abort();
    const [prefix,root]=mapping;const relative=decodeURIComponent(u.pathname.slice(new URL(prefix).pathname.length))||'index.html';
    const file=resolve(root,relative);
    if(!file.startsWith(root+'/'))return route.abort();
    try{await route.fulfill({status:200,contentType:mime[extname(file)]||'application/octet-stream',body:readFileSync(file)});}catch{errors.push('missing '+u.href);await route.fulfill({status:404,body:'Missing test asset'});}
   });
   await c.addInitScript(start=>{
    const NativeDate=Date;let now=Date.parse(start);
    class TestDate extends NativeDate{constructor(...args){super(...(args.length?args:[now]));}static now(){return now;}}
    window.Date=TestDate;window.setTestClock=value=>{now=Date.parse(value);};
   },defaultNow);
   c.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
   return c;
  };
  const read=p=>p.evaluate(async path=>(await (await import(path)).createIndexedDBStore().read()),vendor);
  const raw=p=>p.evaluate(async path=>{
   const {DATABASE_NAME,EVENT_STORE}=await import(path);
   return new Promise((res,rej)=>{const req=indexedDB.open(DATABASE_NAME);req.onerror=()=>rej(req.error);req.onsuccess=()=>{const db=req.result;const r=db.transaction(EVENT_STORE,'readonly').objectStore(EVENT_STORE).getAll();r.onsuccess=()=>{db.close();res(r.result);};r.onerror=()=>rej(r.error);};});
  },vendor);
  const waitCount=async(p,n)=>{
   for(let i=0;i<100;i++){const v=await read(p);if(v.summary?.totalActivities===n)return v.summary;await new Promise(r=>setTimeout(r,50));}
   assert.fail('Expected '+n+' saved Daily Touch events');
  };
  const zero=async(p,n=0)=>{await p.waitForTimeout(150);assert.equal((await read(p)).summary.totalActivities,n);};
  const progress=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('tip9StateV2')));
  const select=async(p,ctx,type)=>{
   await p.locator('#browse').click();
   const pick=await p.evaluate(([ctx,type])=>TIP9_PRACTICES.find(p=>p.contexts.includes(ctx)&&p.type===type).id,[ctx,type]);
   await p.locator('[data-practice="'+pick+'"]').click();
   await p.locator('[data-setup-context="'+ctx+'"]').click();
   return pick;
  };
  const begin=async(p,ctx,type)=>{const pick=await select(p,ctx,type);await p.locator('#begin').click();return pick;};
  const score=async(p,n,ready=true)=>{await p.locator('[data-score="'+n+'"]').click();if(ready&&await p.locator('#transition').isVisible())await p.locator('#ready').click();};
  const finish=async(p,type,scores)=>{
   for(const n of scores)await score(p,n);
   assert.equal(await p.locator('#complete').isVisible(),true);
   if(type==='SKILL')assert.equal(await p.locator('#result').innerText(),scores.reduce((a,b)=>a+b,0)+'/9');
  };
  const home=async(p,type)=>{if(type==='SWING')await p.locator('[data-feel="Keep Working"]').click();await p.locator('#done').click();};
  const c=await context();const p=await c.newPage();await p.goto(tip);await zero(p);
  // Old saves, history and incomplete activity don't qualify.
  const old={seen:true,total:12,practice:{SK01:{level:2,best:8,last:6,feel:null}},recent:{}};
  await p.evaluate(s=>localStorage.setItem('tip9StateV2',JSON.stringify(s)),old);await p.reload();
  assert.deepEqual(await progress(p),old);await p.locator('#myPractice').click();await zero(p);await p.locator('#myPracticeBack').click();
  await select(p,'range','SWING');await zero(p);await p.locator('#setupBack').click();await p.locator('#libraryBack').click();
  for(const count of [0,1,2]){
   await begin(p,'range','SWING');for(let i=0;i<count;i++)await score(p,0);
   p.once('dialog',d=>d.accept());await p.locator('#end').click();await zero(p);
  }
  assert.deepEqual(await progress(p),old);
  await begin(p,'range','SWING');await score(p,1);await p.reload();await zero(p);assert.deepEqual(await progress(p),old);
  // Both pathways, each context, zero-success, genuine repeat and an unlock.
  const sessions=[['range','SWING',[0,0,0]],['bay','SWING',[1,2,3]],['green','SKILL',[0,0,0]],['short','SKILL',[3,2,2]],['noball','SWING',[0,0,0]],['green','SKILL',[3,3,3]]];
  let n=0;
  for(const [ctx,type,scores] of sessions){
   const pick=await begin(p,ctx,type);await zero(p,n);await finish(p,type,scores);
   const summary=await waitCount(p,++n);assert.equal(summary.totalParticipationDays,1);
   const after=await progress(p);assert.equal(after.total,old.total+n);assert.equal(after.practice[pick].last,scores.reduce((a,b)=>a+b,0));
   if(ctx==='short')assert.equal(after.practice[pick].level,2);
   // Repeated final callback cannot credit or advance the original engine.
   await p.evaluate(()=>{transition(3);document.querySelector('[data-score="3"]').click();});
   await zero(p,n);assert.deepEqual(await progress(p),after);
   await home(p,type);await zero(p,n);
  }
  const rows=await raw(p);assert.equal(new Set(rows.map(x=>x.eventId)).size,6);
  for(const row of rows){
   assert.equal(row.productId,'tip9');assert.equal(row.activityType,'practice-session-completed');assert.equal(row.contractVersion,'1.1.0');
   assert.equal(row.completedAt,defaultNow);assert.equal(row.participationDate,'2026-12-26');
   assert.deepEqual(Object.keys(row).sort(),['activityType','completedAt','contractVersion','eventId','participationDate','pillarId','productId']);
  }
  await p.reload();await zero(p,n);assert.equal((await progress(p)).total,18);
  // Only the final saved timestamp determines the participation day.
  await p.evaluate(()=>setTestClock('2026-12-26T04:59:59.999Z'));
  await begin(p,'noball','SWING');await score(p,0);await score(p,0);
  await p.evaluate(()=>setTestClock('2026-12-26T05:00:00.000Z'));
  await score(p,0);
  await p.evaluate(()=>setTestClock('2026-12-26T18:00:00.000Z'));
  await waitCount(p,++n);assert.ok((await raw(p)).some(x=>x.completedAt==='2026-12-26T05:00:00.000Z'&&x.participationDate==='2026-12-26'));
  await home(p,'SWING');
  // Synthetic already-approved pilot on the same date must not add a day.
  await p.evaluate(async path=>{const core=await import(path);const e=await core.createEvent({productId:'tip7',activityType:'guided-session-completed',completionKey:'isolated-legacypilot',completedAt:'2026-12-26T12:00:00.000Z'});await core.createIndexedDBStore().record(e);},vendor);
  const mixed=await waitCount(p,++n);assert.equal(mixed.totalParticipationDays,1);assert.deepEqual(mixed.today.productIds,['tip7','tip9']);
  await p.goto(club);await p.locator('#install-dismiss').click();await p.locator('#daily-touch[data-state=available]').waitFor();assert.match(await p.locator('#daily-touch-status').textContent(),/touched golf today/);
  assert.equal(await p.locator('#daily-touch-current').textContent(),'1');assert.equal(await p.locator('#daily-touch-week .is-touched').count(),1);
  // Simulated separate Home Screen partition, not a physical iOS test.
  const installed=await context();await installed.addInitScript(()=>Object.defineProperty(navigator,'standalone',{get:()=>true}));
  const ip=await installed.newPage();await ip.goto(club);await ip.locator('#daily-touch[data-state=available]').waitFor();assert.equal(await ip.locator('#daily-touch-current').textContent(),'0');
  await ip.goto(tip);await begin(ip,'short','SKILL');await finish(ip,'SKILL',[0,0,0]);await waitCount(ip,1);await ip.goto(club);await ip.locator('#daily-touch[data-state=available]').waitFor();assert.equal(await ip.locator('#daily-touch-current').textContent(),'1');assert.equal((await read(p)).summary.totalActivities,n);await installed.close();
  // Optional IDB failure must not interrupt original save/UI.
  const denied=await context();await denied.addInitScript(()=>Object.defineProperty(window,'indexedDB',{get(){throw Error('denied');}}));
  const dp=await denied.newPage();await dp.goto(tip);await begin(dp,'range','SWING');await finish(dp,'SWING',[0,0,0]);assert.equal((await progress(dp)).total,1);await home(dp,'SWING');assert.equal((await read(dp)).status,'unavailable');await denied.close();
  // A failed progress readback cannot earn credit, even when the UI completes.
  const invalid=await context();const vp=await invalid.newPage();await vp.goto(tip);await begin(vp,'green','SKILL');await score(vp,0);await score(vp,0);
  await vp.evaluate(()=>{const get=Storage.prototype.getItem;window.restoreGet=()=>{Storage.prototype.getItem=get;};Storage.prototype.getItem=function(k){if(k==='tip9StateV2')return null;return get.call(this,k);};});
  await score(vp,0);assert.ok(await vp.locator('#complete').isVisible());await vp.evaluate(()=>restoreGet());assert.equal((await progress(vp)).total,1);await zero(vp);await home(vp,'SKILL');
  // Synthetic programmatic click is not direct participation.
  await begin(vp,'range','SWING');await vp.evaluate(()=>document.querySelector('[data-score="0"]').click());await vp.locator('#ready').click();await score(vp,0);await score(vp,0);await zero(vp);await invalid.close();
  await c.close();assert.deepEqual(errors,[]);
  console.log('PASS '+name+': genuine saved Swing/Skill and all five contexts, zeros, repeat, abort/reload/history, duplicate callback, midnight, mixed Clubhouse card, isolated partition, and storage failures');
 }finally{await browser.close();}
}
